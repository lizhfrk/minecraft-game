// ════════════════════════════════════════════════════════════
// BGM — Web Audio API 程序化 Chiptune 背景音乐
// ════════════════════════════════════════════════════════════
var BGM = (function() {
  var ctx = null;
  var masterGain = null;
  var currentStage = -1;
  var playing = false;
  var schedulerId = null;
  var nextTime = 0;
  var noteIndex = 0;

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.25;
    masterGain.connect(ctx.destination);
  }

  function resumeCtx() {
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume();
      if (playing && currentStage >= 0) {
        nextTime = ctx.currentTime + 0.05;
      }
    }
  }

  // ── 音符频率表 (MIDI → Hz) ──
  function freq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  // C3=48 D3=50 E3=52 F3=53 G3=55 A3=57 B3=59
  // C4=60 D4=62 E4=64 F4=65 G4=67 A4=69 B4=71
  // C5=72 D5=74 E5=76 F5=77 G5=79 A5=81 B5=83

  // ── 8 关音乐定义 ──
  var tracks = [
    // 1. GRASSLAND — C大调 明快 tri 120bpm
    {
      bpm: 120, wave: 'triangle', filterFreq: 2800,
      melody: [64,67,72,67, 69,72,76,72, 71,69,67,64, 62,64,67,64],
      bass:   [48,48,55,55, 53,53,60,60, 55,55,62,62, 52,52,48,48],
      drum:   [1,0,0,1, 0,0,1,0, 1,0,0,1, 0,1,0,0],
    },
    // 2. CAVERN — A小调 暗沉 sine 70bpm
    {
      bpm: 70, wave: 'sine', filterFreq: 1200,
      melody: [57,60,64,60, 57,55,52,55, 57,60,64,69, 67,64,60,57],
      bass:   [45,45,45,45, 40,40,40,40, 45,45,45,45, 43,43,45,45],
      drum:   [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,1],
    },
    // 3. NETHER — D小调 激烈 square 150bpm
    {
      bpm: 150, wave: 'square', filterFreq: 3200,
      melody: [62,65,69,74, 72,69,65,62, 63,67,70,74, 72,70,67,63],
      bass:   [50,50,50,50, 46,46,46,46, 50,50,50,50, 48,48,50,50],
      drum:   [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,1,1,0],
    },
    // 4. STRONGHOLD — C小调 神秘 tri 85bpm
    {
      bpm: 85, wave: 'triangle', filterFreq: 1800,
      melody: [60,63,67,63, 65,68,72,68, 63,67,70,67, 65,63,60,63],
      bass:   [48,48,48,48, 46,46,46,46, 48,48,48,48, 44,44,48,48],
      drum:   [1,0,0,1, 0,0,1,0, 1,0,0,1, 0,0,1,1],
    },
    // 5. THE END — B♭小调 史诗 saw 100bpm
    {
      bpm: 100, wave: 'sawtooth', filterFreq: 2400,
      melody: [58,61,65,70, 68,65,63,61, 58,61,65,70, 73,70,68,65],
      bass:   [46,46,46,46, 41,41,41,41, 46,46,46,46, 44,44,46,46],
      drum:   [1,0,0,1, 0,1,0,0, 1,0,0,1, 0,1,1,0],
    },
    // 6. OVERWORLD — G大调 冒险 tri 128bpm
    {
      bpm: 128, wave: 'triangle', filterFreq: 3000,
      melody: [67,71,74,71, 69,72,76,72, 67,71,74,79, 76,74,71,67],
      bass:   [55,55,55,55, 52,52,52,52, 55,55,55,55, 50,50,55,55],
      drum:   [1,0,0,1, 0,0,1,0, 1,0,0,1, 0,1,0,1],
    },
    // 7. DEEP MINE — E小调 工业 sq 92bpm
    {
      bpm: 92, wave: 'square', filterFreq: 2000,
      melody: [64,67,71,67, 62,66,69,66, 64,67,71,76, 74,71,67,64],
      bass:   [52,52,52,52, 50,50,50,50, 52,52,52,52, 48,48,52,52],
      drum:   [1,0,1,0, 0,1,0,1, 1,0,1,0, 0,1,1,0],
    },
    // 8. DESERT — F小调 终战 saw 138bpm
    {
      bpm: 138, wave: 'sawtooth', filterFreq: 3500,
      melody: [65,68,72,77, 75,72,70,68, 65,68,72,75, 77,75,72,68],
      bass:   [53,53,53,53, 51,51,51,51, 53,53,53,53, 48,48,53,53],
      drum:   [1,0,1,0, 1,0,1,0, 1,0,1,1, 1,0,1,0],
    },
  ];

  // ── 播放一个音符 ──
  function playNote(f, startTime, duration, wave, gainVal, filterF) {
    if (!ctx || !f || f <= 0) return;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    var filt = ctx.createBiquadFilter();

    osc.type = wave;
    osc.frequency.value = f;

    filt.type = 'lowpass';
    filt.frequency.value = filterF || 2000;
    filt.Q.value = 1;

    var attack = 0.015;
    var release = Math.min(0.15, duration * 0.4);
    g.gain.setValueAtTime(0, startTime);
    g.gain.linearRampToValueAtTime(gainVal, startTime + attack);
    g.gain.setValueAtTime(gainVal, startTime + duration - release);
    g.gain.linearRampToValueAtTime(0, startTime + duration);

    osc.connect(filt);
    filt.connect(g);
    g.connect(masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  // ── 播放一个打击音 (噪声短脉冲) ──
  function playDrum(startTime, gainVal) {
    if (!ctx) return;
    var bufSize = ctx.sampleRate * 0.06;
    var buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 3);
    }
    var src = ctx.createBufferSource();
    src.buffer = buf;

    var filt = ctx.createBiquadFilter();
    filt.type = 'highpass';
    filt.frequency.value = 800;

    var g = ctx.createGain();
    g.gain.setValueAtTime(gainVal * 0.5, startTime);
    g.gain.linearRampToValueAtTime(0, startTime + 0.06);

    src.connect(filt);
    filt.connect(g);
    g.connect(masterGain);
    src.start(startTime);
  }

  // ── 调度器：每 80ms 检查，提前安排音符 ──
  function schedule(track) {
    var beatDur = 60 / track.bpm;
    var lookAhead = 0.2;

    while (nextTime < ctx.currentTime + lookAhead) {
      var step = noteIndex % 16;

      // 旋律
      var mNote = track.melody[step];
      if (mNote > 0) {
        playNote(freq(mNote), nextTime, beatDur * 0.75, track.wave, 0.14, track.filterFreq);
      }

      // 低音（每 2 步）
      if (step % 2 === 0) {
        var bNote = track.bass[step];
        if (bNote > 0) {
          playNote(freq(bNote), nextTime, beatDur * 1.6, 'sawtooth', 0.08, 800);
        }
      }

      // 鼓
      if (track.drum[step]) {
        playDrum(nextTime, 0.12);
      }

      nextTime += beatDur * 0.5; // 每步 = 半拍
      noteIndex++;
    }
  }

  // ── 淡入 ──
  function fadeIn(duration) {
    if (!masterGain || !ctx) return;
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + (duration || 0.8));
  }

  // ── 公开 API ──
  return {
    init: init,
    resumeCtx: resumeCtx,

    play(stageIndex) {
      if (stageIndex === currentStage && playing) return;
      init();
      resumeCtx();
      this.stop();
      if (stageIndex < 0 || stageIndex >= tracks.length) return;

      currentStage = stageIndex;
      playing = true;
      noteIndex = 0;
      nextTime = ctx.currentTime + 0.05;
      fadeIn(0.8);

      var track = tracks[stageIndex];
      schedulerId = setInterval(function() { schedule(track); }, 60);
    },

    stop() {
      if (schedulerId) { clearInterval(schedulerId); schedulerId = null; }
      playing = false;
      currentStage = -1;
    },

    pause() {
      if (schedulerId) { clearInterval(schedulerId); schedulerId = null; }
      playing = false;
      if (ctx && ctx.state === 'running') ctx.suspend();
    },

    resume() {
      if (!ctx || currentStage < 0) return;
      if (ctx.state === 'suspended') ctx.resume();
      if (!playing && currentStage >= 0) {
        playing = true;
        nextTime = ctx.currentTime + 0.05;
        var track = tracks[currentStage];
        schedulerId = setInterval(function() { schedule(track); }, 60);
      }
    },

    setVolume(v) {
      if (masterGain) masterGain.gain.value = Math.max(0, Math.min(1, v));
    },

    isPlaying: function() { return playing; },
  };
})();

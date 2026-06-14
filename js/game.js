// ════════════════════════════════════════════════════════════
// GAME — 主循环 / 状态 / 渲染调度
// ════════════════════════════════════════════════════════════
var Game = {
  paused: false,
  state: 'select',
  lastT: 0,
  _bgmStage: -1,
  selectedChar: 0,
  selectAnimT: 0,

  reset() {
    Player.reset(true);
    Enemies.clear();
    Drops.clear();
    Projectiles.clear();
    Pets.clear();
    Effects.clearAll();
    Renderer.setCamera(0);
    Stage.reset();
    this.state = 'play';
    this.paused = false;
    this._bgmStage = -1;
    BGM.play(0);
  },

  togglePause() {
    if (this.state === 'play') {
      this.paused = !this.paused;
      if (this.paused) BGM.pause(); else BGM.resume();
    }
  },

  handleRestart() {
    if (this.state === 'continue' && Player.lives > 0) {
      Player.lives -= 1;
      Player.reset(false);
      this.state = 'play';
    } else if (this.state === 'gameover' || this.state === 'win') {
      this.state = 'select';
      this.selectedChar = 0;
      this.selectAnimT = 0;
      Input.clearSelectQueue();
    }
  },

  step(dt) {
    if (this.paused) return;
    if (this.state === 'select') {
      this.selectAnimT += dt;
      if (Input.consumeSelectLeft()) {
        this.selectedChar = (this.selectedChar - 1 + CHARACTERS.length) % CHARACTERS.length;
      }
      if (Input.consumeSelectRight()) {
        this.selectedChar = (this.selectedChar + 1) % CHARACTERS.length;
      }
      if (Input.consumeSelectConfirm()) {
        Player.character = CHARACTERS[this.selectedChar].key;
        Input.clearSelectQueue();
        this.reset();
      }
      return;
    }
    if (this.state === 'play') {
      Player.update(dt);
      for (var i = 0; i < Enemies.list().length; i++) updateEnemy(Enemies.list()[i], dt);
      Enemies.sweep();
      Pets.update(dt);
      Spawner.update(dt);
      Stage.update(dt);
      if (this._bgmStage !== Stage.current) {
        this._bgmStage = Stage.current;
        BGM.play(Stage.current);
      }
      if (this.state === 'win') BGM.stop();
      Drops.update(dt);
      Projectiles.update(dt);
      Effects.update(dt);

      var tgt = Math.max(0, Player.x - CFG.W * 0.32);
      var cam = Renderer.getCamera();
      Renderer.setCamera(cam + (tgt - cam) * CFG.CAMERA_LERP);

      if (!Player.alive && Player.deathT >= CFG.RESPAWN_DELAY) {
        if (Player.lives > 0) this.state = 'continue';
        else { this.state = 'gameover'; BGM.stop(); }
      }
    } else if (this.state === 'continue') {
      Pets.update(dt);
      Drops.update(dt);
      Projectiles.update(dt);
      Effects.update(dt);
    } else {
      Effects.update(dt);
    }
  },

  draw() {
    if (this.state === 'select') {
      drawSelectScreen();
      return;
    }
    var bg = Stage.curBg();
    Renderer.drawSky(bg);
    var shaking = (Effects.shake && Effects.shake > 0);
    if (shaking) {
      var sx = (Math.random() - 0.5) * Effects.shake * 16;
      var sy = (Math.random() - 0.5) * Effects.shake * 10;
      Effects.shake = Math.max(0, Effects.shake - 0.02);
      ctx.save(); ctx.translate(sx, sy);
    }
    Renderer.drawBackground(bg);

    var list = [];
    if (Player.alive || this.state === 'continue' || this.state === 'gameover') {
      list.push({ y: Player.y, kind: 'player' });
    }
    for (var i = 0; i < Enemies.list().length; i++) {
      var e = Enemies.list()[i];
      if (!e._dead) list.push({ y: e.y, kind: 'enemy', e: e });
    }
    for (var j = 0; j < Pets.list().length; j++) {
      var p = Pets.list()[j];
      if (!p._dead) list.push({ y: p.y, kind: 'pet', p: p });
    }
    list.sort(function(a, b) { return a.y - b.y; });

    Drops.draw();

    for (var k = 0; k < list.length; k++) {
      var it = list[k];
      if (it.kind === 'player') {
        if (Player.alive || this.state === 'continue') drawPlayer();
      } else if (it.kind === 'enemy') drawEnemy(it.e);
      else drawPet(it.p);
    }

    var cam2 = Renderer.getCamera();
    Projectiles.draw();
    Effects.drawBlood(cam2);
    Effects.drawSlashes(cam2);
    Effects.drawRings(cam2);
    Effects.drawText(cam2);
    Effects.drawFootsteps(cam2);

    if (shaking) ctx.restore();

    drawHUD();
    if (UI.open) drawInventoryPanel();
    if (Stage.introT > 0) drawIntroBanner();
    if (this.paused) drawCenter('PAUSED', '#ffe066', 48);
    if (Stage.cleared) drawClearedBanner();

    if (this.state === 'continue') drawContinueOverlay();
    if (this.state === 'gameover') drawGameOverOverlay();
    if (this.state === 'win') drawWinOverlay();
  },
};

// ════════════════════════════════════════════════════════════
// CHARACTER SELECT SCREEN
// ════════════════════════════════════════════════════════════

function drawSelectScreen() {
  ctx.fillStyle = '#0a0a14';
  ctx.fillRect(0, 0, CFG.W, CFG.H);

  // starfield background
  ctx.fillStyle = '#1a1a2e';
  for (var si = 0; si < 40; si++) {
    var sx = ((si * 137 + 53) % CFG.W);
    var sy = ((si * 97 + 17) % (CFG.H - 100)) + 20;
    var ss = ((si * 31) % 3) + 1;
    ctx.fillRect(sx, sy, ss, ss);
  }

  // title
  ctx.textAlign = 'center';
  ctx.font = 'bold 42px "SFMono-Regular","Courier New",monospace';
  shadowText('MineCrasher', CFG.W / 2, 70, '#ffd866');
  ctx.font = 'bold 14px "SFMono-Regular","Courier New",monospace';
  shadowText('\u50CF\u7D20\u6E05\u5173 \u00B7 \u4E09\u89D2\u8272\u53EF\u9009', CFG.W / 2, 92, '#7a8a9a');

  var cardW = 200, cardH = 300, gap = 40;
  var totalW = cardW * 3 + gap * 2;
  var startX = (CFG.W - totalW) / 2;
  var cardY = 120;
  var animFrame = (Game.selectAnimT * 2) | 0;

  for (var ci = 0; ci < CHARACTERS.length; ci++) {
    var ch = CHARACTERS[ci];
    var cx = startX + ci * (cardW + gap);
    var selected = (ci === Game.selectedChar);

    // card background
    ctx.fillStyle = selected ? '#1a2a3a' : '#0e0e1a';
    ctx.fillRect(cx, cardY, cardW, cardH);
    ctx.strokeStyle = selected ? '#ffd866' : '#2a2a3a';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(cx, cardY, cardW, cardH);

    // selection glow
    if (selected) {
      ctx.save();
      ctx.shadowColor = '#ffd866';
      ctx.shadowBlur = 20;
      ctx.strokeStyle = '#ffd866';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx, cardY, cardW, cardH);
      ctx.restore();
    }

    // character sprite preview (animated idle)
    var previewX = cx + cardW / 2;
    // v11: 缩小角色放进框 — scale 2.0 (原 3.0 太高溢出)
    var previewY = cardY + 215;
    // v13: 选角画面也保持轻微呼吸 (0.4px), 不再大幅浮动
    var bob = Math.sin(Game.selectAnimT * 3) * 0.4;
    if (typeof Sprites !== 'undefined' && typeof Sprites.characterPreview === 'function') {
      var parts = Sprites.characterPreview(ch.key, animFrame);
      Renderer.drawBlocky(previewX, previewY + bob, 2.0, parts, false, CFG.DEPTH_MAX * 0.5, null);
    }

    // character name
    ctx.font = 'bold 18px "SFMono-Regular","Courier New",monospace';
    shadowText(ch.name, cx + cardW / 2, cardY + 230, selected ? '#ffd866' : '#aaa');

    // description
    ctx.font = '12px "SFMono-Regular","Courier New",monospace';
    shadowText(ch.desc, cx + cardW / 2, cardY + 252, selected ? '#ddd' : '#666');

    // selected indicator
    if (selected) {
      ctx.font = 'bold 12px "SFMono-Regular","Courier New",monospace';
      shadowText('\u25B6 \u5DF2\u9009\u62E9', cx + cardW / 2, cardY + 280, '#ffd866');
    }
  }

  // navigation arrows
  ctx.font = 'bold 32px "SFMono-Regular","Courier New",monospace';
  var arrowY = cardY + cardH / 2;
  shadowText('\u25C0', startX - 30, arrowY, '#7fdfff');
  shadowText('\u25B6', startX + totalW + 30, arrowY, '#7fdfff');

  // controls hint
  ctx.font = 'bold 13px "SFMono-Regular","Courier New",monospace';
  shadowText('\u2190 \u2192  \u6216  A D  \u5207\u6362\u89D2\u8272      Enter / Space  \u5F00\u59CB\u6E38\u620F', CFG.W / 2, CFG.H - 40, '#5a6a7a');
  ctx.textAlign = 'left';
}

// ════════════════════════════════════════════════════════════
// DRAWING HELPERS
// ════════════════════════════════════════════════════════════

function shadowText(str, x, y, color) {
  ctx.fillStyle = '#000';
  ctx.fillText(str, x + 2, y + 2);
  ctx.fillStyle = color || '#fff';
  ctx.fillText(str, x, y);
}

function drawShadow(sx, sy, r) {
  ctx.fillStyle = COL.shadow;
  ctx.beginPath();
  ctx.ellipse(sx, sy + 2, r, r * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCenter(txt, color, size) {
  if (!size) size = 48;
  ctx.font = 'bold ' + size + 'px "SFMono-Regular","Courier New",monospace';
  ctx.textAlign = 'center';
  shadowText(txt, CFG.W / 2, CFG.H / 2, color);
  ctx.textAlign = 'left';
}

// MC-style pixel heart: mode = 'full' | 'half' | 'empty'
function drawHeart(x, y, mode) {
  var dark = '#2a0808';
  var red = '#ff3030';
  var hi = '#ff8a8a';
  var rect = function(rx, ry, rw, rh, c) {
    ctx.fillStyle = c; ctx.fillRect(x + rx, y + ry, rw, rh);
  };

  // outer silhouette (13 rects forming a heart outline)
  rect(2, 1, 3, 1, dark); rect(8, 1, 3, 1, dark);
  rect(1, 2, 4, 1, dark); rect(8, 2, 4, 1, dark);
  rect(1, 3, 11, 1, dark);
  rect(1, 4, 11, 1, dark);
  rect(2, 5, 9, 1, dark);
  rect(3, 6, 7, 1, dark);
  rect(4, 7, 5, 1, dark);
  rect(5, 8, 3, 1, dark);
  rect(6, 9, 1, 1, dark);

  if (mode === 'empty') return;

  var fillHalves = function(which) {
    var leftFill = (which === 'left' || which === 'both');
    var rightFill = (which === 'right' || which === 'both');
    if (leftFill) {
      rect(3, 2, 1, 1, red);
      rect(2, 3, 3, 1, red);
      rect(2, 4, 4, 1, red);
      rect(3, 5, 3, 1, red);
      rect(4, 6, 2, 1, red);
      rect(5, 7, 1, 1, red);
      rect(2, 2, 1, 1, hi);
      rect(3, 3, 1, 1, hi);
    }
    if (rightFill) {
      rect(9, 2, 1, 1, red);
      rect(8, 3, 3, 1, red);
      rect(7, 4, 4, 1, red);
      rect(7, 5, 3, 1, red);
      rect(7, 6, 2, 1, red);
      rect(7, 7, 1, 1, red);
      rect(6, 3, 2, 1, red);
      rect(6, 4, 1, 1, red);
      rect(6, 5, 1, 1, red);
      rect(6, 6, 1, 1, red);
      rect(6, 7, 1, 1, red);
      rect(6, 8, 2, 1, red);
    }
  };

  if (mode === 'full') fillHalves('both');
  else if (mode === 'half') fillHalves('left');
}

// ════════════════════════════════════════════════════════════
// SPRITE HELPERS — safe wrappers around Sprites.*
// ════════════════════════════════════════════════════════════

function _hasSpriteFn(name) {
  return (typeof Sprites !== 'undefined' && Sprites && typeof Sprites[name] === 'function');
}

// ════════════════════════════════════════════════════════════
// ENTITY DRAWING
// ════════════════════════════════════════════════════════════

function drawPlayer() {
  var sx = Player.screenX();
  var sy = Player.screenY();
  var sc = Player.scale();

  // v13: 取消整体上下浮动 — 改为腿/臂在 sprite 内单独摆动
  // (保留极轻微 0.3px 呼吸)
  var bobT = Player.bobT || 0;
  sy = Math.round(sy + Math.sin(bobT * 3) * 0.3);

  // ult aura
  if (Player.ultActive) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#ff6bff';
    ctx.lineWidth = 4;
    var r = 60 + Math.sin(Player.ultT * 20) * 8;
    ctx.beginPath();
    ctx.ellipse(sx, sy - 5, r, r * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (Player.energy >= CFG.ULT_MAX) {
    ctx.save();
    var pulse = (Math.sin(performance.now() * 0.008) + 1) * 0.5;
    ctx.globalAlpha = 0.35 + pulse * 0.3;
    ctx.strokeStyle = '#ffd866';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 2, 22, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawShadow(sx, sy, 16 * sc);

  // blink on hit / invuln
  var blink = Player.invuln > 0 && (Player.invuln * 18 | 0) % 2 === 0;
  var alpha = 1;
  if (Player.hitFlash > 0 || blink) alpha = 0.45;
  if (!Player.alive) alpha = 0.3;
  ctx.globalAlpha = alpha;

  // try sprite, else fallback
  var charKey = Player.character || 'steve';
  if (Sprites && typeof Sprites[charKey] === 'function') {
    var parts = Sprites[charKey](Player.walkFrame, Player.weapon, Player.atkT, Player.wasStrong, Player.combo);
    Renderer.drawBlocky(sx, sy, sc, parts, Player.facing < 0, Player.y);
  } else if (_hasSpriteFn('steve')) {
    var parts = Sprites.steve(Player.walkFrame, Player.weapon, Player.atkT, Player.wasStrong, Player.combo);
    Renderer.drawBlocky(sx, sy, sc, parts, Player.facing < 0, Player.y);
  } else {
    _drawSteveFallback(sx, sy, sc, Player.facing < 0, Player.y);
  }

  // 护甲不再在角色身上叠加色块（避免破坏角色形象）；
  // 装备状态仍通过左上角 HUD 的护甲指示器显示。
  ctx.globalAlpha = 1;
}

// Fallback Steve when Sprites.steve is unavailable
function _drawSteveFallback(sx, sy, sc, flip, depth) {
  var pal = PAL.steve;
  var k = Renderer.depthShade(depth);
  var T = CFG.TILE * sc;

  // head
  ctx.fillStyle = Renderer.shade(pal.skin, k);
  ctx.fillRect(sx - 3 * T, sy - 10 * T, 6 * T, 4 * T);
  // hair
  ctx.fillStyle = Renderer.shade(pal.hair, k);
  ctx.fillRect(sx - 3 * T, sy - 10 * T, 6 * T, 1.2 * T);
  // eyes
  ctx.fillStyle = Renderer.shade(pal.eye, k);
  ctx.fillRect(sx - 2 * T, sy - 8.5 * T, 1.2 * T, 1 * T);
  ctx.fillRect(sx + 0.8 * T, sy - 8.5 * T, 1.2 * T, 1 * T);
  ctx.fillStyle = Renderer.shade(pal.pupil, k);
  ctx.fillRect(sx + (flip ? -2 : 1.5) * T, sy - 8.2 * T, 0.6 * T, 0.6 * T);
  // body / shirt
  ctx.fillStyle = Renderer.shade(pal.shirt, k);
  ctx.fillRect(sx - 3 * T, sy - 6 * T, 6 * T, 4 * T);
  // arms
  ctx.fillStyle = Renderer.shade(pal.shirtDk, k);
  ctx.fillRect(sx - 4 * T, sy - 5.8 * T, 1 * T, 3 * T);
  ctx.fillRect(sx + 3 * T, sy - 5.8 * T, 1 * T, 3 * T);
  // pants
  ctx.fillStyle = Renderer.shade(pal.pants, k);
  ctx.fillRect(sx - 2.5 * T, sy - 2 * T, 2.2 * T, 2 * T);
  ctx.fillRect(sx + 0.3 * T, sy - 2 * T, 2.2 * T, 2 * T);
  // shoes
  ctx.fillStyle = Renderer.shade(pal.shoe, k);
  ctx.fillRect(sx - 2.5 * T, sy, 2.2 * T, 0.6 * T);
  ctx.fillRect(sx + 0.3 * T, sy, 2.2 * T, 0.6 * T);
  // weapon hint (colored bar in front)
  var wCol = WEAPONS[Player.weapon].color;
  ctx.fillStyle = Renderer.shade(wCol, k);
  var wx = sx + (flip ? -5 : 4) * T;
  ctx.fillRect(wx, sy - 7 * T, 1 * T, 5 * T);
}

function drawEnemy(e) {
  var cam = Renderer.getCamera();
  var sx = e.x - cam;
  var sy = Renderer.depthToScreenY(e.y);
  var sc = Renderer.depthToScale(e.y) * (e.type.bossScale || 1);
  // enderman teleport fade
  if (e.ability === 'teleport' && e.tpAlpha < 1) ctx.globalAlpha = e.tpAlpha;
  // creeper swell scale
  var swellScale = (e.ability === 'explode' && e.fuseT > 0) ? (1 + (1.5 - e.fuseT) * 0.3) : 1;

  drawShadow(sx, sy, (e.isBoss ? 26 : 14) * sc * swellScale);

  var flip = (Player.x > e.x);
  var tint = e.hitFlash > 0 ? '#ffffff' : null;
  var spriteKey = e.type.sprite;

  // try sprite, else fallback
  var parts = null;
  if (typeof Sprites !== 'undefined' && Sprites) {
    if (e.ability === 'explode' && typeof Sprites.creeper === 'function') {
      parts = Sprites.creeper(e.walkFrame, e.swell);
    } else if (typeof Sprites[spriteKey] === 'function') {
      parts = Sprites[spriteKey](e.walkFrame);
    }
  }
  if (parts) {
    Renderer.drawBlocky(sx, sy, sc * swellScale, parts, flip, e.y, tint);
  } else {
    _drawEnemyFallback(sx, sy, sc * swellScale, spriteKey, flip, e.y, tint, e);
  }
  ctx.globalAlpha = 1;

  // health bar (non-boss)
  if (!e.isBoss && e.hp < e.hpMax) {
    var bw = 32 * sc, bh = 3.5;
    var bx = sx - bw / 2;
    var by = sy - (e.type.headH * sc);
    ctx.fillStyle = '#000';
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = '#c33';
    ctx.fillRect(bx, by, bw * clamp(e.hp / e.hpMax, 0, 1), bh);
  }

  // creeper fuse bar
  if (e.ability === 'explode' && e.fuseT > 0 && e.fuseT < 1.5) {
    var fbw = 36 * sc;
    var fby = sy - (e.type.headH * sc) - 8;
    ctx.fillStyle = '#000'; ctx.fillRect(sx - fbw / 2 - 1, fby - 1, fbw + 2, 5);
    ctx.fillStyle = '#ff6600';
    ctx.fillRect(sx - fbw / 2, fby, fbw * (e.fuseT / 1.5), 3);
  }

  // frost overlay
  if (e.frostT > 0) {
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#5ee2d7';
    ctx.fillRect(sx - 10 * sc, sy - 40 * sc, 20 * sc, 40 * sc);
    ctx.globalAlpha = 1;
  }
  // burn overlay
  if (e.burnT > 0) {
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#ff5a3a';
    ctx.fillRect(sx - 8 * sc, sy - 36 * sc, 16 * sc, 36 * sc);
    ctx.globalAlpha = 1;
  }
}

// Fallback enemy rendering by type category
function _drawEnemyFallback(sx, sy, sc, spriteKey, flip, depth, tint, e) {
  var pal = PAL[spriteKey];
  if (!pal) {
    ctx.fillStyle = tint || '#333';
    ctx.fillRect(sx - 4 * sc, sy - 40 * sc, 8 * sc, 40 * sc);
    return;
  }
  var k = Renderer.depthShade(depth);
  function c(hex) { return tint || Renderer.shade(hex, k); }
  var T = CFG.TILE * sc;

  if (spriteKey === 'creeper') {
    ctx.fillStyle = c(e.swell ? pal.bodyFlash : pal.body);
    ctx.fillRect(sx - 2 * T, sy - 7 * T, 4 * T, 5 * T);
    ctx.fillRect(sx - 2.5 * T, sy - 10 * T, 5 * T, 3 * T);
    ctx.fillStyle = c(pal.face);
    ctx.fillRect(sx - 1.5 * T, sy - 9 * T, 1 * T, 1 * T);
    ctx.fillRect(sx + 0.5 * T, sy - 9 * T, 1 * T, 1 * T);
    ctx.fillRect(sx - 0.5 * T, sy - 8 * T, 1 * T, 1.5 * T);
    ctx.fillStyle = c(pal.bodyDk);
    ctx.fillRect(sx - 2 * T, sy - 2 * T, 1.5 * T, 2 * T);
    ctx.fillRect(sx + 0.5 * T, sy - 2 * T, 1.5 * T, 2 * T);
  } else if (spriteKey === 'spider' || spriteKey === 'spiderQueen') {
    ctx.fillStyle = c(pal.body);
    ctx.fillRect(sx - 3 * T, sy - 3 * T, 6 * T, 3 * T);
    ctx.fillRect(sx - 2 * T, sy - 4 * T, 4 * T, 1.5 * T);
    ctx.fillStyle = c(pal.eye);
    ctx.fillRect(sx - 1.5 * T, sy - 3.5 * T, 1 * T, 0.8 * T);
    ctx.fillRect(sx + 0.5 * T, sy - 3.5 * T, 1 * T, 0.8 * T);
    ctx.fillStyle = c(pal.leg);
    for (var li = 0; li < 4; li++) {
      var lx = -4 + li * 2.5;
      ctx.fillRect(sx + lx * T, sy - 3 * T, 0.6 * T, 3 * T);
      ctx.fillRect(sx + (lx + 0.3) * T, sy, 0.6 * T, 1 * T);
    }
    if (pal.crown) {
      ctx.fillStyle = c(pal.crown);
      ctx.fillRect(sx - 2 * T, sy - 5 * T, 4 * T, 1 * T);
    }
  } else if (spriteKey === 'enderman') {
    ctx.fillStyle = c(pal.body);
    ctx.fillRect(sx - 1.5 * T, sy - 12 * T, 3 * T, 10 * T);
    ctx.fillRect(sx - 2 * T, sy - 14 * T, 4 * T, 2.5 * T);
    ctx.fillStyle = c(pal.eye);
    ctx.fillRect(sx - 1.5 * T, sy - 13 * T, 1.2 * T, 0.6 * T);
    ctx.fillRect(sx + 0.3 * T, sy - 13 * T, 1.2 * T, 0.6 * T);
    ctx.fillStyle = c(pal.bodyDk);
    ctx.fillRect(sx - 1 * T, sy - 2 * T, 0.8 * T, 2 * T);
    ctx.fillRect(sx + 0.2 * T, sy - 2 * T, 0.8 * T, 2 * T);
  } else if (spriteKey === 'magmaCube') {
    ctx.fillStyle = c(pal.crust);
    ctx.fillRect(sx - 3 * T, sy - 4 * T, 6 * T, 4 * T);
    ctx.fillStyle = c(pal.glow);
    ctx.fillRect(sx - 2 * T, sy - 3 * T, 4 * T, 2 * T);
    ctx.fillStyle = c(pal.core);
    ctx.fillRect(sx - 1 * T, sy - 2.5 * T, 2 * T, 1 * T);
    ctx.fillStyle = c(pal.eye);
    ctx.fillRect(sx - 1.5 * T, sy - 3.5 * T, 0.8 * T, 0.8 * T);
    ctx.fillRect(sx + 0.7 * T, sy - 3.5 * T, 0.8 * T, 0.8 * T);
  } else if (spriteKey === 'shulker') {
    ctx.fillStyle = c(pal.shell);
    ctx.fillRect(sx - 2.5 * T, sy - 5 * T, 5 * T, 5 * T);
    ctx.fillStyle = c(pal.gap);
    ctx.fillRect(sx - 2 * T, sy - 3 * T, 4 * T, 1 * T);
    ctx.fillStyle = c(pal.glow);
    ctx.fillRect(sx - 0.5 * T, sy - 4 * T, 1 * T, 1 * T);
  } else if (spriteKey === 'endermite') {
    ctx.fillStyle = c(pal.body);
    ctx.fillRect(sx - 2 * T, sy - 2 * T, 4 * T, 2 * T);
    ctx.fillStyle = c(pal.bodyDk);
    ctx.fillRect(sx - 1.5 * T, sy - 1 * T, 3 * T, 1 * T);
  } else {
    // generic humanoid: zombie, skeleton, wither, witch, witherSkel, husk, etc.
    var mainCol = pal.skin || pal.bone || pal.body || pal.robe || '#888';
    var dkCol = pal.skinDk || pal.boneDk || pal.bodyDk || pal.robeDk || '#444';
    // head
    ctx.fillStyle = c(mainCol);
    ctx.fillRect(sx - 2 * T, sy - 10 * T, 4 * T, 3.5 * T);
    // eyes
    if (pal.eye) {
      ctx.fillStyle = c(pal.eye);
      ctx.fillRect(sx - 1 * T, sy - 8.5 * T, 0.8 * T, 0.8 * T);
      ctx.fillRect(sx + 0.3 * T, sy - 8.5 * T, 0.8 * T, 0.8 * T);
    }
    if (pal.glow) {
      ctx.fillStyle = c(pal.glow);
      ctx.fillRect(sx - 0.8 * T, sy - 8.3 * T, 0.5 * T, 0.5 * T);
      ctx.fillRect(sx + 0.5 * T, sy - 8.3 * T, 0.5 * T, 0.5 * T);
    }
    // body
    ctx.fillStyle = c(pal.shirt || pal.robe || dkCol);
    ctx.fillRect(sx - 2.5 * T, sy - 6.5 * T, 5 * T, 4 * T);
    // legs
    ctx.fillStyle = c(pal.pants || pal.shoe || dkCol);
    ctx.fillRect(sx - 2 * T, sy - 2.5 * T, 1.8 * T, 2.5 * T);
    ctx.fillRect(sx + 0.2 * T, sy - 2.5 * T, 1.8 * T, 2.5 * T);
    // hat (witch)
    if (pal.hat) {
      ctx.fillStyle = c(pal.hat);
      ctx.fillRect(sx - 2.5 * T, sy - 12 * T, 5 * T, 2 * T);
      ctx.fillRect(sx - 1 * T, sy - 14 * T, 2 * T, 2 * T);
    }
    // crown (bosses)
    if (pal.crown) {
      ctx.fillStyle = c(pal.crown);
      ctx.fillRect(sx - 2.5 * T, sy - 11 * T, 5 * T, 1 * T);
      ctx.fillRect(sx - 2 * T, sy - 12 * T, 1 * T, 1 * T);
      ctx.fillRect(sx + 1 * T, sy - 12 * T, 1 * T, 1 * T);
    }
    // wrap (mummy/husk)
    if (pal.wrap) {
      ctx.fillStyle = c(pal.wrap);
      ctx.fillRect(sx - 2.2 * T, sy - 6 * T, 4.4 * T, 0.6 * T);
      ctx.fillRect(sx - 2.2 * T, sy - 4 * T, 4.4 * T, 0.6 * T);
    }
  }
}

function drawPet(p) {
  var cam = Renderer.getCamera();
  var sx = p.x - cam;
  var sy = Renderer.depthToScreenY(p.y);
  var sc = Renderer.depthToScale(p.y) * (p.type.scale || 1);
  drawShadow(sx, sy, 14 * sc);

  var tint = p.hitFlash > 0 ? '#ffffff' : null;
  var ox = (p.atkT > 0) ? p.facing * Math.sin((1 - p.atkT) * Math.PI) * 6 : 0;

  var parts = null;
  if (typeof Sprites !== 'undefined' && Sprites && typeof Sprites[p.type.sprite] === 'function') {
    parts = Sprites[p.type.sprite](p.walkFrame);
  }
  if (parts) {
    Renderer.drawBlocky(sx + ox, sy, sc, parts, p.facing < 0, p.y, tint);
  } else {
    _drawPetFallback(sx + ox, sy, sc, p.type.sprite, p.facing < 0, p.y, tint);
  }

  // friendly marker (blue diamond above head)
  ctx.fillStyle = '#7fdfff';
  ctx.fillRect(sx - 3, sy - (p.type.headH * sc) - 14, 6, 3);
  ctx.fillRect(sx - 1, sy - (p.type.headH * sc) - 18, 2, 4);

  // health bar (after taking damage)
  if (p.hp < p.hpMax) {
    var bw = 28 * sc, bh = 3;
    var bx = sx - bw / 2;
    var by = sy - (p.type.headH * sc);
    ctx.fillStyle = '#000'; ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = '#7fdfff';
    ctx.fillRect(bx, by, bw * clamp(p.hp / p.hpMax, 0, 1), bh);
  }
}

function _drawPetFallback(sx, sy, sc, spriteKey, flip, depth, tint) {
  var pal = PAL[spriteKey];
  if (!pal) {
    ctx.fillStyle = tint || '#55cc55';
    ctx.fillRect(sx - 3 * sc, sy - 20 * sc, 6 * sc, 20 * sc);
    return;
  }
  var k = Renderer.depthShade(depth);
  function c(hex) { return tint || Renderer.shade(hex, k); }
  var T = CFG.TILE * sc;

  if (spriteKey === 'wolf') {
    ctx.fillStyle = c(pal.fur);
    ctx.fillRect(sx - 2.5 * T, sy - 4 * T, 5 * T, 3 * T);
    ctx.fillRect(sx + (flip ? -3.5 : 1) * T, sy - 5 * T, 2.5 * T, 2 * T);
    ctx.fillStyle = c(pal.nose);
    ctx.fillRect(sx + (flip ? -3.5 : 3) * T, sy - 4.5 * T, 0.6 * T, 0.6 * T);
    ctx.fillStyle = c(pal.eye);
    ctx.fillRect(sx + (flip ? -2.5 : 2) * T, sy - 4.8 * T, 0.5 * T, 0.5 * T);
    ctx.fillStyle = c(pal.furDk);
    ctx.fillRect(sx - 2 * T, sy - 1 * T, 0.8 * T, 1 * T);
    ctx.fillRect(sx + 1.2 * T, sy - 1 * T, 0.8 * T, 1 * T);
    ctx.fillStyle = c(pal.paw);
    ctx.fillRect(sx - 2 * T, sy, 0.8 * T, 0.4 * T);
    ctx.fillRect(sx + 1.2 * T, sy, 0.8 * T, 0.4 * T);
  } else if (spriteKey === 'snowGolem') {
    ctx.fillStyle = c(pal.snow);
    ctx.fillRect(sx - 2 * T, sy - 3 * T, 4 * T, 3 * T);
    ctx.fillRect(sx - 1.5 * T, sy - 6 * T, 3 * T, 3 * T);
    ctx.fillStyle = c(pal.pumpkin);
    ctx.fillRect(sx - 1.5 * T, sy - 8 * T, 3 * T, 2.5 * T);
    ctx.fillStyle = c(pal.eye);
    ctx.fillRect(sx - 0.8 * T, sy - 7.3 * T, 0.6 * T, 0.6 * T);
    ctx.fillRect(sx + 0.3 * T, sy - 7.3 * T, 0.6 * T, 0.6 * T);
    ctx.fillStyle = c(pal.stick);
    ctx.fillRect(sx - 3 * T, sy - 5.5 * T, 1.5 * T, 0.4 * T);
    ctx.fillRect(sx + 1.5 * T, sy - 5.5 * T, 1.5 * T, 0.4 * T);
  } else if (spriteKey === 'ironGolem') {
    ctx.fillStyle = c(pal.iron || pal.body);
    ctx.fillRect(sx - 3 * T, sy - 8 * T, 6 * T, 6 * T);
    ctx.fillStyle = c(pal.head || pal.ironMid);
    ctx.fillRect(sx - 2 * T, sy - 11 * T, 4 * T, 3 * T);
    ctx.fillStyle = c(pal.eye);
    ctx.fillRect(sx - 1 * T, sy - 10 * T, 0.6 * T, 0.6 * T);
    ctx.fillRect(sx + 0.5 * T, sy - 10 * T, 0.6 * T, 0.6 * T);
    ctx.fillStyle = c(pal.ironDk || pal.bodyDk);
    ctx.fillRect(sx - 2 * T, sy - 2 * T, 1.5 * T, 2 * T);
    ctx.fillRect(sx + 0.5 * T, sy - 2 * T, 1.5 * T, 2 * T);
    ctx.fillStyle = c(pal.vine);
    ctx.fillRect(sx - 3 * T, sy - 6 * T, 0.6 * T, 3 * T);
  } else {
    var mainCol = pal.body || pal.bone || '#888';
    ctx.fillStyle = c(mainCol);
    ctx.fillRect(sx - 2.5 * T, sy - 6 * T, 5 * T, 6 * T);
    if (pal.eye) {
      ctx.fillStyle = c(pal.eye);
      ctx.fillRect(sx - 1 * T, sy - 5 * T, 0.6 * T, 0.6 * T);
      ctx.fillRect(sx + 0.5 * T, sy - 5 * T, 0.6 * T, 0.6 * T);
    }
  }
}

// ════════════════════════════════════════════════════════════
// HUD
// ════════════════════════════════════════════════════════════

function drawHUD() {
  var x = 16, y = 14;
  ctx.font = 'bold 14px "SFMono-Regular","Courier New",monospace';
  ctx.textAlign = 'left';
  var _charName = '\u53F2\u8482\u592B STEVE';
  for (var _ci = 0; _ci < CHARACTERS.length; _ci++) {
    if (CHARACTERS[_ci].key === Player.character) { _charName = CHARACTERS[_ci].name; break; }
  }
  shadowText(_charName, x, y + 2, '#ffffff');
  shadowText('Lv.' + Player.level, x + 130, y + 2, '#ffd866');

  // hearts (10 hearts, each = maxHP/10)
  var heartCount = 10;
  var hpPerHalf = Player.hpMax / (heartCount * 2);
  var fullHearts = Math.floor(Player.hp / (hpPerHalf * 2));
  var hasHalf = (Player.hp - fullHearts * hpPerHalf * 2) >= hpPerHalf;
  var heartY = y + 14;
  for (var i = 0; i < heartCount; i++) {
    var hx = x + i * 16;
    drawHeart(hx, heartY, i < fullHearts ? 'full' : (i === fullHearts && hasHalf ? 'half' : 'empty'));
  }
  ctx.font = 'bold 11px "SFMono-Regular","Courier New",monospace';
  shadowText((Player.hp | 0) + ' / ' + Player.hpMax, x + heartCount * 16 + 4, heartY + 11, '#ddd');

  var w = 240;
  var barH = 14;
  var barBorderH = barH + 4;

  // energy bar (purple)
  var ey0 = heartY + 24;
  ctx.fillStyle = '#000'; ctx.fillRect(x - 2, ey0 - 2, w + 4, barBorderH);
  ctx.fillStyle = '#1a0e2a'; ctx.fillRect(x, ey0, w, barH);
  var eg = ctx.createLinearGradient(x, ey0, x, ey0 + barH);
  eg.addColorStop(0, '#ff6bff'); eg.addColorStop(1, '#8038c0');
  ctx.fillStyle = eg;
  ctx.fillRect(x, ey0, w * (Player.energy / CFG.ULT_MAX), barH);
  ctx.font = 'bold 10px "SFMono-Regular","Courier New",monospace';
  if (Player.energy >= CFG.ULT_MAX) {
    shadowText('\u2605 E \u91CA\u653E\u5927\u62DB \u2605', x + 8, ey0 + 11, '#ffd866');
  } else {
    shadowText('ENERGY ' + (Player.energy | 0) + '/' + CFG.ULT_MAX, x + 8, ey0 + 11, '#bbb');
  }

  // XP bar
  var xy0 = ey0 + barBorderH + 4;
  ctx.fillStyle = '#000'; ctx.fillRect(x - 2, xy0 - 2, w + 4, barBorderH);
  ctx.fillStyle = '#0e2a1a'; ctx.fillRect(x, xy0, w, barH);
  ctx.fillStyle = '#7fff7f';
  ctx.fillRect(x, xy0, w * (Player.xp / Player.xpToNext), barH);
  ctx.font = 'bold 10px "SFMono-Regular","Courier New",monospace';
  shadowText('XP ' + Player.xp + '/' + Player.xpToNext, x + 8, xy0 + 11, '#aaffaa');

  // lives
  var livesY = xy0 + barBorderH + 10;
  ctx.font = 'bold 13px "SFMono-Regular","Courier New",monospace';
  shadowText('\u547D \u00D7 ' + Player.lives, x, livesY, '#ffaaff');

  // weapon slots (4 slots)
  var slotY = livesY + 14;
  var wKeys = ['sword', 'axe', 'spear', 'bow'];
  for (var wi = 0; wi < wKeys.length; wi++) {
    var wk = wKeys[wi];
    var wsx = x + wi * 42;
    var owned = Player.inventory[wk];
    var active = Player.weapon === wk;
    ctx.fillStyle = active ? '#ffd866' : (owned ? '#444' : '#1a1a1a');
    ctx.fillRect(wsx, slotY, 38, 28);
    ctx.fillStyle = '#000';
    ctx.fillRect(wsx + 1, slotY + 1, 36, 26);
    if (owned) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(wsx + 1, slotY + 1, 36, 26);
      ctx.clip();
      if (_hasSpriteFn('weaponIcon')) {
        var wParts = Sprites.weaponIcon(wk);
        Renderer.drawBlocky(wsx + 19, slotY + 26, 0.45, wParts, false, 0, null);
      } else {
        ctx.fillStyle = WEAPONS[wk].color;
        ctx.fillRect(wsx + 16, slotY + 6, 6, 18);
      }
      ctx.restore();
      var tier = Player.weaponTiers[wk] || 0;
      if (tier > 0 && WEAPON_TIERS[tier].color) {
        ctx.fillStyle = WEAPON_TIERS[tier].color;
        ctx.fillRect(wsx + 30, slotY + 3, 5, 5);
      }
    }
    ctx.font = 'bold 10px "SFMono-Regular","Courier New",monospace';
    shadowText(String(wi + 1), wsx + 3, slotY + 11, owned ? '#fff' : '#666');
  }

  // armor indicator
  if (Player.armor) {
    var aa = ARMORS[Player.armor];
    ctx.fillStyle = aa.color;
    ctx.fillRect(x + 180, slotY + 6, 18, 16);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 10px "SFMono-Regular","Courier New",monospace';
    shadowText(aa.name, x + 204, slotY + 18, '#fff');
  }

  // pet panel (below weapon slots)
  var pets = Pets.list().filter(function(p) { return !p._dead; });
  if (pets.length > 0) {
    var py = slotY + 48;
    ctx.font = 'bold 10px "SFMono-Regular","Courier New",monospace';
    shadowText('\u4F19\u4F34', x, py, '#7fdfff');
    for (var pi = 0; pi < pets.length; pi++) {
      var pet = pets[pi];
      var pxBox = x + 28 + pi * 78;
      ctx.fillStyle = '#7fdfff'; ctx.fillRect(pxBox - 2, py + 6, 24, 20);
      ctx.fillStyle = '#000';    ctx.fillRect(pxBox - 1, py + 7, 22, 18);
      var petParts = null;
      if (typeof Sprites !== 'undefined' && Sprites && typeof Sprites[pet.type.sprite] === 'function') {
        petParts = Sprites[pet.type.sprite](0);
      }
      if (petParts) {
        Renderer.drawBlocky(pxBox + 10, py + 25, 0.45, petParts, false, 0, null);
      } else {
        ctx.fillStyle = PAL[pet.type.sprite] ? (PAL[pet.type.sprite].body || PAL[pet.type.sprite].fur || PAL[pet.type.sprite].snow || '#7fdfff') : '#7fdfff';
        ctx.fillRect(pxBox + 4, py + 12, 12, 14);
      }
      shadowText(pet.type.name, pxBox + 28, py + 14, '#fff');
      var bw = 44, bh = 4;
      ctx.fillStyle = '#000'; ctx.fillRect(pxBox + 28, py + 18, bw, bh);
      ctx.fillStyle = '#7fdfff';
      ctx.fillRect(pxBox + 28, py + 18, bw * clamp(pet.hp / pet.hpMax, 0, 1), bh);
    }
  }

  // top-right: score / kills / stage
  ctx.textAlign = 'right';
  ctx.font = 'bold 22px "SFMono-Regular","Courier New",monospace';
  shadowText('' + Player.score, CFG.W - 16, 30, '#ffd866');
  ctx.font = 'bold 11px "SFMono-Regular","Courier New",monospace';
  shadowText('SCORE', CFG.W - 16, 42, '#bbb');
  shadowText('KILLS ' + Player.kills, CFG.W - 16, 58, '#fff');

  // combo display
  if (Player.combo >= 2) {
    var comboColor = Player.combo >= 5 ? '#ff6bff' : (Player.combo >= 3 ? '#ffd866' : '#88ff88');
    ctx.font = 'bold 20px "SFMono-Regular","Courier New",monospace';
    shadowText(Player.combo + 'x COMBO', CFG.W - 16, 100, comboColor);
  }

  var stg = STAGES[Stage.current];
  shadowText('STAGE ' + (Stage.current + 1) + '/' + STAGES.length + '  ' + stg.name, CFG.W - 16, 72, '#7fdfff');
  if (!Stage.bossSpawned) {
    shadowText('\u51FB\u6740 ' + Stage.kills + '/' + stg.killGoal + ' \u89E6\u53D1 BOSS', CFG.W - 16, 86, '#ffaaff');
  } else {
    shadowText('\u26A0 BOSS \u51FA\u73B0', CFG.W - 16, 86, '#ff5555');
  }
  ctx.textAlign = 'left';

  // boss bar
  for (var bi = 0; bi < Enemies.list().length; bi++) {
    var be = Enemies.list()[bi];
    if (be._dead || !be.isBoss) continue;
    drawBossBar(be);
    break;
  }

  // charge bar (above player head)
  if (Player.alive && !Player.ultActive) {
    var psx = Player.screenX();
    var psy = Player.screenY();
    var cw = 34;
    var w2 = WEAPONS[Player.weapon];
    var charge = clamp(1 - Player.atkCD / w2.cd, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(psx - cw / 2 - 1, psy - 93, cw + 2, 5);
    var barColor = '#888';
    if (charge >= 0.999) barColor = '#ffd866';
    else if (charge >= 0.6) barColor = '#9bd47c';
    else barColor = '#aa6655';
    ctx.fillStyle = barColor;
    ctx.fillRect(psx - cw / 2, psy - 92, cw * charge, 3);
    if (charge >= 0.999) {
      var chPulse = (Math.sin(performance.now() * 0.012) + 1) * 0.5;
      ctx.strokeStyle = 'rgba(255,216,102,' + (0.4 + chPulse * 0.5) + ')';
      ctx.lineWidth = 1;
      ctx.strokeRect(psx - cw / 2 - 1, psy - 93, cw + 2, 5);
    }
  }

  // sprint indicator
  if (Player.alive && Player.sprinting) {
    var spsx = Player.screenX();
    var spsy = Player.screenY();
    ctx.font = 'bold 9px "SFMono-Regular","Courier New",monospace';
    ctx.textAlign = 'center';
    shadowText('SPRINT', spsx, spsy - 100, '#88ff88');
    ctx.textAlign = 'left';
  }

  drawWeaponStrip();
}

function drawWeaponStrip() {
  var tier = Player.weaponTiers[Player.weapon] || 0;
  var tCfg = WEAPON_TIERS[tier];
  var wEnch = Player.weaponEnchants[Player.weapon] || [];
  var w = WEAPONS[Player.weapon];
  var wKeys = ['sword', 'axe', 'spear', 'bow'];
  var y0 = CFG.H - 18;
  var bx = 8;
  ctx.font = 'bold 12px "SFMono-Regular","Courier New",monospace';
  ctx.textAlign = 'left';
  var name = w.name + (tier > 0 ? ' [' + tCfg.name + ']' : '') + '  \u00B7  ' + wEnch.length + '/3 \u9644\u9B54';
  shadowText(name, bx, y0, tCfg.color || '#ffd866');
  var txtW = ctx.measureText ? ctx.measureText(name).width : name.length * 7;
  var sx = bx + txtW + 10;
  for (var i = 0; i < 4; i++) {
    var k = wKeys[i];
    var own = Player.inventory[k];
    var cur = Player.weapon === k;
    shadowText((i + 1) + (own ? WEAPONS[k].name.charAt(0) : '_'), sx + i * 56, y0, own ? (cur ? '#ffd866' : '#fff') : '#666');
  }
  if (Player.pendingEnchant) {
    var ex = sx + 4 * 56;
    shadowText('  \u6309 T \u9644\u9B54: ' + Player.pendingEnchant.ench.name, ex, y0, Player.pendingEnchant.ench.color);
  }
  shadowText('[I] \u7269\u54C1\u680F', CFG.W - 80, y0, '#7fdfff');
  ctx.textAlign = 'left';
}

// ════════════════════════════════════════════════════════════
// BOSS BAR — 与主角同款红心显示（满/半/空，复用 drawHeart）
// ════════════════════════════════════════════════════════════

function drawBossBar(e) {
  // 10 颗红心（每颗 = 1/10 满血，含半颗）—— 与主角血条同款
  var heartCount = 10;
  var hpPerHalf = e.hpMax / (heartCount * 2);
  var fullHearts = Math.floor(e.hp / (hpPerHalf * 2));
  var hasHalf = (e.hp - fullHearts * hpPerHalf * 2) >= hpPerHalf;
  if (e.hp > 0 && fullHearts === 0 && !hasHalf) hasHalf = true; // 残血至少显示半颗

  // BOSS 用稍大一号的红心（×2 缩放），与主角的小红心做出层级区分
  var scale = 2;
  var heartW = 13 * scale + 2;   // 单颗占位（含间隙）
  var totalW = heartCount * heartW;
  var hx0 = (CFG.W - totalW) / 2;
  var hy0 = CFG.H - 56;

  // 半透明衬底，确保红心在亮场景里清晰
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(hx0 - 14, hy0 - 22, totalW + 28, 22 + 10 * scale + 10);
  ctx.fillStyle = 'rgba(120,0,0,0.18)';
  ctx.fillRect(hx0 - 14, hy0 - 22, totalW + 28, 4);

  // BOSS 名称
  ctx.font = 'bold 13px "SFMono-Regular","Courier New",monospace';
  ctx.textAlign = 'center';
  shadowText(e.type.displayName || 'BOSS', CFG.W / 2, hy0 - 6, '#ff8888');
  ctx.textAlign = 'left';

  // 画 10 颗红心 —— 复用主角的 drawHeart（确保完全同款）
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (var i = 0; i < heartCount; i++) {
    var mode = 'empty';
    if (i < fullHearts) mode = 'full';
    else if (i === fullHearts && hasHalf) mode = 'half';
    // 用 setTransform 缩放定位，使 drawHeart 在 (0,0) 处绘制的 13x10 像素艺术放大到 (hx, hy0) 处
    var hx = hx0 + i * heartW;
    ctx.setTransform(scale, 0, 0, scale, hx, hy0);
    drawHeart(0, 0, mode);
  }
  ctx.restore();
}

// ════════════════════════════════════════════════════════════
// WEAPON INFO OVERLAY
// ════════════════════════════════════════════════════════════

function drawWeaponInfo() {
  var tier = Player.weaponTiers[Player.weapon] || 0;
  var tCfg = WEAPON_TIERS[tier];
  var wEnch = Player.weaponEnchants[Player.weapon] || [];
  var y0 = CFG.H - 60;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(8, y0, 280, 52);
  ctx.font = 'bold 14px "SFMono-Regular","Courier New",monospace';
  ctx.textAlign = 'left';
  shadowText(WEAPONS[Player.weapon].name + (tier > 0 ? ' [' + tCfg.name + ']' : ''), 14, y0 + 16, tCfg.color || '#ffd866');
  var ex = 14, ey = y0 + 30;
  for (var i = 0; i < wEnch.length; i++) {
    var enc = ENCHANTMENTS[wEnch[i]];
    if (!enc) continue;
    ctx.fillStyle = enc.color;
    ctx.fillRect(ex, ey - 9, 4, 12);
    ex += 6;
    shadowText(enc.name, ex, ey, enc.color);
    ex += enc.name.length * 7 + 8;
  }
  if (Player.pendingEnchant) {
    shadowText('\u6309 T \u9644\u9B54: ' + WEAPONS[Player.weapon].name + ' \u2190 ' + Player.pendingEnchant.ench.name, 14, y0 + 50, Player.pendingEnchant.ench.color);
  }
}

// ════════════════════════════════════════════════════════════
// INVENTORY PANEL (Tab / I)
// ════════════════════════════════════════════════════════════

function drawInventoryPanel() {
  var P = panelRect();
  // backdrop
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  // panel
  ctx.fillStyle = 'rgba(20,16,30,0.96)';
  ctx.fillRect(P.x, P.y, P.w, P.h);
  ctx.strokeStyle = '#7fdfff';
  ctx.lineWidth = 2;
  ctx.strokeRect(P.x, P.y, P.w, P.h);
  // title
  ctx.fillStyle = '#7fdfff';
  ctx.font = 'bold 16px "SFMono-Regular","Courier New",monospace';
  ctx.textAlign = 'left';
  shadowText('\u7269\u54C1\u680F  (I \u5207\u6362 / Esc \u5173\u95ED)', P.x + 12, P.y + 24, '#7fdfff');

  // tabs
  var tabLabels = ['\u88C5\u5907', '\u7269\u54C1', '\u4F19\u4F34'];
  var tabY = P.y + 36, tabH = 26;
  var tabW = (P.w - 24) / 3;
  for (var i = 0; i < 3; i++) {
    var tx = P.x + 12 + i * tabW;
    var active = (i === UI.tab);
    ctx.fillStyle = active ? '#3a5a7a' : '#1a1a26';
    ctx.fillRect(tx, tabY, tabW - 4, tabH);
    ctx.strokeStyle = active ? '#ffd866' : '#444';
    ctx.lineWidth = 1;
    ctx.strokeRect(tx, tabY, tabW - 4, tabH);
    ctx.fillStyle = active ? '#ffd866' : '#888';
    ctx.font = 'bold 14px "SFMono-Regular","Courier New",monospace';
    ctx.textAlign = 'center';
    shadowText(tabLabels[i], tx + (tabW - 4) / 2, tabY + 18, active ? '#ffd866' : '#aaa');
  }
  ctx.textAlign = 'left';

  if (UI.tab === 0) drawPanelEquipment(P);
  else if (UI.tab === 1) drawPanelItems(P);
  else drawPanelPets(P);
}

function drawPanelEquipment(P) {
  var x0 = P.x + 12, y0 = P.y + 76;
  var wKeys = ['sword', 'axe', 'spear', 'bow'];
  var cellW = 80, cellH = 90, gap = 6;
  ctx.font = 'bold 11px "SFMono-Regular","Courier New",monospace';

  // 4 weapon slots
  for (var i = 0; i < 4; i++) {
    var k = wKeys[i];
    var cx = x0 + i * (cellW + gap);
    var owned = Player.inventory[k];
    var active = Player.weapon === k;
    var tier = Player.weaponTiers[k] || 0;
    var tCfg = WEAPON_TIERS[tier];

    ctx.fillStyle = active ? '#3a4a3a' : (owned ? '#2a2a36' : '#1a1a22');
    ctx.fillRect(cx, y0, cellW, cellH);
    ctx.strokeStyle = active ? '#ffd866' : (owned ? '#5a5a6a' : '#333');
    ctx.lineWidth = active ? 2 : 1;
    ctx.strokeRect(cx, y0, cellW, cellH);

    if (owned) {
      // weapon icon
      if (_hasSpriteFn('weaponIcon')) {
        var wParts = Sprites.weaponIcon(k);
        Renderer.drawBlocky(cx + cellW / 2, y0 + 38, 1.0, wParts, false, 0, null);
      } else {
        ctx.fillStyle = WEAPONS[k].color;
        ctx.fillRect(cx + cellW / 2 - 4, y0 + 10, 8, 42);
      }
      ctx.textAlign = 'center';
      shadowText(WEAPONS[k].name, cx + cellW / 2, y0 + 70, '#fff');
      if (tier > 0) {
        shadowText('[' + tCfg.name + ']', cx + cellW / 2, y0 + 84, tCfg.color);
      } else {
        shadowText('[\u57FA\u7840]', cx + cellW / 2, y0 + 84, '#888');
      }
      var ne = (Player.weaponEnchants[k] || []).length;
      if (ne > 0) {
        for (var ei = 0; ei < ne; ei++) {
          ctx.fillStyle = ENCHANTMENTS[Player.weaponEnchants[k][ei]].color;
          ctx.fillRect(cx + 6 + ei * 6, y0 + 5, 4, 4);
        }
      }
    } else {
      ctx.textAlign = 'center';
      shadowText('???', cx + cellW / 2, y0 + 50, '#555');
    }
    ctx.textAlign = 'left';
  }

  // upgrade path
  var pathY = y0 + cellH + 20;
  var pathH = 56;
  var pX = x0, pW = P.w - 24;
  ctx.fillStyle = '#10101a';
  ctx.fillRect(pX, pathY, pW, pathH);
  ctx.strokeStyle = '#3a3a4a';
  ctx.strokeRect(pX, pathY, pW, pathH);

  var curKey = Player.weapon;
  var curTier = Player.weaponTiers[curKey] || 0;
  var nodeR = 12, nodeGap = (pW - 24) / 4;
  for (var t = 0; t <= 4; t++) {
    var nx = pX + 12 + t * nodeGap;
    var ny = pathY + pathH / 2;
    var tierCfg = WEAPON_TIERS[t];
    var reached = (t <= curTier);
    var cur = (t === curTier);
    if (t > 0) {
      var px = pX + 12 + (t - 1) * nodeGap;
      ctx.strokeStyle = reached ? tierCfg.color : '#333';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + nodeR, ny);
      ctx.lineTo(nx - nodeR, ny);
      ctx.stroke();
    }
    ctx.fillStyle = reached ? tierCfg.color : '#222';
    ctx.beginPath(); ctx.arc(nx, ny, nodeR, 0, Math.PI * 2); ctx.fill();
    if (cur) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(nx, ny, nodeR + 3, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = reached ? '#000' : '#555';
    ctx.font = 'bold 9px "SFMono-Regular","Courier New",monospace';
    ctx.textAlign = 'center';
    shadowText(t === 0 ? '\u57FA' : tierCfg.name, nx, ny + 3, reached ? '#000' : '#777');
  }
  ctx.font = 'bold 11px "SFMono-Regular","Courier New",monospace';
  ctx.textAlign = 'left';

  var target = curTier + 1;
  if (target <= 4) {
    var req = UPGRADE_REQ[target];
    var have = (Player.ingots[req.ingot] || 0);
    var haveStone = (Player.stones[UPGRADE_STONE_KEY_BY_TIER[target]] || 0);
    var ok = Player.canUpgradeWeapon(curKey, target);
    var extra = '';
    if (req.extra) {
      for (var ek in req.extra) {
        var eh = Player.ingots[ek] || 0;
        extra += '  ' + INGOTS[ek].name + ' ' + eh + '/' + req.extra[ek];
      }
    }
    var txt = WEAPONS[curKey].name + ' \u5347 ' + WEAPON_TIERS[target].name +
      '   \u9700: ' + UPGRADE_STONES[UPGRADE_STONE_KEY_BY_TIER[target]].name + ' ' + haveStone + '/1' +
      '   ' + INGOTS[req.ingot].name + ' ' + have + '/' + req.count + extra;
    shadowText(txt, x0, pathY + pathH + 18, ok ? '#7fff7f' : '#ff8866');
  } else {
    shadowText(WEAPONS[curKey].name + ' \u5DF2\u6EE1\u7EA7', x0, pathY + pathH + 18, '#ffd866');
  }

  // upgrade button
  var btnY = pathY + pathH + 28, btnH = 22;
  if (target <= 4) {
    var btnW = 120;
    ctx.fillStyle = Player.canUpgradeWeapon(curKey, target) ? '#3a6a3a' : '#3a3a3a';
    ctx.fillRect(x0, btnY, btnW, btnH);
    ctx.strokeStyle = '#7fff7f';
    ctx.lineWidth = 1;
    ctx.strokeRect(x0, btnY, btnW, btnH);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px "SFMono-Regular","Courier New",monospace';
    ctx.textAlign = 'center';
    shadowText('\u6309 Y \u5347\u7EA7 ' + WEAPONS[curKey].name, x0 + btnW / 2, btnY + 15, '#fff');
    ctx.textAlign = 'left';
  }

  // armor section
  var aY = btnY + 36;
  ctx.font = 'bold 12px "SFMono-Regular","Courier New",monospace';
  shadowText('\u62A4\u7532', x0, aY, '#7fff7f');
  var armTiers = ['leather', 'iron', 'diamond'];
  for (var ai = 0; ai < 3; ai++) {
    var ak = armTiers[ai];
    var arm = ARMORS[ak];
    var ax = x0 + ai * 110;
    var ay = aY + 8;
    var isCur = Player.armor === ak;
    ctx.fillStyle = isCur ? '#3a4a3a' : '#1a1a26';
    ctx.fillRect(ax, ay, 100, 50);
    ctx.strokeStyle = isCur ? '#7fff7f' : arm.color;
    ctx.lineWidth = 1;
    ctx.strokeRect(ax, ay, 100, 50);
    ctx.fillStyle = arm.color;
    ctx.fillRect(ax + 6, ay + 8, 14, 34);
    ctx.font = 'bold 11px "SFMono-Regular","Courier New",monospace';
    shadowText(arm.name, ax + 26, ay + 18, '#fff');
    shadowText('HP+' + arm.maxHpAdd + '  \u51CF\u4F24' + Math.round(arm.reduce * 100) + '%', ax + 26, ay + 36, '#aaa');
  }

  // enchantment section
  var eY = aY + 70;
  shadowText('\u5F53\u524D\u6B66\u5668\u9644\u9B54 (' + (Player.weaponEnchants[Player.weapon] || []).length + '/3)', x0, eY, '#c87ef0');
  var wEnch = Player.weaponEnchants[Player.weapon] || [];
  for (var eni = 0; eni < 3; eni++) {
    var enx = x0 + eni * 110, eny = eY + 8;
    var enchId = wEnch[eni];
    if (enchId && ENCHANTMENTS[enchId]) {
      var enc = ENCHANTMENTS[enchId];
      ctx.fillStyle = enc.color;
      ctx.fillRect(enx, eny, 100, 30);
      ctx.font = 'bold 10px "SFMono-Regular","Courier New",monospace';
      shadowText(enc.name, enx + 6, eny + 13, '#000');
      shadowText(enc.desc, enx + 6, eny + 26, '#222');
    } else {
      ctx.fillStyle = '#1a1a22';
      ctx.fillRect(enx, eny, 100, 30);
      ctx.strokeStyle = '#333';
      ctx.strokeRect(enx, eny, 100, 30);
      ctx.fillStyle = '#555';
      ctx.textAlign = 'center';
      shadowText('\u7A7A\u69FD', enx + 50, eny + 20, '#555');
      ctx.textAlign = 'left';
    }
  }
}

function drawPanelItems(P) {
  var x0 = P.x + 12, y0 = P.y + 76;
  ctx.font = 'bold 12px "SFMono-Regular","Courier New",monospace';

  // forge stones
  shadowText('\u953B\u9020\u77F3 (\u5347\u7EA7\u5377\u8F74)', x0, y0, '#ffd866');
  var stoneKeys = ['stone', 'iron', 'diamond', 'netherite'];
  for (var si = 0; si < 4; si++) {
    var sk = stoneKeys[si];
    var s = UPGRADE_STONES[sk];
    var n = Player.stones[sk] || 0;
    var stoneX = x0 + si * 86, stoneY = y0 + 8;
    ctx.fillStyle = '#1a1a22';
    ctx.fillRect(stoneX, stoneY, 80, 64);
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 1;
    ctx.strokeRect(stoneX, stoneY, 80, 64);
    if (_hasSpriteFn('upgrade')) {
      var sParts = Sprites.upgrade(sk);
      Renderer.drawBlocky(stoneX + 40, stoneY + 30, 0.9, sParts, false, 0, null);
    } else {
      ctx.fillStyle = s.color;
      ctx.fillRect(stoneX + 30, stoneY + 16, 20, 20);
    }
    shadowText(s.name, stoneX + 4, stoneY + 56, s.color);
    shadowText('\u00D7' + n, stoneX + 70, stoneY + 18, n > 0 ? '#fff' : '#666');
  }

  // ingots / materials
  var iY = y0 + 86;
  shadowText('\u952D / \u6750\u6599 (\u5347\u7EA7\u539F\u6599)', x0, iY, '#7fdfff');
  var ingotKeys = ['wood', 'cobble', 'iron', 'diamond', 'netherite'];
  for (var ii = 0; ii < 5; ii++) {
    var ik = ingotKeys[ii];
    var ing = INGOTS[ik];
    var cnt = Player.ingots[ik] || 0;
    var ingX = x0 + ii * 70, ingY = iY + 8;
    ctx.fillStyle = '#1a1a22';
    ctx.fillRect(ingX, ingY, 64, 60);
    ctx.strokeStyle = ing.color;
    ctx.strokeRect(ingX, ingY, 64, 60);
    if (_hasSpriteFn('ingot')) {
      var iParts = Sprites.ingot(ik);
      Renderer.drawBlocky(ingX + 32, ingY + 30, 0.8, iParts, false, 0, null);
    } else {
      ctx.fillStyle = ing.color;
      ctx.fillRect(ingX + 22, ingY + 16, 20, 20);
    }
    shadowText(ing.name, ingX + 4, ingY + 54, ing.color);
    shadowText('\u00D7' + cnt, ingX + 56, ingY + 16, cnt > 0 ? '#fff' : '#666');
  }

  // upgrade path reference
  var rY = iY + 86;
  shadowText('\u6B66\u5668\u5347\u7EA7\u8DEF\u5F84 (\u6309 Y \u7ED9\u5F53\u524D\u6B66\u5668\u5347\u7EA7)', x0, rY, '#ffd866');
  ctx.font = 'bold 10px "SFMono-Regular","Courier New",monospace';
  for (var rt = 1; rt <= 4; rt++) {
    var req = UPGRADE_REQ[rt];
    var hIngot = Player.ingots[req.ingot] || 0;
    var hStone = Player.stones[UPGRADE_STONE_KEY_BY_TIER[rt]] || 0;
    var extraStr = '';
    if (req.extra) {
      for (var rek in req.extra) {
        extraStr += ' + ' + INGOTS[rek].name + ' ' + (Player.ingots[rek] || 0) + '/' + req.extra[rek];
      }
    }
    var lineTxt = WEAPON_TIERS[rt].name + '  \u00B7  ' + UPGRADE_STONES[UPGRADE_STONE_KEY_BY_TIER[rt]].name + ' ' + hStone + '/1' +
                  '  +  ' + INGOTS[req.ingot].name + ' ' + hIngot + '/' + req.count + extraStr;
    var canDo = (hStone >= 1 && hIngot >= req.count);
    shadowText(lineTxt, x0 + 4, rY + 14 + (rt - 1) * 14, canDo ? '#7fff7f' : '#888');
  }

  // enchantment guide
  var enchY = rY + 80;
  shadowText('\u9644\u9B54\u56FE\u9274', x0, enchY, '#c87ef0');
  ctx.font = 'bold 9px "SFMono-Regular","Courier New",monospace';
  var enchIds = Object.keys(ENCHANTMENTS);
  for (var eni = 0; eni < enchIds.length; eni++) {
    var eid = enchIds[eni];
    var enc = ENCHANTMENTS[eid];
    var enx = x0 + (eni % 2) * 175, eny = enchY + 10 + Math.floor(eni / 2) * 14;
    shadowText(enc.name + '  ' + enc.desc, enx, eny, enc.color);
  }
}

function drawPanelPets(P) {
  var x0 = P.x + 12, y0 = P.y + 76;
  ctx.font = 'bold 12px "SFMono-Regular","Courier New",monospace';
  var pets = Pets.list().filter(function(p) { return !p._dead; });
  if (pets.length === 0) {
    shadowText('\u5C1A\u672A\u53EC\u5524\u4EFB\u4F55\u4F19\u4F34\u3002', x0, y0 + 12, '#888');
    shadowText('\u51FB\u8D25\u5173\u5361 BOSS \u53EF\u53EC\u5524\u4E00\u53EA\u4F19\u4F34:', x0, y0 + 30, '#aaa');
    ctx.font = 'bold 10px "SFMono-Regular","Courier New",monospace';
    var lines = [
      '\u7B2C 1 \u5173 BOSS \u2192 \u94C1\u50C0\u5121',
      '\u7B2C 2 \u5173 BOSS \u2192 \u72FC',
      '\u7B2C 3 \u5173 BOSS \u2192 \u96EA\u50C0\u5121',
      '\u7B2C 4 \u5173 BOSS \u2192 \u51CB\u96F6\u9AB7\u9AC5',
      '\u7B2C 5 \u5173 BOSS \u2192 \u672B\u5F71\u87A8',
    ];
    for (var li = 0; li < lines.length; li++) shadowText(lines[li], x0 + 4, y0 + 50 + li * 14, '#7fdfff');

    // pet types reference
    var refY = y0 + 130;
    shadowText('\u5BA0\u7269\u7C7B\u578B\u53C2\u8003', x0, refY, '#ffd866');
    ctx.font = 'bold 10px "SFMono-Regular","Courier New",monospace';
    var petKeys = Object.keys(PET_TYPES);
    for (var pki = 0; pki < petKeys.length && (refY + 16 + pki * 14) < P.y + P.h - 16; pki++) {
      var pt = PET_TYPES[petKeys[pki]];
      shadowText(pt.name + ' - ATK ' + pt.damage + ' / HP ' + pt.hp + ' / ' + pt.kind, x0 + 4, refY + 16 + pki * 14, '#aaa');
    }
    return;
  }

  for (var pi = 0; pi < pets.length; pi++) {
    var pet = pets[pi];
    var petY = y0 + pi * 70;
    ctx.fillStyle = '#1a1a26';
    ctx.fillRect(x0, petY, P.w - 24, 60);
    ctx.strokeStyle = '#7fdfff';
    ctx.strokeRect(x0, petY, P.w - 24, 60);
    // avatar
    var petParts = null;
    if (typeof Sprites !== 'undefined' && Sprites && typeof Sprites[pet.type.sprite] === 'function') {
      petParts = Sprites[pet.type.sprite](0);
    }
    if (petParts) {
      Renderer.drawBlocky(x0 + 30, petY + 30, 0.6, petParts, false, 0, null);
    } else {
      var petPal = PAL[pet.type.sprite];
      ctx.fillStyle = petPal ? (petPal.body || petPal.fur || petPal.snow || petPal.iron || '#7fdfff') : '#7fdfff';
      ctx.fillRect(x0 + 16, petY + 14, 24, 32);
    }
    shadowText(pet.type.name, x0 + 60, petY + 18, '#fff');
    shadowText((pet.type.kind === 'ranged' ? 'Ranged' : 'Melee') + '  ATK ' + pet.type.damage, x0 + 60, petY + 34, '#aaa');
    var bw = 200, bh = 8;
    ctx.fillStyle = '#000';
    ctx.fillRect(x0 + 60, petY + 42, bw, bh);
    ctx.fillStyle = '#7fdfff';
    ctx.fillRect(x0 + 60, petY + 42, bw * clamp(pet.hp / pet.hpMax, 0, 1), bh);
    shadowText((pet.hp | 0) + ' / ' + pet.hpMax, x0 + 60 + bw + 8, petY + 50, '#7fdfff');
  }
}

// ════════════════════════════════════════════════════════════
// OVERLAY SCREENS
// ════════════════════════════════════════════════════════════

function drawIntroBanner() {
  var stg = STAGES[Stage.current];
  var a = Math.min(1, Stage.introT > 1.5 ? (3 - Stage.introT) / 1.5 : Stage.introT / 1.5);
  ctx.fillStyle = 'rgba(0,0,0,' + (a * 0.55) + ')';
  ctx.fillRect(0, CFG.H / 2 - 60, CFG.W, 120);
  ctx.globalAlpha = a;
  ctx.font = 'bold 48px "SFMono-Regular","Courier New",monospace';
  ctx.textAlign = 'center';
  shadowText('STAGE ' + (Stage.current + 1), CFG.W / 2, CFG.H / 2 - 10, '#ffd866');
  ctx.font = 'bold 20px "SFMono-Regular","Courier New",monospace';
  shadowText(stg.subtitle, CFG.W / 2, CFG.H / 2 + 22, '#fff');
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}

function drawClearedBanner() {
  var a = Math.min(1, Stage.clearedT / 1.5);
  ctx.fillStyle = 'rgba(20,30,10,' + (a * 0.55) + ')';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.globalAlpha = a;
  ctx.font = 'bold 56px "SFMono-Regular","Courier New",monospace';
  ctx.textAlign = 'center';
  shadowText(Stage.finished ? 'FINAL VICTORY!' : 'STAGE ' + (Stage.current + 1) + ' CLEARED',
             CFG.W / 2, CFG.H / 2, '#7fff7f');
  ctx.font = 'bold 16px "SFMono-Regular","Courier New",monospace';
  if (!Stage.finished) {
    shadowText('\u5373\u5C06\u8FDB\u5165\u4E0B\u4E00\u5173...', CFG.W / 2, CFG.H / 2 + 36, '#fff');
  }
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}

function drawContinueOverlay() {
  ctx.fillStyle = 'rgba(20,0,0,0.65)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.font = 'bold 56px "SFMono-Regular","Courier New",monospace';
  ctx.textAlign = 'center';
  shadowText('YOU DIED', CFG.W / 2, CFG.H / 2 - 50, '#ff5555');
  ctx.font = 'bold 22px "SFMono-Regular","Courier New",monospace';
  shadowText('\u5269\u4F59\u547D\u6570 \u00D7 ' + Player.lives, CFG.W / 2, CFG.H / 2 - 10, '#ffe066');
  ctx.font = 'bold 18px "SFMono-Regular","Courier New",monospace';
  shadowText('\u6309 R \u7EED\u547D\u7EE7\u7EED', CFG.W / 2, CFG.H / 2 + 24, '#fff');
  shadowText('\u5F53\u524D\u8FDB\u5EA6\uFF1A\u7B2C ' + (Stage.current + 1) + ' \u5173 \u00B7 \u51FB\u6740 ' + Stage.kills + '/' + STAGES[Stage.current].killGoal,
             CFG.W / 2, CFG.H / 2 + 50, '#aaccff');
  ctx.textAlign = 'left';
}

function drawGameOverOverlay() {
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.font = 'bold 64px "SFMono-Regular","Courier New",monospace';
  ctx.textAlign = 'center';
  shadowText('GAME OVER', CFG.W / 2, CFG.H / 2 - 40, '#ff3333');
  ctx.font = 'bold 18px "SFMono-Regular","Courier New",monospace';
  shadowText('\u6700\u7EC8\u5206\u6570 ' + Player.score + '  \u00B7  \u51FB\u6740 ' + Player.kills + '  \u00B7  Lv.' + Player.level,
             CFG.W / 2, CFG.H / 2 + 4, '#ffe066');
  shadowText('\u62B5\u8FBE\uFF1A\u7B2C ' + (Stage.current + 1) + ' \u5173', CFG.W / 2, CFG.H / 2 + 32, '#fff');
  shadowText('\u6309 R \u91CD\u65B0\u9009\u62E9\u89D2\u8272', CFG.W / 2, CFG.H / 2 + 64, '#fff');
  ctx.textAlign = 'left';
}

function drawWinOverlay() {
  ctx.fillStyle = 'rgba(20,10,40,0.75)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  // golden glow
  var gt = performance.now() * 0.002;
  ctx.save();
  ctx.globalAlpha = 0.2 + Math.sin(gt) * 0.08;
  var grad = ctx.createRadialGradient(CFG.W / 2, CFG.H / 2, 20, CFG.W / 2, CFG.H / 2, 280);
  grad.addColorStop(0, '#ffd866');
  grad.addColorStop(1, 'rgba(255,216,102,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.restore();

  ctx.font = 'bold 60px "SFMono-Regular","Courier New",monospace';
  ctx.textAlign = 'center';
  shadowText('\u2605 VICTORY \u2605', CFG.W / 2, CFG.H / 2 - 50, '#ffd866');
  ctx.font = 'bold 20px "SFMono-Regular","Courier New",monospace';
  shadowText('\u6240\u6709\u5173\u5361\u5DF2\u901A\u5173\uFF01', CFG.W / 2, CFG.H / 2 - 14, '#fff');
  ctx.font = 'bold 16px "SFMono-Regular","Courier New",monospace';
  shadowText('\u6700\u7EC8\u5206\u6570 ' + Player.score + '  \u00B7  \u51FB\u6740 ' + Player.kills + '  \u00B7  \u5269\u4F59\u547D\u6570 ' + Player.lives,
             CFG.W / 2, CFG.H / 2 + 24, '#7fff7f');
  shadowText('\u6309 R \u518D\u6765\u4E00\u6B21', CFG.W / 2, CFG.H / 2 + 56, '#fff');
  ctx.textAlign = 'left';
}

// ════════════════════════════════════════════════════════════
// BOOTSTRAP
// ════════════════════════════════════════════════════════════

function frame(t) {
  if (!Game.lastT) Game.lastT = t;
  var dt = (t - Game.lastT) / 1000;
  if (dt > 0.05) dt = 0.05;
  Game.lastT = t;
  Game.step(dt);
  Game.draw();
  requestAnimationFrame(frame);
}

// Start in character selection screen — Game.reset() is called after selection
Input.clearSelectQueue();
requestAnimationFrame(frame);

window.__game = { Game, Player, Enemies, Pets, Drops, Projectiles, Stage, Spawner, Effects, Combat, CFG, WEAPONS, FOODS, ARMORS, STAGES, ENEMY_TYPES, PET_TYPES };

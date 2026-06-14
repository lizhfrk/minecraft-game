// ════════════════════════════════════════════════════════════
// EFFECTS — 视觉特效
// ════════════════════════════════════════════════════════════
var Effects = (() => {
  var slash = makePool(() => ({ x:0, y:0, t:0, life:0.18, facing:1, scale:1, color:'#fff', _dead:false }), 12);
  var blood = makePool(() => ({ x:0, y:0, vx:0, vy:0, life:0, max:0, color:'#c33', _dead:false }), 100);
  var text  = makePool(() => ({ x:0, y:0, vy:0, life:0, max:0, text:'', color:'#fff', _dead:false }), 32);
  var ring  = makePool(() => ({ x:0, y:0, t:0, life:0.6, color:'#fff', _dead:false }), 12);
  // v12: 脚步池 — 落地时在地面留小脚印, 渐隐消失
  var foot  = makePool(() => ({ x:0, y:0, t:0, life:0.6, color:'#3a3a3a', side:0, _dead:false }), 16);

  return {
    spawnSlash(worldX, screenY, facing, scale, color) {
      if (!color) color = '#fff';
      var s = slash.spawn();
      s.x = worldX; s.y = screenY; s.t = 0; s.life = 0.18;
      s.facing = facing; s.scale = scale; s.color = color;
    },
    spawnBlood(worldX, screenY, color) {
      if (!color) color = '#c33';
      for (var i = 0; i < 8; i++) {
        var b = blood.spawn();
        b.x = worldX; b.y = screenY;
        var a = Math.random() * Math.PI * 2;
        var sp = 70 + Math.random() * 120;
        b.vx = Math.cos(a) * sp;
        b.vy = Math.sin(a) * sp - 80;
        b.max = b.life = 0.35 + Math.random() * 0.25;
        b.color = color;
      }
    },
    spawnText(worldX, screenY, str, color) {
      if (!color) color = '#fff';
      var t = text.spawn();
      t.x = worldX; t.y = screenY; t.vy = -55; t.max = t.life = 0.85;
      t.text = str; t.color = color;
    },
    spawnRing(worldX, screenY, color) {
      if (!color) color = '#fff';
      var r = ring.spawn();
      r.x = worldX; r.y = screenY; r.t = 0; r.life = 0.6; r.color = color;
    },
    spawnFootstep(worldX, screenY, side, color) {
      // side: 0=左脚, 1=右脚
      var f = foot.spawn();
      f.x = worldX + (side ? 0.4 : -0.4);  // 左右各偏 0.4u
      f.y = screenY;
      f.t = 0;
      f.life = 0.55;
      f.side = side;
      f.color = color || '#3a3a3a';
    },
    update(dt) {
      for (var si = 0; si < slash.list().length; si++) {
        var s = slash.list()[si]; s.t += dt; if (s.t >= s.life) slash.kill(s);
      }
      for (var bi = 0; bi < blood.list().length; bi++) {
        var b = blood.list()[bi];
        b.life -= dt;
        b.x += b.vx * dt; b.y += b.vy * dt;
        b.vy += 600 * dt;
        if (b.life <= 0) blood.kill(b);
      }
      for (var ti = 0; ti < text.list().length; ti++) {
        var t = text.list()[ti];
        t.life -= dt; t.y += t.vy * dt; t.vy *= 0.92;
        if (t.life <= 0) text.kill(t);
      }
      for (var ri = 0; ri < ring.list().length; ri++) {
        var r = ring.list()[ri]; r.t += dt; if (r.t >= r.life) ring.kill(r);
      }
      // v12: 脚步淡出
      for (var fi = 0; fi < foot.list().length; fi++) {
        var f = foot.list()[fi]; f.t += dt; if (f.t >= f.life) foot.kill(f);
      }
      slash.sweep(); blood.sweep(); text.sweep(); ring.sweep(); foot.sweep();
    },
    drawSlashes(cam) {
      for (var i = 0; i < slash.list().length; i++) {
        var s = slash.list()[i];
        var t = s.t / s.life;
        ctx.save();
        ctx.translate(s.x - cam, s.y);
        ctx.scale(s.facing * s.scale, s.scale);
        ctx.globalAlpha = (1 - t) * 0.95;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 38, -Math.PI / 3, Math.PI / 3);
        ctx.stroke();
        ctx.globalAlpha = (1 - t) * 0.4;
        ctx.strokeStyle = '#fffcc4';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(0, 0, 42, -Math.PI / 4, Math.PI / 4);
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
    drawRings(cam) {
      for (var i = 0; i < ring.list().length; i++) {
        var r = ring.list()[i];
        var t = r.t / r.life;
        ctx.save();
        ctx.translate(r.x - cam, r.y);
        ctx.globalAlpha = (1 - t) * 0.9;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 30 + t * 80, 14 + t * 36, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = (1 - t) * 0.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 20 + t * 70, 8 + t * 32, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
    drawFootsteps(cam) {
      // v12: 绘制脚步 — 在地面留渐隐小印
      for (var i = 0; i < foot.list().length; i++) {
        var f = foot.list()[i];
        var lifeT = f.t / f.life;         // 0..1
        var alpha = (1 - lifeT) * 0.75;  // 渐隐
        var px = f.x - cam;
        var py = f.y + 1;                 // 略低于脚
        // 脚印外圈深色 + 内圈亮色对比
        ctx.globalAlpha = alpha;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.ellipse(px, py, 6, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        // 脚趾 (3 个小点)
        ctx.fillRect(px + 4, py - 3, 2, 2);
        ctx.fillRect(px + 5, py - 1, 1, 1);
      }
      ctx.globalAlpha = 1;
    },
    drawBlood(cam) {
      for (var i = 0; i < blood.list().length; i++) {
        var b = blood.list()[i];
        var a = Math.max(0, b.life / b.max);
        ctx.globalAlpha = a;
        ctx.fillStyle = b.color;
        ctx.fillRect((b.x - cam) | 0, b.y | 0, 3, 3);
      }
      ctx.globalAlpha = 1;
    },
    drawText(cam) {
      ctx.font = 'bold 14px "SFMono-Regular","Courier New",monospace';
      ctx.textAlign = 'center';
      for (var i = 0; i < text.list().length; i++) {
        var t = text.list()[i];
        var a = Math.min(1, t.life * 1.6);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#000';
        ctx.fillText(t.text, (t.x - cam) + 1, t.y + 1);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x - cam, t.y);
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
    },
    clearAll() { slash.clear(); blood.clear(); text.clear(); ring.clear(); foot.clear(); },
    shake: 0,
  };
})();

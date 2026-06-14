// ════════════════════════════════════════════════════════════
// 7. PROJECTILES —— 箭矢 + 凋零之骨
// ════════════════════════════════════════════════════════════
var Projectiles = (() => {
  var arrows = makePool(() => ({
    x: 0, y: 0, vx: 0, owner: 'player',
    damage: 0, life: 1.2, charged: false, pierced: 0, _dead: false,
  }), 16);
  var bones = makePool(() => ({
    x: 0, y: 0, vx: 0, owner: 'enemy',
    damage: 0, life: 2.2, _dead: false,
  }), 16);
  var potions = makePool(() => ({
    x: 0, y: 0, vx: 0, vy: -120, gz: 220,
    damage: 0, life: 1.8, _dead: false,
  }), 12);
  var snowballs = makePool(() => ({
    x: 0, y: 0, vx: 0, owner: 'pet',
    damage: 0, life: 1.0, _dead: false,
  }), 16);
  // 潜影贝追踪弹
  var shulkerBullets = makePool(() => ({
    x: 0, y: 0, vx: 0, vy: 0, owner: 'enemy',
    damage: 0, life: 3.0, homing: true, _dead: false,
  }), 16);
  // 凋零追踪骷髅弹
  var witherShots = makePool(() => ({
    x: 0, y: 0, vx: 0, vy: 0, owner: 'enemy',
    damage: 0, life: 2.5, _dead: false,
  }), 16);
  // 龙息（直行 + 小 AOE）
  var dragonBreaths = makePool(() => ({
    x: 0, y: 0, vx: 0, vy: 0, owner: 'enemy',
    damage: 0, life: 1.6, _dead: false,
  }), 12);

  function spawnArrow(x, y, vx, damage, charged = false, maxPierce = 1, flame = false, vy = 0) {
    var a = arrows.spawn();
    a.x = x; a.y = y; a.vx = vx; a.vy = vy; a.owner = 'player';
    a.damage = damage; a.life = 1.2;
    a.charged = !!charged; a.pierced = 0;
    a.maxPierce = maxPierce;
    a.flame = flame;
  }

  function spawnBone(x, y, dir) {
    var b = bones.spawn();
    b.x = x; b.y = y; b.vx = dir * 280;
    b.damage = 16; b.life = 2.0;
  }

  function spawnPotion(x, y, dir, damage) {
    var p = potions.spawn();
    p.x = x; p.y = y; p.vx = dir * 180;
    p.vy = -160; p.gz = 280;
    p.damage = damage; p.life = 1.8;
    p.bounceOff = Renderer.depthToScreenY(y);  // 落地参考线
  }

  function spawnSnowball(x, y, vx, damage) {
    var s = snowballs.spawn();
    s.x = x; s.y = y; s.vx = vx; s.owner = 'pet';
    s.damage = damage; s.life = 1.0;
  }
  // 潜影贝：朝玩家发射追踪弹
  function spawnShulkerBullet(x, y, dir, damage) {
    var b = shulkerBullets.spawn();
    b.x = x; b.y = y;
    b.vx = dir * 140; b.vy = 0;
    b.damage = damage; b.life = 3.0; b.homing = true;
  }
  // 凋零骷髅：朝玩家直线射击（中等速度，伤害高）
  function spawnWitherShot(x, y, dir, damage) {
    var w = witherShots.spawn();
    w.x = x; w.y = y;
    w.vx = dir * 240; w.vy = 0;
    w.damage = damage; w.life = 2.5;
  }
  // 末影龙：龙息（紫色，扇形多发）
  function spawnDragonBreath(x, y, dir, vy, damage) {
    var d = dragonBreaths.spawn();
    d.x = x; d.y = y;
    d.vx = dir * 200; d.vy = vy;
    d.damage = damage; d.life = 1.6;
  }

  function update(dt) {
    for (const a of arrows.list()) {
      a.life -= dt;
      a.x += a.vx * dt;
      a.y += (a.vy || 0) * dt;
      if (a.life <= 0) { arrows.kill(a); continue; }
      // 命中检测：所有敌人 X 范围内且深度接近
      const maxPierce = a.maxPierce || (a.charged ? 3 : 1);
      for (const e of Enemies.list()) {
        if (e._dead) continue;
        if (Math.abs(e.x - a.x) < 16 && Math.abs(e.y - a.y) < CFG.ATTACK_DEPTH_TOL) {
          e.hp -= a.damage; e.hitFlash = 0.14;
          e.knockback = Math.sign(a.vx) * (a.charged ? 160 : 90);
          Effects.spawnBlood(e.x, Renderer.depthToScreenY(e.y) - 26);
          Effects.spawnText(e.x, Renderer.depthToScreenY(e.y) - 56, '-' + a.damage,
                            a.charged ? '#ffe066' : '#ffd866');
          if (a.flame) {
            e.burnT = (e.burnT || 0) + 4.0;
            Effects.spawnBlood(e.x, Renderer.depthToScreenY(e.y) - 30, '#ff5a3a');
          }
          Player.gainEnergy(2);
          if (e.ability === 'teleport' && e.hp > 0 && Math.random() < 0.3) e.tpT = 0.01;
          if (e.hp <= 0) Combat.killEnemy(e);
          a.pierced += 1;
          if (a.pierced >= maxPierce) { arrows.kill(a); break; }
        }
      }
    }
    for (const b of bones.list()) {
      b.life -= dt;
      b.x += b.vx * dt;
      if (b.life <= 0) { bones.kill(b); continue; }
      if (!Player.alive) continue;
      if (Math.abs(Player.x - b.x) < 18 && Math.abs(Player.y - b.y) < CFG.ATTACK_DEPTH_TOL) {
        Player.takeHit(b.damage);
        bones.kill(b);
      }
    }
    for (const p of potions.list()) {
      p.life -= dt;
      p.x += p.vx * dt;
      // y (深度) 微调
      p.y += (p.vy * 0 + 0) * dt;
      // 用虚拟的 screen Y 抛物线
      p._screenY = (p._screenY ?? Renderer.depthToScreenY(p.y)) + p.vy * dt;
      p.vy += p.gz * dt;
      if (p._screenY >= Renderer.depthToScreenY(p.y)) {
        // 落地 → 爆裂为药水云
        Effects.spawnRing(p.x, Renderer.depthToScreenY(p.y), '#c87ef0');
        for (let i = 0; i < 10; i++) Effects.spawnBlood(p.x, Renderer.depthToScreenY(p.y) - 8, '#a850ff');
        if (Player.alive) {
          const d = Math.hypot(Player.x - p.x, (Player.y - p.y) * 1.3);
          if (d < 56) Player.takeHit(p.damage);
        }
        potions.kill(p);
        continue;
      }
      if (p.life <= 0) potions.kill(p);
    }
    for (const s of snowballs.list()) {
      s.life -= dt;
      s.x += s.vx * dt;
      if (s.life <= 0) { snowballs.kill(s); continue; }
      for (const e of Enemies.list()) {
        if (e._dead) continue;
        if (Math.abs(e.x - s.x) < 14 && Math.abs(e.y - s.y) < CFG.ATTACK_DEPTH_TOL) {
          e.hp -= s.damage; e.hitFlash = 0.10;
          e.knockback = Math.sign(s.vx) * 60;
          Effects.spawnBlood(e.x, Renderer.depthToScreenY(e.y) - 26, '#fff');
          if (e.hp <= 0) Combat.killEnemy(e);
          snowballs.kill(s);
          break;
        }
      }
    }
    // 潜影贝追踪弹
    for (const b of shulkerBullets.list()) {
      b.life -= dt;
      if (b.homing && Player.alive) {
        const tdx = Player.x - b.x;
        const tdy = Player.y - b.y;
        const td = Math.hypot(tdx, tdy * 1.3) || 1;
        // 转向力
        b.vx += (tdx / td) * 200 * dt;
        b.vy += (tdy / td) * 120 * dt;
        // 限速
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > 220) { b.vx *= 220 / sp; b.vy *= 220 / sp; }
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.life <= 0) { shulkerBullets.kill(b); continue; }
      if (Player.alive && Math.abs(Player.x - b.x) < 18 && Math.abs(Player.y - b.y) < CFG.ATTACK_DEPTH_TOL) {
        Player.takeHit(b.damage);
        shulkerBullets.kill(b);
      }
    }
    // 凋零骷髅弹
    for (const w of witherShots.list()) {
      w.life -= dt;
      w.x += w.vx * dt;
      w.y += w.vy * dt;
      if (w.life <= 0) { witherShots.kill(w); continue; }
      if (Player.alive && Math.abs(Player.x - w.x) < 18 && Math.abs(Player.y - w.y) < CFG.ATTACK_DEPTH_TOL) {
        Player.takeHit(w.damage);
        witherShots.kill(w);
      }
    }
    // 龙息
    for (const d of dragonBreaths.list()) {
      d.life -= dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.life <= 0) { dragonBreaths.kill(d); continue; }
      if (Player.alive && Math.abs(Player.x - d.x) < 22 && Math.abs(Player.y - d.y) < CFG.ATTACK_DEPTH_TOL) {
        Player.takeHit(d.damage);
        Effects.spawnRing(d.x, Renderer.depthToScreenY(d.y), '#c87ef0');
        dragonBreaths.kill(d);
      }
    }
    arrows.sweep(); bones.sweep(); potions.sweep(); snowballs.sweep();
    shulkerBullets.sweep(); witherShots.sweep(); dragonBreaths.sweep();
  }

  function draw() {
    var cam = Renderer.getCamera();
    for (const a of arrows.list()) {
      const sx = a.x - cam;
      const sy = Renderer.depthToScreenY(a.y) - 22;
      if (a.charged) {
        // 蓄力箭：金色拖尾 + 加长
        ctx.fillStyle = 'rgba(255,224,102,0.45)';
        ctx.fillRect(sx + (a.vx > 0 ? -22 : 6), sy - 1, 16, 4);
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(sx - 12, sy, 24, 3);
        ctx.fillStyle = '#fff5b8';
        ctx.fillRect(sx + (a.vx > 0 ? 10 : -12), sy - 1, 3, 5);
      } else {
        ctx.fillStyle = '#bbb';
        ctx.fillRect(sx - 8, sy, 16, 2);
        ctx.fillStyle = '#888';
        ctx.fillRect(sx + (a.vx > 0 ? 6 : -8), sy - 1, 2, 4);
        ctx.fillStyle = '#fff';
        ctx.fillRect(sx + (a.vx > 0 ? -8 : 6), sy - 1, 2, 4);
      }
    }
    for (const b of bones.list()) {
      const sx = b.x - cam;
      const sy = Renderer.depthToScreenY(b.y) - 30;
      ctx.fillStyle = '#1a1a1a'; ctx.fillRect(sx - 5, sy - 5, 10, 10);
      ctx.fillStyle = '#ff8800'; ctx.fillRect(sx - 3, sy - 3, 6, 6);
      ctx.fillStyle = '#fff'; ctx.fillRect(sx - 1, sy - 1, 2, 2);
    }
    for (const p of potions.list()) {
      const sx = p.x - cam;
      const sy = p._screenY ?? Renderer.depthToScreenY(p.y) - 30;
      // 药水瓶
      ctx.fillStyle = '#1a1a1a'; ctx.fillRect(sx - 4, sy - 8, 8, 9);
      ctx.fillStyle = PAL.witch.potion; ctx.fillRect(sx - 3, sy - 6, 6, 6);
      ctx.fillStyle = '#fff'; ctx.fillRect(sx - 2, sy - 5, 1, 1);
      ctx.fillStyle = '#5a3a1a'; ctx.fillRect(sx - 1, sy - 9, 2, 1);
    }
    for (const s of snowballs.list()) {
      const sx = s.x - cam;
      const sy = Renderer.depthToScreenY(s.y) - 22;
      ctx.fillStyle = '#fff'; ctx.fillRect(sx - 3, sy - 3, 6, 6);
      ctx.fillStyle = '#cdd2d6'; ctx.fillRect(sx - 1, sy - 1, 2, 2);
    }
    for (const b of shulkerBullets.list()) {
      const sx = b.x - cam;
      const sy = Renderer.depthToScreenY(b.y) - 20;
      // 紫色追踪弹
      ctx.fillStyle = '#9a4ac8';
      ctx.fillRect(sx - 5, sy - 5, 10, 10);
      ctx.fillStyle = '#ff66cc';
      ctx.fillRect(sx - 3, sy - 3, 6, 6);
      ctx.fillStyle = '#fff';
      ctx.fillRect(sx - 1, sy - 1, 2, 2);
    }
    for (const w of witherShots.list()) {
      const sx = w.x - cam;
      const sy = Renderer.depthToScreenY(w.y) - 22;
      // 黑色骷髅头
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(sx - 5, sy - 5, 10, 10);
      ctx.fillStyle = '#3aa3ff';
      ctx.fillRect(sx - 3, sy - 3, 6, 6);
      ctx.fillStyle = '#fff';
      ctx.fillRect(sx - 1, sy - 1, 2, 2);
    }
    for (const d of dragonBreaths.list()) {
      const sx = d.x - cam;
      const sy = Renderer.depthToScreenY(d.y) - 18;
      // 紫色龙息云
      ctx.fillStyle = 'rgba(200,126,240,0.5)';
      ctx.fillRect(sx - 6, sy - 6, 12, 12);
      ctx.fillStyle = '#c87ef0';
      ctx.fillRect(sx - 4, sy - 4, 8, 8);
      ctx.fillStyle = '#fff';
      ctx.fillRect(sx - 2, sy - 2, 4, 4);
    }
  }

  function clear() {
    arrows.clear(); bones.clear(); potions.clear(); snowballs.clear();
    shulkerBullets.clear(); witherShots.clear(); dragonBreaths.clear();
  }

  return { spawnArrow, spawnBone, spawnPotion, spawnSnowball, spawnShulkerBullet, spawnWitherShot, spawnDragonBreath, update, draw, clear };
})();

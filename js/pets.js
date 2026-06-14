// ════════════════════════════════════════════════════════════
// 9.5 PETS —— 玩家宠物（铁傀儡 / 狼 / 雪傀儡），AI 自主寻敌
// ════════════════════════════════════════════════════════════
var PET_TYPES = {
  ironGolem: {
    sprite: 'ironGolem', name: '铁傀儡',
    hp: 280, speed: 110, damage: 28, atkRange: 38, atkCooldown: 0.9,
    aggroRange: 220, headH: 110, scale: 1.0, kind: 'melee',
  },
  wolf: {
    sprite: 'wolf', name: '狼',
    hp: 90, speed: 200, damage: 16, atkRange: 28, atkCooldown: 0.5,
    aggroRange: 280, headH: 32, scale: 0.85, kind: 'melee',
  },
  snowGolem: {
    sprite: 'snowGolem', name: '雪傀儡',
    hp: 70, speed: 140, damage: 12, atkRange: 240, atkCooldown: 1.0,
    aggroRange: 300, headH: 90, scale: 0.95, kind: 'ranged',
  },
  witherSkeletonPet: {
    sprite: 'witherSkeletonPet', name: '凋灵骷髅',
    hp: 140, speed: 130, damage: 22, atkRange: 36, atkCooldown: 0.7,
    aggroRange: 260, headH: 76, scale: 1.0, kind: 'melee',
  },
  enderMite: {
    sprite: 'enderMite', name: '末影螨',
    hp: 50, speed: 230, damage: 11, atkRange: 22, atkCooldown: 0.35,
    aggroRange: 200, headH: 18, scale: 0.7, kind: 'melee',
  },
};

var Pets = (() => {
  var pool = makePool(() => ({
    type: null, key: '', x: 0, y: 0,
    hp: 0, hpMax: 0,
    facing: 1, walkT: 0, walkFrame: 0,
    atkCD: 0, atkT: 0, atkLanded: false,
    hitFlash: 0,
    target: null,
    _dead: false,
  }), 4);

  function summon(key, spawnX, spawnY) {
    // 限制：同时最多 2 个宠物
    if (pool.list().filter(p => !p._dead).length >= 2) {
      // 替换最旧的
      var olds = pool.list().filter(p => !p._dead);
      if (olds.length) pool.kill(olds[0]);
    }
    var t = PET_TYPES[key];
    if (!t) return null;
    var p = pool.spawn();
    p.type = t; p.key = key;
    p.x = spawnX != null ? spawnX : Player.x - 30;
    p.y = spawnY != null ? spawnY : Player.y;
    p.hp = p.hpMax = t.hp;
    p.facing = 1;
    p.walkT = 0; p.walkFrame = 0;
    p.atkCD = 0; p.atkT = 0; p.atkLanded = false;
    p.hitFlash = 0;
    p.target = null;
    Effects.spawnText(p.x, Renderer.depthToScreenY(p.y) - 80, '召唤 ' + t.name + '!', '#7fdfff');
    Effects.spawnRing(p.x, Renderer.depthToScreenY(p.y), '#7fdfff');
    return p;
  }

  function findTarget(p) {
    let best = null, bestDist = p.type.aggroRange;
    for (var e of Enemies.list()) {
      if (e._dead) continue;
      var dx = e.x - p.x, dy = e.y - p.y;
      var d = Math.hypot(dx, dy * 1.3);
      if (d < bestDist) { bestDist = d; best = e; }
    }
    return best;
  }

  function update(dt) {
    for (var p of pool.list()) {
      if (p._dead) continue;
      p.hitFlash = Math.max(0, p.hitFlash - dt);
      p.atkCD = Math.max(0, p.atkCD - dt);
      p.walkT += dt * 7;
      p.walkFrame = (p.walkT | 0) % 4;

      // 攻击进度
      if (p.atkT > 0) {
        var prev = p.atkT;
        p.atkT -= dt / 0.25;
        if (p.atkT < 0) p.atkT = 0;
        if (!p.atkLanded && prev > 0.5 && p.atkT <= 0.5) {
          p.atkLanded = true;
          petAttack(p);
        }
      }

      // 找目标
      if (!p.target || p.target._dead) p.target = findTarget(p);

      var t = p.type;
      if (p.target) {
        var e = p.target;
        var dx = e.x - p.x, dy = e.y - p.y;
        var dist = Math.hypot(dx, dy * 1.3);
        p.facing = dx >= 0 ? 1 : -1;

        if (t.kind === 'ranged') {
          // 雪傀儡：保持距离扔雪球
          if (dist < 120) {
            var inv = 1 / (dist || 1);
            p.x -= dx * inv * t.speed * 0.6 * dt;
            p.y -= dy * inv * t.speed * 0.4 * dt;
          } else if (dist < t.atkRange) {
            if (p.atkCD <= 0 && p.atkT <= 0) {
              p.atkCD = t.atkCooldown;
              p.atkT = 1; p.atkLanded = false;
            }
          } else {
            var inv = 1 / (dist || 1);
            p.x += dx * inv * t.speed * 0.85 * dt;
            p.y += dy * inv * t.speed * 0.5 * dt;
          }
        } else {
          // 近战：靠近目标
          if (dist > t.atkRange) {
            var inv = 1 / (dist || 1);
            p.x += dx * inv * t.speed * dt;
            p.y += dy * inv * t.speed * 0.55 * dt;
          } else if (p.atkCD <= 0 && p.atkT <= 0) {
            p.atkCD = t.atkCooldown;
            p.atkT = 1; p.atkLanded = false;
          }
        }
      } else {
        // 无目标 → 跟随玩家
        var dx = Player.x - p.x;
        var followD = 80;
        if (Math.abs(dx) > followD) {
          var dir = Math.sign(dx);
          p.x += dir * t.speed * 0.8 * dt;
          p.facing = dir >= 0 ? 1 : -1;
        }
        var dy = Player.y - p.y;
        if (Math.abs(dy) > 30) p.y += Math.sign(dy) * t.speed * 0.35 * dt;
      }
      p.y = clamp(p.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);

      // 不能远离玩家太远（防止走丢）
      if (Math.abs(Player.x - p.x) > 500) p.x = Player.x - 60 * p.facing;
    }
    pool.sweep();
  }

  function petAttack(p) {
    var t = p.type;
    if (t.kind === 'ranged') {
      // 扔雪球
      Projectiles.spawnSnowball(p.x + p.facing * 12, p.y, p.facing * 540, t.damage);
      return;
    }
    // 近战 AOE
    var reach = t.atkRange + 10;
    Effects.spawnSlash(p.x + p.facing * reach * 0.5, Renderer.depthToScreenY(p.y) - 30, p.facing, 0.85, '#fff');
    for (var e of Enemies.list()) {
      if (e._dead) continue;
      var dxRel = (e.x - p.x) * p.facing;
      var dyAbs = Math.abs(e.y - p.y);
      if (dxRel < -8 || dxRel > reach) continue;
      if (dyAbs > CFG.ATTACK_DEPTH_TOL) continue;
      e.hp -= t.damage; e.hitFlash = 0.12;
      e.knockback = p.facing * 150;
      Effects.spawnBlood(e.x, Renderer.depthToScreenY(e.y) - 26);
      Effects.spawnText(e.x, Renderer.depthToScreenY(e.y) - 56, '-' + t.damage, '#88ddff');
      if (e.hp <= 0) Combat.killEnemy(e);
    }
  }

  // 宠物可以被敌人攻击（在 Player.takeHit 处不处理，简化：只有 BOSS 与 creeper 爆炸会伤到宠物）
  function applyAreaDamage(worldX, worldY, radius, damage) {
    for (var p of pool.list()) {
      if (p._dead) continue;
      var d = Math.hypot(p.x - worldX, (p.y - worldY) * 1.3);
      if (d < radius) {
        p.hp -= damage; p.hitFlash = 0.16;
        if (p.hp <= 0) {
          Effects.spawnText(p.x, Renderer.depthToScreenY(p.y) - 50, '宠物倒下', '#aaa');
          pool.kill(p);
        }
      }
    }
  }

  function draw() {
    // 由 Game.draw 调用并参与 Painter 排序
  }
  function clear() { pool.clear(); }
  function list() { return pool.list(); }

  return { summon, update, draw, clear, list, applyAreaDamage };
})();

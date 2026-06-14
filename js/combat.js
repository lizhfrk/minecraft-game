// ════════════════════════════════════════════════════════════
// 9. COMBAT —— 攻击判定 + 大招 AOE + 击杀回调
// ════════════════════════════════════════════════════════════
var Combat = {
  killEnemy(e) {
    Enemies.kill(e);
    Player.score += e.score;
    Player.kills += 1;
    Player.gainXp(e.xp);
    Player.gainEnergy(e.isBoss ? 40 : 6);
    Effects.spawnText(e.x, Renderer.depthToScreenY(e.y) - 36, '+' + e.score, '#7fff7f');
    Effects.spawnBlood(e.x, Renderer.depthToScreenY(e.y) - 22, '#7a1a1a');
    Drops.rollFromEnemy(e);
    // 击杀 BOSS → 触发关卡完成
    if (e.isBoss) Stage.onBossKill();
    else Stage.killCounted();
  },

  // 给一个敌人施加伤害 + 飘字 + 末影人受击瞬移 + 击杀
  applyHit(e, dmg, kb, color, label) {
    e.hp -= dmg; e.hitFlash = 0.14;
    e.knockback = kb;
    Effects.spawnBlood(e.x, Renderer.depthToScreenY(e.y) - 26);
    if (label === 'CRIT') {
      // 暴击：金色星粒子
      for (let i = 0; i < 6; i++) Effects.spawnBlood(e.x, Renderer.depthToScreenY(e.y) - 30, '#ffe066');
      Effects.spawnText(e.x, Renderer.depthToScreenY(e.y) - 70, '暴击!', '#ffe066');
      Effects.spawnText(e.x, Renderer.depthToScreenY(e.y) - 52, '-' + dmg, '#ffd866');
    } else {
      Effects.spawnText(e.x, Renderer.depthToScreenY(e.y) - 56, '-' + dmg, color || '#ffd866');
    }
    Player.gainEnergy(2);
    if (e.ability === 'teleport' && e.hp > 0 && Math.random() < 0.3) e.tpT = 0.01;
    if (e.hp <= 0) this.killEnemy(e);
  },

  swing() {
    const w = WEAPONS[Player.weapon];
    const pScale = Player.scale();
    // 应用材料等级系数
    const tier = Player.weaponTiers[Player.weapon] || 0;
    const tCfg = WEAPON_TIERS[tier];
    const reach = w.range * pScale * tCfg.rangeMul;
    const baseDmg = Player.totalAtk(Player.weapon) * tCfg.dmgMul;
    const charge = Player.chargeAtAtk;
    const strong = Player.wasStrong;
    const crit = Player.wasCritical;
    // 附魔：锋利 +30%、击退 II ×1.6
    const ench = Player.weaponEnchants[Player.weapon] || [];
    const hasSharp = ench.indexOf('sharpness') >= 0;
    const hasKB2 = ench.indexOf('knockback2') >= 0;
    const hasSweep = ench.indexOf('sweep') >= 0;
    // 伤害公式：基础 × 蓄力比例 × 暴击倍率 × 锋利
    let dmg = baseDmg * charge;
    if (hasSharp) dmg *= 1.30;
    if (crit) dmg *= ATK.critMul;
    dmg = Math.floor(dmg);
    // 击退：疾跑时翻倍 + 击退 II
    let kb = w.knockback * charge;
    if (Player.sprinting) kb *= ATK.sprintBoost;
    if (hasKB2) kb *= 1.6;

    // 攻击类型字幕
    if (strong) {
      const label = (w.heavyKind === 'sweep') ? '横扫!' :
                    (w.heavyKind === 'smash') ? '猛击!' :
                    (w.heavyKind === 'thrust') ? '戳击!' : '重击!';
      Effects.spawnText(Player.x, Player.screenY() - 100, label, '#88ff88');
    }

    // 视觉：蓄力高 → 弧线更亮更大
    const slashColor = strong ? '#ffff88' : (charge > 0.6 ? '#ffffff' : '#aaaaaa');
    Effects.spawnSlash(
      Player.x + Player.facing * reach * 0.55,
      Player.screenY() - 30 * pScale,
      Player.facing, pScale * (0.7 + charge * 0.5), slashColor
    );

    // ── 命中检测：根据武器种类不同 ──
    if (w.heavyKind === 'thrust') {
      // 长矛戳击：直线穿透（高度容差小，距离长，可命中多目标）
      const tol = w.thrustWidth / 2;
      for (const e of Enemies.list()) {
        if (e._dead) continue;
        const dxRel = (e.x - Player.x) * Player.facing;
        const dyAbs = Math.abs(e.y - Player.y);
        if (dxRel < -8 || dxRel > reach) continue;
        if (dyAbs > tol) continue;
        this.applyHit(e, dmg, Player.facing * kb, slashColor, crit ? 'CRIT' : null);
      }
      return;
    }

    // 通用近战命中（剑 / 斧 / 主目标 + 重击 AOE）
    let primaryHits = [];
    for (const e of Enemies.list()) {
      if (e._dead) continue;
      const dxRel = (e.x - Player.x) * Player.facing;
      const dyAbs = Math.abs(e.y - Player.y);
      if (dxRel < -8 || dxRel > reach) continue;
      if (dyAbs > CFG.ATTACK_DEPTH_TOL) continue;
      this.applyHit(e, dmg, Player.facing * kb, slashColor, crit ? 'CRIT' : null);
      primaryHits.push(e);
      // 附魔效果
      if (ench.indexOf('flame') >= 0) {
        e.burnT = (e.burnT || 0) + 4.0;          // 4 秒燃烧
        Effects.spawnBlood(e.x, Renderer.depthToScreenY(e.y) - 30, '#ff5a3a');
      }
      if (ench.indexOf('frost') >= 0) {
        e.frostT = (e.frostT || 0) + 2.0;          // 2 秒减速 50%
        Effects.spawnRing(e.x, Renderer.depthToScreenY(e.y) - 18, '#5ee2d7');
      }
      if (ench.indexOf('lifesteal') >= 0) {
        const heal = Math.max(1, Math.floor(dmg * 0.20));
        Player.hp = Math.min(Player.hpMax, Player.hp + heal);
        Effects.spawnText(e.x, Renderer.depthToScreenY(e.y) - 90, '+' + heal, '#a83a5a');
      }
    }

    // 横扫附魔：剑/斧命中后 AOE 半径 30
    if (hasSweep && (Player.weapon === 'sword' || Player.weapon === 'axe') && primaryHits.length > 0) {
      const cx = primaryHits[0].x, cy = primaryHits[0].y;
      Effects.spawnRing(cx, Renderer.depthToScreenY(cy) - 10, '#c87ef0');
      const splash = Math.floor(dmg * 0.4);
      for (const e of Enemies.list()) {
        if (e._dead || primaryHits.includes(e)) continue;
        const d = Math.hypot(e.x - cx, (e.y - cy) * 1.3);
        if (d < 30) {
          this.applyHit(e, splash, Math.sign(e.x - cx) * (kb * 0.5), '#c87ef0', null);
        }
      }
    }

    // 重击专属效果：横扫 / 猛击
    if (strong && primaryHits.length > 0) {
      const cx = primaryHits[0].x, cy = primaryHits[0].y;
      if (w.heavyKind === 'sweep') {
        // 横扫之刃：以命中目标为中心，半径内所有敌人受减伤
        Effects.spawnRing(cx, Renderer.depthToScreenY(cy) - 10, '#88ddff');
        const splash = Math.floor(dmg * w.sweepDmgRatio);
        for (const e of Enemies.list()) {
          if (e._dead || primaryHits.includes(e)) continue;
          const d = Math.hypot(e.x - cx, (e.y - cy) * 1.3);
          if (d < w.sweepRadius) {
            this.applyHit(e, splash, Math.sign(e.x - cx) * (kb * 0.6), '#88ddff', null);
          }
        }
      } else if (w.heavyKind === 'smash') {
        // 猛击：震击波 + 屏幕震动 + 强击退
        Effects.spawnRing(cx, Renderer.depthToScreenY(cy), '#ffaa44');
        Effects.spawnRing(cx, Renderer.depthToScreenY(cy) - 6, '#ffffff');
        Effects.shake = (Effects.shake || 0) + 0.15;
        const splash = Math.floor(dmg * w.smashDmgRatio);
        for (const e of Enemies.list()) {
          if (e._dead || primaryHits.includes(e)) continue;
          const d = Math.hypot(e.x - cx, (e.y - cy) * 1.3);
          if (d < w.smashRadius) {
            this.applyHit(e, splash, Math.sign(e.x - cx) * (kb * 1.4), '#ffaa44', null);
          }
        }
      }
    }
  },

  shoot() {
    const w = WEAPONS[Player.weapon];
    const tier = Player.weaponTiers[Player.weapon] || 0;
    const tCfg = WEAPON_TIERS[tier];
    const baseDmg = Player.totalAtk(Player.weapon) * tCfg.dmgMul;
    const charge = Player.chargeAtAtk;
    const strong = Player.wasStrong;
    const crit = Player.wasCritical;
    const ench = Player.weaponEnchants[Player.weapon] || [];
    const hasSharp = ench.indexOf('sharpness') >= 0;
    const hasPierce = ench.indexOf('piercing') >= 0;
    const hasMulti = ench.indexOf('multishot') >= 0;
    // 弓蓄力：满蓄力时多打 chargedDmgMul 倍 + 更快箭速
    let dmg = baseDmg * charge;
    let speed = w.projSpeed;
    if (strong) {
      dmg *= w.chargedDmgMul;
      speed = w.chargedProjSpeed;
      Effects.spawnText(Player.x, Player.screenY() - 100, '蓄力箭!', '#88ff88');
    }
    if (hasSharp) dmg *= 1.30;
    if (crit) {
      dmg *= ATK.critMul;
      Effects.spawnText(Player.x, Player.screenY() - 115, '暴击!', '#ffe066');
    }
    dmg = Math.floor(dmg);
    // 穿透附魔：charged 箭最大穿透数 +1（默认 3）
    const maxPierce = hasPierce ? (strong ? 4 : 2) : (strong ? 3 : 1);
    // 给箭附魔的额外标记：flame
    const hasFlame = ench.indexOf('flame') >= 0;
    Projectiles.spawnArrow(
      Player.x + Player.facing * 18,
      Player.y,
      Player.facing * speed,
      dmg,
      strong,
      maxPierce,
      hasFlame
    );
    // 三重射击：扇形额外 2 支（伤害 60%）
    if (hasMulti) {
      const sideDmg = Math.floor(dmg * 0.6);
      const sideSp = speed * 0.9;
      for (const angleDir of [-1, 1]) {
        // 扇形偏移：8° 转向（简化为 vy 偏移）
        const vx = Player.facing * sideSp;
        const vy = angleDir * 100;   // 上下 8° 近似
        Projectiles.spawnArrow(
          Player.x + Player.facing * 18,
          Player.y,
          vx,
          sideDmg,
          strong,
          1,
          hasFlame,
          vy
        );
      }
      Effects.spawnText(Player.x, Player.screenY() - 130, '三重射击!', '#ffa030');
    }
  },

  ultTick(dt) {
    // 玩家周围 AOE，命中所有靠近的敌人
    const px = Player.x, py = Player.y;
    for (const e of Enemies.list()) {
      if (e._dead) continue;
      const dx = e.x - px, dy = e.y - py;
      const dist = Math.hypot(dx, dy * 1.2);
      if (dist > 160) continue;
      // 频率：每帧少量伤害（dt 缩放）
      const tickDmg = (90 + Player.bonusAtk * 2) * dt;
      e.hp -= tickDmg; e.hitFlash = 0.10;
      e.knockback = Math.sign(dx) * 240;
      if (e.hp <= 0) this.killEnemy(e);
    }
    // 视觉：每隔 0.12s 出一个 ring
    if (((Player.ultT * 10) | 0) % 2 === 0) {
      Effects.spawnRing(px, Player.screenY(), '#ff6bff');
    }
  },
};

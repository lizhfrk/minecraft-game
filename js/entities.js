// ════════════════════════════════════════════════════════════
// 5. ENTITIES —— 普通敌人 + BOSS 配置
// ════════════════════════════════════════════════════════════
var ENEMY_TYPES = {
  zombie:   { sprite:'zombie',   hp:55, speed:38, damage:9,  atkRange:32, atkCooldown:1.0,  score:10, xp:8,  headH:70, bossScale:1, isBoss:false },
  skeleton: { sprite:'skeleton', hp:40, speed:50, damage:7,  atkRange:34, atkCooldown:1.1,  score:14, xp:10, headH:70, bossScale:1, isBoss:false },
  spider:   { sprite:'spider',   hp:28, speed:92, damage:6,  atkRange:26, atkCooldown:0.65, score:18, xp:12, headH:32, bossScale:1, isBoss:false },
  wither:   { sprite:'wither',   hp:60, speed:46, damage:10, atkRange:30, atkCooldown:0.9,  score:20, xp:14, headH:70, bossScale:1, isBoss:false },
  // MC 标志性怪物
  creeper:  { sprite:'creeper',  hp:32, speed:54, damage:28, atkRange:34, atkCooldown:99,   score:28, xp:20, headH:74, bossScale:1, isBoss:false, ability:'explode' },
  enderman: { sprite:'enderman', hp:85, speed:62, damage:14, atkRange:30, atkCooldown:1.0,  score:32, xp:22, headH:92, bossScale:1.1, isBoss:false, ability:'teleport' },
  witch:    { sprite:'witch',    hp:55, speed:38, damage:12, atkRange:280, atkCooldown:1.8, score:24, xp:18, headH:96, bossScale:1, isBoss:false, ability:'potion' },
  magmaCube:{ sprite:'magmaCube',hp:38, speed:58, damage:11, atkRange:28, atkCooldown:0.8,  score:18, xp:14, headH:30, bossScale:1, isBoss:false, ability:'hop' },
  // —— 第四章 (末地要塞) ——
  shulker:    { sprite:'shulker',   hp:70, speed:24, damage:9,  atkRange:240, atkCooldown:2.2, score:30, xp:22, headH:42, bossScale:1, isBoss:false, ability:'shulkerBullet' },
  witherSkel: { sprite:'witherSkel',hp:65, speed:54, damage:13, atkRange:260, atkCooldown:1.4, score:34, xp:24, headH:74, bossScale:1, isBoss:false, ability:'witherShot' },
  endermite:  { sprite:'endermite', hp:22, speed:120,damage:6,  atkRange:24, atkCooldown:0.5,  score:14, xp:10, headH:16, bossScale:1, isBoss:false, ability:'swarm' },
  // —— 第五章 (末地) ——
  enderDragonling: { sprite:'enderDragonling', hp:120, speed:90, damage:18, atkRange:40, atkCooldown:0.8, score:46, xp:30, headH:60, bossScale:1.2, isBoss:false, ability:'dive' },
  // BOSS
  zombieKing: {
    sprite:'zombieKing', hp:900, speed:42, damage:18, atkRange:60, atkCooldown:1.4,
    score:500, xp:200, headH:135, bossScale:1.4, isBoss:true, displayName:'僵尸王 ZOMBIE KING',
    ability:'slam',
  },
  spiderQueen: {
    sprite:'spiderQueen', hp:1200, speed:110, damage:14, atkRange:55, atkCooldown:1.0,
    score:800, xp:300, headH:60, bossScale:1.4, isBoss:true, displayName:'蜘蛛女王 SPIDER QUEEN',
    ability:'dash',
  },
  witherKing: {
    sprite:'witherKing', hp:1600, speed:55, damage:16, atkRange:70, atkCooldown:1.2,
    score:1200, xp:500, headH:115, bossScale:1.3, isBoss:true, displayName:'凋零之王 WITHER KING',
    ability:'shoot',
  },
  witherStorm: {
    sprite:'witherStorm', hp:2400, speed:62, damage:22, atkRange:80, atkCooldown:1.1,
    score:1800, xp:700, headH:140, bossScale:1.5, isBoss:true, displayName:'凋零风暴 WITHER STORM',
    ability:'witherStorm',
  },
  enderDragon: {
    sprite:'enderDragon', hp:3600, speed:78, damage:28, atkRange:90, atkCooldown:1.0,
    score:3000, xp:1200, headH:160, bossScale:1.6, isBoss:true, displayName:'末影龙 ENDER DRAGON',
    ability:'dragonBreath',
  },

  // 新增小怪 + 3 个 BOSS
  husk: { sprite: 'husk', hp: 60, speed: 42, damage: 10, atkRange: 30, atkCooldown: 1.0,
    score: 22, xp: 16, headH: 72, bossScale: 1, isBoss: false },
  ironGolem: { sprite: 'ironGolem', hp: 1100, speed: 46, damage: 20, atkRange: 70, atkCooldown: 1.2,
    score: 700, xp: 280, headH: 150, bossScale: 1.5, isBoss: true,
    displayName: '铁傀儡 IRON GOLEM', ability: 'slam' },
  warden: { sprite: 'warden', hp: 1900, speed: 70, damage: 22, atkRange: 100, atkCooldown: 1.0,
    score: 1400, xp: 560, headH: 130, bossScale: 1.45, isBoss: true,
    displayName: '监守者 WARDEN', ability: 'sonicBoom' },
  mummyKing: { sprite: 'mummyKing', hp: 4200, speed: 64, damage: 30, atkRange: 95, atkCooldown: 1.0,
    score: 3600, xp: 1500, headH: 170, bossScale: 1.7, isBoss: true,
    displayName: '法老王 MUMMY KING · 终末', ability: 'curse' },
};

var Player = {
  character: 'steve',
  x: 120, y: CFG.DEPTH_MAX * 0.55,
  hp: CFG.PLAYER_HP, hpMax: CFG.PLAYER_HP,
  facing: 1, walkFrame: 0, walkT: 0,
  atkT: 0, atkCD: 0, atkLanded: false, atkBuffer: 0,
  // 蓄力/攻击类型
  chargeAtAtk: 1.0,         // 本次攻击触发时的蓄力比例 (0..1)
  wasCritical: false,       // 本次是否暴击
  wasStrong: false,         // 本次是否重击（蓄满）
  sprinting: false,         // 当前是否疾跑
  combo: 0, comboT: 0,                       // 连击
  hitFlash: 0, invuln: 0,
  // 武器
  weapon: 'sword',
  inventory: { sword: true, axe: false, spear: false, bow: false },
  // 武器材料等级（每把武器独立 0..4）
  weaponTiers: { sword: 0, axe: 0, spear: 0, bow: 0 },
  // 武器附魔（每把武器最多 3 个附魔 id）
  weaponEnchants: { sword: [], axe: [], spear: [], bow: [] },
  // 拾取附魔书后待选目标（key 形式 'sword' / 'axe' / 'spear' / 'bow'，null = 未选）
  pendingEnchant: null,
  pendingUpgrade: null,  // { stoneKey, stone, options }
  // 护甲
  armor: null,                                // null | 'leather' | 'iron' | 'diamond'
  // 等级 / XP
  level: 1, xp: 0, xpToNext: 100,
  bonusAtk: 0,                                // 升级带来的额外伤害
  // 大招
  energy: 0,
  ultActive: false, ultT: 0,
  // 多命
  lives: CFG.LIVES_START,
  score: 0, kills: 0,
  alive: true,
  deathT: 0,

  reset(fullReset) {
    this.x = 120; this.y = CFG.DEPTH_MAX * 0.55;
    this.facing = 1; this.walkFrame = 0; this.walkT = 0;
    this.atkT = 0; this.atkCD = 0; this.atkLanded = false; this.atkBuffer = 0;
    this.combo = 0; this.comboT = 0;
    this.hitFlash = 0;
    if (fullReset) {
      this.hpMax = CFG.PLAYER_HP;
      this.hp = this.hpMax;
      this.weapon = 'sword';
      this.inventory = { sword: true, axe: false, spear: false, bow: false };
      this.weaponTiers = { sword: 0, axe: 0, spear: 0, bow: 0 };
      this.weaponEnchants = { sword: [], axe: [], spear: [], bow: [] };
      this.pendingEnchant = null;
      this.pendingUpgrade = null;
      this.armor = null;
      this.ingots = { wood: 0, cobble: 0, iron: 0, diamond: 0, netherite: 0 };
      this.stones = { stone: 0, iron: 0, diamond: 0, netherite: 0 };
      this.level = 1; this.xp = 0; this.xpToNext = 100; this.bonusAtk = 0;
      this.energy = 0;
      this.lives = CFG.LIVES_START;
      this.score = 0; this.kills = 0;
      this.invuln = 0;
    } else {
      this.hp = this.hpMax;
      this.invuln = CFG.INVULN_RESPAWN;
    }
    this.ultActive = false; this.ultT = 0;
    this.alive = true; this.deathT = 0;
  },

  reduce() {  // 护甲减伤系数
    return this.armor ? ARMORS[this.armor].reduce : 0;
  },

  totalAtk(weaponKey) {
    return WEAPONS[weaponKey].damage + this.bonusAtk;
  },

  switchWeaponCycle() {
    const owned = Object.keys(this.inventory).filter(k => this.inventory[k]);
    if (owned.length <= 1) return;
    const i = owned.indexOf(this.weapon);
    this.weapon = owned[(i + 1) % owned.length];
    Effects.spawnText(this.x, this.screenY() - 80, '> ' + WEAPONS[this.weapon].name, '#7fdfff');
  },
  switchWeaponIdx(idx) {
    const keys = ['sword', 'axe', 'spear', 'bow'];
    const k = keys[idx];
    if (k && this.inventory[k] && this.weapon !== k) {
      this.weapon = k;
      Effects.spawnText(this.x, this.screenY() - 80, '> ' + WEAPONS[k].name, '#7fdfff');
    }
  },

  pickWeapon(k) {
    if (!this.inventory[k]) {
      this.inventory[k] = true;
      this.weapon = k;
      Effects.spawnText(this.x, this.screenY() - 70, '获得 ' + WEAPONS[k].name + '!', '#ffe066');
    } else {
      // 已有 → 转换为少量能量
      this.energy = Math.min(CFG.ULT_MAX, this.energy + 15);
      Effects.spawnText(this.x, this.screenY() - 70, '+15 能量', '#7fdfff');
    }
  },

  pickArmor(k) {
    const tiers = ['leather', 'iron', 'diamond'];
    const newIdx = tiers.indexOf(k);
    const curIdx = this.armor ? tiers.indexOf(this.armor) : -1;
    if (newIdx > curIdx) {
      // 升级护甲 → 累计加 maxHP
      const oldAdd = curIdx >= 0 ? ARMORS[this.armor].maxHpAdd : 0;
      this.hpMax = this.hpMax - oldAdd + ARMORS[k].maxHpAdd;
      this.hp = Math.min(this.hpMax, this.hp + ARMORS[k].maxHpAdd);
      this.armor = k;
      Effects.spawnText(this.x, this.screenY() - 70, '装备 ' + ARMORS[k].name, '#7fff7f');
    } else {
      // 同级或更低 → 修复护甲（满血额外加 10）
      this.hp = Math.min(this.hpMax, this.hp + 10);
      Effects.spawnText(this.x, this.screenY() - 70, '修复 +10 HP', '#7fff7f');
    }
  },

  pickFood(k) {
    const heal = FOODS[k].heal;
    this.hp = Math.min(this.hpMax, this.hp + heal);
    Effects.spawnText(this.x, this.screenY() - 70, '+' + heal + ' HP', '#ff7f7f');
  },

  pickUpgrade(stoneKey) {
    // 拾取锻造石：入袋。tab 打开物品栏可看。升级仍按 Y 主动触发。
    if (!UPGRADE_STONES[stoneKey]) return;
    this.stones[stoneKey] = (this.stones[stoneKey] || 0) + 1;
    Effects.spawnText(this.x, this.screenY() - 70, '+1 ' + UPGRADE_STONES[stoneKey].name, UPGRADE_STONES[stoneKey].color);
  },

  pickIngot(ingotKey) {
    // 拾取锭：入袋。升级需要按当前 tier 消耗对应数量锭。
    if (!INGOTS[ingotKey]) return;
    this.ingots[ingotKey] = (this.ingots[ingotKey] || 0) + 1;
    Effects.spawnText(this.x, this.screenY() - 70, '+1 ' + INGOTS[ingotKey].name, INGOTS[ingotKey].color);
  },

  // 检查武器升级到指定 tier 需要的材料是否齐全
  canUpgradeWeapon(weaponKey, targetTier) {
    if (targetTier <= (this.weaponTiers[weaponKey] || 0)) return false;
    const req = UPGRADE_REQ[targetTier];
    if (!req) return false;
    if ((this.stones[UPGRADE_STONE_KEY_BY_TIER[targetTier]] || 0) < 1) return false;
    if ((this.ingots[req.ingot] || 0) < req.count) return false;
    if (req.extra) {
      for (const ek in req.extra) {
        if ((this.ingots[ek] || 0) < req.extra[ek]) return false;
      }
    }
    return true;
  },

  upgradeWeaponTo(weaponKey, targetTier) {
    if (!this.canUpgradeWeapon(weaponKey, targetTier)) return false;
    const req = UPGRADE_REQ[targetTier];
    this.stones[UPGRADE_STONE_KEY_BY_TIER[targetTier]] -= 1;
    this.ingots[req.ingot] -= req.count;
    if (req.extra) for (const ek in req.extra) this.ingots[ek] -= req.extra[ek];
    this.weaponTiers[weaponKey] = targetTier;
    return true;
  },

  // 拾取附魔书：标记 pendingEnchant，等玩家按数字键
  pickBook(enchId) {
    const ench = ENCHANTMENTS[enchId];
    if (!ench) return;
    const owned = Object.keys(this.inventory).filter(k => this.inventory[k]);
    if (owned.length === 0) {
      this.energy = Math.min(CFG.ULT_MAX, this.energy + 15);
      Effects.spawnText(this.x, this.screenY() - 70, '附魔书→能量 +15', '#7fdfff');
      return;
    }
    this.pendingEnchant = { enchId, ench, options: owned.slice() };
    Effects.spawnText(this.x, this.screenY() - 100, '按 T 给当前武器附加 ' + ench.name, ench.color);
  },

  applyEnchant(weaponKey) {
    if (!this.pendingEnchant) return false;
    const { enchId } = this.pendingEnchant;
    const list = this.weaponEnchants[weaponKey];
    if (list.length >= 3) {
      Effects.spawnText(this.x, this.screenY() - 70, WEAPONS[weaponKey].name + ' 附魔槽已满', '#ff5a3a');
      return false;
    }
    if (list.indexOf(enchId) >= 0) {
      Effects.spawnText(this.x, this.screenY() - 70, '已有 ' + ENCHANTMENTS[enchId].name, '#aaa');
      this.pendingEnchant = null;
      return false;
    }
    list.push(enchId);
    Effects.spawnText(this.x, this.screenY() - 70, WEAPONS[weaponKey].name + ' ← ' + ENCHANTMENTS[enchId].name, ENCHANTMENTS[enchId].color);
    Effects.spawnRing(this.x, this.screenY() - 20, ENCHANTMENTS[enchId].color);
    this.pendingEnchant = null;
    return true;
  },

  applyUpgrade(weaponKey) {
    if (!this.inventory[weaponKey]) return false;
    const cur = this.weaponTiers[weaponKey] || 0;
    const target = cur + 1;
    if (target > 4) {
      Effects.spawnText(this.x, this.screenY() - 70, WEAPONS[weaponKey].name + ' 已满级', '#aaa');
      return false;
    }
    if (!this.canUpgradeWeapon(weaponKey, target)) {
      const req = UPGRADE_REQ[target];
      const haveStone = (this.stones[UPGRADE_STONE_KEY_BY_TIER[target]] || 0);
      const haveIngot = (this.ingots[req.ingot] || 0);
      Effects.spawnText(this.x, this.screenY() - 70,
        '材料不足: ' + (haveStone < 1 ? '锻造石×' + (1 - haveStone) + ' ' : '') +
        (haveIngot < req.count ? INGOTS[req.ingot].name + '×' + (req.count - haveIngot) : ''),
        '#ff5a3a');
      return false;
    }
    this.upgradeWeaponTo(weaponKey, target);
    const stone = UPGRADE_STONES[UPGRADE_STONE_KEY_BY_TIER[target]];
    Effects.spawnText(this.x, this.screenY() - 70, WEAPONS[weaponKey].name + ' → ' + stone.name + '!', stone.color);
    Effects.spawnRing(this.x, this.screenY() - 20, stone.color);
    return true;
  },

  gainXp(amount) {
    this.xp += amount;
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level += 1;
      this.bonusAtk += 3;
      const oldMax = this.hpMax;
      this.hpMax += 12;
      this.hp = Math.min(this.hpMax, this.hp + (this.hpMax - oldMax) + 30);
      this.xpToNext = Math.floor(this.xpToNext * 1.45);
      Effects.spawnText(this.x, this.screenY() - 95, 'LEVEL UP! Lv.' + this.level, '#ffd866');
      Effects.spawnRing(this.x, this.screenY() - 20, '#ffd866');
    }
  },

  gainEnergy(amount) {
    if (this.ultActive) return;
    this.energy = Math.min(CFG.ULT_MAX, this.energy + amount);
  },

  tryUltimate() {
    if (this.ultActive) return;
    if (this.energy < CFG.ULT_MAX) {
      Effects.spawnText(this.x, this.screenY() - 80, '能量不足', '#aaa');
      return;
    }
    this.ultActive = true; this.ultT = 0.6;
    this.energy = 0; this.invuln = Math.max(this.invuln, 0.7);
    Effects.spawnText(this.x, this.screenY() - 95, '★ ULTIMATE ★', '#ff6bff');
  },

  update(dt) {
    if (!this.alive) {
      this.deathT += dt;
      return;
    }
    this.atkCD = Math.max(0, this.atkCD - dt);
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.invuln = Math.max(0, this.invuln - dt);
    // v11: 角色始终轻微晃动 (呼吸/等待动画)
    this.bobT = (this.bobT || 0) + dt;
    if (this.comboT > 0) {
      this.comboT -= dt;
      if (this.comboT <= 0) this.combo = 0;
    }

    // 大招处理
    if (this.ultActive) {
      this.ultT -= dt;
      // 持续 AOE 命中
      Combat.ultTick(dt);
      if (this.ultT <= 0) { this.ultActive = false; this.ultT = 0; }
    }

    // 输入处理
    const wc = Input.consumeWeaponCycle();
    if (wc) this.switchWeaponCycle();
    const ws = Input.consumeWeaponSet();
    if (ws >= 0) this.switchWeaponIdx(ws);
    if (Input.consumeUlt()) this.tryUltimate();
    // 应用待选附魔 / 升级到当前武器
    if (Input.consumeEnchantConfirm() && this.pendingEnchant) {
      this.applyEnchant(this.weapon);
    }
    if (Input.consumeUpgradeConfirm()) {
      // Y 键：尝试给当前武器升一级
      this.applyUpgrade(this.weapon);
    }

    const ax = Input.axisX();
    const ay = Input.axisY();
    const moving = (ax !== 0 || ay !== 0);
    this.sprinting = Input.sprinting() && moving;

    const atkSlow = (this.atkT > 0) ? 0.75 : 1.0;
    const ultSlow = this.ultActive ? 1.2 : 1.0;
    const depthBoost = 0.85 + 0.30 * (this.y / CFG.DEPTH_MAX);
    const lvlBoost = 1 + Math.min(0.30, (this.level - 1) * 0.04);
    const sprintMul = this.sprinting ? 1.45 : 1.0;
    const comboSpeed = 1 + Math.min(0.3, Math.min(this.combo, 3) * 0.1);

    this.x += ax * CFG.PLAYER_SPEED * depthBoost * atkSlow * ultSlow * lvlBoost * sprintMul * comboSpeed * dt;
    this.y += ay * CFG.PLAYER_SPEED * 0.55 * atkSlow * ultSlow * lvlBoost * sprintMul * comboSpeed * dt;
    this.y = clamp(this.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);

    if (ax !== 0) this.facing = ax > 0 ? 1 : -1;

    if (moving) { this.walkT += dt * 8; this.walkFrame = (this.walkT | 0) % 4; }
    else {
      // v11: 站立时也保持轻微帧动 (1-3 循环)
      this.walkT += dt * 1.5;
      this.walkFrame = (this.walkT | 0) % 4;
    }

    // v12: 脚步节奏 — 每当 walkFrame 从 0→1 或 2→3 时 (即腿触地) spawn 脚印
    if (moving && this.alive) {
      this.stepT = (this.stepT || 0) + dt;
      var newFrame = this.walkFrame;
      if (this.lastStepFrame !== undefined && newFrame !== this.lastStepFrame) {
        // frame 变化 = 腿跨步瞬间
        if (newFrame === 1 || newFrame === 3) {
          // 1 = 右脚触地, 3 = 左脚触地
          var side = (newFrame === 1) ? 1 : 0;
          Effects.spawnFootstep(this.x, this.screenY(), side);
        }
      }
      this.lastStepFrame = newFrame;
    }

    // 攻击输入缓冲
    if (Input.consumeAttack()) this.atkBuffer = 0.15;
    if (this.atkBuffer > 0) this.atkBuffer -= dt;

    // 攻击
    if (this.atkBuffer > 0 && this.atkT <= 0 && !this.ultActive) {
      this.atkBuffer = 0;
      const w = WEAPONS[this.weapon];
      // 蓄力比例：cd 已恢复的部分（0..1）
      const charge = clamp(1 - this.atkCD / w.cd, 0, 1);
      this.chargeAtAtk = Math.max(ATK.weakMin, charge);
      this.wasStrong = charge >= 0.995;
      this.wasCritical = Math.random() < ATK.critChance;
      this.atkT = 1; this.atkCD = w.cd;
      this.atkLanded = false;
      this.combo++; this.comboT = CFG.COMBO_WINDOW;
      // bow 立刻发射（也支持蓄力），melee 在中段命中
      if (w.type === 'ranged') {
        Combat.shoot();
        this.atkLanded = true;
      }
    }

    if (this.atkT > 0) {
      const w = WEAPONS[this.weapon];
      const prev = this.atkT;
      this.atkT -= dt / w.dur;
      if (this.atkT < 0) this.atkT = 0;
      if (!this.atkLanded && prev > 0.5 && this.atkT <= 0.5) {
        this.atkLanded = true;
        if (w.type === 'melee') Combat.swing();
      }
    }
  },

  takeHit(dmg) {
    if (!this.alive || this.invuln > 0 || this.ultActive) return;
    const reduce = this.reduce();
    const final = Math.max(1, Math.floor(dmg * (1 - reduce)));
    this.hp -= final;
    this.hitFlash = 0.18;
    this.invuln = 0.55;
    Effects.spawnBlood(this.x, this.screenY() - 28, '#c33');
    Effects.spawnText(this.x, this.screenY() - 50, '-' + final, '#ff6666');
    if (this.hp <= 0) {
      this.hp = 0; this.alive = false; this.deathT = 0;
    }
  },

  screenX() { return this.x - Renderer.getCamera(); },
  screenY() { return Renderer.depthToScreenY(this.y); },
  scale()   { return Renderer.depthToScale(this.y); },
};

// 敌人池
var Enemies = makePool(() => ({
  type: null, key: '', x: 0, y: 0,
  hp: 0, hpMax: 0,
  speed: 0, damage: 0, atkRange: 0, atkCD: 0,
  walkT: 0, walkFrame: 0,
  hitFlash: 0, knockback: 0,
  score: 0, xp: 0,
  isBoss: false, ability: '', specialT: 0,
  // 特殊行为字段
  fuseT: 0, swell: 0,        // 苦力怕引信
  tpT: 0, tpAlpha: 1,        // 末影人瞬移 (淡入)
  throwCD: 0,                // 女巫扔药水
  // 附魔 debuff
  burnT: 0,                  // 燃烧剩余时间
  frostT: 0,                 // 冰霜减速剩余时间
  _dead: false,
}), 40);

function spawnEnemy(typeKey, opts) {
  const t = ENEMY_TYPES[typeKey];
  const e = Enemies.spawn();
  e.type = t; e.key = typeKey;
  if (opts && opts.x != null) { e.x = opts.x; e.y = opts.y; }
  else {
    e.x = Renderer.getCamera() + CFG.W + 30 + Math.random() * 60;
    e.y = CFG.DEPTH_MIN + 20 + Math.random() * (CFG.DEPTH_MAX - 30);
  }
  e.hp = e.hpMax = t.hp;
  e.speed = t.speed;
  e.damage = t.damage;
  e.atkRange = t.atkRange;
  e.atkCD = 0.4 + Math.random() * 0.6;
  e.walkT = Math.random() * 4;
  e.walkFrame = 0;
  e.hitFlash = 0;
  e.knockback = 0;
  e.score = t.score;
  e.xp = t.xp;
  e.isBoss = !!t.isBoss;
  e.ability = t.ability || '';
  e.specialT = 2.5;
  // 特殊字段重置
  e.fuseT = 0; e.swell = 0;
  e.tpT = 2.0 + Math.random() * 2.0; e.tpAlpha = 1;
  e.throwCD = 1.0 + Math.random() * 1.5;
  return e;
}

function updateEnemy(e, dt) {
  if (e._dead) return;
  e.hitFlash = Math.max(0, e.hitFlash - dt);
  e.atkCD = Math.max(0, e.atkCD - dt);
  e.walkT += dt * 6;
  e.walkFrame = (e.walkT | 0) % 4;
  // 附魔 debuff: 燃烧 + 冰霜
  if (e.burnT > 0) {
    e.burnT = Math.max(0, e.burnT - dt);
    if (((e.burnT * 6) | 0) % 2 === 0) {
      e.hp -= 3 * dt;
      if (e.hp <= 0) { Combat.killEnemy(e); return; }
    }
  }
  if (e.frostT > 0) {
    e.frostT = Math.max(0, e.frostT - dt);
  }
  if (e.knockback !== 0) {
    e.x += e.knockback * dt;
    e.knockback *= 0.86;
    if (Math.abs(e.knockback) < 5) e.knockback = 0;
  }
  // 末影人瞬移淡入
  if (e.tpAlpha < 1) e.tpAlpha = Math.min(1, e.tpAlpha + dt * 4);

  if (!Player.alive) return;

  // BOSS 特殊技能：按血量阶段调整冷却 + 多种技能轮换
  if (e.isBoss) {
    e.specialT -= dt;
    if (e.specialT <= 0) {
      const hpRatio = e.hp / e.hpMax;
      // 血量越低冷却越短（>50%:3.0, >25%:2.0, ≤25%:1.2）
      const cd = hpRatio > 0.5 ? 2.8 + Math.random() * 0.6
              : hpRatio > 0.25 ? 1.8 + Math.random() * 0.5
              :                  1.0 + Math.random() * 0.4;
      e.specialT = cd;
      bossSpecial(e);
    }
  }

  const dx = Player.x - e.x;
  const dy = Player.y - e.y;
  const dist = Math.hypot(dx, dy * 1.3);

  // ── 苦力怕：现版本已会引信；升级为"绕后"型引信（绕到玩家背后更危险）──
  if (e.ability === 'explode') {
    if (dist < 90) {
      if (e.fuseT === 0) e.fuseT = 1.6;
      e.fuseT -= dt;
      e.swell = (Math.sin(performance.now() * 0.02) > 0) ? 1 : 0;
      if (e.fuseT <= 0) {
        creeperExplode(e);
        Enemies.kill(e);
        return;
      }
      // 引信期间尝试绕到玩家身后：朝 (playerX - 30*facing) 移动
      if (dist > 30) {
        const inv = 1 / (dist || 1);
        const flankX = e.x + (Player.x - 50 * (Player.facing || 1) - e.x) * 0.6;
        const tdx = flankX - e.x;
        e.x += tdx * 0.02 * e.speed * dt * 5;
        e.x += dx * inv * e.speed * 0.35 * dt;
        e.y += dy * inv * e.speed * 0.5 * dt;
        e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
      }
    } else if (e.fuseT > 0) {
      e.fuseT = Math.min(1.6, e.fuseT + dt * 0.6);
      e.swell = 0;
      if (e.fuseT >= 1.6) e.fuseT = 0;
    }
    if (e.fuseT === 0 && dist > 30) {
      // 正常追击
      const inv = 1 / (dist || 1);
      e.x += dx * inv * e.speed * dt;
      e.y += dy * inv * e.speed * 0.6 * dt;
      e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
    }
    return;
  }

  // ── 末影人：智能瞬移（玩家血量低 → 频繁瞬移到背后；高血量 → 远距观察）──
  if (e.ability === 'teleport') {
    e.tpT -= dt;
    if (e.tpT <= 0) {
      // 智能瞬移：血量越低 cd 越短
      const pHpRatio = Player.hp / Player.hpMax;
      const baseCd = pHpRatio < 0.4 ? 1.2 : pHpRatio < 0.7 ? 2.2 : 3.5;
      e.tpT = baseCd + Math.random() * 1.0;
      endermanTeleport(e);
      return;
    }
    // 末影人移动：距离 < 60 时绕圈（横向 strafe），距离 > 60 时径直追
    if (dist > e.atkRange) {
      // 远距：保持距离并观察（不直接追）
      if (dist > 180) {
        const inv = 1 / (dist || 1);
        e.x += dx * inv * e.speed * 0.85 * dt;
        e.y += dy * inv * e.speed * 0.5 * dt;
      } else {
        // 中距：横移绕圈
        e.brainT = (e.brainT || 0) - dt;
        if (e.brainT <= 0) {
          e.brainT = 0.8 + Math.random() * 0.6;
          e.flankDir = Math.random() < 0.5 ? 1 : -1;
        }
        e.x += e.flankDir * e.speed * 0.6 * dt;
        e.y += Math.sin((performance.now() * 0.003) + (e.flankDir || 0)) * e.speed * 0.3 * dt;
      }
      e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
    } else if (e.atkCD <= 0) {
      e.atkCD = e.type.atkCooldown;
      if (Math.abs(Player.y - e.y) < CFG.ATTACK_DEPTH_TOL + 8) Player.takeHit(e.damage);
    }
    return;
  }

  // ── 女巫：绕圈投掷（投掷之间不站立不动，而是左右小幅横移）──
  if (e.ability === 'potion') {
    e.throwCD -= dt;
    e.brainT = (e.brainT || 0) - dt;
    if (e.brainT <= 0) {
      e.brainT = 0.5 + Math.random() * 0.4;
      e.flankDir = Math.random() < 0.5 ? 1 : -1;
    }
    const farEnough = dist > 140;
    if (farEnough) {
      // 站住扔，但左右小幅横移
      e.x += e.flankDir * e.speed * 0.25 * dt;
      if (e.throwCD <= 0) {
        e.throwCD = e.type.atkCooldown;
        const dir = Math.sign(Player.x - e.x) || 1;
        Projectiles.spawnPotion(e.x, e.y, dir, e.damage);
        // 投掷后短暂后退
        e.knockback = -dir * 60;
      }
    } else {
      // 靠太近：斜向后退（绕圈）
      const inv = 1 / (dist || 1);
      e.x -= dx * inv * e.speed * 0.8 * dt;
      e.x += e.flankDir * e.speed * 0.6 * dt;
      e.y -= dy * inv * e.speed * 0.4 * dt;
      e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
    }
    return;
  }

  // ── 通用敌人：战术状态机（chase / strafe / flank / circle）──

  // ── 潜影贝：保持距离，发射追踪弹
  if (e.ability === 'shulkerBullet') {
    e.brainT = (e.brainT || 0) - dt;
    if (e.brainT <= 0) { e.brainT = 0.7 + Math.random() * 0.5; e.flankDir = Math.random() < 0.5 ? 1 : -1; }
    if (dist > 200) {
      const inv = 1 / (dist || 1);
      e.x += dx * inv * e.speed * 0.8 * dt;
      e.y += dy * inv * e.speed * 0.5 * dt;
    } else {
      // 横移走位
      e.x += e.flankDir * e.speed * 0.5 * dt;
    }
    e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
    if (e.atkCD <= 0) {
      e.atkCD = e.type.atkCooldown;
      const dir = Math.sign(Player.x - e.x) || 1;
      Projectiles.spawnShulkerBullet(e.x, e.y, dir, e.damage);
    }
    return;
  }

  // ── 凋零骷髅：保持中距横移 + 投弹
  if (e.ability === 'witherShot') {
    if (dist > 220) {
      const inv = 1 / (dist || 1);
      e.x += dx * inv * e.speed * 0.9 * dt;
      e.y += dy * inv * e.speed * 0.5 * dt;
    } else if (dist < 90) {
      const inv = 1 / (dist || 1);
      e.x -= dx * inv * e.speed * 0.7 * dt;
      e.y -= dy * inv * e.speed * 0.3 * dt;
    } else {
      e.brainT = (e.brainT || 0) - dt;
      if (e.brainT <= 0) { e.brainT = 0.6; e.flankDir = Math.random() < 0.5 ? 1 : -1; }
      e.x += e.flankDir * e.speed * 0.6 * dt;
    }
    e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
    if (e.atkCD <= 0 && dist < 280) {
      e.atkCD = e.type.atkCooldown;
      const dir = Math.sign(Player.x - e.x) || 1;
      Projectiles.spawnWitherShot(e.x, e.y, dir, e.damage);
    }
    return;
  }

  // ── 末影龙幼崽：上下俯冲，制造攻击窗口
  if (e.ability === 'dive') {
    e.brainT = (e.brainT || 0) - dt;
    if (e.brainT <= 0) {
      e.brainT = 0.8 + Math.random() * 0.4;
      e.flankDir = Math.random() < 0.5 ? 1 : -1;
    }
    if (dist > 100) {
      // 远处上下浮动
      const inv = 1 / (dist || 1);
      e.x += dx * inv * e.speed * 0.7 * dt;
      e.y += dy * inv * e.speed * 0.5 * dt + Math.sin(performance.now() * 0.005) * 40 * dt;
    } else {
      // 俯冲
      const inv = 1 / (dist || 1);
      e.x += dx * inv * e.speed * 1.3 * dt;
      e.y += dy * inv * e.speed * 0.8 * dt;
    }
    e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
    if (e.atkCD <= 0 && dist < e.atkRange) {
      e.atkCD = e.type.atkCooldown;
      if (Math.abs(Player.y - e.y) < CFG.ATTACK_DEPTH_TOL + 12) Player.takeHit(e.damage);
    }
    return;
  }

  // ── 末影螨：群体行为（快速接近，不规则移动）
  if (e.ability === 'swarm') {
    if (dist > 20) {
      const inv = 1 / (dist || 1);
      e.x += dx * inv * e.speed * dt;
      e.y += dy * inv * e.speed * 0.7 * dt;
      e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
    } else if (e.atkCD <= 0) {
      e.atkCD = e.type.atkCooldown;
      if (Math.abs(Player.y - e.y) < CFG.ATTACK_DEPTH_TOL) Player.takeHit(e.damage);
    }
    return;
  }

  // ── 岩浆怪：跳跃突进（charge 行为）
  if (e.ability === 'hop') {
    if (dist > 80) {
      // 跳跃式突进（用 charge 同样的高速度）
      const inv = 1 / (dist || 1);
      e.x += dx * inv * e.speed * 1.4 * dt;
      e.y += dy * inv * e.speed * 0.8 * dt;
      e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
    } else if (e.atkCD <= 0) {
      e.atkCD = e.type.atkCooldown;
      if (Math.abs(Player.y - e.y) < CFG.ATTACK_DEPTH_TOL) Player.takeHit(e.damage);
    }
    return;
  }

  // ── 通用敌人：战术状态机（chase / strafe / flank / circle）──
  // 根据敌人类型初始化 brain 字段
  if (e.brain === undefined) {
    e.brain = 'chase';
    e.brainT = 0.6 + Math.random() * 0.6;
    e.flankDir = Math.random() < 0.5 ? 1 : -1;
  }
  e.brainT -= dt;
  // 战术切换
  if (e.brainT <= 0) {
    // 不同敌人性格不同
    const t = e.type;
    const flavor = t.sprite;  // 'zombie' / 'skeleton' / 'spider' / 'wither' / 'magmaCube'
    if (flavor === 'zombie') {
      // 僵尸：80% 追击、20% 侧步绕后
      e.brain = Math.random() < 0.8 ? 'chase' : 'flank';
      e.brainT = e.brain === 'flank' ? 0.9 : 0.6 + Math.random() * 0.4;
    } else if (flavor === 'skeleton') {
      // 骷髅：保持距离 + 横向走位，玩家靠近时后退
      if (dist < 110) e.brain = 'retreat';
      else if (Math.random() < 0.4) e.brain = 'strafe';
      else e.brain = 'chase';
      e.brainT = 0.7 + Math.random() * 0.5;
    } else if (flavor === 'spider') {
      // 蜘蛛：左右环绕 + 偶发跳跃突进
      e.brain = Math.random() < 0.6 ? 'circle' : (Math.random() < 0.5 ? 'chase' : 'flank');
      e.brainT = 0.5 + Math.random() * 0.4;
    } else if (flavor === 'wither') {
      // 凋零骷髅：保持中距横移 + 投弹
      e.brain = dist < 90 ? 'retreat' : (Math.random() < 0.5 ? 'strafe' : 'chase');
      e.brainT = 0.8 + Math.random() * 0.5;
    } else if (flavor === 'magmaCube') {
      // 岩浆怪：跳跃突进
      e.brain = dist > 100 ? 'charge' : 'circle';
      e.brainT = 0.4 + Math.random() * 0.3;
    } else {
      e.brain = 'chase';
      e.brainT = 0.6;
    }
    e.flankDir = Math.random() < 0.5 ? 1 : -1;
  }

  // 应用战术（含冰霜减速）
  const speedMul = e.frostT > 0 ? 0.5 : 1.0;
  const effSpeed = e.speed * speedMul;
  if (e.brain === 'chase') {
    // 直接追击
    if (dist > e.atkRange) {
      const inv = 1 / (dist || 1);
      e.x += dx * inv * effSpeed * dt;
      e.y += dy * inv * effSpeed * 0.6 * dt;
      e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
    } else if (e.atkCD <= 0) {
      e.atkCD = e.type.atkCooldown;
      if (Math.abs(Player.y - e.y) < CFG.ATTACK_DEPTH_TOL + 8) Player.takeHit(e.damage);
    }
  } else if (e.brain === 'strafe') {
    // 横移：保持距离 + 横向（远离/接近）
    const wantDist = 130;
    const inv = 1 / (dist || 1);
    if (dist > wantDist + 20) {
      e.x += dx * inv * e.speed * 0.7 * dt;
    } else if (dist < wantDist - 20) {
      e.x -= dx * inv * e.speed * 0.6 * dt;
    }
    e.x += e.flankDir * e.speed * 0.85 * dt;
    e.y += dy * inv * e.speed * 0.4 * dt;
    e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
    // 横移时可投弹
    if (e.atkCD <= 0 && Math.abs(Player.y - e.y) < CFG.ATTACK_DEPTH_TOL + 8) {
      e.atkCD = e.type.atkCooldown;
      Player.takeHit(e.damage);
    }
  } else if (e.brain === 'retreat') {
    // 后退
    if (dist < 180) {
      const inv = 1 / (dist || 1);
      e.x -= dx * inv * e.speed * 0.7 * dt;
      e.x += e.flankDir * e.speed * 0.3 * dt;
      e.y -= dy * inv * e.speed * 0.35 * dt;
      e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
    } else if (dist > e.atkRange) {
      const inv = 1 / (dist || 1);
      e.x += dx * inv * e.speed * dt;
      e.y += dy * inv * e.speed * 0.6 * dt;
      e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
    } else if (e.atkCD <= 0) {
      e.atkCD = e.type.atkCooldown;
      if (Math.abs(Player.y - e.y) < CFG.ATTACK_DEPTH_TOL + 8) Player.takeHit(e.damage);
    }
  } else if (e.brain === 'flank') {
    // 绕后：先斜向玩家身后侧，再直冲
    const backX = Player.x - 60 * (Player.facing || 1);
    const tdx = backX - e.x;
    const tdy = Player.y - e.y;
    const td = Math.hypot(tdx, tdy * 1.3) || 1;
    e.x += tdx / td * e.speed * 0.95 * dt;
    e.y += tdy / td * e.speed * 0.6 * dt;
    e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
  } else if (e.brain === 'circle') {
    // 环绕：绕玩家做圆周运动
    const wantDist = 90;
    const inv = 1 / (dist || 1);
    if (dist > wantDist + 30) {
      e.x += dx * inv * e.speed * 0.8 * dt;
    } else if (dist < wantDist - 30) {
      e.x -= dx * inv * e.speed * 0.5 * dt;
    }
    // 切向力
    const tx = -dy * inv;
    const ty = dx * inv;
    e.x += tx * e.flankDir * e.speed * 0.9 * dt;
    e.y += ty * e.flankDir * e.speed * 0.55 * dt;
    e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
  } else if (e.brain === 'charge') {
    // 跳跃突进：直冲 + 速度高
    if (dist > 30) {
      const inv = 1 / (dist || 1);
      e.x += dx * inv * e.speed * 1.6 * dt;
      e.y += dy * inv * e.speed * 0.7 * dt;
      e.y = clamp(e.y, CFG.DEPTH_MIN, CFG.DEPTH_MAX);
    } else if (e.atkCD <= 0) {
      e.atkCD = e.type.atkCooldown;
      if (Math.abs(Player.y - e.y) < CFG.ATTACK_DEPTH_TOL + 8) Player.takeHit(e.damage);
    }
  }
}
// 苦力怕爆炸：范围伤害 + 巨大冲击波
function creeperExplode(e) {
  const ex = e.x, ey = e.y;
  Effects.spawnRing(ex, Renderer.depthToScreenY(ey), '#ffaa44');
  Effects.spawnRing(ex, Renderer.depthToScreenY(ey) - 8, '#ffffff');
  // 大量火花
  for (let i = 0; i < 14; i++) Effects.spawnBlood(ex, Renderer.depthToScreenY(ey) - 10, '#ff8033');
  // 玩家伤害
  const pDist = Math.hypot(Player.x - ex, (Player.y - ey) * 1.3);
  if (pDist < 90) {
    const k = Math.max(0.4, 1 - pDist / 90);
    Player.takeHit(Math.floor(e.damage * k));
  }
  // 波及其它敌人（友伤）
  for (const o of Enemies.list()) {
    if (o._dead || o === e) continue;
    const d = Math.hypot(o.x - ex, (o.y - ey) * 1.3);
    if (d < 80) {
      const dmg = Math.floor(40 * Math.max(0.3, 1 - d / 80));
      o.hp -= dmg; o.hitFlash = 0.15;
      o.knockback = Math.sign(o.x - ex) * 200;
      if (o.hp <= 0) Combat.killEnemy(o);
    }
  }
  // 波及宠物
  if (typeof Pets !== 'undefined') Pets.applyAreaDamage(ex, ey, 80, 25);
  // 短暂屏幕震动（用相机抖动模拟）
  Effects.shake = (Effects.shake || 0) + 0.3;
}

// 末影人瞬移
function endermanTeleport(e) {
  // 老位置的紫色粒子
  for (let i = 0; i < 12; i++) Effects.spawnBlood(e.x, Renderer.depthToScreenY(e.y) - 30, '#c87ef0');
  // 新位置：玩家附近 ±120 或 ±50 深度
  const side = Math.random() < 0.5 ? -1 : 1;
  e.x = Player.x + side * (90 + Math.random() * 60);
  e.y = clamp(Player.y + (Math.random() - 0.5) * 80, CFG.DEPTH_MIN + 10, CFG.DEPTH_MAX - 10);
  e.tpAlpha = 0;   // 淡入
  // 新位置的紫色粒子
  for (let i = 0; i < 12; i++) Effects.spawnBlood(e.x, Renderer.depthToScreenY(e.y) - 30, '#c87ef0');
}

function bossSpecial(e) {
  if (e.ability === 'slam') {
    // 僵尸王：地面震击 —— 玩家在大范围内受伤
    Effects.spawnRing(e.x, Renderer.depthToScreenY(e.y), '#ffaa44');
    if (Math.abs(Player.x - e.x) < 160 && Math.abs(Player.y - e.y) < 60) {
      Player.takeHit(e.damage + 4);
    }
  } else if (e.ability === 'dash') {
    // 蜘蛛女王：朝玩家瞬移并造成伤害
    const dx = Player.x - e.x;
    e.knockback = Math.sign(dx) * 540;
    if (Math.abs(dx) < 120 && Math.abs(Player.y - e.y) < 40) {
      Player.takeHit(e.damage);
    }
  } else if (e.ability === 'shoot') {
    // 凋零之王：发射 3 颗弹
    for (let i = -1; i <= 1; i++) {
      Projectiles.spawnBone(e.x, e.y + i * 18, Player.x > e.x ? 1 : -1);
    }
  } else if (e.ability === 'witherStorm') {
    // 凋零风暴：5 颗弹 + 召唤 1 只凋零骷髅
    const dir = Player.x > e.x ? 1 : -1;
    for (let i = -2; i <= 2; i++) {
      Projectiles.spawnBone(e.x + dir * 30, e.y + i * 14, dir);
    }
    // 血量 ≤ 50% 时召唤小怪
    if (e.hp / e.hpMax < 0.5 && Math.random() < 0.5) {
      spawnEnemy('witherSkel', { x: e.x - 80, y: e.y });
    }
  } else if (e.ability === 'dragonBreath') {
    // 末影龙：龙息扇形 + 召唤末影螨
    const dir = Player.x > e.x ? 1 : -1;
    for (let i = -2; i <= 2; i++) {
      Projectiles.spawnDragonBreath(e.x + dir * 40, e.y, dir, i * 30, e.damage);
    }
    // 血量 ≤ 30% 时召唤末影螨 + 末影龙幼崽
    if (e.hp / e.hpMax < 0.3 && Math.random() < 0.4) {
      spawnEnemy(Math.random() < 0.5 ? 'endermite' : 'enderDragonling',
                 { x: e.x - 100, y: e.y + (Math.random() - 0.5) * 30 });
    }
  }
}

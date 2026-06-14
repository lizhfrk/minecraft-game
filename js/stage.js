// ════════════════════════════════════════════════════════════
var Stage = {
  current: 0,         // 0..2
  kills: 0,
  bossSpawned: false,
  bossDefeated: false,
  introT: 3.0,        // 关卡介绍展示时间
  cleared: false,
  clearedT: 0,
  finished: false,    // 三关全部完成

  reset() {
    this.current = 0;
    this.kills = 0;
    this.bossSpawned = false;
    this.bossDefeated = false;
    this.introT = 3.0;
    this.cleared = false;
    this.clearedT = 0;
    this.finished = false;
    Spawner.reset();
  },

  killCounted() {
    this.kills += 1;
    if (!this.bossSpawned && this.kills >= STAGES[this.current].killGoal) {
      this.spawnBoss();
    }
  },

  spawnBoss() {
    this.bossSpawned = true;
    const cfg = STAGES[this.current];
    spawnEnemy(cfg.boss, {
      x: Renderer.getCamera() + CFG.W + 60,
      y: CFG.DEPTH_MAX * 0.55,
    });
    Effects.spawnText(Player.x, Renderer.depthToScreenY(CFG.DEPTH_MIN + 10),
      '⚠ BOSS ' + ENEMY_TYPES[cfg.boss].displayName, '#ff5555');
  },

  onBossKill() {
    this.bossDefeated = true;
    this.cleared = true;
    this.clearedT = 3.5;
    if (this.current >= STAGES.length - 1) this.finished = true;
    // 击杀 BOSS 奖励：召唤宠物
    const petByStage = ['ironGolem', 'wolf', 'snowGolem', 'witherSkeletonPet', 'enderMite'];
    const petKey = petByStage[this.current];
    if (petKey) Pets.summon(petKey, Player.x - 40, Player.y);
  },

  update(dt) {
    if (this.introT > 0) this.introT -= dt;
    if (this.cleared) {
      this.clearedT -= dt;
      if (this.clearedT <= 0) {
        if (this.finished) Game.state = 'win';
        else this.advance();
      }
    }
  },

  advance() {
    this.current += 1;
    this.kills = 0;
    this.bossSpawned = false;
    this.bossDefeated = false;
    this.cleared = false;
    this.introT = 3.0;
    // 清理画面剩余敌人，重置位置到新关
    Enemies.clear();
    Drops.clear();
    Projectiles.clear();
    Effects.clearAll();
    Player.x = 120;
    Player.y = CFG.DEPTH_MAX * 0.55;
    Player.hp = Math.min(Player.hpMax, Player.hp + 40);
    Player.invuln = 2.0;
    Renderer.setCamera(0);
    Spawner.reset();
  },

  curBg() { return STAGES[this.current].bg; },
};

var Spawner = {
  timer: 1.0,
  reset() { this.timer = 1.0; },

  update(dt) {
    if (!Player.alive) return;
    if (Stage.cleared) return;
    if (Stage.bossSpawned) return;   // BOSS 出现后不再生成小怪
    if (Stage.introT > 0) return;
    this.timer -= dt;
    if (this.timer <= 0 && Enemies.list().length < CFG.ENEMY_MAX) {
      const cfg = STAGES[Stage.current];
      // 渐进难度：随击杀数缩短 spawn 间隔
      const progress = Stage.kills / cfg.killGoal;
      this.timer = Math.max(CFG.SPAWN_MIN, CFG.SPAWN_BASE - progress * 0.8);
      // 按权重选敌人
      const r = Math.random();
      let acc = 0, pick = cfg.enemies[0];
      for (let i = 0; i < cfg.enemies.length; i++) {
        acc += cfg.enemyMix[i];
        if (r < acc) { pick = cfg.enemies[i]; break; }
      }
      spawnEnemy(pick);
    }
  },
};

// ════════════════════════════════════════════════════════════
// DROPS — 掉落物系统
// ════════════════════════════════════════════════════════════
var Drops = (() => {
  var pool = makePool(() => ({
    x: 0, y: 0, kind: '', key: '',
    bobT: 0, life: 12, _dead: false,
  }), 24);

  function spawnAt(x, y, kind, key) {
    var d = pool.spawn();
    d.x = x; d.y = y; d.kind = kind; d.key = key;
    d.bobT = 0; d.life = 14;
  }

  function rollFromEnemy(e) {
    if (e.isBoss) {
      spawnAt(e.x - 40, e.y, 'food', 'goldenApple');
      var isLast = (Stage.current === STAGES.length - 1);
      spawnAt(e.x - 16, e.y, 'armor', isLast ? 'diamond' : ['iron','diamond'][Math.floor(Math.random()*2)]);
      var ws = ['sword','axe','spear','bow'];
      spawnAt(e.x + 8, e.y, 'weapon', ws[Math.floor(Math.random() * ws.length)]);
      var stoneKey = (STAGES[Stage.current].tier >= 5 ? 'netherite' : (STAGES[Stage.current].tier >= 4 ? 'diamond' : (STAGES[Stage.current].tier >= 2 ? 'iron' : 'stone')));
      spawnAt(e.x + 32, e.y, 'upgrade', stoneKey);
      var ingotKey = stoneKey === 'stone' ? 'cobble' : stoneKey;
      spawnAt(e.x + 56, e.y, 'ingot', ingotKey);
      spawnAt(e.x + 80, e.y, 'ingot', ingotKey);
      spawnAt(e.x + 104, e.y, 'ingot', ingotKey);
      var enchIds = Object.keys(ENCHANTMENTS);
      var bookId = enchIds[Math.floor(Math.random() * enchIds.length)];
      spawnAt(e.x + 128, e.y, 'book', bookId);
      return;
    }
    var r = Math.random();
    if (r < 0.34) {
      var r2 = Math.random();
      if (r2 < 0.40) {
        var f = ['apple','apple','bread','goldenApple'];
        spawnAt(e.x, e.y, 'food', f[Math.floor(Math.random() * f.length)]);
      } else if (r2 < 0.62) {
        var a = ['leather','leather','iron','diamond'];
        spawnAt(e.x, e.y, 'armor', a[Math.floor(Math.random() * a.length)]);
      } else if (r2 < 0.75) {
        var w = ['axe','spear','bow'];
        spawnAt(e.x, e.y, 'weapon', w[Math.floor(Math.random() * w.length)]);
      } else if (r2 < 0.85) {
        var _tier = STAGES[Stage.current].tier;
        var stonePool = _tier >= 5 ? ['netherite','diamond','iron']
                      : _tier >= 4 ? ['diamond','iron','stone']
                      : _tier >= 2 ? ['iron','stone','stone']
                      :                     ['stone','stone'];
        var k = stonePool[Math.floor(Math.random() * stonePool.length)];
        spawnAt(e.x, e.y, 'upgrade', k);
      } else if (r2 < 0.93) {
        var _tier2 = STAGES[Stage.current].tier;
        var ingotPool = _tier2 >= 5 ? ['netherite','diamond','iron']
                      : _tier2 >= 4 ? ['diamond','iron','cobble']
                      : _tier2 >= 2 ? ['iron','cobble','cobble']
                      :                      ['cobble','wood'];
        var k2 = ingotPool[Math.floor(Math.random() * ingotPool.length)];
        spawnAt(e.x, e.y, 'ingot', k2);
      } else {
        var enchIds2 = Object.keys(ENCHANTMENTS);
        var bookId2 = enchIds2[Math.floor(Math.random() * enchIds2.length)];
        spawnAt(e.x, e.y, 'book', bookId2);
      }
    }
  }

  function update(dt) {
    for (var di = 0; di < pool.list().length; di++) {
      var d = pool.list()[di];
      d.bobT += dt;
      d.life -= dt;
      if (d.life <= 0) { pool.kill(d); continue; }
      if (Player.alive) {
        var dx = Math.abs(d.x - Player.x);
        var dy = Math.abs(d.y - Player.y);
        if (dx < CFG.PICKUP_R && dy < CFG.PICKUP_DEPTH_TOL) {
          if (d.kind === 'food')    Player.pickFood(d.key);
          else if (d.kind === 'armor') Player.pickArmor(d.key);
          else if (d.kind === 'weapon') Player.pickWeapon(d.key);
          else if (d.kind === 'upgrade') Player.pickUpgrade(d.key);
          else if (d.kind === 'ingot')  Player.pickIngot(d.key);
          else if (d.kind === 'book')    Player.pickBook(d.key);
          pool.kill(d);
        }
      }
    }
    pool.sweep();
  }

  function draw() {
    var cam = Renderer.getCamera();
    var sorted = pool.list().slice().sort(function(a, b) { return a.y - b.y; });
    for (var si = 0; si < sorted.length; si++) {
      var d = sorted[si];
      if (d._dead) continue;
      var sx = d.x - cam;
      var baseSy = Renderer.depthToScreenY(d.y);
      var bob = Math.sin(d.bobT * 4) * 3;
      var sy = baseSy + bob;
      var sc = Renderer.depthToScale(d.y) * 1.2;
      ctx.fillStyle = COL.shadow;
      ctx.beginPath();
      ctx.ellipse(sx, baseSy + 2, 10 * sc, 3 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      var glow = (Math.sin(d.bobT * 6) + 1) * 0.25;
      var glowColor = d.kind === 'book' ? 'rgba(200,126,240,' + (0.15 + glow * 0.25) + ')' :
                       d.kind === 'upgrade' ? 'rgba(255,231,180,' + (0.18 + glow * 0.25) + ')' :
                       'rgba(255,230,120,' + (0.15 + glow * 0.2) + ')';
      ctx.fillStyle = glowColor;
      ctx.beginPath();
      ctx.arc(sx, sy - 10, 14 * sc, 0, Math.PI * 2);
      ctx.fill();
      var parts;
      if (d.kind === 'food')    parts = Sprites.food(d.key);
      else if (d.kind === 'armor')  parts = Sprites.armor(d.key);
      else if (d.kind === 'upgrade') parts = Sprites.upgrade(d.key);
      else if (d.kind === 'ingot')   parts = Sprites.ingot(d.key);
      else if (d.kind === 'book')    parts = Sprites.book(d.key);
      else parts = Sprites.weaponIcon(d.key);
      Renderer.drawBlocky(sx, sy, sc, parts, false, d.y, null);
      if (d.life < 3 && (d.life * 8 | 0) % 2 === 0) {
        ctx.globalAlpha = 0.4;
        Renderer.drawBlocky(sx, sy, sc, parts, false, d.y, '#fff');
        ctx.globalAlpha = 1;
      }
    }
  }

  function clear() { pool.clear(); }
  function list() { return pool.list(); }

  return { spawnAt, rollFromEnemy, update, draw, clear, list };
})();

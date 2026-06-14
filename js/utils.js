// ════════════════════════════════════════════════════════════
// UTILS — 工具函数与对象池
// ════════════════════════════════════════════════════════════
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

function makePool(factory, initial) {
  if (initial === undefined) initial = 16;
  var free = []; var live = [];
  for (var i = 0; i < initial; i++) free.push(factory());
  return {
    spawn() {
      var o = free.length ? free.pop() : factory();
      o._dead = false; live.push(o); return o;
    },
    kill(o) { o._dead = true; },
    list() { return live; },
    sweep() {
      for (var i = live.length - 1; i >= 0; i--) {
        if (live[i]._dead) { free.push(live[i]); live.splice(i, 1); }
      }
    },
    clear() { while (live.length) { free.push(live[0]); live.shift(); } },
  };
}

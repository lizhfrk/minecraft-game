// ════════════════════════════════════════════════════════════
// INPUT — 键盘 + 鼠标
// ════════════════════════════════════════════════════════════
var Input = (function() {
  var keys = new Set();
  var mouseDown = false;
  var attackQueued = false;
  var weaponCycleQueued = false;
  var weaponSetQueued = -1;
  var ultQueued = false;
  var continueQueued = false;
  var enchantConfirmQueued = false;
  var upgradeConfirmQueued = false;
  var selectLeftQueued = false;
  var selectRightQueued = false;
  var selectConfirmQueued = false;

  var audioResumed = false;
  function resumeAudio() {
    if (audioResumed) return;
    audioResumed = true;
    if (typeof BGM !== 'undefined') BGM.resumeCtx();
  }

  window.addEventListener('keydown', function(e) {
    resumeAudio();
    if (keys.has(e.code)) return;
    keys.add(e.code);
    if (e.code === 'Space') { attackQueued = true; e.preventDefault(); }
    if (e.code === 'KeyQ') weaponCycleQueued = true;
    if (e.code === 'Digit1') weaponSetQueued = 0;
    if (e.code === 'Digit2') weaponSetQueued = 1;
    if (e.code === 'Digit3') weaponSetQueued = 2;
    if (e.code === 'Digit4') weaponSetQueued = 3;
    if (e.code === 'KeyE') ultQueued = true;
    if (e.code === 'KeyP') Game.togglePause();
    if (e.code === 'KeyR') { Game.handleRestart(); continueQueued = true; }
    if (e.code === 'KeyT') enchantConfirmQueued = true;
    if (e.code === 'KeyY') upgradeConfirmQueued  = true;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') selectLeftQueued = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') selectRightQueued = true;
    if (e.code === 'Enter' || e.code === 'Space') selectConfirmQueued = true;
    if (e.code === 'KeyI' || e.code === 'Tab') { UI.toggle(); e.preventDefault(); }
    if (e.code === 'Escape') UI.close();
  });
  window.addEventListener('keyup', function(e) { keys.delete(e.code); });
  window.addEventListener('blur', function() { keys.clear(); });

  cv.addEventListener('mousedown', function(e) {
    resumeAudio();
    if (e.button === 0) {
      var rect = cv.getBoundingClientRect();
      var mx = (e.clientX - rect.left) * (CFG.W / rect.width);
      var my = (e.clientY - rect.top) * (CFG.H / rect.height);
      if (UI.click(mx, my)) return;
      mouseDown = true; attackQueued = true;
    }
  });
  cv.addEventListener('mouseup', function(e) { if (e.button === 0) mouseDown = false; });
  cv.addEventListener('contextmenu', function(e) { e.preventDefault(); });

  return {
    consumeEnchantConfirm() {
      if (enchantConfirmQueued) { enchantConfirmQueued = false; return true; }
      return false;
    },
    consumeUpgradeConfirm() {
      if (upgradeConfirmQueued) { upgradeConfirmQueued = false; return true; }
      return false;
    },
    axisX() {
      var v = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft'))  v -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) v += 1;
      return v;
    },
    axisY() {
      var v = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp'))   v -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) v += 1;
      return v;
    },
    sprinting() { return keys.has('ShiftLeft') || keys.has('ShiftRight'); },
    consumeAttack() { var a = attackQueued || mouseDown; attackQueued = false; return a; },
    consumeWeaponCycle() { var a = weaponCycleQueued; weaponCycleQueued = false; return a; },
    consumeWeaponSet() { var v = weaponSetQueued; weaponSetQueued = -1; return v; },
    consumeUlt() { var a = ultQueued; ultQueued = false; return a; },
    consumeContinue() { var a = continueQueued; continueQueued = false; return a; },
    consumeSelectLeft() { var a = selectLeftQueued; selectLeftQueued = false; return a; },
    consumeSelectRight() { var a = selectRightQueued; selectRightQueued = false; return a; },
    consumeSelectConfirm() { var a = selectConfirmQueued; selectConfirmQueued = false; return a; },
    clearSelectQueue() { selectLeftQueued = false; selectRightQueued = false; selectConfirmQueued = false; },
  };
})();

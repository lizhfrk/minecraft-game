// ════════════════════════════════════════════════════════════
// RENDERER — 2.5D 透视 + 关卡背景调度
// ════════════════════════════════════════════════════════════
var Renderer = (function() {
  let cameraX = 0;

  const depthToScreenY = d => CFG.HORIZON_Y + d;
  const depthToScale   = d => CFG.SCALE_FAR + (CFG.SCALE_NEAR - CFG.SCALE_FAR) * (d / CFG.DEPTH_MAX);
  const depthShade     = d => 0.62 + 0.38 * (d / CFG.DEPTH_MAX);

  const shadeCache = new Map();
  function shade(hex, k) {
    if (k > 0.995 && k < 1.005) return hex;
    const key = hex + (k * 100 | 0);
    const c = shadeCache.get(key); if (c) return c;
    const r = Math.min(255, parseInt(hex.slice(1,3),16) * k | 0);
    const g = Math.min(255, parseInt(hex.slice(3,5),16) * k | 0);
    const b = Math.min(255, parseInt(hex.slice(5,7),16) * k | 0);
    const out = '#' + r.toString(16).padStart(2,'0') + g.toString(16).padStart(2,'0') + b.toString(16).padStart(2,'0');
    shadeCache.set(key, out);
    return out;
  }

  // ── 三种背景 ──────────────────────────────
  function drawSky(stage) {
    let s1, s2;
    if (stage === 'grass')  { s1 = COL.grass_sky2; s2 = COL.grass_sky1; }
    else if (stage === 'forest') { s1 = COL.forest_sky2; s2 = COL.forest_sky1; }
    else if (stage === 'cave') { s1 = COL.cave_sky2; s2 = COL.cave_sky1; }
    else if (stage === 'stronghold') { s1 = COL.stronghold_sky2; s2 = COL.stronghold_sky1; }
    else if (stage === 'end') { s1 = COL.end_sky2; s2 = COL.end_sky1; }
    else if (stage === 'overworld') { s1 = COL.overworld_sky2; s2 = COL.overworld_sky1; }
    else if (stage === 'mine') { s1 = COL.mine_sky2; s2 = COL.mine_sky1; }
    else if (stage === 'desert') { s1 = COL.desert_sky2; s2 = COL.desert_sky1; }
    else { s1 = COL.nether_sky2; s2 = COL.nether_sky1; }
    const g = ctx.createLinearGradient(0, 0, 0, CFG.HORIZON_Y);
    g.addColorStop(0, s1); g.addColorStop(1, s2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CFG.W, CFG.HORIZON_Y);
  }

  function drawBackground(stage) {
    if (stage === 'grass') drawGrassBg();
    else if (stage === 'forest') drawForestBg();
    else if (stage === 'cave') drawCaveBg();
    else if (stage === 'stronghold') drawStrongholdBg();
    else if (stage === 'end') drawEndBg();
    else if (stage === 'overworld') drawOverworldBg();
    else if (stage === 'mine') drawMineBg();
    else if (stage === 'desert') drawDesertBg();
    else drawNetherBg();
  }

  // ── Grass 关卡 ──────────────────────────────
  function drawGrassBg() {
    // 太阳
    ctx.fillStyle = COL.grass_sun;
    ctx.fillRect(CFG.W - 120, 40, 28, 28);
    ctx.fillStyle = 'rgba(255,233,138,0.35)';
    ctx.fillRect(CFG.W - 126, 46, 40, 16);
    ctx.fillRect(CFG.W - 118, 36, 24, 36);
    // 远山
    const off1 = (-cameraX * 0.20) % 360;
    for (let x = off1 - 360; x < CFG.W + 360; x += 360)
      mountain(x, CFG.HORIZON_Y, 360, 90, COL.grass_mtnF);
    const off2 = (-cameraX * 0.40) % 280;
    for (let x = off2 - 280; x < CFG.W + 280; x += 280)
      mountain(x, CFG.HORIZON_Y, 280, 60, COL.grass_mtnN);
    // 树丛剪影
    const off3 = (-cameraX * 0.60) % 90;
    for (let x = off3 - 90; x < CFG.W + 90; x += 90) treeSilhouette(x, CFG.HORIZON_Y - 4);
    drawGrassGround();
  }

  function mountain(x, baseY, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.lineTo(x + w * 0.22, baseY - h * 0.65);
    ctx.lineTo(x + w * 0.38, baseY - h * 0.30);
    ctx.lineTo(x + w * 0.58, baseY - h * 0.95);
    ctx.lineTo(x + w * 0.78, baseY - h * 0.45);
    ctx.lineTo(x + w, baseY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(color, 1.15);
    ctx.fillRect(x + w * 0.55, baseY - h * 0.9, 4, 10);
  }

  function treeSilhouette(x, baseY) {
    ctx.fillStyle = COL.grass_tree;
    ctx.fillRect(x + 2, baseY - 14, 3, 14);
    ctx.fillRect(x - 2, baseY - 18, 10, 8);
    ctx.fillRect(x, baseY - 22, 6, 6);
  }

  function drawGrassGround() {
    const g = ctx.createLinearGradient(0, CFG.HORIZON_Y, 0, CFG.H);
    g.addColorStop(0, COL.grass_g1); g.addColorStop(1, COL.grass_g2);
    ctx.fillStyle = g;
    ctx.fillRect(0, CFG.HORIZON_Y, CFG.W, CFG.H - CFG.HORIZON_Y);
    drawPerspectiveGrid('rgba(0,0,0,0.08)', 'rgba(0,0,0,0.07)');
    drawClumps(COL.grass_g1);
  }

  // ── Forest 关卡（第一关 · 密林）──────────────────
  function drawForestBg() {
    // 顶部树冠（覆盖远处天空，营造林间阴影）
    ctx.fillStyle = COL.forest_canopy1;
    ctx.fillRect(0, 0, CFG.W, 38);
    ctx.fillStyle = COL.forest_canopy2;
    for (let cx = 0; cx < CFG.W; cx += 28) {
      const wob = ((cx * 17) & 7);
      ctx.fillRect(cx, 32 + wob, 32, 18);
    }
    // 阳光斜射光束（柔和半透明）
    ctx.fillStyle = COL.forest_sunBeam;
    for (let i = 0; i < 3; i++) {
      const bx = ((cameraX * 0.2 + i * 240) | 0) % (CFG.W + 200) - 100;
      ctx.beginPath();
      ctx.moveTo(bx + 30, 40);
      ctx.lineTo(bx + 70, 40);
      ctx.lineTo(bx + 120, CFG.HORIZON_Y);
      ctx.lineTo(bx - 20, CFG.HORIZON_Y);
      ctx.closePath();
      ctx.fill();
    }

    // 远处林线（暗绿剪影）
    const off1 = (-cameraX * 0.22) % 200;
    ctx.fillStyle = COL.forest_mtnN;
    for (let x = off1 - 200; x < CFG.W + 200; x += 200) {
      forestLine(x, CFG.HORIZON_Y, 200, 70);
    }
    // 中景树冠
    const off2 = (-cameraX * 0.40) % 140;
    ctx.fillStyle = COL.forest_mtnF;
    for (let x = off2 - 140; x < CFG.W + 140; x += 140) {
      forestLine(x, CFG.HORIZON_Y, 140, 50);
    }

    // 中景大树（粗树干+多层叶团）
    const off3 = (-cameraX * 0.62) % 130;
    for (let x = off3 - 130; x < CFG.W + 130; x += 130) {
      bigTree(x + 30, CFG.HORIZON_Y - 2, 1.0);
    }
    // 远一点的细树（叠加层次）
    const off4 = (-cameraX * 0.50) % 96;
    for (let x = off4 - 96; x < CFG.W + 96; x += 96) {
      bigTree(x + 12, CFG.HORIZON_Y - 6, 0.72);
    }

    // 浮空雾气覆盖远处，让画面有空间感
    ctx.fillStyle = COL.forest_fog;
    ctx.fillRect(0, CFG.HORIZON_Y - 22, CFG.W, 28);

    drawForestGround();
  }

  function forestLine(x, baseY, w, h) {
    // 起伏的林线（不像山那样尖锐）
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    let prevH = h * 0.4;
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const hh = h * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.3 + x * 0.013)));
      ctx.lineTo(x + w * t, baseY - hh);
      prevH = hh;
    }
    ctx.lineTo(x + w, baseY);
    ctx.closePath();
    ctx.fill();
  }

  function bigTree(x, baseY, scale) {
    const trunkW = 8 * scale;
    const trunkH = 30 * scale;
    const leafR = 22 * scale;
    // 树干
    ctx.fillStyle = COL.forest_trunkDk;
    ctx.fillRect(x - trunkW / 2, baseY - trunkH, trunkW, trunkH);
    ctx.fillStyle = COL.forest_trunk;
    ctx.fillRect(x - trunkW / 2 + 1, baseY - trunkH, Math.max(1, trunkW - 3), trunkH);
    // 多层叶团（从上到下渐变）
    ctx.fillStyle = COL.forest_leafDk;
    pixelBlob(x, baseY - trunkH - leafR * 0.4, leafR * 1.1, leafR * 0.7);
    ctx.fillStyle = COL.forest_leaf;
    pixelBlob(x - leafR * 0.4, baseY - trunkH - leafR * 0.2, leafR * 0.9, leafR * 0.7);
    pixelBlob(x + leafR * 0.4, baseY - trunkH - leafR * 0.2, leafR * 0.9, leafR * 0.7);
    pixelBlob(x, baseY - trunkH - leafR * 0.8, leafR * 0.9, leafR * 0.7);
    ctx.fillStyle = COL.forest_leafHi;
    pixelBlob(x - leafR * 0.2, baseY - trunkH - leafR * 0.7, leafR * 0.4, leafR * 0.4);
    pixelBlob(x + leafR * 0.5, baseY - trunkH - leafR * 0.4, leafR * 0.3, leafR * 0.3);
  }

  function pixelBlob(cx, cy, rw, rh) {
    // 像素风的椭圆“叶团”：用 3 个矩形堆出弧形
    const w = Math.max(2, Math.round(rw * 2));
    const h = Math.max(2, Math.round(rh * 2));
    ctx.fillRect((cx - w / 2) | 0, (cy - h / 2 + h * 0.15) | 0, w, Math.max(1, Math.round(h * 0.7)));
    ctx.fillRect((cx - w * 0.35) | 0, (cy - h / 2) | 0, Math.round(w * 0.7), Math.max(1, Math.round(h * 0.4)));
    ctx.fillRect((cx - w * 0.45) | 0, (cy - h / 2 + h * 0.55) | 0, Math.round(w * 0.9), Math.max(1, Math.round(h * 0.35)));
  }

  function drawForestGround() {
    const g = ctx.createLinearGradient(0, CFG.HORIZON_Y, 0, CFG.H);
    g.addColorStop(0, COL.forest_g1); g.addColorStop(1, COL.forest_g2);
    ctx.fillStyle = g;
    ctx.fillRect(0, CFG.HORIZON_Y, CFG.W, CFG.H - CFG.HORIZON_Y);
    drawPerspectiveGrid('rgba(0,0,0,0.18)', 'rgba(0,0,0,0.13)');
    // 苔藓斑块
    drawClumps(COL.forest_mossPatch);
    // 蘑菇 + 蕨类（基于 cameraX 哈希定位）
    const startW = (cameraX - 80) | 0;
    const endW   = (cameraX + CFG.W + 80) | 0;
    const step = 110;
    const sx0 = startW - (((startW % step) + step) % step);
    for (let wx = sx0; wx < endW; wx += step) {
      const seed = ((wx * 2654435761) ^ 0xabcdef) >>> 0;
      if ((seed & 3) === 0) {
        // 蘑菇
        const d = CFG.DEPTH_MIN + ((seed >> 5) % 1000) / 1000 * CFG.DEPTH_MAX;
        const sx = wx - cameraX + ((seed >> 11) % 30);
        const sy = depthToScreenY(d);
        const sc = depthToScale(d);
        ctx.fillStyle = COL.forest_mushroomStem;
        ctx.fillRect(sx | 0, (sy - 3 * sc) | 0, Math.max(1, 2 * sc), Math.max(1, 3 * sc));
        ctx.fillStyle = COL.forest_mushroomCap;
        ctx.fillRect((sx - sc) | 0, (sy - 5 * sc) | 0, Math.max(2, 4 * sc), Math.max(1, 2 * sc));
        ctx.fillStyle = '#fff8c0';
        ctx.fillRect((sx + 0.3 * sc) | 0, (sy - 4.4 * sc) | 0, Math.max(1, 0.6 * sc), Math.max(1, 0.5 * sc));
      } else if ((seed & 3) === 1) {
        // 蕨叶丛
        const d = CFG.DEPTH_MIN + ((seed >> 9) % 1000) / 1000 * CFG.DEPTH_MAX;
        const sx = wx - cameraX + ((seed >> 17) % 50);
        const sy = depthToScreenY(d);
        const sc = depthToScale(d);
        ctx.fillStyle = COL.forest_fern;
        ctx.fillRect(sx | 0, (sy - 5 * sc) | 0, Math.max(1, 0.8 * sc), Math.max(2, 5 * sc));
        ctx.fillRect((sx - 2 * sc) | 0, (sy - 4 * sc) | 0, Math.max(1, 1.4 * sc), Math.max(1, 1 * sc));
        ctx.fillRect((sx + 1.5 * sc) | 0, (sy - 4 * sc) | 0, Math.max(1, 1.4 * sc), Math.max(1, 1 * sc));
        ctx.fillRect((sx - 2.5 * sc) | 0, (sy - 2.5 * sc) | 0, Math.max(1, 1.6 * sc), Math.max(1, 1 * sc));
        ctx.fillRect((sx + 1.8 * sc) | 0, (sy - 2.5 * sc) | 0, Math.max(1, 1.6 * sc), Math.max(1, 1 * sc));
      }
    }
  }

  // ── Cave 关卡 ──────────────────────────────
  function drawCaveBg() {
    // 钟乳石（顶部）
    const offS = (-cameraX * 0.3) % 60;
    ctx.fillStyle = COL.cave_rock1;
    for (let x = offS - 60; x < CFG.W + 60; x += 60) stalactite(x, 0);
    // 远处岩壁（更深色）
    const offR = (-cameraX * 0.45) % 220;
    ctx.fillStyle = COL.cave_rock2;
    for (let x = offR - 220; x < CFG.W + 220; x += 220) {
      ctx.beginPath();
      ctx.moveTo(x, CFG.HORIZON_Y);
      ctx.lineTo(x + 30, CFG.HORIZON_Y - 50);
      ctx.lineTo(x + 90, CFG.HORIZON_Y - 80);
      ctx.lineTo(x + 140, CFG.HORIZON_Y - 35);
      ctx.lineTo(x + 220, CFG.HORIZON_Y);
      ctx.closePath(); ctx.fill();
    }
    // 火把（视差 0.6）
    const offT = (-cameraX * 0.6) % 180;
    for (let x = offT - 180; x < CFG.W + 180; x += 180) torch(x + 80, CFG.HORIZON_Y - 30);
    drawCaveGround();
  }

  function stalactite(x, topY) {
    ctx.beginPath();
    ctx.moveTo(x, topY); ctx.lineTo(x + 30, topY); ctx.lineTo(x + 15, topY + 24);
    ctx.closePath(); ctx.fill();
  }

  function torch(x, y) {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(x, y, 3, 14);
    // 火焰（闪烁）—— 用 cameraX 的余数当伪噪声
    const f = ((cameraX * 13 + x * 7) | 0) % 4;
    ctx.fillStyle = COL.cave_torch;
    ctx.fillRect(x - 2, y - 6 - f, 7, 6 + f);
    ctx.fillStyle = '#fff3a0';
    ctx.fillRect(x - 1, y - 4 - (f >> 1), 5, 4);
    // 光晕
    ctx.fillStyle = 'rgba(255,170,68,0.18)';
    ctx.fillRect(x - 30, y - 25, 65, 50);
  }

  function drawCaveGround() {
    const g = ctx.createLinearGradient(0, CFG.HORIZON_Y, 0, CFG.H);
    g.addColorStop(0, COL.cave_floor2); g.addColorStop(1, COL.cave_floor1);
    ctx.fillStyle = g;
    ctx.fillRect(0, CFG.HORIZON_Y, CFG.W, CFG.H - CFG.HORIZON_Y);
    drawPerspectiveGrid('rgba(0,0,0,0.18)', 'rgba(0,0,0,0.13)');
    // 石头点缀
    drawClumps('#3a3028');
  }

  // ── Nether 关卡 ──────────────────────────────
  function drawNetherBg() {
    // 远处地狱光晕
    const gg = ctx.createRadialGradient(CFG.W * 0.7, CFG.HORIZON_Y, 20, CFG.W * 0.7, CFG.HORIZON_Y, 280);
    gg.addColorStop(0, 'rgba(255,170,58,0.55)'); gg.addColorStop(1, 'rgba(255,170,58,0)');
    ctx.fillStyle = gg;
    ctx.fillRect(0, 0, CFG.W, CFG.HORIZON_Y);
    // 黑色火山
    const off1 = (-cameraX * 0.25) % 380;
    for (let x = off1 - 380; x < CFG.W + 380; x += 380)
      mountain(x, CFG.HORIZON_Y, 380, 100, COL.nether_mtn1);
    const off2 = (-cameraX * 0.45) % 260;
    for (let x = off2 - 260; x < CFG.W + 260; x += 260)
      mountain(x, CFG.HORIZON_Y, 260, 70, COL.nether_mtn2);
    // 飘动的余烬粒子（基于 cameraX 哈希）
    drawEmbers();
    drawNetherGround();
  }

  function drawEmbers() {
    const t = (cameraX * 0.7) | 0;
    for (let i = 0; i < 40; i++) {
      const seed = (i * 9301 + 49297) & 0xffff;
      const x = (seed * 37 + t * 3) % CFG.W;
      const y = (seed * 29 + (t * 5)) % CFG.HORIZON_Y;
      ctx.fillStyle = '#ffaa3a';
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function drawNetherGround() {
    const g = ctx.createLinearGradient(0, CFG.HORIZON_Y, 0, CFG.H);
    g.addColorStop(0, COL.nether_floor2); g.addColorStop(1, COL.nether_floor1);
    ctx.fillStyle = g;
    ctx.fillRect(0, CFG.HORIZON_Y, CFG.W, CFG.H - CFG.HORIZON_Y);
    drawPerspectiveGrid('rgba(0,0,0,0.20)', 'rgba(0,0,0,0.15)');
    // 几条 lava 河（远处）
    ctx.fillStyle = COL.nether_lava;
    for (let i = 0; i < 3; i++) {
      const d = 30 + i * 30;
      const y = depthToScreenY(d);
      ctx.fillRect(0, y, CFG.W, 2);
      ctx.fillStyle = 'rgba(255,200,80,0.5)';
      ctx.fillRect(0, y + 1, CFG.W, 1);
      ctx.fillStyle = COL.nether_lava;
    }
  }


  // ── Stronghold 关（末地要塞）──────────────────────
  function drawStrongholdBg() {
    // 远处紫黑紫光晕
    const gg = ctx.createRadialGradient(CFG.W * 0.3, CFG.HORIZON_Y - 20, 20, CFG.W * 0.3, CFG.HORIZON_Y - 20, 240);
    gg.addColorStop(0, 'rgba(180,120,240,0.35)');
    gg.addColorStop(1, 'rgba(180,120,240,0)');
    ctx.fillStyle = gg;
    ctx.fillRect(0, 0, CFG.W, CFG.HORIZON_Y);
    // 紫色光柱
    const off1 = (-cameraX * 0.25) % 380;
    for (let x = off1 - 380; x < CFG.W + 380; x += 380)
      mountain(x, CFG.HORIZON_Y, 380, 110, COL.stronghold_rock1);
    const off2 = (-cameraX * 0.45) % 260;
    for (let x = off2 - 260; x < CFG.W + 260; x += 260)
      mountain(x, CFG.HORIZON_Y, 260, 70, COL.stronghold_rock2);
    // 飘动紫色粒子
    drawEnbersPurple();
    drawStrongholdGround();
  }

  function drawEnbersPurple() {
    const t = (cameraX * 0.7) | 0;
    for (let i = 0; i < 30; i++) {
      const seed = (i * 9301 + 49297) & 0xffff;
      const x = (seed * 37 + t * 3) % CFG.W;
      const y = (seed * 29 + (t * 5)) % CFG.HORIZON_Y;
      ctx.fillStyle = i % 2 === 0 ? '#c87ef0' : '#a060d0';
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function drawStrongholdGround() {
    const g = ctx.createLinearGradient(0, CFG.HORIZON_Y, 0, CFG.H);
    g.addColorStop(0, COL.stronghold_floor2); g.addColorStop(1, COL.stronghold_floor1);
    ctx.fillStyle = g;
    ctx.fillRect(0, CFG.HORIZON_Y, CFG.W, CFG.H - CFG.HORIZON_Y);
    drawPerspectiveGrid('rgba(200,126,240,0.10)', 'rgba(200,126,240,0.07)');
    // 黑曜石柱（远处）
    ctx.fillStyle = COL.stronghold_obsidian;
    for (let i = 0; i < 4; i++) {
      const d = 24 + i * 28;
      const y = depthToScreenY(d);
      ctx.fillRect(0, y, CFG.W, 2);
    }
  }

  // ── End 关（末地）──────────────────────
  function drawEndBg() {
    // 紫黑星空
    const gg = ctx.createRadialGradient(CFG.W * 0.5, CFG.HORIZON_Y - 30, 30, CFG.W * 0.5, CFG.HORIZON_Y - 30, 320);
    gg.addColorStop(0, 'rgba(120,80,200,0.45)');
    gg.addColorStop(1, 'rgba(120,80,200,0)');
    ctx.fillStyle = gg;
    ctx.fillRect(0, 0, CFG.W, CFG.HORIZON_Y);
    // 远端紫黑山（黑曜石柱岛）
    const off1 = (-cameraX * 0.2) % 360;
    for (let x = off1 - 360; x < CFG.W + 360; x += 360)
      mountain(x, CFG.HORIZON_Y, 360, 130, COL.end_mtn1);
    const off2 = (-cameraX * 0.4) % 240;
    for (let x = off2 - 240; x < CFG.W + 240; x += 240)
      mountain(x, CFG.HORIZON_Y, 240, 80, COL.end_mtn2);
    // 末地石柱（黑曜石）
    const off3 = (-cameraX * 0.5) % 140;
    for (let x = off3 - 140; x < CFG.W + 140; x += 140) {
      ctx.fillStyle = COL.end_obsidian;
      ctx.fillRect(x, CFG.HORIZON_Y - 40, 8, 40);
    }
    // 紫色星空粒子
    drawEndStars();
    drawEndGround();
  }
  // ── 第六关：主世界 ──────────────────────────────
  function drawOverworldBg() {
    // 阳光 + 暖色云
    ctx.fillStyle = COL.overworld_sun;
    ctx.fillRect(CFG.W - 140, 50, 32, 32);
    ctx.fillStyle = 'rgba(255,242,168,0.32)';
    ctx.fillRect(CFG.W - 148, 58, 46, 18);
    ctx.fillRect(CFG.W - 138, 44, 26, 44);

    // 远山
    const off1 = (-cameraX * 0.18) % 380;
    for (let x = off1 - 380; x < CFG.W + 380; x += 380) {
      mountain(x, CFG.HORIZON_Y, 380, 110, COL.overworld_mtnF);
    }
    const off2 = (-cameraX * 0.36) % 260;
    ctx.fillStyle = COL.overworld_mtnN;
    for (let x = off2 - 260; x < CFG.W + 260; x += 260) {
      mountain(x, CFG.HORIZON_Y, 260, 70, COL.overworld_mtnN);
    }

    // 云
    const offC = (-cameraX * 0.5) % 220;
    ctx.fillStyle = COL.overworld_cloud;
    for (let x = offC - 220; x < CFG.W + 220; x += 220) {
      ctx.fillRect(x + 30, 60, 60, 8);
      ctx.fillRect(x + 50, 52, 28, 8);
    }

    // 树剪影
    const offT = (-cameraX * 0.6) % 110;
    ctx.fillStyle = COL.overworld_tree;
    for (let x = offT - 110; x < CFG.W + 110; x += 110) {
      treeSilhouette(x, CFG.HORIZON_Y - 4);
    }

    // 村庄：每隔 700 像素一座房子
    const offV = (-cameraX * 0.55) % 700;
    for (let x = offV - 700; x < CFG.W + 700; x += 700) {
      const bx = x + 60, by = CFG.HORIZON_Y - 4;
      // 屋身
      ctx.fillStyle = COL.overworld_house;
      ctx.fillRect(bx, by - 28, 34, 28);
      ctx.fillStyle = COL.overworld_houseDk;
      ctx.fillRect(bx, by - 28, 34, 4);
      // 门
      ctx.fillStyle = COL.overworld_houseDk;
      ctx.fillRect(bx + 13, by - 16, 8, 16);
      // 尖顶
      ctx.fillStyle = COL.overworld_roof;
      ctx.beginPath();
      ctx.moveTo(bx - 4, by - 28);
      ctx.lineTo(bx + 17, by - 50);
      ctx.lineTo(bx + 38, by - 28);
      ctx.fill();
      // 烟囱
      ctx.fillStyle = '#5a3a24';
      ctx.fillRect(bx + 26, by - 44, 5, 12);
    }

    // 草地
    const g = ctx.createLinearGradient(0, CFG.HORIZON_Y, 0, CFG.H);
    g.addColorStop(0, COL.overworld_g1);
    g.addColorStop(1, COL.overworld_g2);
    ctx.fillStyle = g;
    ctx.fillRect(0, CFG.HORIZON_Y, CFG.W, CFG.H - CFG.HORIZON_Y);
    drawPerspectiveGrid('rgba(0,0,0,0.07)', 'rgba(0,0,0,0.06)');
    drawClumps(COL.overworld_g1);
  }

  // ── 第七关：深岩矿洞 ──────────────────────────────
  function drawMineBg() {
    // 顶部钟乳石
    const offS = (-cameraX * 0.3) % 70;
    ctx.fillStyle = COL.mine_rock1;
    for (let x = offS - 70; x < CFG.W + 70; x += 70) {
      stalactite(x, 0);
    }
    // 后排岩壁
    const offR = (-cameraX * 0.4) % 240;
    ctx.fillStyle = COL.mine_rock2;
    for (let x = offR - 240; x < CFG.W + 240; x += 240) {
      ctx.fillRect(x, 0, 60, CFG.HORIZON_Y);
      ctx.fillRect(x + 20, 10, 24, CFG.HORIZON_Y - 10);
    }
    // 火把
    const offT = (-cameraX * 0.55) % 200;
    for (let x = offT - 200; x < CFG.W + 200; x += 200) {
      torch(x + 60, CFG.HORIZON_Y - 30);
    }
    // 矿石点（嵌入岩壁的 4 种矿物色块）
    const offO = (-cameraX * 0.35) | 0;
    const oreColors = [COL.mine_ore_coal, COL.mine_ore_iron, COL.mine_ore_gold, COL.mine_ore_diamond];
    for (let i = 0; i < 24; i++) {
      const seed = (i * 2731 + offO) & 0xffff;
      const xx = (seed * 41) % CFG.W;
      const yy = 30 + ((seed * 23) % (CFG.HORIZON_Y - 60));
      const oc = oreColors[i % 4];
      ctx.fillStyle = oc;
      ctx.fillRect(xx, yy, 4, 4);
      ctx.fillRect(xx + 5, yy + 1, 3, 3);
      // 钻石高光
      if (oc === COL.mine_ore_diamond) {
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillRect(xx + 1, yy + 1, 1, 1);
      }
    }
    // 远处紫晶簇
    const offC = (-cameraX * 0.5) % 320;
    ctx.fillStyle = COL.mine_crystal;
    for (let x = offC - 320; x < CFG.W + 320; x += 320) {
      ctx.fillRect(x + 20, CFG.HORIZON_Y - 30, 4, 30);
      ctx.fillRect(x + 26, CFG.HORIZON_Y - 40, 4, 40);
      ctx.fillRect(x + 32, CFG.HORIZON_Y - 24, 4, 24);
    }
    // 地面
    const g = ctx.createLinearGradient(0, CFG.HORIZON_Y, 0, CFG.H);
    g.addColorStop(0, COL.mine_floor1);
    g.addColorStop(1, COL.mine_floor2);
    ctx.fillStyle = g;
    ctx.fillRect(0, CFG.HORIZON_Y, CFG.W, CFG.H - CFG.HORIZON_Y);
    drawPerspectiveGrid('rgba(0,0,0,0.18)', 'rgba(0,0,0,0.14)');
  }

  // ── 第八关：沙漠（终末） ──────────────────────────────
  function drawDesertBg() {
    // 巨大夕阳
    ctx.fillStyle = COL.desert_sun;
    ctx.fillRect(CFG.W * 0.5 - 36, 56, 72, 72);
    ctx.fillStyle = 'rgba(255,224,102,0.35)';
    ctx.fillRect(CFG.W * 0.5 - 50, 70, 100, 44);
    ctx.fillRect(CFG.W * 0.5 - 40, 52, 80, 80);

    // 远沙丘
    const off1 = (-cameraX * 0.18) % 340;
    ctx.fillStyle = COL.desert_duneF;
    for (let x = off1 - 340; x < CFG.W + 340; x += 340) {
      ctx.beginPath();
      ctx.moveTo(x, CFG.HORIZON_Y);
      ctx.quadraticCurveTo(x + 170, CFG.HORIZON_Y - 50, x + 340, CFG.HORIZON_Y);
      ctx.fill();
    }
    // 中沙丘
    const off2 = (-cameraX * 0.36) % 220;
    ctx.fillStyle = COL.desert_duneN;
    for (let x = off2 - 220; x < CFG.W + 220; x += 220) {
      ctx.beginPath();
      ctx.moveTo(x, CFG.HORIZON_Y);
      ctx.quadraticCurveTo(x + 110, CFG.HORIZON_Y - 30, x + 220, CFG.HORIZON_Y);
      ctx.fill();
    }

    // 飘云（沙尘）
    const offC = (-cameraX * 0.45) % 260;
    ctx.fillStyle = COL.desert_cloud;
    for (let x = offC - 260; x < CFG.W + 260; x += 260) {
      ctx.fillRect(x + 30, 40, 70, 6);
      ctx.fillRect(x + 56, 32, 30, 6);
    }

    // 金字塔（每隔 540 像素一座）
    const offP = (-cameraX * 0.5) % 540;
    ctx.fillStyle = COL.desert_pyramid;
    for (let x = offP - 540; x < CFG.W + 540; x += 540) {
      const px = x + 120, py = CFG.HORIZON_Y - 2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 48, py - 70);
      ctx.lineTo(px + 96, py);
      ctx.fill();
      // 暗面
      ctx.fillStyle = COL.desert_pyramidDk;
      ctx.beginPath();
      ctx.moveTo(px + 48, py - 70);
      ctx.lineTo(px + 96, py);
      ctx.lineTo(px + 48, py);
      ctx.fill();
      ctx.fillStyle = COL.desert_pyramid;
    }

    // 仙人掌（每隔 260 像素）
    const offX = (-cameraX * 0.7) % 260;
    ctx.fillStyle = COL.desert_cactus;
    for (let x = offX - 260; x < CFG.W + 260; x += 260) {
      const cx = x + 40, cy = CFG.HORIZON_Y - 2;
      ctx.fillRect(cx, cy - 30, 8, 30);
      // 左臂
      ctx.fillRect(cx - 6, cy - 22, 6, 4);
      ctx.fillRect(cx - 6, cy - 28, 4, 8);
      // 右臂
      ctx.fillRect(cx + 8, cy - 18, 6, 4);
      ctx.fillRect(cx + 10, cy - 26, 4, 10);
      // 高光
      ctx.fillStyle = COL.desert_cactusDk;
      ctx.fillRect(cx + 2, cy - 28, 2, 26);
      ctx.fillStyle = COL.desert_cactus;
    }

    // 沙地渐变
    const g = ctx.createLinearGradient(0, CFG.HORIZON_Y, 0, CFG.H);
    g.addColorStop(0, COL.desert_sand1);
    g.addColorStop(1, COL.desert_sand2);
    ctx.fillStyle = g;
    ctx.fillRect(0, CFG.HORIZON_Y, CFG.W, CFG.H - CFG.HORIZON_Y);
    drawPerspectiveGrid('rgba(120,80,40,0.12)', 'rgba(120,80,40,0.10)');
  }


  function drawEndStars() {
    const t = (cameraX * 0.8) | 0;
    for (let i = 0; i < 60; i++) {
      const seed = (i * 7919 + 12345) & 0xffff;
      const x = (seed * 41 + t * 2) % CFG.W;
      const y = (seed * 27 + (t * 4)) % CFG.HORIZON_Y;
      ctx.fillStyle = i % 3 === 0 ? '#c87ef0' : '#e0c0ff';
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function drawEndGround() {
    const g = ctx.createLinearGradient(0, CFG.HORIZON_Y, 0, CFG.H);
    g.addColorStop(0, COL.end_floor2); g.addColorStop(1, COL.end_floor1);
    ctx.fillStyle = g;
    ctx.fillRect(0, CFG.HORIZON_Y, CFG.W, CFG.H - CFG.HORIZON_Y);
    drawPerspectiveGrid('rgba(200,160,255,0.10)', 'rgba(200,160,255,0.07)');
    // 紫颂花地面（远端）
    ctx.fillStyle = COL.end_chorus;
    for (let i = 0; i < 5; i++) {
      const d = 28 + i * 22;
      const y = depthToScreenY(d);
      ctx.fillRect(0, y, CFG.W, 1);
    }
  }

  // ── 通用：地面透视线 + 草丛点缀 ──
  function drawPerspectiveGrid(rowColor, colColor) {
    ctx.fillStyle = rowColor;
    for (let d = 0; d <= CFG.DEPTH_MAX; d += 16)
      ctx.fillRect(0, depthToScreenY(d), CFG.W, 1);
    const tile = 80;
    for (let d = 0; d <= CFG.DEPTH_MAX; d += 16) {
      const y = depthToScreenY(d);
      const sc = depthToScale(d);
      const period = tile * sc;
      const offset = ((-cameraX * sc) % period + period) % period;
      ctx.fillStyle = colColor;
      for (let x = offset; x < CFG.W; x += period) ctx.fillRect(x | 0, y, 1, 16);
    }
  }

  function drawClumps(color) {
    const startW = (cameraX - 40) | 0;
    const endW   = (cameraX + CFG.W + 40) | 0;
    const step = 32;
    const sx0 = startW - (((startW % step) + step) % step);
    for (let wx = sx0; wx < endW; wx += step) {
      const seed = ((wx * 374761393) ^ 0x9e3779b9) >>> 0;
      const rd  = (seed % 1000) / 1000;
      if (rd < 0.55) continue;
      const d  = CFG.DEPTH_MIN + ((seed >> 7) % 1000) / 1000 * CFG.DEPTH_MAX;
      const sx = wx - cameraX + ((seed >> 13) % 24);
      const sy = depthToScreenY(d);
      const sc = depthToScale(d);
      ctx.fillStyle = shade(color, depthShade(d) * 0.85);
      ctx.fillRect(sx | 0, sy | 0, Math.max(1, 3 * sc | 0), Math.max(1, 4 * sc | 0));
    }
  }

  function drawBlocky(sx, sy, scale, parts, flip, depth, tintOverride) {
    const t = CFG.TILE * scale;
    const k = depthShade(depth);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const px = sx + (flip ? -p.ox - p.w : p.ox) * t;
      const py = sy + p.oy * t;
      ctx.fillStyle = tintOverride || shade(p.color, k);
      ctx.fillRect(px | 0, py | 0, Math.ceil(p.w * t), Math.ceil(p.h * t));
    }
  }

  return {
    drawSky, drawBackground, drawBlocky, shade,
    depthToScreenY, depthToScale, depthShade,
    setCamera: function(x) { cameraX = x; },
    getCamera: function() { return cameraX; },
  };
})();

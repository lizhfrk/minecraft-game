// SPRITES — MC 风格方块拼接
// 所有方法返回 {ox,oy,w,h,color}[] 数组, 供 Renderer.drawBlocky 消费
// oy=0 为角色脚底, 负值向上

var Sprites = {

  // ── Player: Steve ──────────────────────────────────────
  // ── Player: Steve (从零搭建，JJ 同款架构) ──
  // 比例 (同 JJ): 头 2.8u / 躯干 2.8u / 臂 1.6u / 腿 1.4u
  steve(frame, weapon, atkT, strong, combo) {
    var p = PAL.steve;
    // v14: 手臂小幅摆动, 鞋跟腿一起走
    var wk = Math.sin(frame * 1.5) * 0.4;
    var out = [];

    // ── 攻击姿势右臂偏移（同 JJ 缩小幅度） ──
    var rArmDy = wk * 0.2;
    var rArmExt = 0;
    if (atkT > 0) {
      if (weapon === 'sword')      { rArmExt = 0; rArmDy = Math.sin(atkT * Math.PI) * 0.6 - 0.2; }
      else if (weapon === 'spear') { rArmExt = (1 - atkT) * 0.6; rArmDy = -0.2; }
      else if (weapon === 'axe')   { rArmDy  = -1.2 + Math.sin(atkT * Math.PI) * 0.6; rArmExt = 0; }
      else if (weapon === 'bow')   { rArmDy  = -0.5; rArmExt = -0.2; }
    }
    var rArmOx = 1.4 + rArmExt;
    var rArmY  = -9 + rArmDy;

    // ── 腿（v14: 摆幅 0.8→0.5u, 鞋底 oy 跟腿走） ──
    var lLegY = -5 + wk * 0.5;
    var rLegY = -5 - wk * 0.5;
    out.push({ ox: -1.4, oy: lLegY, w: 1.4, h: 5, color: p.pants });
    out.push({ ox:  0,   oy: rLegY, w: 1.4, h: 5, color: p.pants });
    out.push({ ox: -1.4, oy: lLegY, w: 0.22, h: 5, color: p.pantsDk });
    out.push({ ox:  1.18,oy: rLegY, w: 0.22, h: 5, color: p.pantsDk });
    // 膝盖补色块 (跟腿)
    out.push({ ox: -1.4, oy: lLegY + 2, w: 0.4, h: 0.5, color: p.pantsMid });
    out.push({ ox:  0.4, oy: rLegY + 2, w: 0.4, h: 0.5, color: p.pantsMid });

    // ── 鞋（v14: oy 跟腿走 — 鞋是腿的最底端） ──
    out.push({ ox: -1.4, oy: lLegY + 5, w: 1.4, h: 0.8, color: p.shoe });
    out.push({ ox:  0,   oy: rLegY + 5, w: 1.4, h: 0.8, color: p.shoe });
    out.push({ ox: -1.4, oy: lLegY + 5, w: 0.6, h: 0.8, color: p.shoeTip });
    out.push({ ox:  0,   oy: rLegY + 5, w: 0.6, h: 0.8, color: p.shoeTip });

    // ── 棕腰封 + 金色扣 ──
    out.push({ ox: -1.4, oy: -5, w: 2.8, h: 0.5, color: p.belt });
    out.push({ ox: -0.3, oy: -5, w: 0.6, h: 0.5, color: p.beltBuckle });

    // ── 躯干（青蓝衫 2.8u 宽） ──
    out.push({ ox: -1.4, oy: -9, w: 2.8, h: 4.0, color: p.shirt });
    // 衣领 V 形（领口处露出肤色）
    out.push({ ox: -0.35, oy: -9, w: 0.7, h: 0.35, color: p.skin });
    out.push({ ox: -0.5,  oy: -8.65, w: 1.0, h: 0.3, color: p.skin });
    // 衫左右深色阴影
    out.push({ ox: -1.4,  oy: -9, w: 0.3, h: 4.0, color: p.shirtDk });
    out.push({ ox:  1.1,  oy: -9, w: 0.3, h: 4.0, color: p.shirtDk });

    // ── 左臂（v14: 摆幅 1.0→0.45u，小幅） ──
    var lArmY = -9 - wk * 0.45;
    out.push({ ox: -3.0, oy: lArmY, w: 1.6, h: 4.0, color: p.shirt });
    out.push({ ox: -3.0, oy: lArmY, w: 0.25,h: 4.0, color: p.shirtDk });
    out.push({ ox: -3.0, oy: lArmY + 3.5, w: 1.6, h: 0.5, color: p.shirtCuff });
    out.push({ ox: -3.0, oy: lArmY + 4.0, w: 1.6, h: 1.0, color: p.skinHand });

    // ── 肩桥 ──
    if (rArmExt > 0.01) {
      out.push({ ox: 1.4, oy: rArmY, w: rArmExt, h: 4.0, color: p.shirt });
      out.push({ ox: 1.4, oy: rArmY, w: rArmExt, h: 0.4, color: p.shirtDk });
    }

    // ── 右臂（v14: 摆幅 1.0→0.45u 反向于左臂, 攻击时叠加 rArmDy） ──
    var rArmY2 = -9 + wk * 0.45 + rArmDy;
    out.push({ ox: rArmOx,     oy: rArmY2, w: 1.6, h: 4.0, color: p.shirt });
    out.push({ ox: rArmOx+1.35,oy: rArmY2, w: 0.25,h: 4.0, color: p.shirtDk });
    out.push({ ox: rArmOx,     oy: rArmY2 + 3.5, w: 1.6, h: 0.5, color: p.shirtCuff });
    out.push({ ox: rArmOx,     oy: rArmY2 + 4.0, w: 1.6, h: 1.0, color: p.skinHand });

    // ── 武器 ──
    if (weapon === 'sword') {
      out.push({ ox: rArmOx + 0.5, oy: -7.5, w: 0.4, h: 4, color: p.sword });
      out.push({ ox: rArmOx + 0.5, oy: -8.0, w: 0.4, h: 0.4, color: p.swordEdge });
      out.push({ ox: rArmOx + 0.1, oy: -3.8, w: 1.2, h: 0.25, color: p.hilt });
    } else if (weapon === 'axe') {
      out.push({ ox: rArmOx + 0.5, oy: -7.5, w: 0.35, h: 3.5, color: p.hilt });
      out.push({ ox: rArmOx + 0.2, oy: -8.5, w: 1.2, h: 1.2, color: p.axe });
      out.push({ ox: rArmOx - 0.1, oy: -8.0, w: 0.4, h: 0.8, color: p.axeEdge });
    } else if (weapon === 'spear') {
      out.push({ ox: rArmOx + 0.55, oy: -10.5, w: 0.22, h: 7, color: '#7a5a2a' });
      out.push({ ox: rArmOx + 0.35, oy: -11.5, w: 0.6, h: 0.8, color: '#c0a070' });
    } else if (weapon === 'bow') {
      out.push({ ox: rArmOx + 0.5, oy: -8.5, w: 0.32, h: 4, color: p.bow });
      out.push({ ox: rArmOx + 0.85,oy: -8.5, w: 0.1,  h: 4, color: p.bowStr });
    }

    // ── 头 ──
    var headParts = steveHeadParts(p);
    for (var i = 0; i < headParts.length; i++) out.push(headParts[i]);

    return out;
  },

  // ── Basic Enemies (ch 1-3) ──────────────────────────────
  zombie(frame) { return basicHumanoid(PAL.zombie, frame, 'zombie'); },
  skeleton(frame) { return basicSkeleton(PAL.skeleton, frame); },
  wither(frame) { return basicSkeleton(PAL.wither, frame); },

  spider(frame) {
    var p = PAL.spider;
    var ph = Math.sin(frame * 1.6);
    var out = [];
    // abdomen (rear)
    out.push({ ox: -3, oy: -3, w: 3, h: 3, color: p.bodyDk });
    // cephalothorax (front)
    out.push({ ox: 0, oy: -3.5, w: 3.5, h: 3.5, color: p.body });
    out.push({ ox: 0.5, oy: -4, w: 2.5, h: 1, color: p.bodyDk });
    // head plate
    out.push({ ox: 2, oy: -4.5, w: 2, h: 2, color: p.body });
    // eyes (2 large + 2 small)
    out.push({ ox: 3, oy: -4, w: 0.7, h: 0.7, color: p.eye });
    out.push({ ox: 3.8, oy: -4, w: 0.7, h: 0.7, color: p.eye });
    out.push({ ox: 3.2, oy: -4.4, w: 0.4, h: 0.4, color: p.eye });
    out.push({ ox: 3.6, oy: -3.2, w: 0.4, h: 0.4, color: p.eye });
    // fangs
    out.push({ ox: 3.2, oy: -2.5, w: 0.3, h: 0.8, color: p.bodyDk });
    out.push({ ox: 3.8, oy: -2.5, w: 0.3, h: 0.8, color: p.bodyDk });
    // 8 legs (4 per side) — right side
    for (var i = 0; i < 4; i++) {
      var wave = ph * (i % 2 === 0 ? 1 : -1) * 0.5;
      var baseX = 0.5 + i * 0.8;
      var baseY = -2.5 + i * 0.5;
      // upper leg (horizontal)
      out.push({ ox: baseX + 2, oy: baseY + wave, w: 2.5, h: 0.5, color: p.leg });
      // lower leg (vertical)
      out.push({ ox: baseX + 4, oy: baseY + wave + 0.5, w: 0.5, h: 2.2, color: p.leg });
    }
    // left side (mirror)
    for (var j = 0; j < 4; j++) {
      var wave2 = ph * (j % 2 === 0 ? -1 : 1) * 0.5;
      var bx = 0.5 + j * 0.8;
      var by = -2.5 + j * 0.5;
      out.push({ ox: -bx - 2.5, oy: by - wave2, w: 2.5, h: 0.5, color: p.leg });
      out.push({ ox: -bx - 2.5, oy: by - wave2 + 0.5, w: 0.5, h: 2.2, color: p.leg });
    }
    return out;
  },

  creeper(frame, swell) {
    var p = PAL.creeper;
    var bc = swell ? p.bodyFlash : p.body;
    var dk = swell ? p.body : p.bodyDk;
    var dkr = p.bodyDkr;
    var out = [];
    // 4 stubby legs
    out.push({ ox: -2.5, oy: 0, w: 1.5, h: 2.5, color: dk });
    out.push({ ox: 1, oy: 0, w: 1.5, h: 2.5, color: dk });
    out.push({ ox: -2.5, oy: 0, w: 1.5, h: 0.5, color: dkr });
    out.push({ ox: 1, oy: 0, w: 1.5, h: 0.5, color: dkr });
    // body (tall rectangle)
    out.push({ ox: -2.5, oy: -7, w: 5, h: 4.5, color: bc });
    out.push({ ox: -2.5, oy: -7, w: 1, h: 4.5, color: dk });
    out.push({ ox: 1.5, oy: -7, w: 1, h: 4.5, color: dk });
    // body pixel detail
    out.push({ ox: -1, oy: -5, w: 0.5, h: 0.5, color: dkr });
    out.push({ ox: 0.5, oy: -4, w: 0.5, h: 0.5, color: dkr });
    // head (iconic 8×8 face)
    out.push({ ox: -2.5, oy: -11.5, w: 5, h: 4.5, color: bc });
    out.push({ ox: -2.5, oy: -11.5, w: 1, h: 4.5, color: dk });
    // face — dark pixel art
    // eyes (two 2×2 squares)
    out.push({ ox: -1.5, oy: -10.5, w: 1, h: 1, color: p.face });
    out.push({ ox: 0.5, oy: -10.5, w: 1, h: 1, color: p.face });
    // mouth (cross shape)
    out.push({ ox: -0.5, oy: -9.5, w: 1, h: 0.5, color: p.face });
    out.push({ ox: -1, oy: -9, w: 2, h: 0.5, color: p.face });
    out.push({ ox: -1.5, oy: -8.5, w: 1, h: 1, color: p.face });
    out.push({ ox: 0.5, oy: -8.5, w: 1, h: 1, color: p.face });
    out.push({ ox: -0.5, oy: -8.5, w: 1, h: 0.5, color: p.face });
    return out;
  },

  enderman(frame) {
    var p = PAL.enderman;
    var out = [];
    // very long thin legs
    out.push({ ox: -1, oy: 0, w: 0.8, h: 7, color: p.body });
    out.push({ ox: 0.2, oy: 0, w: 0.8, h: 7, color: p.bodyDk });
    // thin torso
    out.push({ ox: -1.5, oy: -11, w: 3, h: 4, color: p.body });
    out.push({ ox: -1.5, oy: -11, w: 0.8, h: 4, color: p.bodyDk });
    // long arms (hanging far down)
    out.push({ ox: -2.5, oy: -11, w: 1, h: 8, color: p.body });
    out.push({ ox: 1.5, oy: -11, w: 1, h: 8, color: p.bodyDk });
    // hands
    out.push({ ox: -2.5, oy: -3, w: 1, h: 1, color: p.bodyDk });
    out.push({ ox: 1.5, oy: -3, w: 1, h: 1, color: p.body });
    // head (4×4 block)
    out.push({ ox: -2, oy: -15, w: 4, h: 4, color: p.body });
    out.push({ ox: -2, oy: -15, w: 1, h: 4, color: p.bodyDk });
    // glowing purple eyes (thin horizontal slits)
    out.push({ ox: -1.5, oy: -13.5, w: 1.2, h: 0.4, color: p.eye });
    out.push({ ox: 0.3, oy: -13.5, w: 1.2, h: 0.4, color: p.eye });
    // eye glow halo
    out.push({ ox: -1.8, oy: -13.8, w: 1.6, h: 0.3, color: p.eyeGlow });
    out.push({ ox: 0.1, oy: -13.8, w: 1.6, h: 0.3, color: p.eyeGlow });
    return out;
  },

  witch(frame) {
    var p = PAL.witch;
    var sway = Math.sin(frame * 1.4) * 0.4;
    var out = [];
    // feet (barely visible under robe)
    out.push({ ox: -1.5, oy: 0, w: 1.2, h: 0.8, color: p.robeDk });
    out.push({ ox: 0.3, oy: 0, w: 1.2, h: 0.8, color: p.robeDk });
    // robe (wider at bottom, narrow at top)
    out.push({ ox: -3, oy: -2, w: 6, h: 1, color: p.robeDk });  // hem
    out.push({ ox: -2.5, oy: -5, w: 5, h: 3, color: p.robe });
    out.push({ ox: -2, oy: -7, w: 4, h: 2, color: p.robe });
    out.push({ ox: -2.5, oy: -5, w: 1, h: 3, color: p.robeHi });  // highlight
    // belt / sash
    out.push({ ox: -2, oy: -5.5, w: 4, h: 0.5, color: p.robeDk });
    // arms
    out.push({ ox: -3, oy: -7.5, w: 1, h: 4, color: p.robe });
    out.push({ ox: 2, oy: -7.5, w: 1, h: 4, color: p.robe });
    // hands (skin)
    out.push({ ox: -3, oy: -3.5, w: 1, h: 1, color: p.skin });
    out.push({ ox: 2, oy: -3.5 + sway, w: 1, h: 1, color: p.skin });
    // potion bottle in right hand
    out.push({ ox: 2.2, oy: -4 + sway, w: 0.6, h: 1, color: p.potion });
    out.push({ ox: 2.3, oy: -4.3 + sway, w: 0.4, h: 0.3, color: '#1a1a1a' });
    // head (skin)
    out.push({ ox: -2, oy: -11, w: 4, h: 4, color: p.skin });
    out.push({ ox: -2, oy: -11, w: 1, h: 4, color: p.skinDk });
    // eyes
    out.push({ ox: -1, oy: -9.5, w: 0.8, h: 0.5, color: p.eye });
    out.push({ ox: 0.5, oy: -9.5, w: 0.8, h: 0.5, color: p.eye });
    // nose with wart
    out.push({ ox: -0.3, oy: -8.5, w: 0.6, h: 1, color: p.skinDk });
    out.push({ ox: 0, oy: -8, w: 0.5, h: 0.5, color: p.wart });
    // hat — wide brim + tall pointed cone
    out.push({ ox: -3, oy: -11.5, w: 6, h: 0.8, color: p.hat });   // brim
    out.push({ ox: -2, oy: -13.5, w: 4, h: 2, color: p.hat });     // base
    out.push({ ox: -1.5, oy: -15.5, w: 3, h: 2, color: p.hat });   // mid
    out.push({ ox: -1, oy: -17, w: 2, h: 1.5, color: p.hatDk });   // upper
    out.push({ ox: -0.5, oy: -18, w: 1, h: 1, color: p.hatDk });   // tip
    // hat buckle
    out.push({ ox: -0.5, oy: -13, w: 1, h: 0.5, color: '#ffd75a' });
    return out;
  },

  magmaCube(frame) {
    var p = PAL.magmaCube;
    var bounce = Math.abs(Math.sin(frame * 2)) * 2;
    var squish = 1 - Math.abs(Math.sin(frame * 2)) * 0.2;
    var out = [];
    // outer crust cube
    var sz = 6 * squish;
    var yOff = -sz + bounce;
    out.push({ ox: -3, oy: yOff, w: 6, h: sz, color: p.crust });
    // dark edge shading
    out.push({ ox: -3, oy: yOff, w: 1, h: sz, color: p.crust });
    out.push({ ox: 2, oy: yOff, w: 1, h: sz, color: p.crust });
    // glowing core visible through cracks
    out.push({ ox: -2, oy: yOff + 1, w: 4, h: sz - 2, color: p.glow });
    out.push({ ox: -1.5, oy: yOff + 1.5, w: 3, h: sz - 3, color: p.core });
    out.push({ ox: -1, oy: yOff + 2, w: 2, h: sz - 4, color: p.hot });
    // crack lines (dark)
    out.push({ ox: -2.5, oy: yOff + 1.5, w: 0.3, h: 2, color: p.crust });
    out.push({ ox: 0.5, oy: yOff + 0.5, w: 0.3, h: 1.5, color: p.crust });
    out.push({ ox: -1, oy: yOff + sz - 1.5, w: 2, h: 0.3, color: p.crust });
    // eyes (glowing yellow)
    out.push({ ox: -1.5, oy: yOff + 1.5, w: 1, h: 1, color: p.eye });
    out.push({ ox: 0.5, oy: yOff + 1.5, w: 1, h: 1, color: p.eye });
    return out;
  },

  husk(frame) {
    var p = PAL.husk;
    var wk = Math.sin(frame * 1.5) * 0.6;
    var out = [];
    // feet (sandals)
    out.push({ ox: -2, oy: 0, w: 1.5, h: 0.8, color: p.wrapDk });
    out.push({ ox: 0.5, oy: 0, w: 1.5, h: 0.8, color: p.wrapDk });
    // legs (wrapped cloth)
    out.push({ ox: -2, oy: -5 + wk * 0.3, w: 1.5, h: 5, color: p.cloth });
    out.push({ ox: 0.5, oy: -5 - wk * 0.3, w: 1.5, h: 5, color: p.cloth });
    // leg wraps
    out.push({ ox: -2, oy: -2, w: 1.5, h: 0.5, color: p.wrap });
    out.push({ ox: -2, oy: -4, w: 1.5, h: 0.5, color: p.wrap });
    out.push({ ox: 0.5, oy: -3, w: 1.5, h: 0.5, color: p.wrap });
    // body (torn cloth)
    out.push({ ox: -2, oy: -9, w: 4, h: 4, color: p.cloth });
    out.push({ ox: -2, oy: -9, w: 1, h: 4, color: p.clothDk });
    out.push({ ox: 1, oy: -9, w: 1, h: 4, color: p.clothDk });
    // arms (outstretched, zombie-style)
    out.push({ ox: -3.5, oy: -9, w: 1.5, h: 4.5, color: p.skin });
    out.push({ ox: 2, oy: -9, w: 1.5, h: 4.5, color: p.skin });
    // arm wraps
    out.push({ ox: -3.5, oy: -6, w: 1.5, h: 0.5, color: p.wrap });
    out.push({ ox: 2, oy: -7, w: 1.5, h: 0.5, color: p.wrap });
    out.push({ ox: -3.5, oy: -8, w: 1.5, h: 0.5, color: p.wrapDk });
    // head (desert-worn)
    out.push({ ox: -2, oy: -13, w: 4, h: 4, color: p.skin });
    out.push({ ox: -2, oy: -13, w: 1, h: 4, color: p.skinDk });
    // head wrap / turban
    out.push({ ox: -2.5, oy: -13.5, w: 5, h: 1.5, color: p.wrap });
    out.push({ ox: -2, oy: -14.5, w: 4, h: 1.5, color: p.wrapDk });
    out.push({ ox: 1.5, oy: -13, w: 1, h: 2.5, color: p.wrap });  // tail
    // eyes (glowing red)
    out.push({ ox: -1.5, oy: -11.5, w: 1, h: 0.6, color: p.glow });
    out.push({ ox: 0.5, oy: -11.5, w: 1, h: 0.6, color: p.glow });
    return out;
  },

  // ── Chapter 4-5 Enemies ────────────────────────────────
  shulker(frame) {
    var p = PAL.shulker;
    var openAmt = Math.sin(frame * 0.8) * 0.5 + 0.5;
    var out = [];
    // bottom shell (box)
    out.push({ ox: -2.5, oy: -3, w: 5, h: 3, color: p.shell });
    out.push({ ox: -2.5, oy: -3, w: 1, h: 3, color: p.shellDk });
    out.push({ ox: 1.5, oy: -3, w: 1, h: 3, color: p.shellDk });
    out.push({ ox: -2.5, oy: -0.5, w: 5, h: 0.5, color: p.shellDk });
    // gap / inner (visible when open)
    var gapH = openAmt * 2.5;
    out.push({ ox: -2, oy: -3 - gapH, w: 4, h: gapH, color: p.gap });
    // eye (peeks out when open)
    if (openAmt > 0.25) {
      out.push({ ox: -0.5, oy: -3 - gapH * 0.5, w: 1, h: 1, color: p.glow });
      out.push({ ox: -0.25, oy: -3 - gapH * 0.4, w: 0.5, h: 0.5, color: p.eye });
    }
    // top shell (lifts up)
    var lift = gapH;
    out.push({ ox: -2.5, oy: -3 - lift - 2.5, w: 5, h: 2.5, color: p.shell });
    out.push({ ox: -2.5, oy: -3 - lift - 2.5, w: 1, h: 2.5, color: p.shellDk });
    out.push({ ox: 1.5, oy: -3 - lift - 2.5, w: 1, h: 2.5, color: p.shellDk });
    out.push({ ox: -2.5, oy: -3 - lift - 0.5, w: 5, h: 0.5, color: p.shellDk });
    return out;
  },

  witherSkel(frame) { return basicSkeleton(PAL.witherSkel, frame); },

  endermite(frame) {
    var p = PAL.endermite;
    var wig = Math.sin(frame * 3.5) * 0.3;
    var out = [];
    // 3 body segments (rear → front)
    out.push({ ox: -1.5, oy: -1.5, w: 1.5, h: 1.5, color: p.bodyDk });
    out.push({ ox: -1.2, oy: -3 + wig, w: 2.4, h: 1.5, color: p.body });
    out.push({ ox: -0.8, oy: -4 + wig * 0.5, w: 1.8, h: 1.5, color: p.bodyDk });
    // tiny legs
    out.push({ ox: -1.8, oy: -0.5, w: 0.5, h: 0.5, color: p.bodyDk });
    out.push({ ox: 0, oy: -0.5, w: 0.5, h: 0.5, color: p.bodyDk });
    out.push({ ox: -1.5, oy: -2 + wig, w: 0.5, h: 0.5, color: p.bodyDk });
    out.push({ ox: 0.8, oy: -2 + wig, w: 0.5, h: 0.5, color: p.bodyDk });
    // mandibles
    out.push({ ox: 0.2, oy: -4.2 + wig * 0.5, w: 0.3, h: 0.5, color: p.bodyDk });
    out.push({ ox: -0.5, oy: -4.2 + wig * 0.5, w: 0.3, h: 0.5, color: p.bodyDk });
    return out;
  },

  enderDragonling(frame) {
    var p = PAL.enderDragonling;
    var flap = Math.sin(frame * 3) * 2;
    var out = [];
    // body (compact)
    out.push({ ox: -2, oy: -4, w: 4, h: 3, color: p.body });
    out.push({ ox: -1.5, oy: -3, w: 3, h: 1.5, color: p.bodyDk });
    // belly
    out.push({ ox: -1, oy: -2, w: 2, h: 1, color: p.bodyDk });
    // head (snout forward)
    out.push({ ox: -1.5, oy: -6.5, w: 3, h: 2.5, color: p.body });
    out.push({ ox: -1, oy: -7, w: 2, h: 0.5, color: p.bodyDk });
    // horns
    out.push({ ox: -1.5, oy: -7.5, w: 0.5, h: 1.5, color: p.bodyDk });
    out.push({ ox: 1, oy: -7.5, w: 0.5, h: 1.5, color: p.bodyDk });
    // eyes
    out.push({ ox: -1, oy: -6, w: 0.6, h: 0.5, color: p.glow });
    out.push({ ox: 0.5, oy: -6, w: 0.6, h: 0.5, color: p.glow });
    // wings (left + right)
    out.push({ ox: 2, oy: -5 + flap, w: 4.5, h: 2.5, color: p.wing });
    out.push({ ox: -6.5, oy: -5 - flap, w: 4.5, h: 2.5, color: p.wing });
    // wing membrane darker
    out.push({ ox: 3, oy: -4.5 + flap, w: 3, h: 1.5, color: p.wingDk });
    out.push({ ox: -6, oy: -4.5 - flap, w: 3, h: 1.5, color: p.wingDk });
    // tail
    out.push({ ox: -1, oy: -1, w: 2, h: 1, color: p.bodyDk });
    out.push({ ox: -0.5, oy: 0, w: 1, h: 1, color: p.bodyDk });
    return out;
  },

  // ── Bosses ─────────────────────────────────────────────
  zombieKing(frame) {
    var p = PAL.zombieKing;
    var wk = Math.sin(frame * 1.3) * 0.5;
    var out = [];
    // feet (large)
    out.push({ ox: -3, oy: 0, w: 2.5, h: 1.2, color: p.shoe });
    out.push({ ox: 0.5, oy: 0, w: 2.5, h: 1.2, color: p.shoe });
    // legs (thick)
    out.push({ ox: -3, oy: -6 + wk * 0.3, w: 2.5, h: 6, color: p.pants });
    out.push({ ox: 0.5, oy: -6 - wk * 0.3, w: 2.5, h: 6, color: p.pants });
    // belt
    out.push({ ox: -3, oy: -6.5, w: 6, h: 0.8, color: p.shoe });
    // body (broad, royal red)
    out.push({ ox: -3.5, oy: -12, w: 7, h: 5.5, color: p.shirt });
    out.push({ ox: -3.5, oy: -12, w: 1.5, h: 5.5, color: p.shirtDk });
    out.push({ ox: 2, oy: -12, w: 1.5, h: 5.5, color: p.shirtDk });
    // shoulder pads
    out.push({ ox: -4.5, oy: -12, w: 1.5, h: 1.5, color: p.shirtDk });
    out.push({ ox: 3, oy: -12, w: 1.5, h: 1.5, color: p.shirtDk });
    // arms (green skin)
    out.push({ ox: -5, oy: -12, w: 2, h: 6, color: p.skin });
    out.push({ ox: 3, oy: -12, w: 2, h: 6, color: p.skin });
    out.push({ ox: -5, oy: -6, w: 2, h: 1.5, color: p.skinDk }); // fists
    out.push({ ox: 3, oy: -6, w: 2, h: 1.5, color: p.skinDk });
    // head (large, green)
    out.push({ ox: -3, oy: -18, w: 6, h: 6, color: p.skin });
    out.push({ ox: -3, oy: -18, w: 1.5, h: 6, color: p.skinDk });
    // eyes (glowing yellow)
    out.push({ ox: -2, oy: -15.5, w: 1.5, h: 1, color: p.glow });
    out.push({ ox: 0.5, oy: -15.5, w: 1.5, h: 1, color: p.glow });
    // mouth
    out.push({ ox: -1, oy: -14, w: 2, h: 0.5, color: p.skinDk });
    // crown (gold, 3 points)
    out.push({ ox: -3.5, oy: -19, w: 7, h: 1, color: p.crownDk });
    out.push({ ox: -3, oy: -21, w: 2, h: 3, color: p.crown });
    out.push({ ox: -1, oy: -22, w: 2, h: 4, color: p.crown });
    out.push({ ox: 1, oy: -21, w: 2, h: 3, color: p.crown });
    // crown gems
    out.push({ ox: -2.5, oy: -20, w: 0.8, h: 0.8, color: '#ff3333' });
    out.push({ ox: -0.3, oy: -21, w: 0.8, h: 0.8, color: '#3366ff' });
    out.push({ ox: 1.5, oy: -20, w: 0.8, h: 0.8, color: '#ff3333' });
    return out;
  },

  spiderQueen(frame) {
    var p = PAL.spiderQueen;
    var ph = Math.sin(frame * 1.4);
    var out = [];
    // large abdomen
    out.push({ ox: -4, oy: -4.5, w: 4, h: 4.5, color: p.bodyDk });
    out.push({ ox: -3.5, oy: -4, w: 3, h: 3, color: p.body });
    // cephalothorax
    out.push({ ox: 0, oy: -5, w: 4.5, h: 5, color: p.body });
    out.push({ ox: 0.5, oy: -5.5, w: 3.5, h: 1, color: p.bodyDk });
    // head plate
    out.push({ ox: 2.5, oy: -6, w: 2.5, h: 2.5, color: p.body });
    // eyes (4 red pairs)
    out.push({ ox: 3.5, oy: -5.5, w: 0.8, h: 0.8, color: p.eye });
    out.push({ ox: 4.3, oy: -5.5, w: 0.8, h: 0.8, color: p.eye });
    out.push({ ox: 3.8, oy: -5, w: 0.5, h: 0.5, color: p.eye });
    out.push({ ox: 3.8, oy: -6, w: 0.5, h: 0.5, color: p.eye });
    // crown on cephalothorax
    out.push({ ox: 0, oy: -6.5, w: 4, h: 1, color: p.crownDk });
    out.push({ ox: 0.5, oy: -8, w: 1, h: 2, color: p.crown });
    out.push({ ox: 1.5, oy: -8.5, w: 1, h: 2.5, color: p.crown });
    out.push({ ox: 2.5, oy: -8, w: 1, h: 2, color: p.crown });
    // 8 legs (large)
    for (var i = 0; i < 4; i++) {
      var wv = ph * (i % 2 === 0 ? 1 : -1) * 0.6;
      var lx = 1 + i * 0.9;
      var ly = -3.5 + i * 0.6;
      // right
      out.push({ ox: lx + 3, oy: ly + wv, w: 3, h: 0.6, color: p.leg });
      out.push({ ox: lx + 5.5, oy: ly + wv + 0.6, w: 0.6, h: 2.8, color: p.leg });
      // left (mirror)
      out.push({ ox: -lx - 3.5, oy: ly - wv, w: 3, h: 0.6, color: p.leg });
      out.push({ ox: -lx - 3.5, oy: ly - wv + 0.6, w: 0.6, h: 2.8, color: p.leg });
    }
    return out;
  },

  witherKing(frame) {
    var p = PAL.witherKing;
    var hv = Math.sin(frame * 0.8) * 1;
    var out = [];
    // 3 ribcage tails
    out.push({ ox: -1, oy: -2 + hv, w: 2, h: 3.5, color: p.bone });
    out.push({ ox: -1, oy: -1 + hv, w: 2, h: 0.5, color: p.boneDk });
    out.push({ ox: -3.5, oy: -1 + hv, w: 1.5, h: 2.5, color: p.boneDk });
    out.push({ ox: 2, oy: -1 + hv, w: 1.5, h: 2.5, color: p.boneDk });
    // body (dark ribcage)
    out.push({ ox: -3.5, oy: -8 + hv, w: 7, h: 6, color: p.bone });
    out.push({ ox: -3.5, oy: -8 + hv, w: 1, h: 6, color: p.boneDk });
    // ribs
    out.push({ ox: -3, oy: -7 + hv, w: 6, h: 0.5, color: p.boneDk });
    out.push({ ox: -3, oy: -5.5 + hv, w: 6, h: 0.5, color: p.boneDk });
    out.push({ ox: -3, oy: -4 + hv, w: 6, h: 0.5, color: p.boneDk });
    // center head (large)
    out.push({ ox: -3, oy: -14 + hv, w: 6, h: 6, color: p.bone });
    out.push({ ox: -3, oy: -14 + hv, w: 1, h: 6, color: p.boneDk });
    out.push({ ox: -2, oy: -12 + hv, w: 1.5, h: 1.5, color: p.glow });
    out.push({ ox: 0.5, oy: -12 + hv, w: 1.5, h: 1.5, color: p.glow });
    out.push({ ox: -1, oy: -10 + hv, w: 2, h: 0.5, color: p.boneDk });
    // left head
    out.push({ ox: -6.5, oy: -12 + hv, w: 3.5, h: 3.5, color: p.bone });
    out.push({ ox: -6, oy: -10.5 + hv, w: 0.8, h: 0.8, color: p.glow });
    out.push({ ox: -4.5, oy: -10.5 + hv, w: 0.8, h: 0.8, color: p.glow });
    // right head
    out.push({ ox: 3, oy: -12 + hv, w: 3.5, h: 3.5, color: p.bone });
    out.push({ ox: 3.5, oy: -10.5 + hv, w: 0.8, h: 0.8, color: p.glow });
    out.push({ ox: 5, oy: -10.5 + hv, w: 0.8, h: 0.8, color: p.glow });
    // crown (on center head)
    out.push({ ox: -3.5, oy: -15 + hv, w: 7, h: 1, color: p.crownDk });
    out.push({ ox: -3, oy: -17.5 + hv, w: 1.5, h: 3.5, color: p.crown });
    out.push({ ox: -0.75, oy: -18 + hv, w: 1.5, h: 4, color: p.crown });
    out.push({ ox: 1.5, oy: -17.5 + hv, w: 1.5, h: 3.5, color: p.crown });
    return out;
  },

  witherStorm(frame) {
    var p = PAL.witherStorm;
    var hv = Math.sin(frame * 0.5) * 1.2;
    var out = [];
    // massive body block
    out.push({ ox: -5.5, oy: -10 + hv, w: 11, h: 8, color: p.bone });
    out.push({ ox: -5.5, oy: -10 + hv, w: 2, h: 8, color: p.boneDk });
    out.push({ ox: 3.5, oy: -10 + hv, w: 2, h: 8, color: p.boneDk });
    // energy bands
    out.push({ ox: -4, oy: -7 + hv, w: 8, h: 1, color: p.glow });
    out.push({ ox: -3, oy: -4 + hv, w: 3, h: 0.8, color: p.glow2 });
    out.push({ ox: 0, oy: -3 + hv, w: 3, h: 0.8, color: p.glow });
    out.push({ ox: -4.5, oy: -5.5 + hv, w: 9, h: 0.5, color: p.glow2 });
    // tentacles (5 hanging down, animated)
    for (var i = 0; i < 5; i++) {
      var tx = -4 + i * 2;
      var tLen = 3.5 + Math.sin(frame * 1.3 + i * 1.1) * 1.5;
      out.push({ ox: tx, oy: -2 + hv, w: 1.2, h: tLen, color: p.boneDk });
      out.push({ ox: tx + 0.2, oy: -2 + hv + tLen - 0.5, w: 0.8, h: 0.5, color: p.glow });
    }
    // center head (massive)
    out.push({ ox: -4, oy: -17 + hv, w: 8, h: 7, color: p.bone });
    out.push({ ox: -4, oy: -17 + hv, w: 1.5, h: 7, color: p.boneDk });
    out.push({ ox: -2.5, oy: -14 + hv, w: 2, h: 2, color: p.glow });
    out.push({ ox: 0.5, oy: -14 + hv, w: 2, h: 2, color: p.glow });
    // mouth (glowing rift)
    out.push({ ox: -2, oy: -11.5 + hv, w: 4, h: 1, color: p.glow2 });
    // left head
    out.push({ ox: -8, oy: -15 + hv, w: 4, h: 4.5, color: p.boneDk });
    out.push({ ox: -7, oy: -13 + hv, w: 1.2, h: 1.2, color: p.glow2 });
    out.push({ ox: -5.5, oy: -13 + hv, w: 1.2, h: 1.2, color: p.glow2 });
    // right head
    out.push({ ox: 4, oy: -15 + hv, w: 4, h: 4.5, color: p.boneDk });
    out.push({ ox: 5, oy: -13 + hv, w: 1.2, h: 1.2, color: p.glow2 });
    out.push({ ox: 6.5, oy: -13 + hv, w: 1.2, h: 1.2, color: p.glow2 });
    return out;
  },

  enderDragon(frame) {
    var p = PAL.enderDragon;
    var flap = Math.sin(frame * 2.2) * 4;     // 翅膀上下扇动
    var flapR = Math.sin(frame * 2.2 + Math.PI) * 4;
    var bob = Math.sin(frame * 0.7) * 1.2;    // 整体气浮
    var jaw = (Math.sin(frame * 1.1) * 0.5 + 0.5) * 1.2; // 龙嘴张合
    var tailSway = Math.sin(frame * 1.4) * 1.6;
    var out = [];

    // ── 双翅（背景层：先画远翅，再画近翅）──
    // 后翅（飘在身后）：长方形 + 外膜 + 骨指
    out.push({ ox: -16, oy: -10 - flapR + bob, w: 11, h: 2, color: p.wingBone });   // 翅膀顶骨
    out.push({ ox: -16, oy: -8 - flapR + bob, w: 11, h: 6, color: p.wingDk });
    out.push({ ox: -14, oy: -3 - flapR * 0.8 + bob, w: 9, h: 2, color: p.wing });   // 下沿
    // 翅膀“骨指”斜伸
    out.push({ ox: -16, oy: -10 - flapR + bob, w: 1.2, h: 8, color: p.wingBone });
    out.push({ ox: -13, oy: -10 - flapR + bob, w: 1, h: 7.5, color: p.wingBone });
    out.push({ ox: -10, oy: -10 - flapR + bob, w: 1, h: 7, color: p.wingBone });
    out.push({ ox: -7, oy: -10 - flapR + bob, w: 1, h: 6, color: p.wingBone });

    // ── 长尾（从身体后方向斜下延伸，分段细化）──
    var tailSegs = 6;
    for (var ti = 0; ti < tailSegs; ti++) {
      var tx = -3 - ti * 1.7;
      var ty = 1 + ti * 0.55 + tailSway * (ti / tailSegs);
      var tw = 2.4 - ti * 0.3;
      var th = 1.6 - ti * 0.15;
      out.push({ ox: tx, oy: ty + bob, w: tw, h: th, color: ti % 2 === 0 ? p.body : p.bodyMid });
      // 背上骨刺
      if (ti < tailSegs - 1) {
        out.push({ ox: tx + tw * 0.4, oy: ty + bob - 0.6, w: 0.5, h: 0.6, color: p.bone });
      }
    }
    // 尾尖箭头骨刺（两片）
    var tipX = -3 - tailSegs * 1.7 + 0.3;
    var tipY = 1 + tailSegs * 0.55 + tailSway + bob;
    out.push({ ox: tipX - 0.8, oy: tipY - 0.6, w: 1.4, h: 0.5, color: p.bone });
    out.push({ ox: tipX - 1.6, oy: tipY - 1.4, w: 0.6, h: 1.4, color: p.bone });
    out.push({ ox: tipX - 1.6, oy: tipY + 0.4, w: 0.6, h: 1.4, color: p.bone });

    // ── 主躯干（梭形，腹部浅一档）──
    out.push({ ox: -4, oy: -7 + bob, w: 9, h: 7, color: p.body });
    out.push({ ox: -4, oy: -7 + bob, w: 9, h: 1, color: p.bodyDk });    // 背顶暗
    out.push({ ox: -4, oy: -1 + bob, w: 9, h: 1, color: p.bodyDk });    // 腹底暗
    out.push({ ox: -3.5, oy: -4 + bob, w: 8, h: 2, color: p.bodyMid }); // 腹部高光
    // 背脊一排骨刺
    out.push({ ox: -3.5, oy: -8 + bob, w: 0.6, h: 1.2, color: p.bone });
    out.push({ ox: -2,   oy: -8.4 + bob, w: 0.6, h: 1.4, color: p.bone });
    out.push({ ox: -0.5, oy: -8.6 + bob, w: 0.6, h: 1.6, color: p.bone });
    out.push({ ox: 1,    oy: -8.4 + bob, w: 0.6, h: 1.4, color: p.bone });
    out.push({ ox: 2.5,  oy: -8 + bob, w: 0.6, h: 1.2, color: p.bone });

    // ── 小后腿（仅露趾端，悬于身下）──
    out.push({ ox: -2.5, oy: 0 + bob, w: 1.8, h: 1.6, color: p.bodyDk });
    out.push({ ox: -2.6, oy: 1.4 + bob, w: 2.2, h: 0.7, color: p.bodyDk });
    out.push({ ox: -2.6, oy: 1.6 + bob, w: 0.6, h: 0.6, color: p.bone });
    out.push({ ox: -1.4, oy: 1.6 + bob, w: 0.6, h: 0.6, color: p.bone });
    // 前爪
    out.push({ ox: 2.2, oy: -0.4 + bob, w: 1.6, h: 1.6, color: p.bodyDk });
    out.push({ ox: 2,   oy: 1 + bob, w: 2, h: 0.7, color: p.bodyDk });
    out.push({ ox: 2,   oy: 1.2 + bob, w: 0.6, h: 0.6, color: p.bone });
    out.push({ ox: 3.2, oy: 1.2 + bob, w: 0.6, h: 0.6, color: p.bone });

    // ── 长脖子（S 形向前上方延伸）──
    // 颈段 5 节，由身体向头部斜上递进
    var neckPts = [
      { x: 3.5, y: -7 },
      { x: 4.5, y: -9 },
      { x: 5.4, y: -11 },
      { x: 6.3, y: -12.5 },
      { x: 7.2, y: -13.6 },
    ];
    for (var ni = 0; ni < neckPts.length; ni++) {
      var np = neckPts[ni];
      var nw = 3.2 - ni * 0.3;
      var nh = 2.6 - ni * 0.15;
      out.push({ ox: np.x - nw / 2, oy: np.y + bob, w: nw, h: nh, color: ni % 2 === 0 ? p.body : p.bodyMid });
      out.push({ ox: np.x - nw / 2, oy: np.y + bob, w: nw, h: 0.6, color: p.bodyDk });
      // 颈脊骨刺
      out.push({ ox: np.x - 0.3, oy: np.y - 0.7 + bob, w: 0.5, h: 0.8, color: p.bone });
    }

    // ── 龙头（朝前上方，长方形长吻）──
    // 头颅基座
    out.push({ ox: 7.5, oy: -16 + bob, w: 5.5, h: 4.2, color: p.body });
    out.push({ ox: 7.5, oy: -16 + bob, w: 5.5, h: 0.7, color: p.bodyDk });
    out.push({ ox: 7.5, oy: -12.5 + bob, w: 5.5, h: 0.7, color: p.bodyDk });
    out.push({ ox: 12, oy: -15.5 + bob, w: 1, h: 3.5, color: p.bodyMid });
    // 长吻 / 上颌（向右前伸）
    out.push({ ox: 12, oy: -13.4 + bob, w: 4.5, h: 2.0, color: p.body });
    out.push({ ox: 12, oy: -13.4 + bob, w: 4.5, h: 0.6, color: p.bodyDk });
    out.push({ ox: 13, oy: -11.6 + bob, w: 3.5, h: 0.5, color: p.bodyDk });
    // 上颌牙齿
    out.push({ ox: 13, oy: -11.4 + bob, w: 0.5, h: 0.8, color: p.tooth });
    out.push({ ox: 14, oy: -11.4 + bob, w: 0.4, h: 1.0, color: p.tooth });
    out.push({ ox: 15.1, oy: -11.4 + bob, w: 0.5, h: 0.8, color: p.tooth });
    // 嘴内
    out.push({ ox: 12.2, oy: -11.4 + bob + jaw * 0.2, w: 3.6, h: 0.6, color: p.mouth });
    // 下颌（随动画张合）
    out.push({ ox: 12, oy: -11.0 + bob + jaw, w: 4.2, h: 1.4, color: p.bodyDk });
    out.push({ ox: 12, oy: -10.6 + bob + jaw, w: 4.2, h: 0.5, color: p.body });
    // 下颌牙齿
    out.push({ ox: 12.6, oy: -11.4 + bob + jaw, w: 0.4, h: 0.7, color: p.tooth });
    out.push({ ox: 13.7, oy: -11.4 + bob + jaw, w: 0.4, h: 0.7, color: p.tooth });
    out.push({ ox: 14.9, oy: -11.4 + bob + jaw, w: 0.4, h: 0.7, color: p.tooth });

    // 眼睛（亮品红，醒目大眼）
    out.push({ ox: 9.6, oy: -15 + bob, w: 1.6, h: 1.2, color: p.eye });
    out.push({ ox: 9.9, oy: -14.7 + bob, w: 0.7, h: 0.5, color: '#ffffff' });
    // 眉骨阴影
    out.push({ ox: 9.4, oy: -15.5 + bob, w: 2.2, h: 0.5, color: p.bodyDk });
    // 头顶两根弯角
    out.push({ ox: 7.8, oy: -19 + bob, w: 1.0, h: 3.5, color: p.bone });
    out.push({ ox: 8.2, oy: -19.3 + bob, w: 0.8, h: 1.0, color: p.boneDk });
    out.push({ ox: 11, oy: -18.6 + bob, w: 1.0, h: 3.2, color: p.bone });
    out.push({ ox: 11.4, oy: -18.9 + bob, w: 0.7, h: 0.9, color: p.boneDk });
    // 颊侧小角 / 颌骨突起
    out.push({ ox: 11.5, oy: -13.2 + bob, w: 0.8, h: 1.0, color: p.bone });

    // 龙息粒子（嘴前小气流）
    var br = (Math.sin(frame * 4) * 0.5 + 0.5);
    if (br > 0.6) {
      out.push({ ox: 16.4, oy: -11.0 + bob + jaw * 0.5, w: 1.2, h: 0.6, color: p.glow });
      out.push({ ox: 17.8, oy: -11.2 + bob + jaw * 0.5, w: 0.8, h: 0.4, color: p.glow2 });
    }

    // ── 近翅（前景层：覆盖身体一部分）──
    out.push({ ox: 5, oy: -11 + flap + bob, w: 12, h: 2, color: p.wingBone });
    out.push({ ox: 5, oy: -9 + flap + bob, w: 12, h: 7, color: p.wing });
    out.push({ ox: 7, oy: -3 + flap * 0.8 + bob, w: 10, h: 2, color: p.wingDk });
    // 翅膀骨指
    out.push({ ox: 5, oy: -11 + flap + bob, w: 1.2, h: 9, color: p.wingBone });
    out.push({ ox: 8, oy: -11 + flap + bob, w: 1, h: 8.5, color: p.wingBone });
    out.push({ ox: 11, oy: -11 + flap + bob, w: 1, h: 8, color: p.wingBone });
    out.push({ ox: 14, oy: -11 + flap + bob, w: 1, h: 7, color: p.wingBone });
    // 翅膀边缘磨损（暗纹）
    out.push({ ox: 16.8, oy: -8 + flap + bob, w: 0.4, h: 4, color: p.bodyDk });

    return out;
  },

  ironGolem(frame) {
    var p = PAL.ironGolem;
    var wk = Math.sin(frame * 1.1) * 0.4;
    var out = [];
    // thick legs
    out.push({ ox: -3, oy: 0, w: 2.5, h: 1.2, color: p.ironDk });
    out.push({ ox: 0.5, oy: 0, w: 2.5, h: 1.2, color: p.ironDk });
    out.push({ ox: -3, oy: -5.5 + wk * 0.3, w: 2.5, h: 5.5, color: p.iron });
    out.push({ ox: 0.5, oy: -5.5 - wk * 0.3, w: 2.5, h: 5.5, color: p.iron });
    out.push({ ox: -3, oy: -5.5, w: 1, h: 5.5, color: p.ironDk });
    // wide body
    out.push({ ox: -4, oy: -12, w: 8, h: 6.5, color: p.body });
    out.push({ ox: -4, oy: -12, w: 1.5, h: 6.5, color: p.bodyDk });
    out.push({ ox: 2.5, oy: -12, w: 1.5, h: 6.5, color: p.bodyDk });
    // chest crack / detail
    out.push({ ox: -1, oy: -10, w: 2, h: 2, color: p.chest });
    out.push({ ox: -0.5, oy: -9, w: 1, h: 1, color: p.glow });
    // vine accents
    out.push({ ox: -3.5, oy: -9, w: 1, h: 2.5, color: p.vine });
    out.push({ ox: 2.5, oy: -11, w: 1, h: 2, color: p.vine });
    out.push({ ox: 0, oy: -7, w: 1.5, h: 0.5, color: p.vine });
    // massive arms
    out.push({ ox: -6, oy: -12, w: 2, h: 8, color: p.iron });
    out.push({ ox: 4, oy: -12, w: 2, h: 8, color: p.ironMid });
    out.push({ ox: -6, oy: -4, w: 2, h: 2, color: p.ironDk });  // fists
    out.push({ ox: 4, oy: -4, w: 2, h: 2, color: p.ironDk });
    // head (small for body)
    out.push({ ox: -2.5, oy: -17, w: 5, h: 5, color: p.head });
    out.push({ ox: -2.5, oy: -17, w: 1.5, h: 5, color: p.headDk });
    // eyes (red)
    out.push({ ox: -1.5, oy: -15, w: 1, h: 0.6, color: p.eye });
    out.push({ ox: 0.5, oy: -15, w: 1, h: 0.6, color: p.eye });
    // long nose
    out.push({ ox: -0.5, oy: -14, w: 1, h: 2, color: p.headDk });
    return out;
  },

  warden(frame) {
    var p = PAL.warden;
    var wk = Math.sin(frame * 1.1) * 0.3;
    var out = [];
    // thick legs
    out.push({ ox: -3, oy: 0, w: 2.5, h: 1.5, color: p.bodyDk });
    out.push({ ox: 0.5, oy: 0, w: 2.5, h: 1.5, color: p.bodyDk });
    out.push({ ox: -3, oy: -6 + wk * 0.3, w: 2.5, h: 6, color: p.body });
    out.push({ ox: 0.5, oy: -6 - wk * 0.3, w: 2.5, h: 6, color: p.body });
    // massive torso
    out.push({ ox: -5, oy: -13, w: 10, h: 7, color: p.body });
    out.push({ ox: -5, oy: -13, w: 2, h: 7, color: p.bodyDk });
    out.push({ ox: 3, oy: -13, w: 2, h: 7, color: p.bodyDk });
    // rib-like glowing lines
    out.push({ ox: -3.5, oy: -11, w: 7, h: 0.5, color: p.rib });
    out.push({ ox: -3.5, oy: -9.5, w: 7, h: 0.5, color: p.rib });
    out.push({ ox: -3.5, oy: -8, w: 7, h: 0.5, color: p.rib });
    // glowing chest core (sculk heart)
    out.push({ ox: -1.5, oy: -10.5, w: 3, h: 2.5, color: p.glow });
    out.push({ ox: -1, oy: -10, w: 2, h: 1.5, color: p.glow2 });
    // thick arms
    out.push({ ox: -7, oy: -13, w: 2, h: 9, color: p.body });
    out.push({ ox: 5, oy: -13, w: 2, h: 9, color: p.body });
    out.push({ ox: -7, oy: -4, w: 2, h: 2, color: p.bodyDk });
    out.push({ ox: 5, oy: -4, w: 2, h: 2, color: p.bodyDk });
    // head (wide, flat — no eyes)
    out.push({ ox: -4, oy: -18, w: 8, h: 5, color: p.body });
    out.push({ ox: -4, oy: -18, w: 2, h: 5, color: p.bodyDk });
    // horn/sensor tendrils (2 from top)
    out.push({ ox: -3.5, oy: -21, w: 1.2, h: 4, color: p.horn });
    out.push({ ox: 2.3, oy: -21, w: 1.2, h: 4, color: p.horn });
    // glowing tips
    out.push({ ox: -3.5, oy: -21.5, w: 1.2, h: 0.5, color: p.glow });
    out.push({ ox: 2.3, oy: -21.5, w: 1.2, h: 0.5, color: p.glow });
    // mouth/chest opening (glowing)
    out.push({ ox: -2, oy: -15, w: 4, h: 1, color: p.glow2 });
    // sculk particles on head
    out.push({ ox: -2, oy: -17, w: 0.5, h: 0.5, color: p.glow });
    out.push({ ox: 1.5, oy: -16.5, w: 0.5, h: 0.5, color: p.glow });
    return out;
  },

  mummyKing(frame) {
    var p = PAL.mummyKing;
    var hv = Math.sin(frame * 0.6) * 0.8;
    var out = [];
    // sandaled feet (gold)
    out.push({ ox: -3, oy: 0, w: 2.5, h: 1, color: p.goldDk });
    out.push({ ox: 0.5, oy: 0, w: 2.5, h: 1, color: p.goldDk });
    // wrapped legs
    out.push({ ox: -3, oy: -7 + hv * 0.3, w: 2.5, h: 7, color: p.wrap });
    out.push({ ox: 0.5, oy: -7 - hv * 0.3, w: 2.5, h: 7, color: p.wrap });
    out.push({ ox: -3, oy: -7, w: 1, h: 7, color: p.wrapDk });
    // leg wrap bands
    out.push({ ox: -3, oy: -3, w: 2.5, h: 0.5, color: p.wrapDk });
    out.push({ ox: -3, oy: -5, w: 2.5, h: 0.5, color: p.wrapDk });
    out.push({ ox: 0.5, oy: -4, w: 2.5, h: 0.5, color: p.wrapDk });
    // body (royal purple cloth)
    out.push({ ox: -4, oy: -14 + hv, w: 8, h: 7, color: p.cloth });
    out.push({ ox: -4, oy: -14 + hv, w: 2, h: 7, color: p.clothDk });
    out.push({ ox: 2, oy: -14 + hv, w: 2, h: 7, color: p.clothDk });
    // gold pectoral collar (wide)
    out.push({ ox: -4.5, oy: -14 + hv, w: 9, h: 2, color: p.gold });
    out.push({ ox: -4.5, oy: -14 + hv, w: 9, h: 0.5, color: p.goldDk });
    // collar gems
    out.push({ ox: -2, oy: -13.5 + hv, w: 0.8, h: 0.8, color: p.crownGem });
    out.push({ ox: -0.4, oy: -13.5 + hv, w: 0.8, h: 0.8, color: '#3366ff' });
    out.push({ ox: 1.2, oy: -13.5 + hv, w: 0.8, h: 0.8, color: p.crownGem });
    // arms (wrapped, with gold bracelets)
    out.push({ ox: -6, oy: -14 + hv, w: 2, h: 7, color: p.wrap });
    out.push({ ox: 4, oy: -14 + hv, w: 2, h: 7, color: p.wrap });
    out.push({ ox: -6, oy: -8 + hv, w: 2, h: 1.2, color: p.gold });
    out.push({ ox: 4, oy: -8 + hv, w: 2, h: 1.2, color: p.gold });
    // crook & flail (gold)
    out.push({ ox: -6.5, oy: -16 + hv, w: 0.6, h: 5, color: p.goldDk });
    out.push({ ox: -7, oy: -16.5 + hv, w: 1.5, h: 0.6, color: p.gold });
    out.push({ ox: 5, oy: -15 + hv, w: 0.6, h: 4, color: p.goldDk });
    out.push({ ox: 5, oy: -15.5 + hv, w: 1.5, h: 0.5, color: p.gold });
    out.push({ ox: 5.8, oy: -15.5 + hv, w: 0.4, h: 1.5, color: p.gold });
    // head (wrapped, large)
    out.push({ ox: -3, oy: -20 + hv, w: 6, h: 6, color: p.wrap });
    out.push({ ox: -3, oy: -20 + hv, w: 1.5, h: 6, color: p.wrapDk });
    // eyes (glowing teal)
    out.push({ ox: -2, oy: -18 + hv, w: 1.5, h: 1, color: p.eye });
    out.push({ ox: 0.5, oy: -18 + hv, w: 1.5, h: 1, color: p.eye });
    // nemes headdress (gold, wide flaps)
    out.push({ ox: -3.5, oy: -21 + hv, w: 7, h: 1.5, color: p.gold });
    out.push({ ox: -3.5, oy: -21 + hv, w: 7, h: 0.5, color: p.goldDk });
    out.push({ ox: -4, oy: -19.5 + hv, w: 1.5, h: 5, color: p.gold });  // left flap
    out.push({ ox: 2.5, oy: -19.5 + hv, w: 1.5, h: 5, color: p.gold }); // right flap
    // pharaoh double crown
    out.push({ ox: -2, oy: -23 + hv, w: 4, h: 2, color: p.crown });
    out.push({ ox: -0.5, oy: -25 + hv, w: 1, h: 2, color: p.crown });
    // cobra uraeus
    out.push({ ox: -0.5, oy: -22.5 + hv, w: 1, h: 1, color: p.gold });
    // crown gem
    out.push({ ox: -0.5, oy: -23 + hv, w: 1, h: 1, color: p.crownGem });
    // aura glow
    out.push({ ox: -1.5, oy: -17 + hv, w: 3, h: 0.5, color: p.glow });
    return out;
  },

  // ── Pet Sprites ────────────────────────────────────────
  witherSkeletonPet(frame) { return basicSkeleton(PAL.witherSkel, frame); },

  enderMite(frame) {
    var p = PAL.endermite;
    var wig = Math.sin(frame * 3.5) * 0.3;
    var out = [];
    out.push({ ox: -1, oy: -1.5, w: 2, h: 1.5, color: p.body });
    out.push({ ox: -1.2, oy: -2.8 + wig, w: 2.4, h: 1.3, color: p.body });
    out.push({ ox: -0.8, oy: -3.8 + wig * 0.5, w: 1.6, h: 1.2, color: p.bodyDk });
    out.push({ ox: -1.5, oy: -0.5, w: 0.5, h: 0.5, color: p.bodyDk });
    out.push({ ox: 1, oy: -0.5, w: 0.5, h: 0.5, color: p.bodyDk });
    return out;
  },

  wolf(frame) {
    var p = PAL.wolf;
    var wk = Math.sin(frame * 2) * 0.8;
    var out = [];
    // back legs
    out.push({ ox: -2.5, oy: 0, w: 1, h: 2.5, color: p.furDk });
    out.push({ ox: 1.5, oy: 0, w: 1, h: 2.5, color: p.furDk });
    // front legs (animated)
    out.push({ ox: -1.5, oy: wk * 0.3, w: 1, h: 2.5, color: p.fur });
    out.push({ ox: 0.5, oy: -wk * 0.3, w: 1, h: 2.5, color: p.fur });
    // paws (dark)
    out.push({ ox: -2.5, oy: 0, w: 1, h: 0.4, color: p.paw });
    out.push({ ox: -1.5, oy: 0, w: 1, h: 0.4, color: p.paw });
    out.push({ ox: 0.5, oy: 0, w: 1, h: 0.4, color: p.paw });
    out.push({ ox: 1.5, oy: 0, w: 1, h: 0.4, color: p.paw });
    // body (horizontal, dog-shaped)
    out.push({ ox: -3, oy: -5, w: 6, h: 2.5, color: p.fur });
    out.push({ ox: -3, oy: -4, w: 6, h: 1, color: p.furMid });
    out.push({ ox: -3, oy: -5, w: 1, h: 2.5, color: p.furDk });
    // tail (curled up)
    out.push({ ox: -3.5, oy: -6, w: 1, h: 2.5, color: p.furDk });
    out.push({ ox: -4, oy: -7, w: 0.8, h: 1, color: p.fur });
    // neck
    out.push({ ox: 2, oy: -6.5, w: 2, h: 2, color: p.fur });
    // head
    out.push({ ox: 2, oy: -9, w: 3, h: 2.5, color: p.fur });
    out.push({ ox: 2, oy: -9, w: 1, h: 2.5, color: p.furMid });
    // snout
    out.push({ ox: 4, oy: -8, w: 1.5, h: 1.5, color: p.furMid });
    out.push({ ox: 5, oy: -7.5, w: 0.5, h: 0.5, color: p.nose });
    // ears (triangular)
    out.push({ ox: 2.5, oy: -10, w: 0.8, h: 1.2, color: p.furDk });
    out.push({ ox: 4, oy: -10, w: 0.8, h: 1.2, color: p.furDk });
    // eye (red)
    out.push({ ox: 3, oy: -8.5, w: 0.6, h: 0.5, color: p.eye });
    // tongue (panting when walking)
    if (frame % 4 >= 2) {
      out.push({ ox: 4.5, oy: -7, w: 0.5, h: 1, color: p.tongue });
    }
    // collar (red, tamed wolf)
    out.push({ ox: 2, oy: -6.5, w: 2, h: 0.5, color: '#cc2222' });
    return out;
  },

  snowGolem(frame) {
    var p = PAL.snowGolem;
    var out = [];
    // bottom snowball (largest)
    out.push({ ox: -2.5, oy: -3.5, w: 5, h: 3.5, color: p.snow });
    out.push({ ox: -2.5, oy: -3.5, w: 1.2, h: 3.5, color: p.snowDk });
    out.push({ ox: -2, oy: -1, w: 4, h: 1, color: p.snowDk });
    // middle snowball
    out.push({ ox: -2, oy: -6.5, w: 4, h: 3, color: p.snow });
    out.push({ ox: -2, oy: -6.5, w: 1, h: 3, color: p.snowDk });
    // buttons (coal)
    out.push({ ox: -0.3, oy: -5.5, w: 0.6, h: 0.6, color: p.eye });
    out.push({ ox: -0.3, oy: -4.5, w: 0.6, h: 0.6, color: p.eye });
    // stick arms
    out.push({ ox: -3.5, oy: -6, w: 1.5, h: 0.4, color: p.stick });
    out.push({ ox: -4.5, oy: -7, w: 0.4, h: 1.5, color: p.stick });
    out.push({ ox: -4, oy: -7.5, w: 0.4, h: 0.8, color: p.stick });
    out.push({ ox: 2, oy: -6, w: 1.5, h: 0.4, color: p.stick });
    out.push({ ox: 3, oy: -7, w: 0.4, h: 1.5, color: p.stick });
    out.push({ ox: 3.5, oy: -7.5, w: 0.4, h: 0.8, color: p.stick });
    // head (pumpkin)
    out.push({ ox: -2, oy: -9.5, w: 4, h: 3, color: p.pumpkin });
    out.push({ ox: -2, oy: -9.5, w: 1, h: 3, color: p.pumpkinDk });
    // pumpkin face (carved)
    out.push({ ox: -1.5, oy: -8.5, w: 1, h: 0.8, color: p.eye });
    out.push({ ox: 0.5, oy: -8.5, w: 1, h: 0.8, color: p.eye });
    out.push({ ox: -1, oy: -7.5, w: 2, h: 0.5, color: p.mouth });
    out.push({ ox: -1.5, oy: -7.2, w: 0.5, h: 0.5, color: p.mouth });
    out.push({ ox: 1, oy: -7.2, w: 0.5, h: 0.5, color: p.mouth });
    // stem
    out.push({ ox: -0.5, oy: -10, w: 1, h: 0.8, color: p.stem });
    return out;
  },

  petEgg(key) {
    var colors = {
      ironGolem:          { shell: '#cdd2d0', spot: '#a8aeac', hi: '#dde3e0' },
      wolf:               { shell: '#dde3e7', spot: '#a8aeb2', hi: '#ffffff' },
      snowGolem:          { shell: '#f8f8ff', spot: '#d97a18', hi: '#ffffff' },
      witherSkeletonPet:  { shell: '#2a2a2a', spot: '#0a0a0a', hi: '#3aa3ff' },
      enderMite:          { shell: '#5a2a8a', spot: '#2a0a4a', hi: '#c87ef0' },
    };
    var c = colors[key] || colors.wolf;
    var out = [];
    // egg shape (stacked ovals)
    out.push({ ox: -1.5, oy: -1, w: 3, h: 1, color: c.shell });
    out.push({ ox: -2, oy: -3, w: 4, h: 2, color: c.shell });
    out.push({ ox: -2, oy: -5, w: 4, h: 2, color: c.shell });
    out.push({ ox: -1.5, oy: -6, w: 3, h: 1, color: c.shell });
    out.push({ ox: -1, oy: -6.5, w: 2, h: 0.5, color: c.shell });
    // spots
    out.push({ ox: -1, oy: -4.5, w: 1, h: 1, color: c.spot });
    out.push({ ox: 0.5, oy: -2.5, w: 0.8, h: 0.8, color: c.spot });
    out.push({ ox: -0.5, oy: -3, w: 0.6, h: 0.6, color: c.spot });
    // highlight
    out.push({ ox: -1.5, oy: -5.5, w: 0.5, h: 2, color: c.hi });
    return out;
  },

  // ── Item Sprites ────────────────────────────────────────
  ingot(key) {
    var info = INGOTS[key];
    if (!info) return [];
    var c = info.color, l = info.light;
    var out = [];
    // trapezoid ingot shape
    out.push({ ox: -1.5, oy: -1, w: 3, h: 1, color: c });
    out.push({ ox: -1, oy: -2, w: 2, h: 1, color: c });
    out.push({ ox: -1.5, oy: -1, w: 3, h: 0.3, color: l });
    // highlight pixel
    out.push({ ox: -0.5, oy: -1.8, w: 0.5, h: 0.5, color: l });
    return out;
  },

  food(key) {
    var info = FOODS[key];
    if (!info) return [];
    var c = info.color, s = info.stem;
    var out = [];
    if (key === 'apple' || key === 'goldenApple') {
      out.push({ ox: -1.5, oy: -3, w: 3, h: 3, color: c });
      out.push({ ox: -1, oy: -3.5, w: 2, h: 0.5, color: c });
      out.push({ ox: 0.5, oy: -2.5, w: 0.5, h: 0.5, color: c });
      // stem
      out.push({ ox: -0.25, oy: -4, w: 0.5, h: 1, color: s });
      // leaf
      out.push({ ox: 0.25, oy: -4, w: 0.8, h: 0.5, color: '#3a8a3a' });
      // highlight
      out.push({ ox: -1, oy: -2.5, w: 0.5, h: 0.5, color: '#ffffff' });
    } else {
      // bread loaf
      out.push({ ox: -2, oy: -2, w: 4, h: 2, color: c });
      out.push({ ox: -1.5, oy: -2.8, w: 3, h: 0.8, color: c });
      out.push({ ox: -2, oy: -2, w: 4, h: 0.5, color: s });
      out.push({ ox: -1, oy: -1.5, w: 0.5, h: 0.5, color: '#ffffff' });
    }
    return out;
  },

  armor(key) {
    var info = ARMORS[key];
    if (!info) return [];
    var c = info.color;
    var out = [];
    // chestplate
    out.push({ ox: -2, oy: -4, w: 4, h: 4, color: c });
    // shoulders
    out.push({ ox: -2.8, oy: -4, w: 0.8, h: 2, color: c });
    out.push({ ox: 2, oy: -4, w: 0.8, h: 2, color: c });
    // neck hole
    out.push({ ox: -0.5, oy: -4, w: 1, h: 1.5, color: '#1a1a1a' });
    // shading
    out.push({ ox: -2, oy: -4, w: 1, h: 4, color: '#000000' });
    // highlight
    out.push({ ox: -1.5, oy: -3, w: 0.5, h: 1, color: '#ffffff' });
    return out;
  },

  weaponIcon(key) {
    var w = WEAPONS[key];
    if (!w) return [];
    var c = w.color;
    var out = [];
    if (key === 'sword') {
      // blade
      out.push({ ox: -0.5, oy: -6, w: 1, h: 4, color: c });
      out.push({ ox: -0.5, oy: -7, w: 1, h: 1, color: '#ffffff' });
      out.push({ ox: -0.5, oy: -6, w: 0.3, h: 4, color: '#ffffff' });
      // guard
      out.push({ ox: -1.5, oy: -2, w: 3, h: 0.5, color: '#5a3a1a' });
      // handle
      out.push({ ox: -0.5, oy: -2, w: 1, h: 2, color: '#5a3a1a' });
      // pommel
      out.push({ ox: -0.5, oy: 0, w: 1, h: 0.5, color: '#ffd75a' });
    } else if (key === 'axe') {
      // handle
      out.push({ ox: -0.5, oy: -5, w: 1, h: 5, color: '#5a3a1a' });
      // axe head
      out.push({ ox: -2, oy: -6.5, w: 2.5, h: 2.5, color: c });
      out.push({ ox: -2.5, oy: -6, w: 0.5, h: 1.5, color: '#ffffff' });
      // binding
      out.push({ ox: -0.5, oy: -5, w: 1, h: 0.5, color: '#888' });
    } else if (key === 'spear') {
      // shaft
      out.push({ ox: -0.25, oy: -7, w: 0.5, h: 7, color: '#7a5a2a' });
      // spearhead
      out.push({ ox: -0.5, oy: -8.5, w: 1, h: 1.5, color: c });
      out.push({ ox: -0.25, oy: -9, w: 0.5, h: 0.5, color: '#ffffff' });
      // binding
      out.push({ ox: -0.5, oy: -7, w: 1, h: 0.5, color: '#888' });
    } else if (key === 'bow') {
      // bow limbs (curved via segments)
      out.push({ ox: -0.5, oy: -5.5, w: 0.5, h: 5.5, color: c });
      out.push({ ox: -1, oy: -6, w: 0.5, h: 1, color: c });
      out.push({ ox: -1, oy: -0.5, w: 0.5, h: 1, color: c });
      out.push({ ox: -1.5, oy: -6.5, w: 0.5, h: 1, color: c });
      out.push({ ox: -1.5, oy: 0, w: 0.5, h: 1, color: c });
      // string
      out.push({ ox: 0, oy: -6, w: 0.2, h: 6, color: '#eee' });
    }
    return out;
  },

  upgrade(key) {
    var info = UPGRADE_STONES[key];
    if (!info) return [];
    var c = info.color;
    var out = [];
    // gem / stone shape (faceted)
    out.push({ ox: -1, oy: -0.5, w: 2, h: 0.5, color: c });
    out.push({ ox: -1.5, oy: -2, w: 3, h: 1.5, color: c });
    out.push({ ox: -1, oy: -3, w: 2, h: 1, color: c });
    out.push({ ox: -0.5, oy: -3.5, w: 1, h: 0.5, color: c });
    // facet highlight
    out.push({ ox: -0.5, oy: -2.5, w: 0.5, h: 0.5, color: '#ffffff' });
    // facet shadow
    out.push({ ox: 0.5, oy: -1.5, w: 0.5, h: 0.5, color: '#000000' });
    return out;
  },

  book(key) {
    var ench = ENCHANTMENTS[key];
    var glow = ench ? ench.color : '#c87ef0';
    var out = [];
    // book cover (dark leather)
    out.push({ ox: -1.5, oy: -3, w: 3, h: 3, color: '#2a1a3a' });
    // pages
    out.push({ ox: -1, oy: -2.5, w: 2.5, h: 2, color: '#f0e8d0' });
    // spine
    out.push({ ox: -1.5, oy: -3, w: 0.5, h: 3, color: '#1a0a2a' });
    // enchant symbol (glowing)
    out.push({ ox: -0.5, oy: -2, w: 1.5, h: 1, color: glow });
    out.push({ ox: 0, oy: -1.5, w: 0.5, h: 0.5, color: '#ffffff' });
    // bookmark ribbon
    out.push({ ox: 0.5, oy: -3.5, w: 0.5, h: 1, color: glow });
    // cover detail
    out.push({ ox: -1.5, oy: -0.5, w: 3, h: 0.3, color: '#1a0a2a' });
    return out;
  },

  // ── Player: Jiejie (从零搭建) ──────────
  // v3 比例:
  //   头:   2.8u × 2.8u  (从 3.6u 缩小, 8×8 网格每格 0.35u)
  //   躯干: 2.8u × 4.0u  (红卫衣 + 中间白衬衫)
  //   臂:   1.6u 宽      (从 1.4u 加粗)
  //   腿:   1.4u/腿
  //   鞋:   1.4u 宽, 白鞋头 0.6u
  //   身体中线: 白衬衫 1.8u 宽 (从领口到腰中部)
  jiejie(frame, weapon, atkT, strong, combo) {
    var p = PAL.jiejie;
    // v14: 手臂小幅摆动, 鞋跟腿一起走
    var wk = Math.sin(frame * 1.5) * 0.4;
    var out = [];

    // ── 攻击姿势右臂偏移（缩小幅度避免脱离身体） ──
    var rArmDy = wk * 0.2;
    var rArmExt = 0;
    if (atkT > 0) {
      if (weapon === 'sword') {
        // 剑：手臂只向上挥 0~0.8u，水平不动
        rArmExt = 0;
        rArmDy  = Math.sin(atkT * Math.PI) * 0.6 - 0.2;
      } else if (weapon === 'spear') {
        // 矛：手臂前推最多 0.6u（之前 2.2u 过大）
        rArmExt = (1 - atkT) * 0.6;
        rArmDy  = -0.2;
      } else if (weapon === 'axe') {
        // 斧：手臂上举 1.2u（之前 2.2u 过大）
        rArmDy  = -1.2 + Math.sin(atkT * Math.PI) * 0.6;
        rArmExt = 0;
      } else if (weapon === 'bow') {
        // 弓：手臂后拉 0.2u
        rArmDy  = -0.5;
        rArmExt = -0.2;
      }
    }
    var rArmOx = 1.4 + rArmExt;
    var rArmY  = -9 + rArmDy;

    // ── 腿（v14: 摆幅 0.8→0.5u, 鞋底 oy 跟腿走） ──
    var lLegY = -5 + wk * 0.5;
    var rLegY = -5 - wk * 0.5;
    out.push({ ox: -1.4, oy: lLegY, w: 1.4, h: 5, color: p.pants });
    out.push({ ox:  0,   oy: rLegY, w: 1.4, h: 5, color: p.pants });
    out.push({ ox: -1.4, oy: lLegY, w: 0.22, h: 5, color: p.pantsDk });
    out.push({ ox:  1.18,oy: rLegY, w: 0.22, h: 5, color: p.pantsDk });

    // ── 鞋（v14: oy 跟腿走 — 鞋是腿的最底端） ──
    out.push({ ox: -1.4, oy: lLegY + 5, w: 1.4, h: 0.8, color: p.shoe });
    out.push({ ox:  0,   oy: rLegY + 5, w: 1.4, h: 0.8, color: p.shoe });
    out.push({ ox: -1.4, oy: lLegY + 5, w: 0.6, h: 0.8, color: p.shoeTip });
    out.push({ ox:  0,   oy: rLegY + 5, w: 0.6, h: 0.8, color: p.shoeTip });
    out.push({ ox: -1.4, oy: lLegY + 4.8, w: 1.4, h: 0.2, color: p.shoeDeep });
    out.push({ ox:  0,   oy: rLegY + 4.8, w: 1.4, h: 0.2, color: p.shoeDeep });

    // ── 黑腰封（裤子上方） ──
    out.push({ ox: -1.4, oy: -5, w: 2.8, h: 0.5, color: p.belt });

    // ── 躯干（红卫衣底色 2.8u 宽，y=-9 ~ y=-5 与头部相接不重叠） ──
    out.push({ ox: -1.4, oy: -9, w: 2.8, h: 4.0, color: p.shirt });

    // ── 身体中间白衬衫（领口到腰中部，1.8u 宽） ──
    out.push({ ox: -0.9, oy: -9, w: 1.8, h: 4.0, color: p.inner });
    // 白衬衫中线细微阴影
    out.push({ ox: -0.45, oy: -7.7, w: 0.9, h: 2.15, color: p.innerDk });
    // 红卫衣左右边缘（白衬衫两侧的红边）
    out.push({ ox: -1.4,  oy: -9, w: 0.5, h: 4.0, color: p.shirt });
    out.push({ ox:  0.9,  oy: -9, w: 0.5, h: 4.0, color: p.shirt });
    // 红卫衣最内边深色阴影
    out.push({ ox: -0.9,  oy: -9, w: 0.15,h: 4.0, color: p.shirtDk });
    out.push({ ox:  0.75, oy: -9, w: 0.15,h: 4.0, color: p.shirtDk });

    // ── 卫衣抽绳（两条白细线，与头部鬓角对齐 x=±1.4~-1.05/1.05~1.4） ──
    // 长度: 半个外套 (2.0u)，从 y=-9 到 y=-7
    out.push({ ox: -1.4,  oy: -9,   w: 0.35, h: 2.0, color: '#ffffff' });
    out.push({ ox:  1.05, oy: -9,   w: 0.35, h: 2.0, color: '#ffffff' });
    // 抽绳底部黑色像素块
    out.push({ ox: -1.4,  oy: -7,   w: 0.35, h: 0.22, color: '#000000' });
    out.push({ ox:  1.05, oy: -7,   w: 0.35, h: 0.22, color: '#000000' });

    // ── 左臂（v14: 摆幅 1.0→0.45u 小幅） ──
    var lArmY = -9 - wk * 0.45;
    out.push({ ox: -3.0, oy: lArmY, w: 1.6, h: 4.0, color: p.shirt });
    out.push({ ox: -3.0, oy: lArmY, w: 0.25,h: 4.0, color: p.shirtDk });
    out.push({ ox: -3.0, oy: lArmY + 3.5, w: 1.6, h: 0.5, color: '#0a0a0a' });
    out.push({ ox: -3.0, oy: lArmY + 4.0, w: 1.6, h: 1.0, color: p.skinHand });

    // ── 肩桥（填补身体与右臂之间的水平间隙，让手臂不脱离） ──
    if (rArmExt > 0.01) {
      out.push({ ox: 1.4, oy: rArmY, w: rArmExt, h: 4.0, color: p.shirt });
      out.push({ ox: 1.4, oy: rArmY, w: rArmExt, h: 0.4, color: p.shirtDk }); // 肩顶深色
    }

    // ── 右臂（v14: 摆幅 1.0→0.45u 反向于左臂, 攻击时叠加 rArmDy） ──
    var rArmY2 = -9 + wk * 0.45 + rArmDy;
    out.push({ ox: rArmOx,     oy: rArmY2, w: 1.6, h: 4.0, color: p.shirt });
    out.push({ ox: rArmOx+1.35,oy: rArmY2, w: 0.25,h: 4.0, color: p.shirtDk });
    out.push({ ox: rArmOx,     oy: rArmY2 + 3.5, w: 1.6, h: 0.5, color: '#0a0a0a' });
    out.push({ ox: rArmOx,     oy: rArmY2 + 4.0, w: 1.6, h: 1.0, color: p.skinHand });

    // ── 武器 ──
    if (weapon === 'sword') {
      out.push({ ox: rArmOx + 0.5, oy: -7.5, w: 0.4, h: 4, color: p.sword });
      out.push({ ox: rArmOx + 0.5, oy: -8.0, w: 0.4, h: 0.4, color: p.swordEdge });
      out.push({ ox: rArmOx + 0.1, oy: -3.8, w: 1.2, h: 0.25, color: p.hilt });
    } else if (weapon === 'axe') {
      out.push({ ox: rArmOx + 0.5, oy: -7.5, w: 0.35, h: 3.5, color: p.hilt });
      out.push({ ox: rArmOx + 0.2, oy: -8.5, w: 1.2, h: 1.2, color: p.axe });
      out.push({ ox: rArmOx - 0.1, oy: -8.0, w: 0.4, h: 0.8, color: p.axeEdge });
    } else if (weapon === 'spear') {
      out.push({ ox: rArmOx + 0.55, oy: -10.5, w: 0.22, h: 7, color: '#7a5a2a' });
      out.push({ ox: rArmOx + 0.35, oy: -11.5, w: 0.6,  h: 0.8, color: '#c0a070' });
    } else if (weapon === 'bow') {
      out.push({ ox: rArmOx + 0.5, oy: -8.5, w: 0.32, h: 4, color: p.bow });
      out.push({ ox: rArmOx + 0.85,oy: -8.5, w: 0.1,  h: 4, color: p.bowStr });
    }

    // ── 头 ──
    var headParts = jiejieHeadParts(p);
    for (var i = 0; i < headParts.length; i++) out.push(headParts[i]);

    return out;
  },

  // ── Player: Maiqi (绿乌龟，JJ 同款架构) ──
  // 比例 (同 JJ): 头 2.8u / 躯干 2.8u / 腿 1.4u（无臂，乌龟身）
  maiqi(frame, weapon, atkT, strong, combo) {
    var p = PAL.maiqi;
    // v14: 手臂小幅摆动, 鞋跟腿一起走
    var wk = Math.sin(frame * 1.5) * 0.35;
    var out = [];

    // 攻击时右臂 (替换为头部探出) 偏移
    var rArmDy = wk * 0.2;
    var rArmExt = 0;
    if (atkT > 0) {
      if (weapon === 'sword')      { rArmExt = 0; rArmDy = Math.sin(atkT * Math.PI) * 0.5; }
      else if (weapon === 'spear') { rArmExt = (1 - atkT) * 0.5; }
      else if (weapon === 'axe')   { rArmDy = -1.0 + Math.sin(atkT * Math.PI) * 0.5; }
      else if (weapon === 'bow')   { rArmDy = -0.3; rArmExt = -0.2; }
    }
    var rArmOx = 1.4 + rArmExt;
    var rArmY  = -9 + rArmDy;

    // ── 腿（v14: 摆幅 0.8→0.5u, 鞋底 oy 跟腿走） ──
    var lLegY = -5 + wk * 0.5;
    var rLegY = -5 - wk * 0.5;
    out.push({ ox: -1.4, oy: lLegY, w: 1.4, h: 5, color: p.pants });
    out.push({ ox:  0,   oy: rLegY, w: 1.4, h: 5, color: p.pants });
    out.push({ ox: -1.4, oy: lLegY, w: 0.22, h: 5, color: p.skinDk });
    out.push({ ox:  1.18,oy: rLegY, w: 0.22, h: 5, color: p.skinDk });

    // ── 鞋（v14: oy 跟腿走） ──
    out.push({ ox: -1.4, oy: lLegY + 5,   w: 1.4, h: 0.8,  color: p.shoe });
    out.push({ ox:  0,   oy: rLegY + 5,   w: 1.4, h: 0.8,  color: p.shoe });
    out.push({ ox: -1.4, oy: lLegY + 4.85, w: 1.4, h: 0.15, color: p.skinDk });
    out.push({ ox:  0,   oy: rLegY + 4.85, w: 1.4, h: 0.15, color: p.skinDk });

    // ── 躯干底色（绿，作为壳底） ──
    out.push({ ox: -1.4, oy: -9, w: 2.8, h: 4.0, color: p.body });

    // ── 龟壳（铺满整个躯干 2.8u × 4.0u，横条纹：按行交替色） ──
    // 身体部分全是龟壳。壳是"一行一行交叉颜色"（横条），不是棋盘网格
    var cw = 2.8, ch = 0.4;     // 每条横跨整个躯干宽 2.8u，高 0.4u
    var sx0 = -1.4, sy0 = -9;
    for (var row = 0; row < 10; row++) {
      var isLight = row % 2 === 0;
      out.push({
        ox: sx0, oy: sy0 + row * ch,
        w: cw, h: ch,
        color: isLight ? p.shellHi : p.shellDk
      });
    }
    // 龟壳外边框
    out.push({ ox: -1.4, oy: -9,    w: 2.8, h: 0.08, color: p.shell });
    out.push({ ox: -1.4, oy: -9 + 10*ch, w: 2.8, h: 0.08, color: p.shell });
    out.push({ ox: -1.4, oy: -9,    w: 0.08, h: 10*ch, color: p.shell });
    out.push({ ox:  1.32, oy: -9,   w: 0.08, h: 10*ch, color: p.shell });
    // 壳中心高光
    out.push({ ox: -0.15, oy: -7.0, w: 0.3, h: 0.3, color: p.shellDkr });

    // ── 左臂（v14: 摆幅 1.0→0.4u 小幅） ──
    var lArmY = -9 - wk * 0.4;
    out.push({ ox: -3.0, oy: lArmY, w: 1.6, h: 4.0, color: p.body });
    out.push({ ox: -3.0, oy: lArmY, w: 0.25,h: 4.0, color: p.bodyDk });
    out.push({ ox: -3.0, oy: lArmY + 3.5, w: 1.6, h: 0.5, color: p.bodyHi });
    out.push({ ox: -3.0, oy: lArmY + 4.0, w: 1.6, h: 1.0, color: p.bodyHi });

    // ── 肩桥 ──
    if (rArmExt > 0.01) {
      out.push({ ox: 1.4, oy: rArmY, w: rArmExt, h: 4.0, color: p.body });
      out.push({ ox: 1.4, oy: rArmY, w: rArmExt, h: 0.4, color: p.bodyDk });
    }

    // ── 右臂（v14: 摆幅 1.0→0.4u 反向于左臂） ──
    var rArmY2 = -9 + wk * 0.4 + rArmDy;
    out.push({ ox: rArmOx,     oy: rArmY2, w: 1.6, h: 4.0, color: p.body });
    out.push({ ox: rArmOx+1.35,oy: rArmY2, w: 0.25,h: 4.0, color: p.bodyDk });
    out.push({ ox: rArmOx,     oy: rArmY2 + 3.5, w: 1.6, h: 0.5, color: p.bodyHi });
    out.push({ ox: rArmOx,     oy: rArmY2 + 4.0, w: 1.6, h: 1.0, color: p.bodyHi });

    // ── 武器 ──
    if (weapon === 'sword') {
      out.push({ ox: rArmOx + 0.5, oy: -7.5, w: 0.4, h: 4, color: p.sword });
      out.push({ ox: rArmOx + 0.5, oy: -8.0, w: 0.4, h: 0.4, color: p.swordEdge });
      out.push({ ox: rArmOx + 0.1, oy: -3.8, w: 1.2, h: 0.25, color: p.hilt });
    } else if (weapon === 'axe') {
      out.push({ ox: rArmOx + 0.5, oy: -7.5, w: 0.35, h: 3.5, color: p.hilt });
      out.push({ ox: rArmOx + 0.2, oy: -8.5, w: 1.2, h: 1.2, color: p.axe });
      out.push({ ox: rArmOx - 0.1, oy: -8.0, w: 0.4, h: 0.8, color: p.axeEdge });
    } else if (weapon === 'spear') {
      out.push({ ox: rArmOx + 0.55, oy: -10.5, w: 0.22, h: 7, color: '#7a5a2a' });
      out.push({ ox: rArmOx + 0.35, oy: -11.5, w: 0.6, h: 0.8, color: '#c0a070' });
    } else if (weapon === 'bow') {
      out.push({ ox: rArmOx + 0.5, oy: -8.5, w: 0.32, h: 4, color: p.bow });
      out.push({ ox: rArmOx + 0.85,oy: -8.5, w: 0.1,  h: 4, color: p.bowStr });
    }

    // ── 头 ──
    var headParts = maiqiHeadParts(p);
    for (var i = 0; i < headParts.length; i++) out.push(headParts[i]);

    return out;
  },

  // ── Character Preview (selection screen) ───────────────
  characterPreview(key, frame) {
    var fn = this[key] || this.steve;
    return fn(frame, 'sword', 0, false, 0);
  },
};

// ══════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ══════════════════════════════════════════════════════════

// ── Steve Head (front-facing, 2.8×2.8, v10: 眼睛单行, 保留下行) ──
//   Row 1-2:  H H H H H H H H    (满头发)
//   Row 3:    H S S S S S S H    (col 1,8 鬓角)
//   Row 4:    S S S S S S S S    (全脸 — 原本双眼上面那行)
//   Row 5:    S E E S S E E S    (眼睛单行 — 2-3 左眼 2 白 3 蓝; 6-7 右眼 6 蓝 7 白)
//   Row 6:    S S S N N S S S    (col 4-5 浅棕鼻)
//   Row 7:    S S B S S B S S    (col 3,6 胡子)
//   Row 8:    S S B B B B S S    (col 3-6 胡子 — 4 格连成宽条)
function steveHeadParts(p) {
  var out = [];
  // 1) 脸底色 (满脸)
  out.push({ ox: -1.4, oy: -11.8, w: 2.8, h: 2.8, color: p.skin });

  // 2) Row 1-2 满头发
  out.push({ ox: -1.4, oy: -11.8,  w: 2.8, h: 0.7, color: p.hair });

  // 3) Row 3 仅 col 1, 8 鬓角 (y=-11.1 ~ -10.75)
  out.push({ ox: -1.4,  oy: -11.1, w: 0.35, h: 0.35, color: p.hair });
  out.push({ ox:  1.05, oy: -11.1, w: 0.35, h: 0.35, color: p.hair });

  // 4) Row 5 单行眼睛 (保留下行) (y=-10.4 ~ -10.05)
  // 左眼 col 2 白 + col 3 蓝
  out.push({ ox: -1.05, oy: -10.4, w: 0.35, h: 0.35, color: p.eyeWhite });
  out.push({ ox: -0.7,  oy: -10.4, w: 0.35, h: 0.35, color: p.eyeIris });
  // 右眼 col 6 蓝 + col 7 白
  out.push({ ox:  0.35, oy: -10.4, w: 0.35, h: 0.35, color: p.eyeIris });
  out.push({ ox:  0.7,  oy: -10.4, w: 0.35, h: 0.35, color: p.eyeWhite });

  // 5) Row 6 鼻子 col 4-5 (y=-10.05 ~ -9.7)
  out.push({ ox: -0.35, oy: -10.05, w: 0.7, h: 0.35, color: p.skinDk });

  // 6) Row 7 胡子 col 3, 6 (y=-9.7 ~ -9.35)
  out.push({ ox: -0.7,  oy: -9.7,  w: 0.35, h: 0.35, color: p.beard });
  out.push({ ox:  0.35, oy: -9.7,  w: 0.35, h: 0.35, color: p.beard });

  // 7) Row 8 胡子 col 3-6 (4 格连成宽条) (y=-9.35 ~ -9)
  out.push({ ox: -0.7,  oy: -9.35, w: 1.4,  h: 0.35, color: p.beard });
  return out;
}

// ── Enemy Steve-style Head (simpler, for zombie etc.) ──
function enemySteveHead(p) {
  var out = [];
  out.push({ ox: -2, oy: -13, w: 4, h: 4, color: p.skin });
  out.push({ ox: -2, oy: -13, w: 0.8, h: 4, color: p.skinDk || p.skin });
  out.push({ ox: -1.5, oy: -11.5, w: 1, h: 0.8, color: p.glow || p.eye });
  out.push({ ox: 0.5, oy: -11.5, w: 1, h: 0.8, color: p.glow || p.eye });
  out.push({ ox: -0.5, oy: -10, w: 1, h: 0.4, color: p.skinDk || '#000' });
  return out;
}

// ── Steve Head 3/4 View (2.8×2.8, v10) ──
function steveHead3Q(p, headShift) {
  var hs = headShift || 0;
  var out = [];
  out.push({ ox: -1.4 + hs, oy: -11.8, w: 2.8, h: 2.8, color: p.skin });
  // Row 1-2 满头发
  out.push({ ox: -1.4 + hs, oy: -11.8, w: 2.8, h: 0.7, color: p.hair });
  // Row 3 鬓角
  out.push({ ox: -1.4 + hs,  oy: -11.1, w: 0.35, h: 0.35, color: p.hair });
  out.push({ ox:  1.05 + hs, oy: -11.1, w: 0.35, h: 0.35, color: p.hair });
  // Row 5 单行眼睛 (3/4 视角：左眼完整 2 格)
  out.push({ ox: -1.05 + hs, oy: -10.4, w: 0.35, h: 0.35, color: p.eyeWhite });
  out.push({ ox: -0.7 + hs,  oy: -10.4, w: 0.35, h: 0.35, color: p.eyeIris });
  // 右眼小
  out.push({ ox:  0.7 + hs, oy: -10.4, w: 0.35, h: 0.35, color: p.eyeWhite });
  // Row 6 鼻子
  out.push({ ox: -0.35 + hs, oy: -10.05, w: 0.7, h: 0.35, color: p.skinDk });
  // Row 7 胡子 col 3, 6
  out.push({ ox: -0.7 + hs,  oy: -9.7,  w: 0.35, h: 0.35, color: p.beard });
  out.push({ ox:  0.35 + hs, oy: -9.7,  w: 0.35, h: 0.35, color: p.beard });
  // Row 8 胡子 col 3-6 宽条
  out.push({ ox: -0.7 + hs, oy: -9.35, w: 1.4, h: 0.35, color: p.beard });
  return out;
}

// ── Jiejie Head (front-facing, NO hood, 2.8×2.8) ──
// 像素网格 8×8 (每格 0.35u)，按用户规范：
//   Row 1-3 (用户视角): 全头发 #5c342c
//   Row 4:          col 1-4 头发 | col 5-8 脸
//   Row 5-6 (眼睛):  col 1,8 头发鬓角 | col 2-3 左眼 + col 6-7 右眼 | col 4-5 鼻梁皮肤
//   Row 7-8:        全脸
// 头整体缩小到 2.8u（从原 3.6u），位置 y=-11.8 ~ -9
function jiejieHeadParts(p) {
  var out = [];
  // 1) 脸底色（最底层）
  out.push({ ox: -1.4, oy: -11.8, w: 2.8, h: 2.8, color: p.skin });

  // 2) Row 1-3: 头发全覆盖 (y=-11.8 ~ -10.75)
  out.push({ ox: -1.4, oy: -11.8, w: 2.8, h: 1.05, color: p.hair });

  // 3) Row 4: 头发在 col 1-4 (x=-1.4 ~ 0) — 全部头发色，无留白
  out.push({ ox: -1.4, oy: -10.75, w: 1.4, h: 0.35, color: p.hair });
  // 右分缝：Row 4 col 5-6 (x=0~0.7) 处露出发际线皮肤
  out.push({ ox:  0,   oy: -10.75, w: 0.7, h: 0.35, color: p.skin });
  // 右鬓角桥接：Row 4 col 8 (x=1.05~1.4) 加头发，连顶发与右鬓角
  out.push({ ox:  1.05,oy: -10.75, w: 0.35,h: 0.35, color: p.hair });

  // 4) Row 5-6 头发鬓角 (y=-10.4 ~ -9.7)
  out.push({ ox: -1.4,  oy: -10.4, w: 0.35, h: 0.7, color: p.hair });
  out.push({ ox:  1.05, oy: -10.4, w: 0.35, h: 0.7, color: p.hair });

  // 5) 左眼 2×2 (x=-1.05 ~ -0.35, y=-10.4 ~ -9.7, 每格 0.35u)
  // TL (row 5 col 2): 眼角高光 #e5e4ff
  out.push({ ox: -1.05, oy: -10.4,  w: 0.35, h: 0.35, color: p.eyeShine });
  // TR (row 5 col 3): 深蓝瞳 #63cdf4
  out.push({ ox: -0.7,  oy: -10.4,  w: 0.35, h: 0.35, color: p.irisDeep });
  // BL (row 6 col 2): 白巩膜 #fcffff
  out.push({ ox: -1.05, oy: -10.05, w: 0.35, h: 0.35, color: p.eyeWhite });
  // BR (row 6 col 3): 浅蓝瞳 #84c2d7
  out.push({ ox: -0.7,  oy: -10.05, w: 0.35, h: 0.35, color: p.iris });

  // 6) 右眼 2×2 (x=0.35 ~ 1.05, y=-10.4 ~ -9.7)
  out.push({ ox:  0.35, oy: -10.4,  w: 0.35, h: 0.35, color: p.iris });
  out.push({ ox:  0.7,  oy: -10.4,  w: 0.35, h: 0.35, color: p.eyeShine });
  out.push({ ox:  0.35, oy: -10.05, w: 0.35, h: 0.35, color: p.iris });
  out.push({ ox:  0.7,  oy: -10.05, w: 0.35, h: 0.35, color: p.eyeWhite });
  return out;
}

// ── Jiejie Head 3/4 View (NO hood, 2.8×2.8) ──────
function jiejieHead3Q(p, headShift) {
  var hs = headShift || 0;
  var out = [];
  out.push({ ox: -1.4 + hs, oy: -11.8, w: 2.8, h: 2.8, color: p.skin });
  // Row 1-3 全头发
  out.push({ ox: -1.4 + hs, oy: -11.8, w: 2.8, h: 1.05, color: p.hair });
  // Row 4: 头发在 col 1-4
  out.push({ ox: -1.4 + hs, oy: -10.75, w: 1.4, h: 0.35, color: p.hair });
  // 右鬓角桥接：Row 4 col 8
  out.push({ ox:  1.05 + hs, oy: -10.75, w: 0.35, h: 0.35, color: p.hair });
  // Row 5-6: 两侧鬓角
  out.push({ ox: -1.4 + hs, oy: -10.4, w: 0.35, h: 0.7, color: p.hair });
  out.push({ ox:  1.05 + hs, oy: -10.4, w: 0.35, h: 0.7, color: p.hair });
  // 3/4 视角：左眼大而完整，右眼小
  out.push({ ox: -1.05 + hs, oy: -10.4,  w: 0.35, h: 0.35, color: p.eyeShine });
  out.push({ ox: -0.7 + hs, oy: -10.4,  w: 0.35, h: 0.35, color: p.irisDeep });
  out.push({ ox: -1.05 + hs, oy: -10.05, w: 0.35, h: 0.35, color: p.eyeWhite });
  out.push({ ox: -0.7 + hs, oy: -10.05, w: 0.35, h: 0.35, color: p.iris });
  out.push({ ox:  0.55 + hs, oy: -10.4,  w: 0.35, h: 0.35, color: p.irisDeep });
  return out;
}

// ── Maiqi Head (front-facing, 2.8×2.8, v8: 中间统一色) ──
//   Row 1-4: G G G G G G G G    (满绿, 中间与边一致, 仅 col 1,8 边略深)
//   Row 5:   ● G G G G G G ●    (col 1,8 黑眼无白)
//   Row 6:   G G M M M M G G    (col 3-6 嘴: 黑边)
//   Row 7:   G G G M M M G G    (col 4 黑; col 5-6 红舌)
//   Row 8:   G G G G G G G G    (满绿)
function maiqiHeadParts(p) {
  var out = [];
  // 1) 脸底色 (满绿, 中间与边一致)
  out.push({ ox: -1.4, oy: -11.8, w: 2.8, h: 2.8, color: p.body });

  // 2) Row 1-4 仅 col 1, 8 边略深 (中间统一, 无高光)
  out.push({ ox: -1.4,  oy: -11.8, w: 0.35, h: 1.4, color: p.bodyDk });
  out.push({ ox:  1.05, oy: -11.8, w: 0.35, h: 1.4, color: p.bodyDk });

  // 3) Row 5 黑眼 (col 1, 8) — 无白色
  out.push({ ox: -1.4, oy: -10.4, w: 0.35, h: 0.35, color: p.eye });
  out.push({ ox:  1.05,oy: -10.4, w: 0.35, h: 0.35, color: p.eye });

  // 4) Row 6 嘴边框 col 3-6 (黑)
  out.push({ ox: -0.7, oy: -10.05, w: 1.4, h: 0.35, color: p.eye });

  // 5) Row 7 col 4 黑边 + col 5-6 红舌
  out.push({ ox: -0.35, oy: -9.7,  w: 0.35, h: 0.35, color: p.eye });
  out.push({ ox:  0,    oy: -9.7,  w: 0.7,  h: 0.35, color: p.mouth });
  return out;
}

// ── Maiqi Head 3/4 View (2.8×2.8, v8) ──────────────
function maiqiHead3Q(p, headShift) {
  var hs = headShift || 0;
  var out = [];
  out.push({ ox: -1.4 + hs, oy: -11.8, w: 2.8, h: 2.8, color: p.body });
  out.push({ ox: -1.4 + hs,  oy: -11.8, w: 0.35, h: 1.4, color: p.bodyDk });
  out.push({ ox:  1.05 + hs, oy: -11.8, w: 0.35, h: 1.4, color: p.bodyDk });
  // 3/4 视角：左眼大, 右眼小
  out.push({ ox: -1.4 + hs, oy: -10.4, w: 0.35, h: 0.35, color: p.eye });
  out.push({ ox:  1.15 + hs, oy: -10.4, w: 0.25, h: 0.25, color: p.eye });
  // 嘴
  out.push({ ox: -0.7 + hs, oy: -10.05, w: 1.4, h: 0.35, color: p.eye });
  out.push({ ox: -0.35 + hs, oy: -9.7, w: 0.35, h: 0.35, color: p.eye });
  out.push({ ox:  0    + hs, oy: -9.7, w: 0.7, h: 0.35, color: p.mouth });
  return out;
}

function steveIdle(p, frame, weapon, headFn) {
  var wk = Math.sin(frame * 1.5) * 0.8;
  var out = [];

  // ── legs (pants) ──
  // left leg
  out.push({ ox: -2, oy: -5 + wk * 0.4, w: 2, h: 5, color: p.pants });
  out.push({ ox: -2, oy: -5 + wk * 0.4, w: 0.5, h: 5, color: p.pantsDk });
  // right leg
  out.push({ ox: 0, oy: -5 - wk * 0.4, w: 2, h: 5, color: p.pants });
  out.push({ ox: 1.5, oy: -5 - wk * 0.4, w: 0.5, h: 5, color: p.pantsDk });
  // shoes
  out.push({ ox: -2, oy: 0, w: 2, h: 0.8, color: p.shoe });
  out.push({ ox: 0, oy: 0, w: 2, h: 0.8, color: p.shoe });
  // belt
  out.push({ ox: -2, oy: -5.5, w: 4, h: 0.5, color: p.belt });

  // ── body (shirt) ──
  out.push({ ox: -2, oy: -9.5, w: 4, h: 4, color: p.shirt });
  out.push({ ox: -2, oy: -9.5, w: 0.8, h: 4, color: p.shirtDk });
  out.push({ ox: 1.2, oy: -9.5, w: 0.8, h: 4, color: p.shirtDk });
  // collar / cuff detail
  out.push({ ox: -0.5, oy: -9.5, w: 1, h: 0.5, color: p.cuff });

  // ── arms ──
  // left arm (swings opposite to left leg)
  out.push({ ox: -3.5, oy: -9.5 - wk * 0.4, w: 1.5, h: 4, color: p.shirt });
  out.push({ ox: -3.5, oy: -5.5 - wk * 0.4, w: 1.5, h: 1.5, color: p.skin });
  out.push({ ox: -3.5, oy: -9.5 - wk * 0.4, w: 0.5, h: 4, color: p.shirtDk });
  // right arm (holds weapon, slight offset)
  out.push({ ox: 2, oy: -9.5 + wk * 0.4, w: 1.5, h: 4, color: p.shirt });
  out.push({ ox: 2, oy: -5.5 + wk * 0.4, w: 1.5, h: 1.5, color: p.skin });
  out.push({ ox: 3, oy: -9.5 + wk * 0.4, w: 0.5, h: 4, color: p.shirtDk });

  // ── weapon in right hand ──
  if (weapon === 'sword') {
    out.push({ ox: 2.5, oy: -7, w: 0.5, h: 4, color: p.sword });
    out.push({ ox: 2.5, oy: -7.5, w: 0.5, h: 0.5, color: p.swordEdge });
    out.push({ ox: 2, oy: -3.5, w: 1.5, h: 0.3, color: p.hilt });
  } else if (weapon === 'axe') {
    out.push({ ox: 2.5, oy: -6.5, w: 0.4, h: 3.5, color: p.hilt });
    out.push({ ox: 2, oy: -7.5, w: 1.5, h: 1.5, color: p.axe });
    out.push({ ox: 1.5, oy: -7, w: 0.5, h: 1, color: p.axeEdge });
  } else if (weapon === 'spear') {
    out.push({ ox: 2.6, oy: -10, w: 0.3, h: 7, color: '#7a5a2a' });
    out.push({ ox: 2.4, oy: -11, w: 0.7, h: 1, color: '#c0a070' });
  } else if (weapon === 'bow') {
    out.push({ ox: 2.5, oy: -8, w: 0.4, h: 4, color: p.bow });
    out.push({ ox: 3, oy: -8, w: 0.15, h: 4, color: p.bowStr });
  }

  // ── head ──
  var headParts = (headFn || steveHeadParts)(p);
  for (var i = 0; i < headParts.length; i++) out.push(headParts[i]);

  return out;
}

// ── Steve Spear Thrust ────────────────────────────────
function steveSpearThrust(p, t, strong, headFn) {
  var out = [];
  var thrust = (1 - t) * 3;  // arm extends forward
  // legs (braced stance)
  out.push({ ox: -2.5, oy: -5, w: 2, h: 5, color: p.pants });
  out.push({ ox: 0.5, oy: -5, w: 2, h: 5, color: p.pants });
  out.push({ ox: -2.5, oy: 0, w: 2, h: 0.8, color: p.shoe });
  out.push({ ox: 0.5, oy: 0, w: 2, h: 0.8, color: p.shoe });
  out.push({ ox: -2.5, oy: -5.5, w: 5, h: 0.5, color: p.belt });
  // body (leaning forward)
  out.push({ ox: -2, oy: -9.5, w: 4, h: 4, color: p.shirt });
  out.push({ ox: -2, oy: -9.5, w: 0.8, h: 4, color: p.shirtDk });
  // left arm (back, stabilizing)
  out.push({ ox: -3.5, oy: -9, w: 1.5, h: 3.5, color: p.shirt });
  out.push({ ox: -3.5, oy: -5.5, w: 1.5, h: 1.5, color: p.skin });
  // right arm (thrusting forward)
  out.push({ ox: 2 + thrust, oy: -9, w: 1.5, h: 3, color: p.shirt });
  out.push({ ox: 2 + thrust, oy: -6, w: 1.5, h: 1.5, color: p.skin });
  // spear (extended)
  out.push({ ox: 3 + thrust, oy: -10, w: 0.3, h: 8, color: '#7a5a2a' });
  out.push({ ox: 2.8 + thrust, oy: -11.5, w: 0.7, h: 1.5, color: '#c0a070' });
  out.push({ ox: 3 + thrust, oy: -12, w: 0.3, h: 0.5, color: '#ffffff' });
  // strong thrust glow
  if (strong) {
    out.push({ ox: 2.5 + thrust, oy: -12, w: 1, h: 0.5, color: '#ffff88' });
  }
  // head
  var hp = (headFn || steveHeadParts)(p);
  for (var i = 0; i < hp.length; i++) out.push(hp[i]);
  return out;
}

// ── Steve Sword Swing ─────────────────────────────────
function steveSwordSwing(p, t, combo, headFn) {
  var out = [];
  var swing = Math.sin(t * Math.PI);  // 0→1→0 arc
  // legs
  out.push({ ox: -2, oy: -5, w: 2, h: 5, color: p.pants });
  out.push({ ox: 0, oy: -5, w: 2, h: 5, color: p.pants });
  out.push({ ox: -2, oy: 0, w: 2, h: 0.8, color: p.shoe });
  out.push({ ox: 0, oy: 0, w: 2, h: 0.8, color: p.shoe });
  out.push({ ox: -2, oy: -5.5, w: 4, h: 0.5, color: p.belt });
  // body (rotated slightly via offset)
  out.push({ ox: -2 + swing * 0.5, oy: -9.5, w: 4, h: 4, color: p.shirt });
  out.push({ ox: -2 + swing * 0.5, oy: -9.5, w: 0.8, h: 4, color: p.shirtDk });
  // left arm
  out.push({ ox: -3.5, oy: -9.5, w: 1.5, h: 4, color: p.shirt });
  out.push({ ox: -3.5, oy: -5.5, w: 1.5, h: 1.5, color: p.skin });
  // right arm (swinging)
  var armY = -9.5 + swing * 2;
  var armX = 2 + swing * 1.5;
  out.push({ ox: armX, oy: armY, w: 1.5, h: 3.5, color: p.shirt });
  out.push({ ox: armX, oy: armY + 3.5, w: 1.5, h: 1, color: p.skin });
  // sword (angled by swing phase)
  var swordX = armX + 0.5;
  var swordY = armY - 2 - swing * 2;
  out.push({ ox: swordX, oy: swordY, w: 0.5, h: 4.5, color: p.sword });
  out.push({ ox: swordX, oy: swordY - 0.5, w: 0.5, h: 0.5, color: p.swordEdge });
  out.push({ ox: swordX - 0.5, oy: swordY + 4.5, w: 1.5, h: 0.3, color: p.hilt });
  // combo indicator (extra trail on 3rd hit)
  if (combo >= 3) {
    out.push({ ox: swordX - 0.5, oy: swordY - 1, w: 1.5, h: 0.5, color: '#ffff88' });
  }
  // head
  var hp = (headFn || steveHeadParts)(p);
  for (var i = 0; i < hp.length; i++) out.push(hp[i]);
  return out;
}

// ── Steve Axe Swing ──────────────────────────────────
function steveAxeSwing(p, t, headFn) {
  var out = [];
  var swing = Math.sin(t * Math.PI);
  // legs (wide stance)
  out.push({ ox: -2.5, oy: -5, w: 2, h: 5, color: p.pants });
  out.push({ ox: 0.5, oy: -5, w: 2, h: 5, color: p.pants });
  out.push({ ox: -2.5, oy: 0, w: 2, h: 0.8, color: p.shoe });
  out.push({ ox: 0.5, oy: 0, w: 2, h: 0.8, color: p.shoe });
  out.push({ ox: -2.5, oy: -5.5, w: 5, h: 0.5, color: p.belt });
  // body
  out.push({ ox: -2, oy: -9.5, w: 4, h: 4, color: p.shirt });
  out.push({ ox: -2, oy: -9.5, w: 0.8, h: 4, color: p.shirtDk });
  // left arm (supporting grip)
  out.push({ ox: -3.5, oy: -9.5 + swing, w: 1.5, h: 3.5, color: p.shirt });
  out.push({ ox: -3.5, oy: -6 + swing, w: 1.5, h: 1.5, color: p.skin });
  // right arm (overhead chop)
  var armRaise = -swing * 4;
  out.push({ ox: 2, oy: -9.5 + armRaise, w: 1.5, h: 3, color: p.shirt });
  out.push({ ox: 2, oy: -6.5 + armRaise, w: 1.5, h: 1.5, color: p.skin });
  // axe (overhead → down arc)
  var axeY = -10 + armRaise - 2;
  out.push({ ox: 2.5, oy: axeY, w: 0.4, h: 4, color: p.axeHilt });
  out.push({ ox: 1.5, oy: axeY - 1, w: 2, h: 2, color: p.axe });
  out.push({ ox: 1, oy: axeY - 0.5, w: 0.5, h: 1, color: p.axeEdge });
  // head
  var hp = (headFn || steveHeadParts)(p);
  for (var i = 0; i < hp.length; i++) out.push(hp[i]);
  return out;
}

// ── Steve Bow Draw ───────────────────────────────────
function steveBowDraw(p, t, headFnAnd3Q) {
  var out = [];
  var draw = t;  // 1→0 as attack progresses
  // legs (stable stance)
  out.push({ ox: -2, oy: -5, w: 2, h: 5, color: p.pants });
  out.push({ ox: 0, oy: -5, w: 2, h: 5, color: p.pants });
  out.push({ ox: -2, oy: 0, w: 2, h: 0.8, color: p.shoe });
  out.push({ ox: 0, oy: 0, w: 2, h: 0.8, color: p.shoe });
  out.push({ ox: -2, oy: -5.5, w: 4, h: 0.5, color: p.belt });
  // body (slightly turned)
  out.push({ ox: -2, oy: -9.5, w: 4, h: 4, color: p.shirt });
  out.push({ ox: -2, oy: -9.5, w: 0.8, h: 4, color: p.shirtDk });
  // left arm (bow arm, extended forward)
  out.push({ ox: -4, oy: -9, w: 2, h: 1.5, color: p.shirt });
  out.push({ ox: -5, oy: -9, w: 1, h: 1.5, color: p.skin });
  // bow (in left hand)
  out.push({ ox: -5.5, oy: -10.5, w: 0.4, h: 5, color: p.bow });
  out.push({ ox: -6, oy: -11, w: 0.4, h: 1, color: p.bow });
  out.push({ ox: -6, oy: -6, w: 0.4, h: 1, color: p.bow });
  out.push({ ox: -5.1, oy: -10.5, w: 0.15, h: 5, color: p.bowStr });
  // right arm (drawing string back)
  out.push({ ox: 2, oy: -9, w: 1.5, h: 1.5, color: p.shirt });
  out.push({ ox: 2 + draw * 1.5, oy: -9, w: 1.5, h: 1.5, color: p.skin });
  // arrow nocked (visible when drawing)
  if (draw > 0.2) {
    out.push({ ox: -5, oy: -8.2, w: 6, h: 0.2, color: '#bbb' });
    out.push({ ox: -5.5, oy: -8.5, w: 0.5, h: 0.5, color: '#888' });
  }
  // head (slightly tilted, aiming)
  var h3qFn = (headFnAnd3Q && headFnAnd3Q.head3QFn) || steveHead3Q;
  var hp = h3qFn(p, -0.5);
  for (var i = 0; i < hp.length; i++) out.push(hp[i]);
  return out;
}

// ── Basic Humanoid (zombie-type) ─────────────────────
function basicHumanoid(p, frame, kind) {
  var wk = Math.sin(frame * 1.5) * 0.7;
  var out = [];

  // legs
  out.push({ ox: -2, oy: -5 + wk * 0.4, w: 1.5, h: 5, color: p.pants || p.skinDk || p.skin });
  out.push({ ox: 0.5, oy: -5 - wk * 0.4, w: 1.5, h: 5, color: p.pants || p.skinDk || p.skin });
  // feet
  out.push({ ox: -2, oy: 0, w: 1.5, h: 0.8, color: p.shoe || '#222' });
  out.push({ ox: 0.5, oy: 0, w: 1.5, h: 0.8, color: p.shoe || '#222' });

  // body (shirt or skin)
  out.push({ ox: -2, oy: -9.5, w: 4, h: 4.5, color: p.shirt || p.skin });
  out.push({ ox: -2, oy: -9.5, w: 0.8, h: 4.5, color: p.shirtDk || p.skinDk });

  // arms — zombie: outstretched forward
  if (kind === 'zombie') {
    // arms forward (classic zombie pose)
    out.push({ ox: -3.5, oy: -9.5, w: 1.5, h: 3, color: p.shirt || p.skin });
    out.push({ ox: -3.5, oy: -6.5, w: 1.5, h: 1.5, color: p.skin });
    out.push({ ox: 2, oy: -9.5, w: 1.5, h: 3, color: p.shirt || p.skin });
    out.push({ ox: 2, oy: -6.5, w: 1.5, h: 1.5, color: p.skin });
    // arms extended forward (horizontal)
    out.push({ ox: -4, oy: -9, w: 2, h: 1.2, color: p.skin });
    out.push({ ox: 2, oy: -9, w: 2, h: 1.2, color: p.skin });
  } else {
    // generic arms (hanging)
    out.push({ ox: -3.5, oy: -9.5 - wk * 0.3, w: 1.5, h: 4, color: p.shirt || p.skin });
    out.push({ ox: -3.5, oy: -5.5 - wk * 0.3, w: 1.5, h: 1.5, color: p.skin });
    out.push({ ox: 2, oy: -9.5 + wk * 0.3, w: 1.5, h: 4, color: p.shirt || p.skin });
    out.push({ ox: 2, oy: -5.5 + wk * 0.3, w: 1.5, h: 1.5, color: p.skin });
  }

  // head
  var hp = enemySteveHead(p);
  for (var i = 0; i < hp.length; i++) out.push(hp[i]);

  return out;
}

// ── Basic Skeleton ───────────────────────────────────
function basicSkeleton(p, frame) {
  var wk = Math.sin(frame * 1.5) * 0.6;
  var out = [];

  // thin legs (bone-like)
  out.push({ ox: -1.5, oy: -5 + wk * 0.4, w: 0.8, h: 5, color: p.bone });
  out.push({ ox: 0.7, oy: -5 - wk * 0.4, w: 0.8, h: 5, color: p.bone });
  // leg joints
  out.push({ ox: -1.8, oy: -3, w: 1.4, h: 0.5, color: p.boneDk });
  out.push({ ox: 0.4, oy: -3, w: 1.4, h: 0.5, color: p.boneDk });
  // feet (thin)
  out.push({ ox: -1.8, oy: 0, w: 1.4, h: 0.5, color: p.boneDk });
  out.push({ ox: 0.4, oy: 0, w: 1.4, h: 0.5, color: p.boneDk });

  // spine / ribcage
  out.push({ ox: -0.3, oy: -9.5, w: 0.6, h: 4.5, color: p.bone });
  // ribs (horizontal bars)
  out.push({ ox: -1.5, oy: -9, w: 3, h: 0.4, color: p.bone });
  out.push({ ox: -1.5, oy: -8, w: 3, h: 0.4, color: p.boneDk });
  out.push({ ox: -1.5, oy: -7, w: 3, h: 0.4, color: p.bone });
  out.push({ ox: -1.5, oy: -6, w: 3, h: 0.4, color: p.boneDk });
  // pelvis
  out.push({ ox: -1.5, oy: -5.5, w: 3, h: 0.5, color: p.bone });

  // thin arms (bone-like, swing)
  out.push({ ox: -2.5, oy: -9.5 - wk * 0.3, w: 0.8, h: 4.5, color: p.bone });
  out.push({ ox: 1.7, oy: -9.5 + wk * 0.3, w: 0.8, h: 4.5, color: p.bone });
  // arm joints
  out.push({ ox: -2.8, oy: -7, w: 1.2, h: 0.4, color: p.boneDk });
  out.push({ ox: 1.5, oy: -7, w: 1.2, h: 0.4, color: p.boneDk });
  // hands (bony)
  out.push({ ox: -2.5, oy: -5, w: 0.8, h: 0.8, color: p.boneDk });
  out.push({ ox: 1.7, oy: -5, w: 0.8, h: 0.8, color: p.boneDk });

  // shoulder joints
  out.push({ ox: -2.5, oy: -9.5, w: 1, h: 0.5, color: p.boneDk });
  out.push({ ox: 1.5, oy: -9.5, w: 1, h: 0.5, color: p.boneDk });

  // skull
  out.push({ ox: -2, oy: -13, w: 4, h: 3.5, color: p.bone });
  out.push({ ox: -2, oy: -13, w: 1, h: 3.5, color: p.boneDk });
  // jaw
  out.push({ ox: -1.5, oy: -10, w: 3, h: 0.5, color: p.boneDk });
  // eye sockets (dark)
  out.push({ ox: -1.5, oy: -12, w: 1.2, h: 1, color: p.eye });
  out.push({ ox: 0.3, oy: -12, w: 1.2, h: 1, color: p.eye });
  // eye glow
  out.push({ ox: -1.2, oy: -11.8, w: 0.6, h: 0.6, color: p.glow });
  out.push({ ox: 0.5, oy: -11.8, w: 0.6, h: 0.6, color: p.glow });
  // nose hole
  out.push({ ox: -0.3, oy: -11, w: 0.6, h: 0.5, color: p.eye });

  return out;
}

// ════════════════════════════════════════════════════════════
// 10.5 UI —— Tab/I 切换的物品栏（装备 / 物品 / 伙伴 三页）
// ════════════════════════════════════════════════════════════
var UI = {
  open: false,
  tab: 0,                 // 0=装备  1=物品  2=伙伴

  toggle() { this.open = !this.open; },
  close()  { this.open = false; },
  setTab(t) { this.tab = Math.max(0, Math.min(2, t)); },

  hit(x, y, w, h, mx, my) { return mx >= x && mx < x + w && my >= y && my < y + h; },

  click(mx, my) {
    if (!this.open) return false;
    const P = panelRect();
    if (!this.hit(P.x, P.y, P.w, P.h, mx, my)) {
      this.close(); return true;
    }
    // 标签页切换
    const tabY = P.y + 36, tabH = 26;
    const tabW = (P.w - 24) / 3;
    for (let i = 0; i < 3; i++) {
      const tx = P.x + 12 + i * tabW;
      if (this.hit(tx, tabY, tabW - 4, tabH, mx, my)) { this.setTab(i); return true; }
    }
    // 装备页：武器格 + 升级按钮
    if (this.tab === 0) {
      const wKeys = ['sword', 'axe', 'spear', 'bow'];
      const cellW = 80, cellH = 90, gap = 6;
      const startX = P.x + 12, startY = P.y + 76;
      for (let i = 0; i < 4; i++) {
        const cx = startX + i * (cellW + gap);
        if (this.hit(cx, startY, cellW, cellH, mx, my)) {
          if (Player.inventory[wKeys[i]]) Player.weapon = wKeys[i];
          return true;
        }
      }
      // 升级按钮（坐标与 drawPanelEquipment 严格一致）
      const pathY = startY + cellH + 20;
      const pathH = 56;
      const btnY = pathY + pathH + 28;
      const btnW = 120, btnH = 22;
      if (this.hit(startX, btnY, btnW, btnH, mx, my)) {
        Player.applyUpgrade(Player.weapon);
        return true;
      }
    }
    return true;
  },
};

function panelRect() {
  const W = 380, H = 460;
  return { x: CFG.W - W - 16, y: (CFG.H - H) / 2, w: W, h: H };
}

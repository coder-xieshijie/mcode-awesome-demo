/* 15 波普艺术 —— 四色丝网、网点、错版 */
defineEra({
  id: 'pop', title: '波普艺术', sub: 'Pop art · silkscreen on canvas · 1963',
  hud: '#1a1a1a', grain: .02, vig: .1,

  paint(g, w, h) {
    const cyan = '#28b8d8', magenta = '#e0348a', yellow = '#f5d020', black = '#111';
    g.fillStyle = cyan; g.fillRect(0, 0, w, h);
    // 大色块
    g.save();
    g.fillStyle = yellow; g.beginPath(); g.arc(1500, 320, 300, 0, TAU); g.fill();
    g.fillStyle = magenta; g.fillRect(0, 760, w, 320);
    g.restore();
    // 网点（天空与地面）
    halftone(g, 120, 120, w - 240, 500, { step: 22, angle: 30, color: 'rgba(17,17,17,.5)', density: (x, y) => .4 + .5 * (1 - y / 700) });
    halftone(g, 120, 760, w - 240, 200, { step: 18, angle: 75, color: 'rgba(17,17,17,.4)', density: () => .8 });
    // 黑边条
    g.fillStyle = black; g.fillRect(0, 700, w, 24);
    // 大字
    g.save();
    g.fillStyle = yellow; g.font = `900 150px ${FONT.sans}`; g.fillText('PELICAN!', 160, 660);
    g.fillStyle = black; g.font = `900 150px ${FONT.sans}`; g.globalAlpha = .35; g.fillText('PELICAN!', 150, 650);
    g.globalAlpha = 1; g.font = `700 40px ${FONT.sans}`; g.fillText('20 WORLDS · 0 PHOTOS', 168, 760);
    g.restore();
    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#f5d020', innerShadow: false });
    g.save(); g.fillStyle = '#e0348a';
    g.fillRect(0, 0, w, 18); g.fillRect(0, h - 18, w, 18);
    g.fillStyle = '#28b8d8'; g.fillRect(0, 24, w, 12); g.fillRect(0, h - 36, w, 12);
    g.restore();
  },

  bird(g, R, env) {
    const black = '#111', yellow = '#f5d020', magenta = '#e0348a';
    // 错版：先印一层青，再错开印黑
    g.save(); g.globalAlpha = .9; g.translate(-8, 6);
    drawBirdFlat(g, R, { ink: '#28b8d8', body: '#28b8d8', wing: '#28b8d8', outline: false, pouch: '#28b8d8', beak: '#28b8d8', legColor: '#28b8d8', footColor: '#28b8d8', eye: '#28b8d8', feathers: false });
    g.restore();
    g.save(); g.globalAlpha = .9; g.translate(7, -5);
    drawBirdFlat(g, R, { ink: magenta, body: magenta, wing: magenta, outline: false, pouch: magenta, beak: magenta, legColor: magenta, footColor: magenta, eye: magenta, feathers: false });
    g.restore();

    drawBike(g, R, { ink: black, frame: black, tire: black, lineW: 6, saddle: black, pedal: yellow, chain: black, hub: black, spokeCount: 8 });
    drawBirdFlat(g, R, {
      ink: black, body: yellow, wing: '#ffe680', lineW: 7,
      pouch: 'rgba(224,52,138,.75)', beak: yellow,
      legFill: yellow, footColor: black, eye: black,
      featherColor: 'rgba(17,17,17,.7)', featherAlpha: .7,
    });
    // 网点压在身上
    g.save();
    g.beginPath(); poly(g, closed(R.bird.body)); g.clip();
    halftone(g, 140, 60, 520, 320, { step: 14, angle: 45, color: 'rgba(224,52,138,.55)', density: () => .7 });
    g.restore();
  },
});

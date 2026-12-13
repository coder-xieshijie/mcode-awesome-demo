/* 03 古希腊黑绘陶瓶 —— 陶土红底、黑剪影、刻线提亮 */
function meander(g, x0, y0, w, h, step, color) {
  g.save(); g.strokeStyle = color; g.lineWidth = Math.max(2, h * .12); g.lineJoin = 'miter';
  g.beginPath();
  for (let x = x0; x < x0 + w - step; x += step) {
    const y1 = y0 + h * .18, y2 = y0 + h * .82;
    g.moveTo(x, y2); g.lineTo(x, y1); g.lineTo(x + step * .72, y1);
    g.lineTo(x + step * .72, y2 - h * .28); g.lineTo(x + step * .28, y2 - h * .28);
    g.lineTo(x + step * .28, y1 + h * .28); g.lineTo(x + step, y1 + h * .28);
  }
  g.stroke(); g.restore();
}

defineEra({
  id: 'greek', title: '古希腊黑绘陶瓶', sub: 'Greek black-figure pottery · Attica · c. 530 BCE',
  hud: '#f6dfc4', grain: .05, vig: .26,

  paint(g, w, h) {
    const clay = '#b75a33', dark = '#171310', cream = '#e6cba6';
    // 陶土：中心亮、四周暗（瓶身弧度）
    const gr = g.createRadialGradient(w * .5, h * .45, 200, w * .5, h * .5, w * .78);
    gr.addColorStop(0, '#c76a3c'); gr.addColorStop(.55, clay); gr.addColorStop(1, '#8c3f22');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    paper(g, w, h, 'rgba(0,0,0,0)', { tint: '#5a2410', blotches: 70, amt: .1, grain: .06, seed: 4, grainAlpha: .5 });

    // 上下黑带
    g.fillStyle = dark;
    g.fillRect(0, 120, w, 120);
    g.fillRect(0, h - 220, w, 100);
    meander(g, 0, 132, w, 96, 96, clay);
    meander(g, 30, h - 208, w - 60, 76, 76, clay);

    // 器身弧光
    g.save(); g.globalAlpha = .12; g.fillStyle = cream;
    g.beginPath(); g.ellipse(w * .32, h * .5, 240, 520, .1, 0, TAU); g.fill();
    g.restore();

    // 地面线（瓶画里的 base line）
    g.save(); g.fillStyle = dark; g.fillRect(160, 900, w - 320, 10); g.restore();
    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#171310', innerShadow: false });
    meander(g, 120, 18, w - 240, 84, 84, '#b75a33');
    meander(g, 120, h - 102, w - 240, 84, 84, '#b75a33');
    g.save(); g.strokeStyle = '#b75a33'; g.lineWidth = 6; g.strokeRect(120, 120, w - 240, h - 240); g.restore();
  },

  bird(g, R, env) {
    const dark = '#171310', clay = '#c76a3c', cream = '#e6cba6';
    groundShadow(g, R, 'rgba(23,19,16,.35)');
    // 全部画成黑剪影
    drawBike(g, R, { ink: dark, frame: dark, tire: dark, lineW: 7, saddle: dark, pedal: dark, chain: 'rgba(23,19,16,.8)', hub: clay, spokes: true, spokeCount: 6 });
    drawBirdFlat(g, R, {
      ink: dark, body: dark, wing: dark, lineW: 3,
      outline: false, fill: true,
      pouch: dark, beak: dark, legColor: cream, footColor: cream, eye: clay,
      feathers: false, crest: false,
    });
    // 刻线：用陶土色刮出细节
    g.save();
    g.strokeStyle = cream; g.globalAlpha = .8; g.lineWidth = 2.2; g.lineCap = 'round';
    // 翅上的刻痕
    for (let i = 0; i < 6; i++) {
      g.beginPath(); g.moveTo(430 - i * 12, 236 + i * 14);
      g.quadraticCurveTo(390 - i * 8, 266 + i * 10, 352 - i * 4, 296 - i * 2); g.stroke();
    }
    // 颈部刻线
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(516 + i * 10, 206 - i * 18); g.lineTo(548 + i * 6, 150 - i * 14); g.stroke(); }
    // 喙上的刻线
    g.beginPath(); g.moveTo(620, 100); g.lineTo(860, 122); g.stroke();
    g.beginPath(); g.moveTo(640, 112); g.lineTo(800, 132); g.stroke();
    // 眼
    g.globalAlpha = 1; g.fillStyle = cream; g.beginPath(); g.arc(R.bird.eye.x, R.bird.eye.y, 3.2, 0, TAU); g.fill();
    // 红色补色
    g.strokeStyle = '#8d2b1d'; g.lineWidth = 4; g.globalAlpha = .9;
    g.beginPath(); g.moveTo(618, 104); g.lineTo(700, 112); g.stroke();
    g.beginPath(); g.moveTo(236, 516); g.arc(232, 516, 144, -1.2, 1.2); g.stroke();
    // 车轮刻线
    g.strokeStyle = cream; g.lineWidth = 1.6; g.globalAlpha = .55;
    for (const wh of [R.bike.rear, R.bike.front]) {
      g.beginPath(); g.arc(wh.x, wh.y, wh.r - 9, 0, TAU); g.stroke();
      g.beginPath(); g.arc(wh.x, wh.y, wh.r * .32, 0, TAU); g.stroke();
    }
    g.restore();
  },
});

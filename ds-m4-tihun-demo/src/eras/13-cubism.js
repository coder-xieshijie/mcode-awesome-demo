/* 13 立体主义 —— 多视点碎片、错位轮廓、拼贴字母 */
defineEra({
  id: 'cubism', title: '立体主义', sub: 'Cubism · analytic and synthetic · 1912',
  hud: '#efe6d2', grain: .05, vig: .22,

  paint(g, w, h) {
    const cols = ['#8a7a5a', '#a89a76', '#6b5f46', '#c2b48c', '#5a5240', '#9a8a66'];
    paper(g, w, h, '#b0a382', { tint: '#4a3f28', blotches: 120, amt: .08, grain: .05, seed: 61 });
    // 分割面
    const rng = mulberry32(13);
    for (let i = 0; i < 26; i++) {
      const x = rng() * w, y = rng() * h, ww = 200 + rng() * 500, hh = 200 + rng() * 400;
      g.save(); g.beginPath();
      g.moveTo(x, y); g.lineTo(x + ww, y + (rng() - .5) * 120);
      g.lineTo(x + ww - 80, y + hh); g.lineTo(x - 40, y + hh - 60); g.closePath();
      g.fillStyle = cols[Math.floor(rng() * cols.length)]; g.globalAlpha = .35 + rng() * .3;
      g.fill(); g.globalAlpha = .5; g.strokeStyle = '#3a3222'; g.lineWidth = 2; g.stroke();
      g.restore();
    }
    // 错位重线
    g.save(); g.strokeStyle = 'rgba(50,42,28,.55)'; g.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const y = 160 + i * 34;
      g.beginPath(); g.moveTo(140, y); g.lineTo(w - 140, y + (i % 3 - 1) * 26); g.stroke();
    }
    g.restore();
    // 报纸字母
    g.save();
    g.fillStyle = 'rgba(240,232,210,.85)'; g.fillRect(1380, 250, 330, 150);
    g.fillStyle = '#3a3222'; g.font = `44px ${FONT.latin}`; g.fillText('JOV', 1400, 310);
    g.font = `28px ${FONT.latin}`; g.fillText('LE   PÉLICAN', 1400, 356);
    g.globalAlpha = .7; g.fillRect(1400, 374, 260, 4);
    g.restore();
    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#6b5f46', groove: 'rgba(240,232,210,.3)', grooveW: 2 });
    g.save(); g.globalAlpha = .3; g.fillStyle = '#c2b48c';
    for (let i = 0; i < 8; i++) g.fillRect(i * 60, 0, 30, 120);
    g.restore();
  },

  bird(g, R, env) {
    const ink = '#2b2418';
    // 三张错位的轮廓，像把形体拆开重拼
    const passes = [[0, 0, .5], [-14, 8, .35], [12, -10, .35]];
    for (const [dx, dy, al] of passes) {
      g.save(); g.globalAlpha = al; g.translate(dx, dy);
      drawBirdFlat(g, R, { ink, body: '#d8c8a0', wing: '#b8a880', lineW: 3, outline: true, pouch: '#a89070', beak: '#d8c8a0', legColor: ink, footColor: ink, feathers: false });
      g.restore();
    }
    drawBike(g, R, { ink, frame: '#4a3f28', tire: '#2b2418', lineW: 3.4, saddle: '#7a5f3a', pedal: '#4a3f28', chain: 'rgba(43,36,24,.5)', hub: '#c2a060', spokeCount: 10 });
    // 面：把身体切成几块不同明度
    g.save(); g.beginPath(); poly(g, closed(R.bird.body)); g.clip();
    const facets = [['#c8b890', 0, 120], ['#a89870', 380, 120], ['#8a7a58', 0, 300], ['#b8a880', 380, 300]];
    for (const [c, x, y] of facets) {
      g.fillStyle = c; g.globalAlpha = .55;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 260, y - 30); g.lineTo(x + 200, y + 160); g.closePath(); g.fill();
    }
    g.globalAlpha = 1; g.strokeStyle = ink; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(300, 160); g.lineTo(360, 340); g.moveTo(470, 120); g.lineTo(430, 340); g.stroke();
    g.restore();
    // 两只眼睛
    g.save(); g.fillStyle = ink;
    g.beginPath(); g.arc(R.bird.eye.x, R.bird.eye.y, 3.6, 0, TAU); g.fill();
    g.beginPath(); g.arc(R.bird.eye.x - 22, R.bird.eye.y + 16, 3.2, 0, TAU); g.fill();
    g.restore();
  },
});

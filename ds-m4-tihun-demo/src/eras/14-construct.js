/* 14 构成主义 —— 红黑几何、粗排字、对角线 */
defineEra({
  id: 'construct', title: '构成主义', sub: 'Constructivism · Bauhaus geometry · 1921',
  hud: '#1a1a1a', grain: .03, vig: .12,

  paint(g, w, h) {
    const cream = '#e8e0cc', red = '#c0392b', black = '#161616';
    g.fillStyle = cream; g.fillRect(0, 0, w, h);
    // 斜向色块
    g.save();
    g.fillStyle = red;
    g.beginPath(); g.moveTo(1180, 120); g.lineTo(w - 120, 120); g.lineTo(w - 120, 560); g.closePath(); g.fill();
    g.fillStyle = black;
    g.beginPath(); g.moveTo(120, 700); g.lineTo(760, 700); g.lineTo(520, 960); g.lineTo(120, 960); g.closePath(); g.fill();
    g.restore();
    // 大圆与细线
    g.save();
    g.strokeStyle = black; g.lineWidth = 3;
    g.beginPath(); g.arc(940, 420, 210, 0, TAU); g.stroke();
    g.fillStyle = black; g.beginPath(); g.arc(940, 420, 56, 0, TAU); g.fill();
    for (let i = 0; i < 9; i++) {
      g.beginPath(); g.moveTo(120, 180 + i * 26); g.lineTo(560, 180 + i * 26); g.stroke();
    }
    g.restore();
    // 排字
    g.save();
    g.fillStyle = black; g.font = `900 120px ${FONT.sans}`; g.fillText('PELICAN', 140, 300);
    g.fillStyle = red; g.font = `900 120px ${FONT.sans}`; g.fillText('1921', 140, 420);
    g.fillStyle = black; g.font = `600 34px ${FONT.sans}`;
    g.fillText('VELO · PROGRESS · MACHINE', 145, 480);
    g.globalAlpha = .55;
    for (let i = 0; i < 4; i++) g.fillRect(120, 530 + i * 16, 380 - i * 60, 6);
    g.restore();
    // 细网格
    g.save(); g.strokeStyle = 'rgba(22,22,22,.15)'; g.lineWidth = 1;
    for (let x = 120; x < w - 120; x += 60) { g.beginPath(); g.moveTo(x, 120); g.lineTo(x, h - 120); g.stroke(); }
    g.restore();
    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#161616', innerShadow: false });
    g.save(); g.fillStyle = '#c0392b'; g.fillRect(0, 0, 120, 26); g.fillRect(0, 0, 26, h); g.restore();
  },

  bird(g, R, env) {
    const black = '#161616', red = '#c0392b', cream = '#e8e0cc';
    // 纯几何：圆轮、直管、圆身
    g.save(); g.fillStyle = red;
    for (const w2 of [R.bike.rear, R.bike.front]) { g.beginPath(); g.arc(w2.x, w2.y, w2.r, 0, TAU); g.fill(); }
    g.restore();
    g.save(); g.fillStyle = cream;
    for (const w2 of [R.bike.rear, R.bike.front]) { g.beginPath(); g.arc(w2.x, w2.y, w2.r - 26, 0, TAU); g.fill(); }
    g.restore();
    g.save(); g.strokeStyle = black; g.lineWidth = 3;
    for (const wh of [R.bike.rear, R.bike.front]) {
      for (let i = 0; i < 6; i++) {
        const a = R.wheelAng + i * TAU / 6;
        g.beginPath(); g.moveTo(wh.x, wh.y); g.lineTo(wh.x + Math.cos(a) * (wh.r - 26), wh.y + Math.sin(a) * (wh.r - 26)); g.stroke();
      }
    }
    g.restore();
    // 车架：粗黑管
    g.save(); g.strokeStyle = black; g.lineWidth = 16; g.lineCap = 'square';
    for (const [a, b] of R.bike.tubes) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    g.restore();
    // 身体：圆 + 梯形喙
    g.save();
    g.fillStyle = cream; g.strokeStyle = black; g.lineWidth = 8;
    g.beginPath(); g.ellipse(390, 240, 170, 110, -.1, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.arc(590, 96, 52, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(634, 78); g.lineTo(880, 110); g.lineTo(872, 146); g.lineTo(630, 122); g.closePath();
    g.fillStyle = red; g.fill(); g.stroke();
    g.restore();
    // 腿：直线
    g.save(); g.strokeStyle = black; g.lineWidth = 12; g.lineCap = 'round';
    for (const leg of R.bird.legs) { g.beginPath(); g.moveTo(leg.hip[0], leg.hip[1]); g.lineTo(leg.knee[0], leg.knee[1]); g.lineTo(leg.foot[0], leg.foot[1]); g.stroke(); }
    g.restore();
    // 眼：黑方点
    g.save(); g.fillStyle = black; g.fillRect(R.bird.eye.x - 6, R.bird.eye.y - 6, 12, 12); g.restore();
    // 翅：一条红带
    g.save(); g.strokeStyle = red; g.lineWidth = 26; g.lineCap = 'butt';
    g.beginPath(); g.moveTo(470, 230); g.quadraticCurveTo(600, 250, 700, 236); g.stroke(); g.restore();
  },
});

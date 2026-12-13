/* 16 示波器 —— 磷光绿、矢量描线、余辉 */
defineEra({
  id: 'scope', title: '示波器', sub: 'Vector oscilloscope · phosphor CRT · 1972',
  hud: '#7dffb0', grain: .02, vig: .45, grainColor: '#000',

  paint(g, w, h) {
    g.fillStyle = '#04120a'; g.fillRect(0, 0, w, h);
    // 栅格
    g.save(); g.strokeStyle = 'rgba(90,255,160,.16)'; g.lineWidth = 1;
    for (let x = 120; x <= w - 120; x += 60) { g.beginPath(); g.moveTo(x, 120); g.lineTo(x, h - 120); g.stroke(); }
    for (let y = 120; y <= h - 120; y += 60) { g.beginPath(); g.moveTo(120, y); g.lineTo(w - 120, y); g.stroke(); }
    g.strokeStyle = 'rgba(90,255,160,.34)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(w / 2, 120); g.lineTo(w / 2, h - 120); g.stroke();
    g.beginPath(); g.moveTo(120, h / 2); g.lineTo(w - 120, h / 2); g.stroke();
    g.restore();
    // 底部波形
    g.save(); g.strokeStyle = 'rgba(120,255,180,.55)'; g.lineWidth = 2;
    g.beginPath();
    for (let x = 160; x < w - 160; x += 4) {
      const y = 960 + Math.sin(x * .03) * 14 * Math.sin(x * .001);
      x === 160 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke(); g.restore();
    // 角落标注
    g.save(); g.fillStyle = 'rgba(140,255,190,.75)'; g.font = `22px ${FONT.mono}`;
    g.fillText('CH1  500mV/div', 150, 180); g.fillText('TIME 2ms/div', 150, 214);
    g.fillText('TRIG AUTO', w - 420, 180); g.fillText('20MHz', w - 420, 214);
    g.restore();
    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#1c1f1c', groove: 'rgba(160,255,200,.2)', grooveW: 2, innerShadow: false });
    g.save();
    g.fillStyle = '#2a2e2a';
    for (let x = 60; x < w; x += 180) { g.beginPath(); g.arc(x, 60, 8, 0, TAU); g.fill(); g.beginPath(); g.arc(x, h - 60, 8, 0, TAU); g.fill(); }
    g.restore();
  },

  bird(g, R, env) {
    const green = '#6dffa8';
    // 余辉：三个更早相位
    for (let k = 3; k >= 1; k--) {
      g.save(); g.globalAlpha = .1 * (4 - k);
      g.strokeStyle = green; g.lineWidth = 1.6; g.shadowColor = green; g.shadowBlur = 12;
      const Rk = rigFrame(env.t - k * .02, {});
      this.wire(g, Rk, green);
      g.restore();
    }
    g.save();
    g.strokeStyle = green; g.lineWidth = 2.4; g.shadowColor = green; g.shadowBlur = 18;
    this.wire(g, R, green);
    g.restore();
    // 点
    g.save(); g.fillStyle = '#d8ffe8'; g.shadowColor = green; g.shadowBlur = 20;
    g.beginPath(); g.arc(R.bird.eye.x, R.bird.eye.y, 3.6, 0, TAU); g.fill(); g.restore();
  },

  wire(g, R, col) {
    const line = (pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts) g.lineTo(p[0], p[1]); g.stroke(); };
    line(closed(R.bird.body));
    line(R.bird.wingFold); line(R.bird.wingArm);
    line(R.bird.beak.upper); line(R.bird.beak.lower); line(R.bird.beak.pouch);
    for (const w2 of [R.bike.rear, R.bike.front]) { g.beginPath(); g.arc(w2.x, w2.y, w2.r, 0, TAU); g.stroke(); }
    for (const [a, b] of R.bike.tubes) line([a, b]);
    line(R.bike.handle);
    for (const leg of R.bird.legs) line([leg.hip, leg.knee, leg.foot]);
    // 扫描光点
    const x = 140 + ((R.t * 620) % (W - 280));
    g.save(); g.globalAlpha = .5; g.fillStyle = col;
    g.fillRect(x, 130, 3, H - 260); g.restore();
  },
});

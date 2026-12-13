/* 18 三维线框 —— 霓虹网格、透视地面、矢量线框 */
defineEra({
  id: 'wireframe', title: '三维线框', sub: 'Wireframe CG · vector display · 1989',
  hud: '#7cf8ff', grain: .03, vig: .4,

  paint(g, w, h) {
    g.fillStyle = '#05030c'; g.fillRect(0, 0, w, h);
    // 洋红落日
    g.save();
    const sun = g.createLinearGradient(0, 300, 0, 620);
    sun.addColorStop(0, '#ff5fa2'); sun.addColorStop(1, '#7a2f8a');
    g.fillStyle = sun; g.beginPath(); g.arc(w / 2, 520, 220, Math.PI, 0); g.fill();
    g.fillStyle = '#05030c';
    for (let i = 0; i < 7; i++) g.fillRect(w / 2 - 240, 430 + i * 30, 480, 10 - i);
    g.restore();
    // 透视网格
    g.save(); g.strokeStyle = 'rgba(60,220,255,.55)'; g.lineWidth = 2;
    const hz = 640;
    for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(w / 2 + i * 60, hz); g.lineTo(w / 2 + i * 300, h); g.stroke(); }
    for (let k = 1; k <= 9; k++) {
      const y = hz + Math.pow(k / 9, 2.2) * (h - hz);
      g.beginPath(); g.moveTo(120, y); g.lineTo(w - 120, y); g.stroke();
    }
    g.restore();
    // 顶部三角
    g.save(); g.strokeStyle = 'rgba(255,95,162,.5)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(300, 300); g.lineTo(520, 460); g.lineTo(180, 460); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(1500, 260); g.lineTo(1720, 420); g.lineTo(1380, 420); g.closePath(); g.stroke();
    g.restore();
    // HUD
    g.save(); g.fillStyle = '#7cf8ff'; g.font = `24px ${FONT.mono}`; g.globalAlpha = .8;
    g.fillText('VECTOR // 1989', 150, 200); g.fillText('POLY 2048', 150, 232);
    g.fillText('1 OF 20', w - 300, 200);
    g.restore();
    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#0b0616', groove: 'rgba(60,220,255,.35)', grooveW: 2, innerShadow: false });
    g.save(); g.strokeStyle = 'rgba(255,95,162,.35)'; g.lineWidth = 2;
    g.strokeRect(20, 20, w - 40, h - 40); g.restore();
  },

  bird(g, R, env) {
    const cyan = '#5ff0ff', pink = '#ff5fa2';
    const draw = (col, dx, dy, alpha, lw) => {
      g.save(); g.translate(dx, dy); g.globalAlpha = alpha;
      g.strokeStyle = col; g.lineWidth = lw; g.shadowColor = col; g.shadowBlur = 10;
      const line = (pts, close) => {
        g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
        for (const p of pts) g.lineTo(p[0], p[1]);
        if (close) g.closePath();
        g.stroke();
      };
      line(closed(R.bird.body));
      line(R.bird.wingFold, true); line(R.bird.wingArm);
      line(R.bird.beak.upper, true); line(R.bird.beak.lower); line(R.bird.beak.pouch, true);
      for (const w2 of [R.bike.rear, R.bike.front]) {
        g.beginPath(); g.arc(w2.x, w2.y, w2.r, 0, TAU); g.stroke();
        for (let i = 0; i < 8; i++) {
          const a = R.wheelAng + i * TAU / 8;
          g.beginPath(); g.moveTo(w2.x, w2.y); g.lineTo(w2.x + Math.cos(a) * w2.r, w2.y + Math.sin(a) * w2.r); g.stroke();
        }
      }
      for (const [a, b] of R.bike.tubes) line([a, b]);
      line(R.bike.handle);
      for (const leg of R.bird.legs) line([leg.hip, leg.knee, leg.foot]);
      g.restore();
    };
    draw(pink, -7, 5, .5, 1.6);
    draw(pink, 7, -5, .5, 1.6);
    draw(cyan, 0, 0, 1, 2.4);
    // 顶点
    g.save(); g.fillStyle = '#d8ffff';
    for (let i = 0; i < R.bird.body.length; i += 6) {
      const p = R.bird.body[i];
      g.fillRect(p[0] - 2, p[1] - 2, 4, 4);
    }
    g.restore();
  },

  live(g, t) {
    // 扫描线
    g.save(); g.globalAlpha = .18; g.fillStyle = '#000';
    for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1);
    g.restore();
    g.save(); g.globalAlpha = .12; g.fillStyle = '#7cf8ff';
    g.fillRect(0, (t * 240) % H, W, 3); g.restore();
  },
});

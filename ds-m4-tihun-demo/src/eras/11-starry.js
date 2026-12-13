/* 11 星月夜 —— 涡旋笔触、厚涂、光晕 */
defineEra({
  id: 'starry', title: '星月夜', sub: 'Post-Impressionism · The Starry Night · 1889',
  hud: '#e8ecf4', grain: .05, vig: .3,

  brush(B, w, h) {
    // 厚涂：天空里的长弧
    B.set('crayon', '#9fc8e0', 9);
    for (let i = 0; i < 10; i++) {
      const cx = 200 + i * 190, cy = 220 + (i % 3) * 120;
      B.spline([[cx - 180, cy], [cx - 60, cy - 90], [cx + 80, cy - 40], [cx + 180, cy + 60]]);
    }
    B.set('pastel', '#d8e2c8', 12);
    for (let i = 0; i < 6; i++) B.line([[100 + i * 30, 620 + i * 24], [1800 - i * 40, 560 + i * 30]]);
  },

  paint(g, w, h, layer) {
    const rng = mulberry32(55);
    // 夜空
    const sky = g.createLinearGradient(0, 0, 0, 780);
    sky.addColorStop(0, '#0f2a55'); sky.addColorStop(.6, '#1c4a7a'); sky.addColorStop(1, '#2a5a78');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    if (layer) {
      g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .3;
      g.drawImage(layer, 0, 0); g.restore();
    }

    // 涡旋：沿螺旋路径的短弧
    const swirl = (cx, cy, r0, r1, turns, col, count, alpha) => {
      g.save(); g.globalAlpha = alpha; g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const t = i / count;
        const a = t * TAU * turns;
        const r = lerp(r0, r1, t);
        const x = cx + Math.cos(a) * r * 1.5, y = cy + Math.sin(a) * r * .65;
        const a2 = a + .5;
        const x2 = cx + Math.cos(a2) * (r + 26) * 1.5, y2 = cy + Math.sin(a2) * (r + 26) * .65;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + 12, (y + y2) / 2 - 10, x2, y2); g.stroke();
      }
      g.restore();
    };
    for (let i = 0; i < 7; i++) {
      swirl(300 + i * 250, 240 + (i % 3) * 90, 40, 180, 1.4, ['#7fb4d8', '#d8e4e8', '#4a86b0'][i % 3], 60, .55);
    }
    // 星：同心光圈
    const star = (x, y, r) => {
      for (let k = 4; k >= 1; k--) {
        g.beginPath(); g.arc(x, y, r * k * .8, 0, TAU);
        g.fillStyle = `rgba(240,230,150,${.08 * k})`; g.fill();
      }
      g.fillStyle = '#f6f0c0'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      g.fillStyle = '#fffef0'; g.beginPath(); g.arc(x, y, r * .55, 0, TAU); g.fill();
    };
    star(380, 210, 20); star(760, 160, 26); star(1180, 250, 18); star(1520, 180, 22); star(1700, 330, 16);
    // 月牙
    g.save();
    g.fillStyle = '#f2e6a0';
    g.beginPath();
    g.arc(1420, 150, 56, .55, TAU - .55);
    g.arc(1448, 132, 52, TAU - .72, .72, true);
    g.closePath(); g.fill();
    g.restore();

    // 柏树
    g.save();
    for (let i = 0; i < 160; i++) {
      const t = i / 160, y = 900 - t * 700;
      const wdt = 90 * (1 - t) + 20;
      const x = 220 + Math.sin(i) * 18 * (1 - t);
      g.strokeStyle = ['#1e3a2a', '#2f4a2a', '#16301e'][i % 3]; g.lineWidth = 12;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - wdt, y - 30, x - 10, y - 60); g.stroke();
    }
    g.restore();

    // 村庄
    g.save();
    for (let i = 0; i < 9; i++) {
      const x = 900 + i * 100, y = 820 + (i % 3) * 18;
      g.fillStyle = '#1a2a3a'; g.fillRect(x, y - 60, 80, 60);
      g.fillStyle = '#2f4a5a'; g.beginPath(); g.moveTo(x - 6, y - 60); g.lineTo(x + 40, y - 96); g.lineTo(x + 86, y - 60); g.closePath(); g.fill();
      g.fillStyle = '#e8d078';
      for (let k = 0; k < 3; k++) g.fillRect(x + 10 + k * 24, y - 42, 10, 12);
    }
    // 教堂尖顶
    g.fillStyle = '#16263a'; g.beginPath(); g.moveTo(1260, 760); g.lineTo(1300, 600); g.lineTo(1340, 760); g.closePath(); g.fill();
    g.restore();

    // 地平线笔触
    g.save();
    for (let i = 0; i < 300; i++) {
      const x = rng() * w, y = 760 + rng() * 320;
      g.strokeStyle = `rgba(${40 + rng() * 40},${70 + rng() * 40},${90 + rng() * 40},.5)`;
      g.lineWidth = 4 + rng() * 5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + rng() * 30, y + (rng() - .5) * 8); g.stroke();
    }
    g.restore();

    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#2a1f18', groove: 'rgba(180,150,90,.4)', grooveW: 3 });
    g.save(); g.globalAlpha = .25; g.strokeStyle = '#c9a86a';
    for (let i = 0; i < w; i += 9) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 6, 120); g.stroke(); }
    g.restore();
  },

  bird(g, R, env) {
    const rng = mulberry32(17);
    // 光晕
    g.save();
    for (let k = 5; k >= 1; k--) {
      g.beginPath(); g.arc(R.bird.eye.x + 4, R.bird.eye.y - 6, 30 * k, 0, TAU);
      g.fillStyle = `rgba(240,225,140,${.05 * k})`; g.fill();
    }
    g.restore();

    drawBike(g, R, { ink: '#d8c46a', frame: '#e0c860', tire: '#8fb0c0', lineW: 4.2, saddle: '#2a3a4a', pedal: '#d8c46a', chain: 'rgba(200,180,120,.6)', hub: '#f0e090', spokeCount: 10 });

    // 身体：深蓝底 + 旋涡状厚涂
    g.save();
    g.beginPath(); poly(g, closed(R.bird.body));
    g.fillStyle = '#3a6088'; g.fill();
    g.clip();
    for (let i = 0; i < 260; i++) {
      const x = 150 + rng() * 480, y = 70 + rng() * 300;
      const c = ['#5a8ab0', '#a8d0e0', '#f0e8a8', '#3a6088', '#e8e4c0', '#8fb4c8'][Math.floor(rng() * 6)];
      g.strokeStyle = c; g.lineWidth = 3 + rng() * 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + 18, y - 12 * rng(), x + 30 + rng() * 20, y + (rng() - .5) * 16); g.stroke();
    }
    g.restore();
    // 轮廓：深色流动线
    g.save(); g.strokeStyle = '#12283c'; g.lineWidth = 4;
    g.beginPath(); poly(g, closed(R.bird.body)); g.stroke(); g.restore();

    // 翅
    g.save(); g.beginPath(); poly(g, R.bird.wingFold); g.fillStyle = '#2a4a68'; g.fill();
    for (let i = 0; i < 30; i++) {
      const x = 310 + rng() * 140, y = 230 + rng() * 80;
      g.strokeStyle = ['#7fb0c8', '#e8e0a0', '#42688a'][Math.floor(rng() * 3)];
      g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 16, y - 8, x + 30, y + 4); g.stroke();
    }
    g.restore();
    // 喙与喉囊
    g.save(); g.beginPath(); poly(g, R.bird.beak.pouch); g.fillStyle = '#3a5a70'; g.fill();
    g.beginPath(); poly(g, R.bird.beak.upper); g.fillStyle = '#c8b870'; g.fill();
    g.strokeStyle = '#12283c'; g.lineWidth = 3; g.stroke();
    g.beginPath(); poly(g, R.bird.beak.lower, false); g.stroke();
    g.restore();
    // 眼
    g.save(); g.fillStyle = '#0f1e2c'; g.beginPath(); g.arc(R.bird.eye.x, R.bird.eye.y, 4, 0, TAU); g.fill(); g.restore();
    // 腿
    g.save(); g.strokeStyle = '#c8b060'; g.lineWidth = 7; g.lineCap = 'round';
    for (const leg of R.bird.legs) {
      g.beginPath(); g.moveTo(leg.hip[0], leg.hip[1]); g.lineTo(leg.knee[0], leg.knee[1]); g.lineTo(leg.foot[0], leg.foot[1]); g.stroke();
    }
    g.restore();
  },
});

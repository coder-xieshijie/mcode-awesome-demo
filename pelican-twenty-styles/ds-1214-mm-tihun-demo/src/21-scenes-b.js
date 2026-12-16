/* 06–10：敦煌壁画、宋代山水、文艺复兴手稿、浮世绘、印象派 */
(function () {
  const W = 1280, H = 720;

  // =====================================================================
  // 06 敦煌壁画
  // =====================================================================
  function lotus(c, x, y, k, rot, open) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(k, k);
    // 叶
    c.fillStyle = '#3f7c62'; c.strokeStyle = '#5a2a1a'; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(-34, 14, 46, 21, -0.2, 0.3, T.PI2 + 0.1); c.lineTo(-34, 14); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(210,232,200,.45)'; c.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-34, 14); c.lineTo(-34 + Math.cos(-0.9 + i * 0.42) * 42, 14 + Math.sin(-0.9 + i * 0.42) * 19); c.stroke(); }
    const n = 9, op = open == null ? 1 : open;
    for (let layer = 0; layer < 2; layer++) {
      const num = layer === 0 ? n : 6, len = layer === 0 ? 46 : 34, wd = layer === 0 ? 11 : 9;
      for (let i = 0; i < num; i++) {
        const a = -Math.PI * 0.94 + (i + (layer ? 0.5 : 0)) / (num - (layer ? 0 : 1)) * Math.PI * 0.88;
        const aa = (a + Math.PI / 2) * op - Math.PI / 2;
        c.save(); c.rotate(aa + Math.PI / 2);
        c.fillStyle = layer === 0 ? '#f2c1c4' : '#e88f9c'; c.strokeStyle = '#8a2f23'; c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-wd, -len * 0.55, 0, -len); c.quadraticCurveTo(wd, -len * 0.55, 0, 0); c.closePath(); c.fill(); c.stroke();
        c.restore();
      }
    }
    c.fillStyle = '#e2b24c'; c.strokeStyle = '#8a2f23'; c.lineWidth = 2; c.beginPath(); c.arc(0, -4, 8, 0, T.PI2); c.fill(); c.stroke();
    c.restore();
  }

  function apsara(c, x, y, k, t, flip, ph) {
    c.save(); c.translate(x, y); c.scale(flip ? -k : k, k);
    const W1 = (a, b) => Math.sin(t * 2.1 + ph + a) * b;
    // 飘带（在身后）
    const bands = [
      { col: 'rgba(63,111,144,.85)', w: 11, pts: [[20, -10], [70, -50 + W1(0, 9)], [140, -32 + W1(1, 12)], [205, -84 + W1(2, 14)], [262, -60 + W1(3, 12)]] },
      { col: 'rgba(63,124,98,.82)', w: 9, pts: [[10, 8], [64, 26 + W1(1.3, 8)], [132, 6 + W1(2.1, 12)], [190, -30 + W1(3, 12)], [244, -16 + W1(4, 10)]] },
      { col: 'rgba(225,178,76,.9)', w: 6, pts: [[26, -22], [84, -70 + W1(0.6, 8)], [150, -58 + W1(1.6, 11)], [212, -104 + W1(2.6, 12)], [270, -88 + W1(3.6, 10)]] },
    ];
    for (const b of bands) { c.fillStyle = b.col; T.smoothPath(c, T.ribbonPts(T.catmull(b.pts, 5, false), [b.w, b.w * 0.45]), true, 0.4); c.fill(); c.strokeStyle = 'rgba(90,42,24,.55)'; c.lineWidth = 1.6; c.stroke(); }
    // 裙摆
    c.fillStyle = '#3f7c62'; c.strokeStyle = '#5c2818'; c.lineWidth = 2.4;
    T.smoothPath(c, [[-68, -6], [-30, -30], [12, -16], [26, 30 + W1(0.5, 4)], [-8, 58], [-52, 44 + W1(1, 5)], [-86, 56], [-62, 22]], true, 0.45); c.fill(); c.stroke();
    c.fillStyle = '#c5432c'; c.beginPath(); c.moveTo(-30, -24); c.lineTo(12, -14); c.lineTo(22, 20); c.lineTo(-18, 10); c.closePath(); c.fill(); c.stroke();
    // 躯干与手臂
    c.fillStyle = '#efc79a'; c.strokeStyle = '#6a2e1b'; c.lineWidth = 2.2;
    T.smoothPath(c, [[-22, -46], [4, -52], [18, -32], [8, -14], [-16, -14], [-28, -30]], true, 0.45); c.fill(); c.stroke();
    c.lineCap = 'round';
    c.strokeStyle = '#6a2e1b'; c.lineWidth = 9; c.beginPath(); c.moveTo(2, -42); c.quadraticCurveTo(28, -56, 52, -76); c.stroke();
    c.strokeStyle = '#efc79a'; c.lineWidth = 6; c.beginPath(); c.moveTo(2, -42); c.quadraticCurveTo(28, -56, 52, -76); c.stroke();
    c.strokeStyle = '#6a2e1b'; c.lineWidth = 9; c.beginPath(); c.moveTo(-22, -36); c.quadraticCurveTo(-42, -58, -58, -76); c.stroke();
    c.strokeStyle = '#efc79a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-22, -36); c.quadraticCurveTo(-42, -58, -58, -76); c.stroke();
    // 头、发髻、项光
    c.strokeStyle = '#e1b24c'; c.lineWidth = 3.2; c.beginPath(); c.arc(-12, -66, 24, 0, T.PI2); c.stroke();
    c.fillStyle = '#efc79a'; c.strokeStyle = '#6a2e1b'; c.lineWidth = 2.2; c.beginPath(); c.arc(-12, -66, 13, 0, T.PI2); c.fill(); c.stroke();
    c.fillStyle = '#2c1b14'; c.beginPath(); c.arc(-18, -79, 7, 0, T.PI2); c.fill(); c.beginPath(); c.arc(-26, -73, 5, 0, T.PI2); c.fill();
    c.fillStyle = '#c5432c'; c.beginPath(); c.arc(-9, -68, 2.4, 0, T.PI2); c.fill();
    c.restore();
  }

  function cloudScroll(c, x, y, k, col, lw) {
    c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.fillStyle = 'rgba(239,224,194,.8)';
    c.beginPath(); c.moveTo(-70, 10); c.bezierCurveTo(-52, 16, -36, -8, -16, -2); c.bezierCurveTo(-4, -34, 34, -36, 36, -8); c.bezierCurveTo(62, -10, 66, 18, 42, 18); c.bezierCurveTo(22, 18, 22, -6, 38, -2); c.stroke();
    c.beginPath(); c.moveTo(-46, 12); c.bezierCurveTo(-30, -12, -6, -10, -2, 6); c.stroke();
    c.restore();
  }

  T.reg({
    id: 'dunhuang', zh: '敦煌壁画', en: 'DUNHUANG MURAL', era: '约公元 700 年',
    accent: '#2f7d6a', swatch: '#b5532f',
    init() {
      this.bg = T.staticLayer((c) => {
        const R = T.rng(0xd0a6);
        // 土红壁面
        const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#b95732'); g.addColorStop(0.5, '#b04e2d'); g.addColorStop(1, '#8e3d26');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        // 岁月斑驳
        for (let i = 0; i < 46; i++) {
          const x = R() * W, y = R() * H, rr = 16 + R() * 120;
          const rg = c.createRadialGradient(x, y, 0, x, y, rr);
          rg.addColorStop(0, R() < 0.5 ? 'rgba(232,176,120,.20)' : 'rgba(84,33,20,.26)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = rg; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        }
        // 剥落处露出的草泥层
        for (let i = 0; i < 16; i++) {
          const x = R() * W, y = R() * H, k = 0.4 + R() * 0.8;
          c.save(); c.translate(x, y); c.rotate(R() * 3);
          c.fillStyle = 'rgba(210,174,118,.5)'; c.beginPath();
          for (let j = 0; j < 9; j++) { const a = j / 9 * T.PI2, rr = (10 + R() * 26) * k; j ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.6) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.6); }
          c.closePath(); c.fill(); c.restore();
        }
        // 大背光 / 曼陀罗
        const cx = 506, cy = 386;
        c.fillStyle = '#d5a03f'; c.beginPath(); c.arc(cx, cy, 292, 0, T.PI2); c.fill();
        // 火焰边：外圈花瓣状火焰
        const nf = 30;
        for (let i = 0; i < nf; i++) {
          const a = i / nf * T.PI2, a2 = a + 0.05, a3 = a - 0.05;
          c.fillStyle = i % 2 ? '#c5432c' : '#e1b24c';
          c.beginPath(); c.moveTo(cx + Math.cos(a3) * 278, cy + Math.sin(a3) * 278);
          c.quadraticCurveTo(cx + Math.cos(a - 0.06) * 330, cy + Math.sin(a - 0.06) * 330, cx + Math.cos(a + 0.03) * 336, cy + Math.sin(a + 0.03) * 336);
          c.quadraticCurveTo(cx + Math.cos(a2) * 304, cy + Math.sin(a2) * 304, cx + Math.cos(a2) * 278, cy + Math.sin(a2) * 278);
          c.closePath(); c.fill();
        }
        c.fillStyle = '#3f6f90'; c.beginPath(); c.arc(cx, cy, 278, 0, T.PI2); c.fill();
        c.fillStyle = '#2f7d6a'; c.beginPath(); c.arc(cx, cy, 260, 0, T.PI2); c.fill();
        c.fillStyle = '#d9a441'; c.beginPath(); c.arc(cx, cy, 242, 0, T.PI2); c.fill();
        // 同心环和小白点
        c.strokeStyle = '#c5432c'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, 250, 0, T.PI2); c.stroke();
        c.strokeStyle = 'rgba(239,224,194,.75)'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, 264, 0, T.PI2); c.stroke();
        for (let i = 0; i < 36; i++) { const a = i / 36 * T.PI2; c.fillStyle = i % 2 ? '#efe0c2' : '#c5432c'; c.beginPath(); c.arc(cx + Math.cos(a) * 269, cy + Math.sin(a) * 269, 4.6, 0, T.PI2); c.fill(); }
        // 内圈莲瓣
        for (let i = 0; i < 20; i++) {
          const a = i / 20 * T.PI2;
          c.save(); c.translate(cx, cy); c.rotate(a); c.fillStyle = i % 2 ? 'rgba(197,67,44,.32)' : 'rgba(63,124,98,.32)';
          c.beginPath(); c.moveTo(0, -238); c.quadraticCurveTo(24, -190, 0, -150); c.quadraticCurveTo(-24, -190, 0, -238); c.closePath(); c.fill();
          c.restore();
        }
        c.fillStyle = 'rgba(247,226,180,.35)'; c.beginPath(); c.arc(cx, cy, 152, 0, T.PI2); c.fill();
        // 祥云
        cloudScroll(c, 884, 130, 1.05, '#efe0c2', 4);
        cloudScroll(c, 1016, 86, 0.8, '#e7cf9e', 3.4);
        cloudScroll(c, 1136, 142, 0.9, '#efe0c2', 3.6);
        cloudScroll(c, 190, 420, 0.85, '#e6c88f', 3.2);
        // 莲池水波
        c.fillStyle = '#2f6b78'; c.fillRect(0, 636, W, 84);
        c.fillStyle = 'rgba(63,124,98,.7)'; c.fillRect(0, 636, W, 12);
        for (let j = 0; j < 6; j++) {
          c.strokeStyle = j % 2 ? 'rgba(198,224,212,.55)' : 'rgba(225,178,76,.5)'; c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath();
          for (let x = 0; x <= W; x += 24) { const y = 650 + j * 12 + Math.sin(x * 0.024 + j) * 4; if (x === 0) c.moveTo(x, y); else c.lineTo(x, y); }
          c.stroke();
        }
        // 顶部与底部花纹边
        c.fillStyle = '#5a2a1a'; c.fillRect(0, 0, W, 6); c.fillRect(0, H - 6, W, 6);
        for (let i = 0; i < 26; i++) {
          const x = 20 + i * 50, y = 22;
          c.fillStyle = i % 3 === 0 ? '#e1b24c' : i % 3 === 1 ? '#2f7d6a' : '#efe0c2';
          c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x + 12, y); c.lineTo(x, y + 9); c.lineTo(x - 12, y); c.closePath(); c.fill();
          c.fillStyle = '#c5432c'; c.beginPath(); c.arc(x, y, 3, 0, T.PI2); c.fill();
        }
        // 裂纹
        for (let i = 0; i < 7; i++) {
          let x = R() * W, y = R() * H * 0.6, a = 1.2 + (R() - 0.5) * 0.8; c.strokeStyle = 'rgba(66,28,16,.25)'; c.lineWidth = 1.3 + R();
          c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 20; j++) { a += (R() - 0.5) * 0.5; x += Math.cos(a) * 17; y += Math.sin(a) * 16; c.lineTo(x, y); } c.stroke();
        }
      });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      // 飞天的飘带和小飞天
      apsara(c, 1030, 210, 1.02, t, false, 0.3);
      apsara(c, 880, 300, 0.56, t + 1.2, true, 1.7);
      // 莲池里的花（随风开合）
      lotus(c, 128, 628, 1.0, -0.08, 0.9 + Math.sin(t * 2.2) * 0.06);
      lotus(c, 258, 650, 0.72, 0.1, 0.92 + Math.sin(t * 2.0 + 1) * 0.06);
      lotus(c, 806, 648, 0.9, 0.05, 0.9 + Math.sin(t * 2.4 + 2) * 0.06);
      lotus(c, 1192, 636, 0.8, -0.12, 0.92 + Math.sin(t * 2.1 + 3) * 0.06);
      // 飘落花瓣
      for (let i = 0; i < 14; i++) {
        const x = 110 + T.mod(i * 97 + Math.sin(t * 0.9 + i) * 42 + t * 14, 1120);
        const y = 120 + T.mod(i * 71 + t * (22 + (i % 4) * 7), 500);
        c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.fillStyle = i % 2 ? 'rgba(242,193,196,.85)' : 'rgba(232,143,156,.8)';
        c.beginPath(); c.ellipse(0, 0, 6, 3.2, 0, 0, T.PI2); c.fill(); c.restore();
      }
      // 头光
      c.save(); c.globalAlpha = 0.9; c.strokeStyle = '#2f7d6a'; c.lineWidth = 7; c.beginPath(); c.arc(R.headC[0] - 2, R.headC[1], 38, 0, T.PI2); c.stroke();
      c.strokeStyle = '#c5432c'; c.lineWidth = 3.5; c.beginPath(); c.arc(R.headC[0] - 2, R.headC[1], 45, 0, T.PI2); c.stroke();
      c.strokeStyle = 'rgba(225,178,76,.95)'; c.lineWidth = 3.5; c.beginPath(); c.arc(R.headC[0] - 2, R.headC[1], 31, 0, T.PI2); c.stroke(); c.restore();
      c.fillStyle = 'rgba(58,26,14,.25)'; c.beginPath(); c.ellipse(R.x + 4, R.y + 6, 190, 15, 0, 0, T.PI2); c.fill();

      const pal = {
        body: '#f2e3c6', bodyShade: 'rgba(111,58,34,.14)', outline: '#6a2c1a',
        bill: '#d9a441', billTip: '#b5432b', pouch: '#e0a84a', pouchFold: '#99561f', pouchHi: 'rgba(255,240,200,.36)',
        wingTip: '#2f7d6a', wingLine: 'rgba(239,224,194,.8)', wingInner: '#3f6f90',
        scarf: '#c5432c', scarfDark: '#3f6f90', scarfBand: '#d9a441',
        leg: '#dfa348', legFar: '#b07a2e', foot: '#dfa348', footFar: '#b07a2e',
        frame: '#7a3a24', frameHead: '#2f7d6a', fork: '#3f6f90', fender: '#d9a441',
        tire: '#3a2216', rim: '#d9a441', spoke: 'rgba(225,178,76,.72)', hub: '#c5432c', crank: '#d9a441', pedal: '#3a2216',
        saddle: '#6e2e1c', handlebar: '#d9a441', basket: '#b97a3c', basketDark: '#70431e', basketHi: '#e2b95c',
        fish: '#69a3ab', fishDark: '#2f6d7e', fishBelly: '#f1e6ca', eye: '#2a1a10', eyeHi: '#fff8e6',
      };
      T.Rig.paint(c, R, pal, { lw: 3.0 });
      // 翅膀上的莲花点
      c.save(); T.smoothPath(c, R.wingTip, true, 0.35); c.clip();
      for (let i = 0; i < 9; i++) {
        const p = R.wingTip[(i * 3 + 2) % R.wingTip.length];
        c.fillStyle = 'rgba(239,224,194,.85)'; c.beginPath(); c.arc(p[0] + 14 - (i % 3) * 9, p[1] + 8 + Math.floor(i / 3) * 8, 3, 0, T.PI2); c.fill();
      }
      c.restore();
      // 项圈上的白点
      c.save(); T.smoothPath(c, R.scarfBand, true, 0.4); c.clip();
      for (let i = 0; i < 6; i++) { c.fillStyle = '#efe0c2'; c.beginPath(); c.arc(R.scarfKnot[0] - 18 + i * 7, R.scarfKnot[1] - 8 + i * 3, 2.2, 0, T.PI2); c.fill(); }
      c.restore();
      // p5.brush 飘带
      T.addBrush([[300, 330], [258, 300 + Math.sin(t * 2.2) * 12], [214, 330 + Math.sin(t * 2.5) * 14], [170, 300 + Math.sin(t * 2.8) * 12]], 'rgba(225,178,76,.7)', 0.75, 'pastel', false);
      T.addBrush([[640, 122], [700, 98 + Math.sin(t * 2) * 8], [760, 116 + Math.sin(t * 2.3) * 10], [812, 96]], 'rgba(239,224,194,.62)', 0.7, 'pastel', false);
    },
  });

  // =====================================================================
  // 07 宋代山水
  // =====================================================================
  function inkMountain(c, pts, color, blur, alpha) {
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.filter = 'blur(' + (blur || 0) + 'px)';
    c.fillStyle = color; T.smoothPath(c, pts, true, 0.35); c.fill(); c.restore();
  }
  function pineTree(c, x, y, k, col, seed, lean) {
    c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round';
    const R = T.rng(seed);
    // 树干
    c.lineWidth = 12; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-8 * lean, -70, 16 * lean, -130, -6 * lean, -212); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(-2, -40); c.bezierCurveTo(-10 * lean, -100, 12 * lean, -150, 2 * lean, -212); c.stroke();
    // 枝与松针团
    const branches = [[-50, -150, 1], [56, -176, -1], [-66, -204, 1], [40, -228, -1], [-12, -246, 0], [72, -128, -1]];
    for (const [bx, by, dir] of branches) {
      c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(0, by + 36); c.quadraticCurveTo(bx * 0.45, by + 16, bx, by); c.stroke();
      for (let j = 0; j < 3; j++) {
        const cx = bx + dir * (j - 1) * 22, cy = by - 8 - (j % 2) * 10, rr = 24 + R() * 9;
        c.fillStyle = col; c.globalAlpha = 0.86;
        for (let q = 0; q < 18; q++) {
          const a = Math.PI + (q / 17) * Math.PI, len = rr * (0.75 + R() * 0.35);
          c.lineWidth = 2.2; c.beginPath(); c.moveTo(cx, cy + 6); c.lineTo(cx + Math.cos(a) * len, cy + 6 + Math.sin(a) * len * 0.62); c.stroke();
        }
        c.globalAlpha = 1;
      }
    }
    c.restore();
  }
  function pavilion(c, x, y, k, col) {
    c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
    // 上层屋顶
    c.beginPath(); c.moveTo(-58, -30); c.quadraticCurveTo(-20, -26, 0, -66); c.quadraticCurveTo(20, -26, 58, -30); c.stroke();
    c.beginPath(); c.moveTo(-46, -34); c.lineTo(46, -34); c.stroke();
    // 柱
    c.lineWidth = 4; for (const px of [-30, 30]) { c.beginPath(); c.moveTo(px, -34); c.lineTo(px, -6); c.stroke(); }
    // 下层屋顶
    c.lineWidth = 5; c.beginPath(); c.moveTo(-76, 2); c.quadraticCurveTo(-28, 4, 0, -22); c.quadraticCurveTo(28, 4, 76, 2); c.stroke();
    c.lineWidth = 4; for (const px of [-40, 0, 40]) { c.beginPath(); c.moveTo(px, 0); c.lineTo(px, 30); c.stroke(); }
    c.fillStyle = 'rgba(60,68,66,.25)'; c.fillRect(-42, 2, 84, 28);
    c.restore();
  }

  T.reg({
    id: 'song', zh: '宋代山水', en: 'SONG LANDSCAPE', era: '约公元 1100 年',
    accent: '#3d4a44', swatch: '#9aa89c',
    init() {
      this.bg = T.staticLayer((c) => {
        const R = T.rng(0x50a6);
        // 绢本底色
        const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e9dfc8'); g.addColorStop(0.55, '#e3d6bb'); g.addColorStop(1, '#d6c5a4');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 90; i++) {
          const y = R() * H; c.strokeStyle = R() < 0.5 ? 'rgba(120,96,62,.07)' : 'rgba(255,250,235,.10)'; c.lineWidth = 0.7 + R();
          c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(400, y + (R() - 0.5) * 7, 900, y + (R() - 0.5) * 7, W, y + (R() - 0.5) * 5); c.stroke();
        }
        // 远山（淡墨）
        inkMountain(c, [[-60, 470], [70, 356], [170, 392], [286, 300], [382, 366], [486, 326], [584, 392], [690, 350], [760, 410], [760, 520], [-60, 520]], '#7f928f', 9, 0.26);
        inkMountain(c, [[300, 500], [430, 404], [520, 438], [628, 350], [720, 414], [816, 376], [900, 454], [900, 540], [300, 540]], '#5d7373', 7, 0.34);
        // 主峰（右）
        inkMountain(c, [[746, 548], [812, 440], [864, 400], [910, 306], [954, 246], [1002, 288], [1042, 204], [1092, 260], [1130, 340], [1180, 376], [1240, 462], [1300, 548]], '#4c605f', 3, 0.76);
        inkMountain(c, [[900, 520], [978, 402], [1030, 380], [1088, 448], [1162, 474], [1230, 540], [1230, 580], [880, 580]], '#3e5150', 2, 0.72);
        // 近处山石
        inkMountain(c, [[960, 640], [1024, 560], [1096, 530], [1152, 552], [1220, 540], [1290, 576], [1290, 680], [940, 680]], '#3c4a46', 1, 0.88);
        // 山体皴法
        c.save(); c.strokeStyle = 'rgba(38,52,50,.36)'; c.lineCap = 'round';
        for (let i = 0; i < 170; i++) {
          const x = 820 + R() * 450, y = 250 + R() * 310;
          if (!T.inPoly(x, y, [[748, 548], [812, 440], [864, 400], [910, 306], [954, 246], [1002, 288], [1042, 204], [1092, 260], [1130, 340], [1180, 376], [1240, 462], [1300, 548]])) continue;
          c.lineWidth = 1 + R() * 2.2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 6 - R() * 8, y + 14 + R() * 10, x - 14 - R() * 14, y + 26 + R() * 16); c.stroke();
        }
        c.restore();
        // 山的受光面
        c.save(); c.globalCompositeOperation = 'soft-light';
        const sg = c.createLinearGradient(880, 220, 1040, 520); sg.addColorStop(0, 'rgba(245,236,210,.55)'); sg.addColorStop(1, 'rgba(245,236,210,0)');
        c.fillStyle = sg; T.smoothPath(c, [[900, 500], [950, 280], [1000, 296], [1030, 420], [1000, 530]], true, 0.4); c.fill(); c.restore();
        // 瀑布
        c.save(); c.strokeStyle = 'rgba(245,240,224,.9)'; c.lineWidth = 7; c.lineCap = 'round';
        c.beginPath(); c.moveTo(868, 408); c.bezierCurveTo(858, 448, 874, 478, 862, 520); c.stroke();
        c.strokeStyle = 'rgba(245,240,224,.45)'; c.lineWidth = 14; c.beginPath(); c.moveTo(868, 408); c.bezierCurveTo(858, 448, 874, 478, 862, 520); c.stroke(); c.restore();
        // 亭子
        pavilion(c, 1132, 444, 0.86, '#2f3d3a');
        // 云雾（留白）
        for (const m of [[0, 396, 760, 62], [560, 500, 690, 54], [250, 352, 360, 36]]) {
          const mg = c.createLinearGradient(0, m[1], 0, m[1] + m[3]); mg.addColorStop(0, 'rgba(233,223,203,0)'); mg.addColorStop(0.45, 'rgba(238,229,211,.9)'); mg.addColorStop(1, 'rgba(233,223,203,0)');
          c.fillStyle = mg; c.fillRect(m[0], m[1], m[2], m[3]);
        }
        // 水面
        const wg = c.createLinearGradient(0, 548, 0, 720); wg.addColorStop(0, 'rgba(214,207,188,.2)'); wg.addColorStop(1, 'rgba(180,186,174,.55)');
        c.fillStyle = wg; c.fillRect(0, 548, W, 172);
        c.strokeStyle = 'rgba(60,74,72,.28)'; c.lineWidth = 1.6;
        for (let j = 0; j < 18; j++) { const y = 560 + j * 9; c.beginPath(); for (let x = 40 + (j % 3) * 60; x < 1240; x += 48) { if (Math.abs(x - 505) < 170) continue; c.moveTo(x, y); c.lineTo(x + 26 + (j % 4) * 6, y); } c.stroke(); }
        // 小舟
        c.save(); c.translate(812, 602); c.strokeStyle = '#2f3a37'; c.fillStyle = '#2f3a37'; c.lineWidth = 3.4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(0, 12, 36, -2); c.stroke();
        c.beginPath(); c.moveTo(-6, -2); c.lineTo(-6, -22); c.lineTo(14, -12); c.lineTo(-6, -8); c.stroke();
        c.beginPath(); c.arc(16, -6, 4, 0, T.PI2); c.fill(); c.beginPath(); c.moveTo(16, -2); c.lineTo(26, 8); c.stroke(); c.restore();
        // 松树
        pineTree(c, 1046, 656, 1.18, '#2c3b37', 3001, 1);
        pineTree(c, 1188, 664, 1.42, '#25332f', 3002, -1);
        pineTree(c, 92, 682, 1.15, '#33433f', 3003, 1);
        // 芦苇
        for (let i = 0; i < 12; i++) { const x = 150 + i * 11 + R() * 9, hgt = 50 + R() * 50; c.strokeStyle = 'rgba(54,68,62,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 690); c.quadraticCurveTo(x + 8, 690 - hgt * 0.6, x + 24 + R() * 14, 690 - hgt); c.stroke(); }
        // 题诗与印
        const poem1 = '行到水穷处', poem2 = '坐看云起时';
        for (let i = 0; i < poem1.length; i++) T.text(c, poem1[i], 1224, 150 + i * 34, { font: T.fonts.brush, size: 30, color: 'rgba(36,38,34,.86)', align: 'center', baseline: 'middle' });
        for (let i = 0; i < poem2.length; i++) T.text(c, poem2[i], 1184, 186 + i * 30, { font: T.fonts.brush, size: 25, color: 'rgba(36,38,34,.76)', align: 'center', baseline: 'middle' });
        c.fillStyle = '#b03526'; T.rr(c, 1212, 324, 24, 24, 3); c.fill(); T.text(c, '鹈', 1224, 337, { font: T.fonts.cjkSerif, weight: '700', size: 16, color: '#f4e8d2', align: 'center', baseline: 'middle' });
        T.grain(c, W, H, 22, 1900, 0.09, '#fff8e8', '#5a4225', 1.8);
        T.vignette(c, W, H, 0.24, '#4b3517');
      });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      // 流动的雾
      for (let i = 0; i < 3; i++) {
        const mx = ((t * (10 + i * 4) + i * 420) % 1700) - 200, my = 380 + i * 64;
        const mg = c.createRadialGradient(mx, my, 0, mx, my, 250); mg.addColorStop(0, 'rgba(238,230,213,.5)'); mg.addColorStop(0.5, 'rgba(238,230,213,.22)'); mg.addColorStop(1, 'rgba(238,230,213,0)');
        c.save(); c.translate(mx, my); c.scale(1, 0.28); c.translate(-mx, -my); c.fillStyle = mg; c.fillRect(mx - 260, my - 260, 520, 520); c.restore();
      }
      // 水面亮纹
      for (let i = 0; i < 16; i++) {
        const x = 690 + ((i * 61 + t * 22) % 560), y = 618 + (i * 7) % 86;
        c.strokeStyle = 'rgba(248,244,230,.42)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 34 + (i % 3) * 14, y); c.stroke();
      }
      // 飞雁
      for (let i = 0; i < 5; i++) {
        const gx = 690 + i * 24 + u * 26 + Math.sin(t * 1.2 + i) * 5, gy = 152 + (i % 2 ? 12 : 0) - i * 6;
        c.strokeStyle = 'rgba(40,48,46,.72)'; c.lineWidth = 2.2; c.lineCap = 'round';
        const f = Math.sin(t * 8 + i) * 4; c.beginPath(); c.moveTo(gx - 9, gy - f); c.quadraticCurveTo(gx - 3, gy - 2, gx, gy); c.quadraticCurveTo(gx + 3, gy - 2, gx + 9, gy - f); c.stroke();
      }
      c.fillStyle = 'rgba(60,64,58,.16)'; c.beginPath(); c.ellipse(R.x + 4, R.y + 6, 186, 12, 0, 0, T.PI2); c.fill();

      const pal = {
        body: '#f5f0e2', bodyShade: 'rgba(74,86,82,.10)', outline: '#3a3c37',
        bill: '#d8b36c', billTip: '#a37b40', pouch: '#e6cd96', pouchFold: '#8e7952', pouchHi: 'rgba(255,252,240,.45)',
        wingTip: '#6e716c', wingLine: 'rgba(40,42,39,.55)', wingInner: '#969892',
        scarf: '#a94d35', scarfDark: '#7c3524', scarfBand: '#a94d35',
        leg: '#c78540', legFar: '#986634', foot: '#c78540', footFar: '#986634',
        frame: '#454944', frameHead: '#2e322f', fork: '#454944', fender: null,
        tire: '#2d2f2c', rim: '#9a9c95', spoke: 'rgba(44,46,43,.5)', hub: '#3b3d3a', crank: '#3b3d3a', pedal: '#2d2f2c',
        saddle: '#4a3a2a', handlebar: '#333633', basket: '#b4a17c', basketDark: '#7b6b4e', basketHi: '#d3c4a0',
        fish: '#8fa2a5', fishDark: '#5b6e70', fishBelly: '#efe9d9', eye: '#262724', eyeHi: '#fffdf4',
      };
      T.Rig.paint(c, R, pal, { lw: 1.9 });
      // 淡墨扫过的几笔
      c.save(); c.globalAlpha = 0.26; T.smoothPath(c, R.body, true, 0.45); c.fillStyle = '#5c6a64'; c.fill(); c.restore();
      // 松烟般的干笔
      T.addBrush(R.body, 'rgba(42,44,41,.72)', 0.74, '2B', true);
      T.addBrush(R.wing, 'rgba(42,44,41,.62)', 0.6, '2B', true);
      T.addBrush(R.neck, 'rgba(42,44,41,.65)', 0.58, '2B', true);
      T.addBrush(R.pouch, 'rgba(68,58,42,.62)', 0.62, '2B', true);
      T.addBrush(R.wingFeathers[0], 'rgba(42,44,41,.5)', 0.45, 'HB', false);
      T.addBrush(R.scarfTails[1], 'rgba(130,56,36,.65)', 0.6, 'pastel', true);
      // 山石与树梢的干笔
      T.addBrush([[842, 478], [880, 420], [912, 332]], 'rgba(36,48,46,.5)', 0.62, '2B', false);
      T.addBrush([[1092, 280], [1126, 352], [1168, 392]], 'rgba(36,48,46,.42)', 0.55, 'HB', false);
      T.addBrush([[1162, 520], [1176, 462], [1166, 404]], 'rgba(30,42,38,.55)', 0.66, '2B', false);
      // 地面几笔水纹
      T.addBrush([[330, 610], [420, 612], [520, 608], [630, 612], [690, 608]], 'rgba(48,62,58,.46)', 0.6, 'HB', false, true);
      T.addBrush([[740, 630], [830, 628], [920, 632]], 'rgba(48,62,58,.4)', 0.55, 'HB', false, true);
    },
  });

  // =====================================================================
  // 08 文艺复兴手稿
  // =====================================================================
  function hatch(c, x, y, w, h, angle, gap, color, lw, clipPts) {
    c.save(); if (clipPts) { T.smoothPath(c, clipPts, true, 0.4); c.clip(); }
    c.strokeStyle = color; c.lineWidth = lw || 1.2; c.lineCap = 'round';
    const diag = Math.hypot(w, h), cx = x + w / 2, cy = y + h / 2;
    c.translate(cx, cy); c.rotate(angle);
    for (let yy = -diag / 2; yy <= diag / 2; yy += gap) { c.beginPath(); c.moveTo(-diag / 2, yy); c.lineTo(diag / 2, yy + (gap * 0.12)); c.stroke(); }
    c.restore();
  }
  function ornithopter(c, x, y, k, col) {
    c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = col; c.fillStyle = 'rgba(90,58,34,.08)'; c.lineWidth = 2.6; c.lineCap = 'round'; c.lineJoin = 'round';
    // 主桅
    c.beginPath(); c.moveTo(0, 30); c.lineTo(0, -170); c.stroke();
    // 大翼
    for (const dir of [-1, 1]) {
      c.save(); c.scale(dir, 1);
      c.beginPath(); c.moveTo(0, -150); c.quadraticCurveTo(70, -160, 152, -104); c.quadraticCurveTo(92, -88, 46, -74); c.quadraticCurveTo(22, -66, 0, -56); c.stroke();
      for (let i = 1; i <= 4; i++) { c.lineWidth = i === 1 ? 2.2 : 1.5; c.beginPath(); c.moveTo(0, -56 - i * 4); c.quadraticCurveTo(30 + i * 24, -72 - i * 4, 46 + i * 24, -74 - i * 9); c.stroke(); }
      c.lineWidth = 2; c.beginPath(); c.moveTo(0, -150); c.lineTo(110, -92); c.stroke();
      c.restore();
    }
    // 螺旋和尾舵
    c.lineWidth = 2.2; c.beginPath(); c.ellipse(0, -186, 32, 10, 0, 0, T.PI2); c.stroke(); c.beginPath(); c.moveTo(0, -176); c.lineTo(0, -168); c.stroke();
    c.beginPath(); c.moveTo(0, -36); c.quadraticCurveTo(34, -10, 48, 28); c.moveTo(0, -36); c.quadraticCurveTo(-34, -10, -48, 28); c.stroke();
    c.beginPath(); c.moveTo(-3, 30); c.lineTo(3, 30); c.lineTo(0, 56); c.closePath(); c.stroke();
    c.restore();
  }

  T.reg({
    id: 'codex', zh: '文艺复兴手稿', en: 'RENAISSANCE CODEX', era: '约公元 1490 年',
    accent: '#7a4a25', swatch: '#c9a675',
    init() {
      this.bg = T.staticLayer((c) => {
        const R = T.rng(0xc0de);
        const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#e0cba5'); g.addColorStop(0.5, '#d8c198'); g.addColorStop(1, '#c8ac7e');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        // 羊皮纸污渍
        for (let i = 0; i < 50; i++) {
          const x = R() * W, y = R() * H, rr = 24 + R() * 170; const rg = c.createRadialGradient(x, y, 0, x, y, rr);
          rg.addColorStop(0, R() < 0.55 ? 'rgba(110,74,40,.14)' : 'rgba(250,238,212,.22)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = rg; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        }
        for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(96,62,32,' + (0.08 + R() * 0.16) + ')'; c.beginPath(); c.arc(R() * W, R() * H, 1 + R() * 3.6, 0, T.PI2); c.fill(); }
        const ink = 'rgba(86,55,30,.58)', inkLight = 'rgba(86,55,30,.28)', san = 'rgba(160,76,42,.55)';
        // 圆与方：维特鲁威式的几何
        const cx = 505, cy = 396, rr = 262;
        c.strokeStyle = inkLight; c.lineWidth = 2.5; c.beginPath(); c.arc(cx, cy, rr, 0, T.PI2); c.stroke();
        c.strokeStyle = 'rgba(86,55,30,.42)'; c.lineWidth = 2.4; c.strokeRect(cx - 218, cy - 218, 436, 436);
        c.strokeStyle = inkLight; c.lineWidth = 1.8; c.beginPath(); c.arc(cx, cy, rr - 22, 0, T.PI2); c.stroke();
        // 放射线
        for (let i = 0; i < 16; i++) {
          const a = i / 16 * T.PI2 + Math.PI / 16; c.strokeStyle = 'rgba(86,55,30,.22)'; c.lineWidth = 1.5;
          c.setLineDash(i % 2 ? [7, 7] : []); c.beginPath(); c.moveTo(cx + Math.cos(a) * 140, cy + Math.sin(a) * 140); c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); c.stroke();
        }
        c.setLineDash([]);
        // 对角线
        c.strokeStyle = 'rgba(86,55,30,.25)'; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(cx - 218, cy - 218); c.lineTo(cx + 218, cy + 218); c.moveTo(cx + 218, cy - 218); c.lineTo(cx - 218, cy + 218); c.stroke();
        // 右上：飞行器手稿
        ornithopter(c, 1010, 250, 0.92, ink);
        // 右中：透视网格
        const vx = 962, vy = 358;
        c.strokeStyle = 'rgba(86,55,30,.36)'; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(770, vy); c.lineTo(1260, vy); c.stroke();
        for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(vx + i * 30, vy); c.lineTo(vx + i * 150, 620); c.stroke(); }
        for (let i = 1; i <= 6; i++) { const y = vy + (620 - vy) * Math.pow(i / 6, 1.6); c.beginPath(); c.moveTo(760, y); c.lineTo(1260, y); c.stroke(); }
        // 透视拱门
        c.strokeStyle = 'rgba(86,55,30,.5)'; c.lineWidth = 2.2;
        for (let i = 0; i < 3; i++) { const yy = 430 + i * 52, hw = 120 - i * 28, hh = 96 - i * 20; c.beginPath(); c.moveTo(vx - hw, yy + hh); c.lineTo(vx - hw, yy); c.arc(vx, yy, hw, Math.PI, 0); c.lineTo(vx + hw, yy + hh); c.stroke(); }
        // 阴影排线
        hatch(c, 1000, 380, 160, 90, 0.9, 8, 'rgba(86,55,30,.28)', 1.3);
        hatch(c, 1100, 540, 100, 60, 0.9, 7, 'rgba(86,55,30,.24)', 1.2);
        // 圆规弧与尺寸标注
        c.strokeStyle = san; c.lineWidth = 2.2; c.beginPath(); c.arc(cx, cy, rr + 22, -1.2, -0.2); c.stroke();
        c.beginPath(); c.moveTo(cx + Math.cos(-1.2) * (rr + 22), cy + Math.sin(-1.2) * (rr + 22)); c.lineTo(cx + Math.cos(-1.2) * (rr + 40), cy + Math.sin(-1.2) * (rr + 40)); c.stroke();
        c.beginPath(); c.moveTo(cx + Math.cos(-0.2) * (rr + 22), cy + Math.sin(-0.2) * (rr + 22)); c.lineTo(cx + Math.cos(-0.2) * (rr + 40), cy + Math.sin(-0.2) * (rr + 40)); c.stroke();
        // 小几何图
        const sm = [[150, 180], [228, 180], [150, 258], [228, 258]].map((p) => [p[0] - 60, p[1] + 60]);
        c.strokeStyle = ink; c.lineWidth = 2;
        c.beginPath(); c.moveTo(sm[0][0], sm[0][1] + 26); c.lineTo(sm[1][0] + 22, sm[1][1] + 26); c.lineTo(sm[2][0] + 44, sm[2][1] + 2); c.closePath(); c.stroke();
        c.beginPath(); c.arc(sm[0][0] + 30, sm[0][1] + 34, 38, 0, T.PI2); c.stroke();
        // 镜像手写体
        c.save(); c.translate(1236, 586); c.scale(-1, 1); c.fillStyle = 'rgba(72,44,24,.72)';
        c.font = 'italic 21px Georgia, "Times New Roman", serif'; c.rotate(0);
        const lines = [
          'Del moto e del peso della penna,',
          'il pellicano che cavalca la ruota',
          'e del tempo che misura il vento.',
          'Venti quadri, una sola figura bianca:',
          'nulla e disegnato a mano, tutto e codice.',
        ];
        lines.forEach((ln, i) => c.fillText(ln, 0, i * 29));
        c.restore();
        c.save(); c.translate(214, 520); c.scale(-1, 1); c.rotate(-0.08); c.fillStyle = 'rgba(72,44,24,.64)'; c.font = 'italic 19px Georgia, serif';
        ['La rota gira col tempo;', 'la penna segue il becco.', "L'acqua e il vento", 'sono soltanto numeri.'].forEach((ln, i) => c.fillText(ln, 0, i * 28));
        c.restore();
        // 墨水飞溅和小标记
        for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(84,52,28,' + (0.12 + R() * 0.3) + ')'; c.beginPath(); c.arc(60 + R() * 1160, 60 + R() * 600, 0.8 + R() * 2.6, 0, T.PI2); c.fill(); }
        T.vignette(c, W, H, 0.32, '#4b3116');
      });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      // 圆规的铅笔：绕几何中心转
      const cx = 505, cy = 396, rr = 262, a = -1.5 + t * 0.9;
      c.save(); c.strokeStyle = 'rgba(120,64,32,.7)'; c.lineWidth = 2.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); c.stroke();
      c.beginPath(); c.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 5, 0, T.PI2); c.stroke();
      c.strokeStyle = 'rgba(120,64,32,.45)'; c.lineWidth = 1.8; c.beginPath(); c.arc(cx, cy, rr, a - 0.55, a); c.stroke();
      c.restore();
      c.fillStyle = 'rgba(70,46,26,.2)'; c.beginPath(); c.ellipse(R.x + 4, R.y + 6, 186, 13, 0, 0, T.PI2); c.fill();

      const pal = {
        body: 'rgba(244,236,218,.88)', bodyShade: 'rgba(112,80,48,.18)', outline: '#58371f',
        bill: 'rgba(208,168,100,.62)', billTip: 'rgba(164,86,46,.72)', pouch: 'rgba(224,194,134,.5)', pouchFold: '#7c4c27', pouchHi: 'rgba(255,250,236,.5)',
        wingTip: 'rgba(98,64,38,.26)', wingLine: 'rgba(88,55,31,.72)', wingInner: 'rgba(150,112,72,.3)',
        scarf: 'rgba(172,74,42,.72)', scarfDark: 'rgba(136,58,34,.62)', scarfBand: 'rgba(172,74,42,.6)',
        leg: 'rgba(190,116,56,.72)', legFar: 'rgba(140,86,46,.66)', foot: 'rgba(190,116,56,.72)', footFar: 'rgba(140,86,46,.66)',
        frame: '#58371f', frameHead: '#402715', fork: '#58371f', fender: null,
        tire: '#48301c', rim: 'rgba(112,78,46,.62)', spoke: 'rgba(88,55,31,.62)', hub: '#58371f', crank: '#58371f', pedal: '#402715',
        saddle: 'rgba(108,74,44,.58)', handlebar: '#58371f', basket: 'rgba(190,152,98,.46)', basketDark: '#6d4728', basketHi: '#dbc49c',
        fish: 'rgba(136,148,138,.6)', fishDark: 'rgba(72,88,82,.7)', fishBelly: 'rgba(240,232,210,.6)', eye: '#48301c', eyeHi: '#fbf2de',
      };
      T.Rig.paint(c, R, pal, { lw: 2.3 });
      // 交叉排线（把形体压暗）
      hatch(c, R.wingTip[2][0], R.wingTip[2][1], 84, 86, -0.72, 6.5, 'rgba(76,48,26,.5)', 1.25, R.wingTip);
      hatch(c, R.bodyC[0] - 62, R.bodyC[1] + 4, 128, 48, 0.62, 8, 'rgba(86,56,30,.32)', 1.1, R.body);
      c.save(); T.smoothPath(c, R.pouch, true, 0.4); c.clip(); hatch(c, R.bodyC[0] + 70, R.bodyC[1] - 50, 170, 84, -0.9, 9, 'rgba(120,70,36,.34)', 1.1); c.restore();
      hatch(c, R.headC[0] - 26, R.headC[1] - 22, 52, 44, 0.7, 8, 'rgba(86,56,30,.24)', 1, R.head);
      // 眼睛上方一道重描
      c.strokeStyle = '#3e2715'; c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath(); c.arc(R.eye[0], R.eye[1], R.eyeR * 2.4, -2.4, -0.5); c.stroke();
      // p5.brush 的速写线
      T.addBrush(R.body, 'rgba(74,46,26,.72)', 0.72, 'HB', true);
      T.addBrush(R.wing, 'rgba(74,46,26,.62)', 0.56, '2B', true);
      T.addBrush(R.pouch, 'rgba(74,46,26,.65)', 0.6, '2B', true);
      T.addBrush(R.neck, 'rgba(74,46,26,.62)', 0.55, 'HB', true);
      T.addBrush([[262, 250], [300, 178], [362, 130], [438, 112]], 'rgba(86,55,30,.36)', 0.5, 'HB', false, true);
      T.addBrush([[880, 122], [960, 96], [1050, 104], [1146, 96]], 'rgba(86,55,30,.4)', 0.5, 'HB', false, true);
      T.addBrush([[240, 430], [282, 420], [320, 432]], 'rgba(86,55,30,.4)', 0.48, '2B', false, true);
      T.addBrush(R.scarfTails[1], 'rgba(150,64,36,.65)', 0.58, 'pastel', true);
      // 飘动的纸屑 / 金粉
      for (let i = 0; i < 18; i++) {
        const x = T.mod(i * 211 + t * 10, W), y = 80 + T.mod(i * 131 + t * (3 + (i % 4)), 560);
        c.fillStyle = 'rgba(255,244,214,' + (0.22 + (i % 3) * 0.08) + ')'; c.beginPath(); c.arc(x, y, 1 + (i % 3) * 0.7, 0, T.PI2); c.fill();
      }
    },
  });

  // =====================================================================
  // 09 浮世绘
  // =====================================================================
  function foamClaw(c, x, y, len, dir, spread, col, outline, lw) {
    c.save(); c.translate(x, y); c.rotate(dir);
    c.fillStyle = col; c.strokeStyle = outline; c.lineWidth = lw;
    const pts = [[0, 0], [len * 0.35, spread * 0.3], [len * 0.72, spread * 0.42], [len, spread * 0.1], [len * 0.86, spread * 0.62], [len * 0.5, spread * 0.82], [len * 0.16, spread * 0.62], [-len * 0.06, spread * 0.28]];
    T.smoothPath(c, pts, true, 0.45); c.fill(); c.stroke();
    c.restore();
  }
  function bigWave(c, t) {
    const bob = Math.sin(t * 2.2) * 4;
    c.save(); c.translate(0, bob);
    const ink = '#172c40';
    // 主浪体
    c.fillStyle = '#1f4c75';
    c.beginPath(); c.moveTo(806, 604); c.bezierCurveTo(826, 500, 866, 392, 934, 312); c.bezierCurveTo(982, 256, 1048, 222, 1118, 236);
    c.bezierCurveTo(1182, 248, 1232, 312, 1266, 420); c.lineTo(1270, 604); c.closePath(); c.fill();
    // 中蓝过渡
    c.fillStyle = '#3a76a3';
    c.beginPath(); c.moveTo(838, 604); c.bezierCurveTo(858, 520, 902, 420, 964, 344); c.bezierCurveTo(1010, 290, 1062, 266, 1110, 276);
    c.bezierCurveTo(1140, 284, 1150, 320, 1128, 350); c.bezierCurveTo(1080, 396, 1010, 440, 984, 520); c.bezierCurveTo(972, 556, 976, 584, 990, 604); c.closePath(); c.fill();
    // 浅蓝条纹
    c.strokeStyle = '#7fb0c9'; c.lineWidth = 6; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(870 + i * 24, 588 - i * 8); c.bezierCurveTo(898 + i * 22, 500 - i * 14, 946 + i * 16, 410 - i * 10, 1010 + i * 8, 330 - i * 6); c.stroke(); }
    c.strokeStyle = ink; c.lineWidth = 4.6;
    c.beginPath(); c.moveTo(806, 604); c.bezierCurveTo(826, 500, 866, 392, 934, 312); c.bezierCurveTo(982, 256, 1048, 222, 1118, 236); c.bezierCurveTo(1182, 248, 1232, 312, 1266, 420); c.stroke();
    // 浪尖卷下来的白色泡沫：先沿着浪脊压一条泡沫带，再挂下几根卷曲的浪爪
    c.fillStyle = '#f3ecd8'; c.strokeStyle = ink; c.lineWidth = 4;
    const crest = [[1106, 226], [1074, 236], [1042, 256], [1010, 288], [982, 328], [960, 376], [946, 428], [938, 474]];
    const top = [], bot = [];
    for (let i = 0; i < crest.length; i++) {
      const p = crest[i], a = crest[Math.max(0, i - 1)], b = crest[Math.min(crest.length - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const nx = -ty, ny = tx; // 指向浪体里侧（左下）
      const wob = Math.sin(t * 3.1 + i * 0.8) * 5;
      top.push([p[0] - nx * (24 + wob * 0.4), p[1] - ny * (24 + wob * 0.4)]);
      bot.push([p[0] + nx * (18 + wob), p[1] + ny * (18 + wob)]);
    }
    c.beginPath(); T.smoothPath(c, top, false, 0.45); // 仅用来热身
    c.beginPath(); c.moveTo(top[0][0], top[0][1]);
    for (let i = 1; i < top.length; i++) c.lineTo(top[i][0], top[i][1]);
    for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]);
    c.closePath(); c.fill(); c.stroke();
    for (let i = 1; i <= 5; i++) {
      const p = bot[i], nxt = bot[Math.min(bot.length - 1, i + 1)];
      const ang = Math.atan2(nxt[1] - p[1], nxt[0] - p[0]);
      const open = (i - 2.4) * 0.10 + Math.sin(t * 3.4 + i * 0.7) * 0.08;
      foamClaw(c, p[0] + 2, p[1] + 2, 64 - i * 5, ang + 0.34 + open, 25, '#f3ecd8', ink, 3.4);
    }
    // 浪尖卷头的泡沫团
    T.smoothPath(c, [[1088, 226], [1118, 212], [1154, 220], [1180, 246], [1196, 284], [1172, 262], [1146, 262], [1142, 292], [1118, 264], [1094, 270], [1090, 246]], true, 0.45); c.fill(); c.stroke();
    // 飞沫：少而大，像被浪甩出去的碎浪花
    for (let i = 0; i < 12; i++) {
      const q = (i * 0.618) % 1, x = 1004 + q * 170 + Math.sin(t * 1.8 + i) * 14, y = 190 + (i * 37 % 140) - Math.sin(t * 2.4 + i) * 8;
      c.fillStyle = '#f3ecd8'; c.strokeStyle = ink; c.lineWidth = 2.8;
      const s2 = 5 + (i % 3) * 2.4; c.beginPath(); c.moveTo(x - s2, y); c.quadraticCurveTo(x, y - s2 * 1.3, x + s2, y - s2 * 0.2); c.quadraticCurveTo(x + 2, y + s2 * 0.8, x - s2, y); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
    // 返回浪尖位置给 p5.brush 勾线
    return bob;
  }
  function ukiyoTitle(c) {
    const ink = '#172c40';
    c.save();
    c.fillStyle = '#f3ead6'; c.strokeStyle = ink; c.lineWidth = 2.8; c.fillRect(1184, 196, 52, 186); c.strokeRect(1184, 196, 52, 186);
    c.fillStyle = '#c9432c'; c.fillRect(1184, 196, 52, 32);
    T.text(c, '名所', 1210, 220, { font: T.fonts.cjkSerif, weight: '700', size: 20, color: '#f3ead6', align: 'center', baseline: 'middle' });
    const title = '白鹈鹕浪中行';
    for (let i = 0; i < title.length; i++) T.text(c, title[i], 1210, 250 + i * 21, { font: T.fonts.cjkSerif, weight: '700', size: 20, color: ink, align: 'center', baseline: 'middle' });
    c.fillStyle = '#c9432c'; c.fillRect(1199, 392, 24, 24); T.text(c, '画', 1211, 405, { font: T.fonts.cjkSerif, weight: '700', size: 15, color: '#f3ead6', align: 'center', baseline: 'middle' });
    c.restore();
  }
  function ukiyoGround(c, t) {
    // 鹈鹕骑过的浪脊
    const ink = '#172c40';
    function layer(yBase, amp, ph, col, shade, step) {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W; x += 16) c.lineTo(x, yBase + Math.sin(x * 0.011 + ph) * amp + Math.sin(x * 0.027 + ph * 1.7) * amp * 0.35);
      c.lineTo(W, H); c.closePath(); c.fill();
      c.strokeStyle = shade; c.lineWidth = 3.6; c.beginPath();
      for (let x = 0; x <= W; x += 16) { const y = yBase + Math.sin(x * 0.011 + ph) * amp + Math.sin(x * 0.027 + ph * 1.7) * amp * 0.35; if (x === 0) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke();
    }
    layer(600, 7, 0.4 + t * 0.9, '#1f4c75', ink);
    layer(624, 9, 1.8 + t * 0.8, '#2e6896', ink);
    layer(656, 10, 3.0 + t * 0.7, '#4b8bb4', ink);
    layer(686, 8, 4.4 + t * 0.6, '#1f4c75', ink);
    // 泡沫卷
    for (let i = 0; i < 15; i++) {
      const x = 28 + i * 84 + Math.sin(i * 2.1) * 18, y = 600 + Math.sin(x * 0.011 + 0.4 + t * 0.9) * 7 + 2;
      const k = 0.55 + (i % 3) * 0.22;
      c.save(); c.translate(x, y); c.fillStyle = '#f3ecd8'; c.strokeStyle = ink; c.lineWidth = 2.8;
      c.beginPath(); c.moveTo(-22 * k, 2); c.bezierCurveTo(-16 * k, -16 * k, 10 * k, -18 * k, 16 * k, -2); c.bezierCurveTo(8 * k, -8 * k, -4 * k, -6 * k, -8 * k, 4); c.closePath(); c.fill(); c.stroke(); c.restore();
    }
  }

  T.reg({
    id: 'ukiyoe', zh: '浮世绘', en: 'UKIYO-E', era: '约 1831 年',
    accent: '#1f4e79', swatch: '#2a5d8a',
    init() {
      this.bg = T.staticLayer((c) => {
        const R = T.rng(0x0c1e);
        // 和纸底
        c.fillStyle = '#efe3c8'; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 120; i++) { c.strokeStyle = R() < 0.5 ? 'rgba(140,116,80,.07)' : 'rgba(255,250,235,.1)'; c.lineWidth = 0.7 + R(); c.beginPath(); c.moveTo(0, R() * H); c.lineTo(W, R() * H + (R() - 0.5) * 9); c.stroke(); }
        // 顶部蓝色晕染（ぼかし）
        for (let y = 0; y < 330; y++) {
          const k = Math.pow(1 - y / 330, 1.5);
          c.fillStyle = 'rgba(32,78,118,' + (k * 0.94) + ')'; c.fillRect(0, y, W, 1.2);
        }
        // 云带
        for (const cl of [[660, 250, 260, 20, '#f1e6ce'], [960, 320, 320, 22, '#f1e6ce'], [760, 200, 150, 14, '#e8b9a8'], [60, 230, 200, 16, '#f1e6ce']]) {
          c.fillStyle = cl[4]; T.rr(c, cl[0], cl[1], cl[2], cl[3], cl[3] / 2); c.fill();
          c.strokeStyle = 'rgba(23,44,64,.5)'; c.lineWidth = 2.2; T.rr(c, cl[0], cl[1], cl[2], cl[3], cl[3] / 2); c.stroke();
        }
        // 红日
        c.fillStyle = '#c9432c'; c.beginPath(); c.arc(1150, 132, 54, 0, T.PI2); c.fill();
        c.strokeStyle = '#172c40'; c.lineWidth = 3.2; c.beginPath(); c.arc(1150, 132, 54, 0, T.PI2); c.stroke();
        // 富士山
        const ink = '#172c40';
        c.fillStyle = '#5a7f9b'; c.beginPath(); c.moveTo(966, 522); c.quadraticCurveTo(1040, 430, 1108, 322); c.lineTo(1134, 322); c.quadraticCurveTo(1200, 434, 1272, 522); c.closePath(); c.fill();
        c.fillStyle = '#3e6382'; c.beginPath(); c.moveTo(1122, 322); c.quadraticCurveTo(1190, 434, 1272, 522); c.lineTo(1130, 522); c.quadraticCurveTo(1146, 430, 1122, 322); c.closePath(); c.fill();
        // 雪顶
        c.fillStyle = '#f3ecd8'; c.beginPath(); c.moveTo(1094, 344); c.lineTo(1108, 322); c.lineTo(1134, 322); c.lineTo(1150, 346); c.lineTo(1132, 338); c.lineTo(1122, 356); c.lineTo(1112, 338); c.lineTo(1104, 354); c.lineTo(1098, 336); c.closePath(); c.fill();
        c.strokeStyle = ink; c.lineWidth = 3.6; c.beginPath(); c.moveTo(966, 522); c.quadraticCurveTo(1040, 430, 1108, 322); c.lineTo(1134, 322); c.quadraticCurveTo(1200, 434, 1272, 522); c.stroke();
        c.beginPath(); c.moveTo(1094, 344); c.lineTo(1108, 322); c.lineTo(1134, 322); c.lineTo(1150, 346); c.lineTo(1132, 338); c.lineTo(1122, 356); c.lineTo(1112, 338); c.lineTo(1104, 354); c.lineTo(1098, 336); c.closePath(); c.stroke();
        // 山脚的雾带
        c.fillStyle = '#efe3c8'; T.rr(c, 944, 506, 340, 24, 12); c.fill();
        // 前景小岛/松
        c.fillStyle = '#2f5e55'; T.smoothPath(c, [[70, 640], [120, 598], [190, 588], [250, 610], [300, 640]], true, 0.4); c.fill();
        c.strokeStyle = ink; c.lineWidth = 3.4; T.smoothPath(c, [[60, 642], [120, 598], [190, 588], [250, 610], [310, 642]], false, 0.4); c.stroke();
        c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(176, 598); c.quadraticCurveTo(160, 540, 190, 490); c.stroke();
        for (let i = 0; i < 4; i++) { c.lineWidth = 3.4; c.beginPath(); c.moveTo(176 + i * 4, 562 - i * 14); c.quadraticCurveTo(130 + i * 8, 540 - i * 16, 100 + i * 10, 520 - i * 14); c.stroke(); c.beginPath(); c.moveTo(182 + i * 3, 554 - i * 14); c.quadraticCurveTo(224 + i * 4, 532 - i * 14, 248 + i * 2, 510 - i * 12); c.stroke(); }
        // 印章在左下
        c.fillStyle = '#c9432c'; c.fillRect(56, 606, 30, 30); T.text(c, '鹈', 71, 622, { font: T.fonts.cjkSerif, weight: '700', size: 20, color: '#f3ead6', align: 'center', baseline: 'middle' });
        T.grain(c, W, H, 9, 1400, 0.08, '#fff8e8', '#5a4225', 1.8);
        T.vignette(c, W, H, 0.18, '#3c2a12');
      });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      // 千鸟
      for (let i = 0; i < 6; i++) {
        const bx = 742 + i * 36 + u * 46 + Math.sin(t * 1.6 + i) * 7, by = 160 - i * 11 + Math.sin(t * 2.2 + i * 0.8) * 6;
        c.strokeStyle = '#172c40'; c.lineWidth = 3; c.lineCap = 'round';
        const f = Math.sin(t * 9 + i * 0.7) * 5; c.beginPath(); c.moveTo(bx - 11, by - f); c.quadraticCurveTo(bx - 4, by - 3, bx, by); c.quadraticCurveTo(bx + 4, by - 3, bx + 11, by - f); c.stroke();
      }
      const bob = bigWave(c, t);
      // 海面的浪
      ukiyoGround(c, t);
      ukiyoTitle(c);
      // 让单车的轮子压在浪脊上：地线不用画，浪本身就是路
      c.fillStyle = 'rgba(12,32,48,.22)'; c.beginPath(); c.ellipse(R.x + 4, R.y + 6, 178, 12, 0, 0, T.PI2); c.fill();

      const pal = {
        body: '#f5edd9', bodyShade: null, outline: '#1a1a19',
        bill: '#e3b34b', billTip: '#c14a2c', pouch: '#ecc978', pouchFold: '#b17a2c', pouchHi: 'rgba(255,250,230,.4)',
        wingTip: '#1f4e79', wingLine: 'rgba(243,235,216,.82)', wingInner: '#3d79a6',
        scarf: '#c9432c', scarfDark: '#9e3320', scarfBand: '#1f4e79',
        leg: '#e3b34b', legFar: '#b17a2c', foot: '#e3b34b', footFar: '#b17a2c',
        frame: '#274f70', frameHead: '#1b3550', fork: '#274f70', fender: '#c9432c',
        tire: '#1a1a19', rim: '#efe3c8', spoke: 'rgba(26,26,25,.72)', hub: '#c9432c', crank: '#1a1a19', pedal: '#1a1a19',
        saddle: '#6b3a24', handlebar: '#2b2a28', basket: '#c99a55', basketDark: '#7d5628', basketHi: '#ecd08f',
        fish: '#5c8fae', fishDark: '#2a4f6d', fishBelly: '#f4ecd8', eye: '#1a1a19', eyeHi: '#ffffff',
      };
      T.Rig.paint(c, R, pal, { lw: 3.4 });
      // 筒描：翅膀里再压几道奶油色线
      c.save(); T.smoothPath(c, R.wingTip, true, 0.35); c.clip();
      c.strokeStyle = 'rgba(243,235,216,.75)'; c.lineWidth = 2.2;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(R.bodyC[0] - 52 * R.s, R.bodyC[1] + 8 * R.s, (22 + i * 7) * R.s, -1.0, 0.5); c.stroke(); }
      c.restore();
      // 喙囊上的弧线
      c.strokeStyle = 'rgba(120,74,28,.55)'; c.lineWidth = 2;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(R.pouch[4][0] + 40 + i * 15, R.pouch[4][1] - 14 - i * 2, 32, 0.25, 1.25); c.stroke(); }
      // p5.brush 墨线：浪尖和泡沫
      const wy = 236 + bob;
      T.addBrush([[1116, wy], [1150, wy + 12], [1178, wy + 44], [1188, wy + 78]], 'rgba(23,44,64,.82)', 0.85, 'marker', false, true);
      T.addBrush([[976, 330 + bob], [1000, 300 + bob], [1034, 270 + bob]], 'rgba(23,44,64,.72)', 0.7, 'marker', false, true);
      T.addBrush([[1040, 258 + bob], [1062, 260 + Math.sin(t * 3) * 5 + bob], [1080, 286 + Math.sin(t * 3 + 0.8) * 6 + bob]], 'rgba(243,236,216,.9)', 0.9, 'marker', false, true);
      T.addBrush([[868, 560], [890, 492], [918, 430]], 'rgba(23,44,64,.6)', 0.7, 'marker', false, true);
      T.addBrush([[340, 596], [400, 590], [440, 596]], 'rgba(23,44,64,.75)', 0.8, 'marker', false, true);
      T.addBrush([[560, 596], [610, 592], [660, 598]], 'rgba(23,44,64,.75)', 0.8, 'marker', false, true);
    },
  });

  // =====================================================================
  // 10 印象派
  // =====================================================================
  function dab(c, x, y, len, wid, ang, col, alpha) {
    c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha = alpha == null ? 1 : alpha;
    c.fillStyle = col; T.rr(c, -len / 2, -wid / 2, len, wid, wid / 2); c.fill(); c.restore();
  }

  T.reg({
    id: 'impression', zh: '印象派', en: 'IMPRESSIONISM', era: '约 1874 年',
    accent: '#e07a3f', swatch: '#f0a05a',
    init() {
      const SKY = ['#f7dcc2', '#f2c9a8', '#d9d6e6', '#c6d8e8', '#f6e8c8', '#e9b7b5', '#b8cde0', '#fbefd6', '#f4b98e', '#d8c3de'];
      const WATER = ['#4f86ad', '#3f739c', '#6aa0bf', '#2f5f87', '#7aa8c2', '#5a7fa8', '#8c9fc9', '#3a6d94', '#a6c4d2'];
      const SUNR = ['#ff8a3a', '#ffb347', '#ffd166', '#ff6f61', '#ffc2a1', '#ffe3a3', '#f78fb3'];
      const GREEN = ['#7fae6a', '#5f9558', '#a5c77b', '#4e8255', '#c4d68f', '#6fa36a', '#8dbf8a'];
      const FLOWER = ['#f7a6c1', '#fff3e6', '#f6d16b', '#f28fb0', '#ffffff'];
      this.bg = T.staticLayer((c) => {
        const R = T.rng(0x1a97);
        // 天
        const g = c.createLinearGradient(0, 0, 0, 430); g.addColorStop(0, '#f2d3b3'); g.addColorStop(0.5, '#d3d9e4'); g.addColorStop(1, '#b9d2dd');
        c.fillStyle = g; c.fillRect(0, 0, W, 432);
        for (let i = 0; i < 760; i++) {
          const x = R() * W, y = R() * 420, len = 14 + R() * 30, wid = 4 + R() * 6;
          const col = SKY[Math.floor(R() * SKY.length)];
          dab(c, x, y, len, wid, (R() - 0.5) * 0.5, col, 0.45 + R() * 0.45);
        }
        // 太阳和光晕
        const sx = 944, sy = 168;
        for (let i = 0; i < 70; i++) { const a = R() * T.PI2, r = 38 + R() * 74; const col = SUNR[Math.floor(R() * SUNR.length)]; dab(c, sx + Math.cos(a) * r, sy + Math.sin(a) * r * 0.8, 18 + R() * 22, 6 + R() * 6, R() * T.PI2, col, 0.5 + R() * 0.35); }
        c.fillStyle = '#ff8438'; c.beginPath(); c.arc(sx, sy, 38, 0, T.PI2); c.fill();
        dab(c, sx - 8, sy - 6, 30, 12, -0.4, '#ffc24a', 0.8);
        // 远岸：树、桅杆、厂房
        for (let i = 0; i < 190; i++) {
          const x = R() * W, y = 300 + R() * 104, col = R() < 0.6 ? '#6b7ba6' : R() < 0.5 ? '#8b6f9a' : '#54718a';
          if (x > 760 && x < 1180 && R() < 0.55) continue;
          dab(c, x, y, 16 + R() * 26, 5 + R() * 7, (R() - 0.5) * 1.6, col, 0.35 + R() * 0.4);
        }
        // 远岸的桅杆与烟囱（用短竖笔）
        for (let i = 0; i < 14; i++) {
          const x = 100 + R() * 1000, hgt = 26 + R() * 48;
          for (let j = 0; j < hgt; j += 7) dab(c, x + (R() - 0.5) * 2, 420 - j, 5, 5, R() * 0.4, 'rgba(60,74,104,.7)', 0.7);
        }
        // 水
        const wg = c.createLinearGradient(0, 424, 0, H); wg.addColorStop(0, '#79a8c0'); wg.addColorStop(0.35, '#5486aa'); wg.addColorStop(1, '#2f5f87');
        c.fillStyle = wg; c.fillRect(0, 424, W, H - 424);
        for (let i = 0; i < 1150; i++) {
          const x = R() * W, y = 430 + Math.pow(R(), 0.85) * 286, len = 16 + R() * 34, wid = 4 + R() * 6.5;
          let col = WATER[Math.floor(R() * WATER.length)];
          if (Math.abs(x - 962) < 36 + (y - 430) * 0.24 && R() < 0.72) col = SUNR[Math.floor(R() * SUNR.length)];
          dab(c, x, y, len, wid, (R() - 0.5) * 0.3, col, 0.45 + R() * 0.45);
        }
        // 太阳在水里的倒影
        for (let i = 0; i < 90; i++) { const y = 436 + R() * 240, x = 962 + (R() - 0.5) * (34 + (y - 430) * 0.42); dab(c, x, y, 18 + R() * 26, 5 + R() * 6, (R() - 0.5) * 0.2, SUNR[Math.floor(R() * SUNR.length)], 0.6 + R() * 0.35); }
        // 睡莲和叶
        for (let k = 0; k < 46; k++) {
          const side = k % 2 === 0 ? 1 : 0;
          const x = side ? 760 + R() * 480 : 30 + R() * 290, y = 560 + R() * 140;
          if (Math.abs(x - 505) < 190 && y < 626) continue;
          for (let j = 0; j < 5; j++) dab(c, x + (R() - 0.5) * 44, y + (R() - 0.5) * 16, 24 + R() * 20, 9 + R() * 6, (R() - 0.5) * 0.5, GREEN[Math.floor(R() * GREEN.length)], 0.8);
          if (R() < 0.45) for (let j = 0; j < 5; j++) dab(c, x + (R() - 0.5) * 22, y - 4 + (R() - 0.5) * 12, 8 + R() * 6, 6 + R() * 4, R() * 3, FLOWER[Math.floor(R() * FLOWER.length)], 0.95);
        }
        // 右上垂下的柳枝
        for (let i = 0; i < 26; i++) {
          const x0 = 990 + i * 12 + (R() - 0.5) * 16, len = 70 + R() * 120;
          for (let j = 0; j < len; j += 9) {
            const t2 = j / len, x = x0 - t2 * 24 - Math.sin(t2 * 3) * 18, y = 6 + j;
            dab(c, x, y, 12 + R() * 10, 6 + R() * 4, 1.1 + (R() - 0.5) * 0.9, GREEN[Math.floor(R() * GREEN.length)], 0.8);
          }
        }
        for (let i = 0; i < 6; i++) { c.strokeStyle = 'rgba(80,76,54,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(1020 + i * 44, 0); c.quadraticCurveTo(1010 + i * 44, 40, 990 + i * 44, 76 + i * 8); c.stroke(); }
        T.vignette(c, W, H, 0.16, '#2a3550');
      });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      // 水面上跳动的亮笔触
      const Q = T.rng(880);
      for (let i = 0; i < 64; i++) {
        const x = Q() * W, y = 446 + Q() * 250, ph = Q() * 6.28, sp = 2 + Q() * 3;
        const a = Math.max(0, Math.sin(t * sp + ph));
        if (a < 0.2) continue;
        const col = Q() < 0.3 ? '#ffe1a6' : Q() < 0.5 ? '#f7a8b8' : '#cfe8f2';
        dab(c, x + Math.sin(t + i) * 8, y, 18 + (i % 5) * 4, 5, (Q() - 0.5) * 0.3, col, a * 0.55);
      }
      // 小船缓缓划过
      const bx = 742 + Math.sin(t * 0.5) * 12, by = 518 + Math.sin(t * 2.0) * 2.5;
      c.save(); c.translate(bx, by);
      for (let i = 0; i < 6; i++) dab(c, -34 + i * 12, 4 + Math.sin(i) * 2, 24, 8, 0.06, i % 2 ? '#2c4a72' : '#3f5f8a', 0.9);
      dab(c, 8, -10, 8, 26, 0.05, '#2c3e66', 0.9); dab(c, 4, -30, 12, 10, 0.2, '#e9c88a', 0.95); dab(c, 10, -38, 10, 8, 0, '#3c527d', 0.9);
      dab(c, 38, -8, 4, 48, 0.2, '#3c4e76', 0.8);
      c.restore();
      // 飘落的花瓣
      for (let i = 0; i < 12; i++) {
        const x = T.mod(i * 113 + t * (14 + i % 4 * 6) + Math.sin(t * 1.4 + i) * 26, W), y = T.mod(i * 67 + t * (14 + i % 3 * 5), 600) + 60;
        dab(c, x, y, 9, 5, t * 1.4 + i, i % 2 ? '#f7b3c6' : '#fff0e0', 0.9);
      }
      c.fillStyle = 'rgba(40,60,100,.16)'; c.beginPath(); c.ellipse(R.x + 4, R.y + 7, 184, 13, 0, 0, T.PI2); c.fill();

      const pal = {
        body: '#f9f0db', bodyShade: 'rgba(96,122,176,.14)', outline: '#3d4d7c',
        bill: '#f2a13c', billTip: '#e2652c', pouch: '#f6c066', pouchFold: '#d27a2e', pouchHi: 'rgba(255,244,214,.5)',
        wingTip: '#46599a', wingLine: 'rgba(246,232,204,.75)', wingInner: '#6c81c0',
        scarf: '#e8654f', scarfDark: '#c74a62', scarfBand: '#f2b24a',
        leg: '#e8964a', legFar: '#bd6e40', foot: '#e8964a', footFar: '#bd6e40',
        frame: '#3a7ca5', frameHead: '#2e5f8c', fork: '#3a7ca5', fender: '#f0c069',
        tire: '#2d3a6c', rim: '#e9c47c', spoke: 'rgba(244,228,192,.7)', hub: '#e8654f', crank: '#2e3b6b', pedal: '#2d3a6c',
        saddle: '#7a4a60', handlebar: '#2d3a6c', basket: '#cc9c5c', basketDark: '#8c6440', basketHi: '#f2d093',
        fish: '#82b8d6', fishDark: '#42729e', fishBelly: '#fff3da', eye: '#26315a', eyeHi: '#ffffff',
      };
      T.Rig.paint(c, R, pal, { lw: 2.4 });
      // 碎笔触：在身体、翅膀、喙囊、围巾上叠色
      const P = T.rng(1874);
      function overlayDabs(poly, cols, n, len, wid, ang) {
        c.save(); T.smoothPath(c, poly, true, 0.4); c.clip();
        const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        for (let i = 0; i < n; i++) dab(c, x0 + P() * (x1 - x0), y0 + P() * (y1 - y0), len * (0.7 + P() * 0.6), wid * (0.7 + P() * 0.5), ang + (P() - 0.5) * 0.5, cols[Math.floor(P() * cols.length)], 0.5 + P() * 0.35);
        c.restore();
      }
      overlayDabs(R.body, ['#fff6e2', '#f0d9b8', '#c8d4ec', '#f6e2c0', '#e7c9c9', '#fff9ec'], 34, 22, 6, -0.35);
      overlayDabs(R.wing, ['#6b80c2', '#8a96d4', '#3d4f92', '#b6c0e8', '#5a6fb5', '#f2d6a8'], 26, 22, 6, -0.75);
      overlayDabs(R.wingTip, ['#40529a', '#6a7ec4', '#2f3f82', '#a9b8ea'], 22, 20, 5.5, 0.2);
      overlayDabs(R.pouch, ['#ffd27a', '#f5a94a', '#ffe6a8', '#f08a54', '#ffc786'], 24, 20, 6, -0.15);
      overlayDabs(R.bill, ['#f7b24a', '#ffcf6c', '#ea7e3a', '#ffd98f'], 14, 18, 5, -0.18);
      overlayDabs(R.scarfTails[1], ['#f28a6a', '#ffb07a', '#e05a62', '#f6c38a'], 18, 18, 5.5, 0.1);
      overlayDabs(R.scarfTails[0], ['#c9567a', '#8f70b8', '#e8654f'], 14, 18, 5, 0.1);
      overlayDabs(R.head, ['#fff6e4', '#f2dcb8', '#d2dcf0'], 10, 16, 5, 0.3);
      // 高光
      c.strokeStyle = '#fff6e4'; c.lineWidth = 2.6; c.lineCap = 'round';
      for (const wh of R.bike.wheels) { c.beginPath(); c.arc(wh.c[0], wh.c[1], wh.r - 2, Math.PI * 1.08, Math.PI * 1.4); c.stroke(); }
      // p5.brush 的粉彩：水面和太阳
      T.addBrush([[820, 520], [900, 510], [1010, 524], [1120, 512], [1200, 520]], 'rgba(255,214,140,.55)', 0.95, 'pastel', false, true);
      T.addBrush([[840, 574], [930, 566], [1040, 580], [1150, 570]], 'rgba(255,170,140,.45)', 0.8, 'pastel', false, true);
      T.addBrush([[760, 470], [840, 462], [930, 472]], 'rgba(200,226,240,.5)', 0.8, 'pastel', false, true);
      T.addBrush([[1160, 480], [1200, 468], [1240, 478]], 'rgba(247,168,184,.45)', 0.78, 'pastel', false, true);
      T.addBrush([[680, 626], [710, 612], [744, 620]], 'rgba(126,174,106,.5)', 0.8, 'pastel', false, true);
    },
  });
})();

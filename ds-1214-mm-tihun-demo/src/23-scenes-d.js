/* 16–19：欧普艺术、示波器、8-bit 游戏、蒸汽波 */
(function () {
  const W = 1280, H = 720;

  // =====================================================================
  // 16 欧普艺术
  // =====================================================================
  function opBg(c, t) {
    c.fillStyle = '#f4f1e9'; c.fillRect(0, 0, W, H);
    const period = 68, half = 34;
    for (let k = -14; k < 20; k++) {
      if (k % 2 !== 0) continue; // 只画一半的带，另一半留白
      const base = k * period;
      const L = [], R = [];
      for (let y = -12; y <= H + 12; y += 12) {
        const yc = y - 380, bulge = 1 + 0.58 * Math.exp(-(yc * yc) / (2 * 175 * 175));
        const shift = 58 * Math.sin(y * 0.015 + t * 1.9) + 26 * Math.sin(y * 0.033 - t * 1.25 + 0.8);
        L.push([640 + (base + shift - 640) * bulge, y]);
        R.push([640 + (base + half + shift - 640) * bulge, y]);
      }
      c.fillStyle = '#0c0c0c'; c.beginPath();
      L.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
      for (let i = R.length - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
      c.closePath(); c.fill();
    }
  }
  function opFloor(c, t) {
    const top = 592, rows = 7, cols = 12;
    c.fillStyle = '#f4f1e9'; c.fillRect(0, top, W, H - top);
    const RX = (i, v) => {
      const p = 0.42 + 0.58 * v;
      return 640 + (i - cols / 2) * 118 * p + 18 * Math.sin(v * 6.2 + t * 2.2) * (0.3 + v);
    };
    const RY = (v) => top + (H - top + 10) * Math.pow(v, 1.75);
    c.fillStyle = '#0c0c0c';
    for (let r = 0; r < rows; r++) {
      const v0 = r / rows, v1 = (r + 1) / rows;
      for (let i = 0; i < cols; i++) {
        if ((r + i) % 2 !== 0) continue;
        const p = [[RX(i, v0), RY(v0)], [RX(i + 1, v0), RY(v0)], [RX(i + 1, v1), RY(v1)], [RX(i, v1), RY(v1)]];
        T.polyPath(c, p, true); c.fill();
      }
    }
    // 透视网格线
    c.strokeStyle = '#0c0c0c'; c.lineWidth = 2.4;
    for (let i = 0; i <= cols; i++) { c.beginPath(); c.moveTo(RX(i, 0), RY(0)); for (let j = 1; j <= 14; j++) c.lineTo(RX(i, j / 14), RY(j / 14)); c.stroke(); }
    for (let r = 1; r <= rows; r++) { const v = r / rows; c.beginPath(); for (let j = 0; j <= 20; j++) { const x = (j / 20) * W; c.lineTo(x, RY(v) + 8 * Math.sin(j / 20 * 9 + t * 2.4 + r) * v); } c.stroke(); }
    c.fillStyle = '#0c0c0c'; c.fillRect(0, top - 4, W, 8);
  }
  function opStripeH(c, clipPts, base, period, thick, phase, amp, freq, color, smooth) {
    c.save(); if (smooth) T.smoothPath(c, clipPts, true, smooth); else T.polyPath(c, clipPts, true); c.clip();
    c.fillStyle = base; c.fillRect(0, 0, W, H);
    const xs = clipPts.map((p) => p[0]), ys = clipPts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    c.fillStyle = color;
    for (let k = Math.floor((y0 - y1) / period) - 2; k < Math.ceil((y1 + y1 - y0) / period) + 4; k++) {
      const top = [], bot = [];
      for (let x = x0 - 8; x <= x1 + 8; x += 8) {
        const dy = amp * Math.sin(x * freq + phase) + amp * 0.35 * Math.sin(x * freq * 2.1 - phase * 0.7);
        const yc = y0 + k * period + dy;
        top.push([x, yc]); bot.push([x, yc + thick]);
      }
      c.beginPath(); top.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
      for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]);
      c.closePath(); c.fill();
    }
    c.restore();
  }
  function opStripeRot(c, clipPts, base, period, thick, angle, amp, freq, color, ox, oy, smooth) {
    c.save(); if (smooth) T.smoothPath(c, clipPts, true, smooth); else T.polyPath(c, clipPts, true); c.clip();
    c.translate(ox, oy); c.rotate(angle);
    c.fillStyle = base; c.fillRect(-900, -900, 1800, 1800);
    c.fillStyle = color;
    for (let k = -40; k < 40; k++) {
      c.beginPath(); c.moveTo(-900, k * period); c.lineTo(900, k * period);
      for (let x = 900; x >= -900; x -= 24) c.lineTo(x, k * period + thick + amp * Math.sin(x * freq));
      for (let x = -900; x <= 900; x += 24) c.lineTo(x, k * period + amp * Math.sin(x * freq));
      c.closePath(); c.fill();
    }
    c.restore();
  }

  T.reg({
    id: 'op', zh: '欧普艺术', en: 'OP ART', era: '约 1965 年',
    accent: '#111111', swatch: '#d9d6cf',
    init() {},
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      opBg(c, t);
      // 中间的光学圆环（在条纹后面）
      c.save(); c.strokeStyle = 'rgba(12,12,12,.15)'; c.lineWidth = 26; c.beginPath(); c.arc(506, 350, 268 + Math.sin(t * 2.2) * 8, 0, T.PI2); c.stroke(); c.restore();
      opFloor(c, t);
      c.fillStyle = 'rgba(12,12,12,.16)'; c.beginPath(); c.ellipse(R.x + 4, R.y + 6, 184, 12, 0, 0, T.PI2); c.fill();

      const K = '#0c0c0c', Wt = '#f4f1e9', Red = '#e8342a';
      const pal = {
        body: Wt, bodyShade: null, outline: K,
        bill: Red, billTip: Red, pouch: Wt, pouchFold: K, pouchHi: null,
        wingTip: K, wingLine: Wt, wingInner: Wt,
        scarf: Red, scarfDark: Red, scarfBand: K,
        leg: Red, legFar: '#b8221c', foot: Red, footFar: '#b8221c',
        frame: K, frameHead: K, fork: K, fender: null,
        tire: K, rim: Wt, spoke: K, hub: Red, crank: K, pedal: K,
        saddle: K, handlebar: K, basket: Wt, basketDark: K, basketHi: K,
        fish: Red, fishDark: K, fishBelly: Wt, eye: K, eyeHi: Wt,
      };
      T.Rig.paint(c, R, pal, { lw: 4.2 });
      // 身体、尾巴：水平波纹
      opStripeH(c, R.body.concat(R.tail), Wt, 21, 10.5, 0.4, 8, 0.034, K, 0.42);
      // 脖子：跟着脖子的方向
      opStripeRot(c, R.neck, Wt, 19, 9.5, -0.62, 5, 0.035, K, R.neckCenter[2][0], R.neckCenter[2][1], 0.38);
      // 头
      opStripeH(c, R.head, Wt, 17, 8.5, 1.2, 6, 0.04, K, 0.45);
      opStripeH(c, R.crest[0].concat(R.crest[1]), Wt, 15, 7.5, 0.2, 4, 0.04, K, 0.36);
      // 翅膀：斜纹
      opStripeRot(c, R.wing, Wt, 18, 9, -0.72, 7, 0.03, K, R.bodyC[0] - 36, R.bodyC[1] - 18, 0.42);
      // 翼尖：黑底白斜纹
      opStripeRot(c, R.wingTip, K, 16, 7.5, -0.72, 5, 0.03, Wt, R.bodyC[0] - 78, R.bodyC[1] - 6, 0.35);
      // 重新描一遍翅膀、身体的外轮廓，压住花纹边缘
      c.save(); c.strokeStyle = K; c.lineWidth = 4.6; c.lineJoin = 'round';
      T.smoothPath(c, R.body, true, 0.45); c.stroke();
      T.smoothPath(c, R.wing, true, 0.45); c.stroke();
      c.restore();
      // 喙囊：同心弧（从喙根向下荡开的涟漪）
      c.save(); T.smoothPath(c, R.pouch, true, 0.4); c.clip();
      c.fillStyle = Wt; c.fillRect(0, 0, W, H);
      const bx = R.bill[0][0] + 8 * R.s, by = R.bill[0][1] + 4 * R.s;
      for (let i = 0; i < 8; i++) { c.strokeStyle = K; c.lineWidth = 9 * R.s; c.beginPath(); c.arc(bx, by, (20 + i * 24) * R.s, 0.25, 1.95); c.stroke(); }
      c.restore();
      c.save(); c.strokeStyle = K; c.lineWidth = 4.4; T.smoothPath(c, R.pouch, true, 0.4); c.stroke(); c.restore();
      // 上喙：红底黑竖纹
      c.save(); T.polyPath(c, R.bill, true); c.clip();
      c.fillStyle = Red; c.fillRect(0, 0, W, H);
      c.strokeStyle = K; c.lineWidth = 7.5;
      for (let i = 0; i < 9; i++) { const p = R.bill[Math.min(R.bill.length - 1, 2 + i)]; c.beginPath(); c.moveTo(p[0], p[1] - 14); c.lineTo(p[0] - 10, p[1] + 30); c.stroke(); }
      c.restore();
      c.save(); c.strokeStyle = K; c.lineWidth = 4.4; c.lineJoin = 'round'; T.polyPath(c, R.bill, true); c.stroke(); c.restore();
      // 围巾：红底黑斜纹
      for (const st of R.scarfTails) {
        c.save(); T.smoothPath(c, st, true, 0.35); c.clip(); c.fillStyle = Red; c.fillRect(0, 0, W, H);
        c.strokeStyle = K; c.lineWidth = 5;
        for (let i = 0; i < 22; i++) { c.beginPath(); c.moveTo(300 + i * 20, 180); c.lineTo(360 + i * 20, 420); c.stroke(); }
        c.restore();
        c.save(); c.strokeStyle = K; c.lineWidth = 4; c.lineJoin = 'round'; T.smoothPath(c, st, true, 0.35); c.stroke(); c.restore();
      }
      // 车轮：同心黑白环
      for (const wh of R.bike.wheels) {
        c.save(); c.beginPath(); c.arc(wh.c[0], wh.c[1], wh.r + 1, 0, T.PI2); c.clip();
        c.fillStyle = Wt; c.fillRect(wh.c[0] - wh.r - 4, wh.c[1] - wh.r - 4, wh.r * 2 + 8, wh.r * 2 + 8);
        for (let rr = 12; rr < wh.r + 8; rr += 11) { c.strokeStyle = ((Math.round(rr / 11)) % 2) ? K : Wt; c.lineWidth = 11.5; c.beginPath(); c.arc(wh.c[0], wh.c[1], rr, 0, T.PI2); c.stroke(); }
        c.strokeStyle = K; c.lineWidth = 4.2; c.beginPath(); c.arc(wh.c[0], wh.c[1], wh.r, 0, T.PI2); c.stroke();
        c.restore();
        // 轮毂和红色轴心
        c.fillStyle = Wt; c.beginPath(); c.arc(wh.c[0], wh.c[1], 15 * R.s, 0, T.PI2); c.fill();
        c.strokeStyle = K; c.lineWidth = 3.6; c.stroke();
        c.fillStyle = Red; c.beginPath(); c.arc(wh.c[0], wh.c[1], 7 * R.s, 0, T.PI2); c.fill();
        c.strokeStyle = K; c.lineWidth = 2.6; c.stroke();
      }
      // 前筐：棋盘格
      c.save(); T.polyPath(c, R.bike.basketPoly, true); c.clip();
      c.fillStyle = Wt; c.fillRect(0, 0, W, H); c.fillStyle = K;
      const bx0 = R.bike.basketPoly[0][0], by0 = R.bike.basketPoly[0][1];
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2 === 0) c.fillRect(bx0 + i * 14 - 4, by0 + j * 10, 14, 10);
      c.restore();
      c.save(); c.strokeStyle = K; c.lineWidth = 4.2; T.polyPath(c, R.bike.basketPoly, true); c.stroke(); T.polyPath(c, R.bike.basketRim, true); c.stroke(); c.restore();
      // 鱼：白底黑条纹，红鳍
      c.save(); T.smoothPath(c, R.bike.fish.body, true, 0.45); c.clip(); c.fillStyle = Wt; c.fillRect(0, 0, W, H);
      c.strokeStyle = K; c.lineWidth = 4;
      for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(R.bike.fish.c[0] - 40 + i * 10, R.bike.fish.c[1] - 30); c.lineTo(R.bike.fish.c[0] - 52 + i * 10, R.bike.fish.c[1] + 30); c.stroke(); }
      c.restore();
      c.save(); c.strokeStyle = K; c.lineWidth = 3.8; T.smoothPath(c, R.bike.fish.body, true, 0.45); c.stroke(); c.restore();
      c.fillStyle = Red; T.polyPath(c, R.bike.fish.tail, true); c.fill(); c.strokeStyle = K; c.lineWidth = 3.2; c.stroke();
      // 眼睛：白圈黑瞳
      c.fillStyle = Wt; c.beginPath(); c.arc(R.eye[0], R.eye[1], R.eyeR * 2.3, 0, T.PI2); c.fill();
      c.strokeStyle = K; c.lineWidth = 3; c.stroke();
      c.fillStyle = K; c.beginPath(); c.arc(R.eye[0], R.eye[1], R.eyeR * 0.95, 0, T.PI2); c.fill();
      // 地面的影
      c.strokeStyle = K; c.lineWidth = 5; c.beginPath(); c.ellipse(R.x + 6, R.y + 10, 174, 9, 0, 0, T.PI2); c.stroke();
      // p5.brush 黑墨：视觉震颤的几道
      T.addBrush([[60, 156], [160, 138], [262, 160]], 'rgba(12,12,12,.8)', 0.85, 'marker', false, true);
      T.addBrush([[1010, 216], [1110, 198], [1214, 220]], 'rgba(12,12,12,.8)', 0.85, 'marker', false, true);
      T.addBrush([[694, 330], [722, 380], [714, 440]], 'rgba(12,12,12,.72)', 0.75, 'marker', false, true);
    },
  });

  // =====================================================================
  // 17 示波器
  // =====================================================================
  function crtGlow(c, pts, color, w, blur, alpha, close, smooth) {
    c.save(); c.strokeStyle = color; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.globalAlpha = alpha == null ? 1 : alpha;
    c.shadowColor = color; c.shadowBlur = blur;
    if (smooth) T.smoothPath(c, pts, !!close, 0.5); else T.polyPath(c, pts, !!close);
    c.stroke(); c.restore();
  }

  T.reg({
    id: 'scope', zh: '示波器', en: 'OSCILLOSCOPE', era: '约 1975 年',
    accent: '#39ff88', swatch: '#0c2a1e',
    init() {
      this.bg = T.staticLayer((c) => {
        const g = c.createRadialGradient(640, 360, 80, 640, 360, 780); g.addColorStop(0, '#062217'); g.addColorStop(0.6, '#03130e'); g.addColorStop(1, '#010806');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        // 刻度网格：横向 10 格、纵向 8 格
        const x0 = 40, x1 = 1240, y0 = 40, y1 = 680, cw = (x1 - x0) / 10, ch = (y1 - y0) / 8;
        c.strokeStyle = 'rgba(70,210,140,.30)'; c.lineWidth = 1.4;
        for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(x0 + i * cw, y0); c.lineTo(x0 + i * cw, y1); c.stroke(); }
        for (let j = 0; j <= 8; j++) { c.beginPath(); c.moveTo(x0, y0 + j * ch); c.lineTo(x1, y0 + j * ch); c.stroke(); }
        // 细分刻度
        c.strokeStyle = 'rgba(70,210,140,.26)'; c.lineWidth = 1.2;
        for (let i = 0; i <= 50; i++) for (let j = 0; j <= 40; j++) {
          const xx = x0 + i * cw / 5, yy = y0 + j * ch / 5;
          if (i % 5 === 0 || j % 5 === 0) continue;
          c.beginPath(); c.moveTo(xx, yy - 4); c.lineTo(xx, yy + 4); c.moveTo(xx - 4, yy); c.lineTo(xx + 4, yy); c.stroke();
        }
        // 中心轴
        c.strokeStyle = 'rgba(90,230,160,.55)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(x0, 360); c.lineTo(x1, 360); c.moveTo(640, y0); c.lineTo(640, y1); c.stroke();
        // 边框刻度
        c.fillStyle = 'rgba(1,8,6,.9)'; c.fillRect(0, 0, W, 30); c.fillRect(0, H - 26, W, 26); c.fillRect(0, 0, 26, H); c.fillRect(W - 26, 0, 26, H);
        c.strokeStyle = 'rgba(70,210,140,.45)'; c.lineWidth = 2; c.strokeRect(26, 26, W - 52, H - 52);
        // 面板读数
        const gc = 'rgba(110,255,175,.86)';
        T.text(c, 'CH1 500mV', 1246, 62, { font: T.fonts.mono, size: 15, color: gc, align: 'right', ls: 1 });
        T.text(c, 'CH2 1.00V', 1246, 84, { font: T.fonts.mono, size: 15, color: gc, align: 'right', ls: 1 });
        T.text(c, 'M 2.50ms', 60, 664, { font: T.fonts.mono, size: 15, color: gc, ls: 1 });
        T.text(c, 'TRIG\'D', 1246, 664, { font: T.fonts.mono, size: 15, color: 'rgba(255,200,90,.9)', align: 'right', ls: 1 });
        T.text(c, 'CH1 5.00V  CH2 2.00V  X-Y', 60, 60, { font: T.fonts.mono, size: 14, color: 'rgba(110,255,175,.6)', ls: 1 });
        // 扫描线
        c.fillStyle = 'rgba(0,0,0,.20)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1.4);
        T.vignette(c, W, H, 0.5, '#000000');
      });
    },
    draw(c, u, t, s) {
      c.drawImage(s.bg, 0, 0, W, H);
      const green = '#4dff9b', bright = '#dcffec';
      // 上方正弦波：两条通道
      for (const [ch, y0, amp, freq, speed, col, lw] of [[1, 132, 26, 0.022, 5.2, '#58ffa5', 2.8], [2, 132, 15, 0.037, -3.8, 'rgba(90,220,255,.75)', 2.2]]) {
        const pts = [];
        for (let x = 40; x <= 1240; x += 8) pts.push([x, y0 + Math.sin(x * freq + t * speed + ch) * amp + Math.sin(x * 0.07 + t * 1.3) * 2.2]);
        crtGlow(c, pts, col, lw, 14, 0.95, false, false);
      }
      // 下方的方波：像一座电子城
      const sq = [], base = 626;
      for (let i = 0; i < 46; i++) {
        const x = 360 + i * 19.6, hgt = 14 + 34 * Math.abs(Math.sin(i * 0.9 + t * 1.7)) + (i % 3 === 0 ? 16 : 0);
        sq.push([x, base], [x, base - hgt], [x + 12, base - hgt], [x + 12, base]);
      }
      crtGlow(c, sq, 'rgba(77,255,155,.85)', 2.2, 10, 0.9, false, false);
      // 右上角的李萨如图形
      const lx = 1080, ly = 186;
      const liss = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * T.PI2; liss.push([lx + Math.sin(a * 3 + t * 1.4) * 88, ly + Math.sin(a * 2) * 56]); }
      crtGlow(c, liss, '#8effc0', 2.6, 18, 0.95, true, false);
      c.fillStyle = 'rgba(110,255,175,.66)'; c.font = '13px ' + T.fonts.mono; c.fillText('X-Y', lx - 22, ly + 86);
      // 水平扫描亮带
      const sy = T.mod(t * 210, 780) - 30;
      const lg = c.createLinearGradient(0, sy - 40, 0, sy + 40); lg.addColorStop(0, 'rgba(90,255,165,0)'); lg.addColorStop(0.5, 'rgba(90,255,165,.10)'); lg.addColorStop(1, 'rgba(90,255,165,0)');
      c.fillStyle = lg; c.fillRect(28, sy - 40, W - 56, 80);

      const R = T.Rig.makeAt(t, {});
      // 地线
      const gpts = []; for (let x = 300; x <= 760; x += 12) gpts.push([x, R.y + Math.sin(x * 0.03 + t * 5) * 1.8]);
      crtGlow(c, gpts, 'rgba(77,255,155,.6)', 2, 8, 0.8, false, false);
      // 余辉：前几帧的残影
      c.save();
      for (let g = 3; g >= 1; g--) {
        const Rg = T.Rig.makeAt(t - g * 0.055, {});
        T.Rig.stroke(c, Rg, green, 2.4, { noEye: true, noFish: false });
      }
      c.restore();
      // 荧光填色
      c.save(); c.fillStyle = 'rgba(70,255,150,.075)';
      T.smoothPath(c, R.body, true, 0.45); c.fill(); T.smoothPath(c, R.pouch, true, 0.4); c.fill(); T.polyPath(c, R.wingTip, true); c.fill(); c.restore();
      // 外层辉光 + 亮芯
      c.save(); c.strokeStyle = green; c.lineWidth = 3.6; c.lineJoin = 'round'; c.lineCap = 'round'; c.shadowColor = green; c.shadowBlur = 26;
      T.Rig.stroke(c, R, green, 2.7, {});
      c.restore();
      c.save(); c.strokeStyle = bright; c.lineWidth = 1.3; c.lineJoin = 'round'; c.lineCap = 'round'; c.shadowColor = bright; c.shadowBlur = 7;
      T.Rig.stroke(c, R, bright, 1.35, { noSpokes: false, noFish: false });
      c.restore();
      // 关键节点亮点
      for (const p of [R.bike.rearHub, R.bike.frontHub, R.bike.chainring.c, R.headC, R.eye, R.bike.chainring.c]) {
        c.save(); c.fillStyle = bright; c.shadowColor = green; c.shadowBlur = 18; c.beginPath(); c.arc(p[0], p[1], 4.2, 0, T.PI2); c.fill(); c.restore();
      }
      // 喙尖的读数标签
      const tx = R.bill[4][0] + 16, ty = R.bill[4][1] - 26;
      c.save(); c.strokeStyle = 'rgba(120,255,180,.72)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(R.bill[4][0] + 2, R.bill[4][1] - 6); c.lineTo(tx, ty + 10); c.lineTo(tx + 110, ty + 10); c.stroke(); c.restore();
      T.text(c, 'BEAK ' + (u * 2.4 + 3.2).toFixed(2) + 'V', tx + 4, ty + 4, { font: T.fonts.mono, size: 13, color: green, shadow: { color: green, blur: 8 } });
      // 示波器上跳动的数字
      T.text(c, 'f = ' + (20 + Math.sin(t * 1.7) * 0.4).toFixed(3) + ' Hz', 1080, 300, { font: T.fonts.mono, size: 15, color: green, align: 'right', shadow: { color: green, blur: 8 } });
      T.text(c, 't = ' + (t * 12.5).toFixed(1) + ' ms', 1080, 322, { font: T.fonts.mono, size: 13, color: 'rgba(120,255,180,.7)', align: 'right' });
      // 噪声点
      const Q = T.rng(T.hash(Math.floor(t * 15), 77));
      for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(120,255,180,' + (0.05 + Q() * 0.12) + ')'; c.fillRect(40 + Q() * 1200, 40 + Q() * 640, 1.6, 1.6); }
    },
  });

  // =====================================================================
  // 18 8-bit 游戏
  // =====================================================================
  const NES = ['#000000', '#fcfcfc', '#f8f8f8', '#bcbcbc', '#7c7c7c', '#f8b800', '#f8d878', '#ffe8a0', '#e45c10', '#a84200', '#a81000', '#f83800', '#0058f8', '#3cbcfc', '#a4e4fc', '#00a800', '#007800', '#58d854', '#b8f818', '#c84c0c', '#503000', '#e8b888', '#f4d0b0'];
  function nesRgb(hex) { const v = T.rgb(hex); return [v[0], v[1], v[2]]; }
  function drawPixelWorld(c, t, u) {
    const R = T.rng(0x8b17);
    // 天空
    c.fillStyle = '#5c94fc'; c.fillRect(0, 0, 320, 180);
    // 远云（慢慢飘）
    function cloud(x, y, k) {
      c.fillStyle = '#fcfcfc'; c.fillRect(x, y + 4 * k, 26 * k, 6 * k); c.fillRect(x + 4 * k, y, 16 * k, 6 * k); c.fillRect(x + 10 * k, y - 4 * k, 8 * k, 6 * k);
      c.fillStyle = '#a4e4fc'; c.fillRect(x, y + 9 * k, 26 * k, 2 * k);
    }
    cloud(62 + Math.floor(Math.sin(t * 0.5) * 4), 26, 1); cloud(168, 42, 1); cloud(236 + Math.floor(t * 3) % 40, 22, 1);
    // 山丘
    function hill(cx, base, r) {
      c.fillStyle = '#00a800';
      for (let dy = 0; dy < r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy) * 1.5); c.fillRect(cx - w, base - dy - 1, w * 2, 1); }
      c.fillStyle = '#007800'; for (let i = 0; i < 8; i++) { const xx = cx - r + (i * 37) % (r * 2), yy = base - 4 - (i * 13) % Math.max(4, r * 0.6); c.fillRect(xx, yy, 3, 2); }
    }
    hill(34, 148, 22); hill(158, 148, 16); hill(256, 148, 24);
    // 草丛
    for (const bx of [64, 140, 210, 286]) {
      c.fillStyle = '#00a800'; c.fillRect(bx, 144, 18, 4); c.fillRect(bx + 2, 141, 14, 3); c.fillStyle = '#58d854'; c.fillRect(bx + 4, 141, 4, 2); c.fillRect(bx + 11, 142, 3, 1);
    }
    // 砖块地面
    c.fillStyle = '#c84c0c'; c.fillRect(0, 148, 320, 32);
    c.fillStyle = '#e8a058'; c.fillRect(0, 148, 320, 1);
    c.fillStyle = '#000000';
    for (let r = 0; r < 4; r++) { const y = 148 + r * 8; c.fillRect(0, y, 320, 1); for (let x = (r % 2 ? 8 : 0); x < 320; x += 16) c.fillRect(x, y, 1, 8); }
    c.fillStyle = '#f8b800'; c.fillRect(0, 147, 320, 2);
    // 悬浮的砖块、问号砖和金币
    const blockY = 102 + Math.round(Math.sin(t * 4) * 1.5);
    for (let i = 0; i < 3; i++) {
      const x = 182 + i * 16;
      c.fillStyle = '#c84c0c'; c.fillRect(x, 100, 14, 14); c.fillStyle = '#f8b800'; c.fillRect(x + 1, 101, 12, 2); c.fillStyle = '#000000'; c.fillRect(x, 113, 14, 1); c.fillRect(x + 13, 100, 1, 14);
      c.fillStyle = '#e8a058'; c.fillRect(x + 2, 104, 2, 2); c.fillRect(x + 9, 104, 2, 2); c.fillStyle = '#503000'; c.fillRect(x + 5, 104, 4, 2); c.fillRect(x + 2, 108, 2, 2); c.fillRect(x + 9, 108, 2, 2);
    }
    // 问号砖
    c.fillStyle = '#f8b800'; c.fillRect(232, blockY, 14, 14); c.fillStyle = '#e45c10'; c.fillRect(232, blockY, 14, 2); c.fillRect(232, blockY + 12, 14, 2); c.fillStyle = '#000000'; c.fillRect(231, blockY, 1, 14); c.fillRect(246, blockY, 1, 14); c.fillRect(231, blockY + 14, 16, 1);
    T.pixelText(c, '?', 236, blockY + 1, 0.8, '#503000');
    // 金币（旋转：宽度 6→4→2→4）
    const spin = [6, 4, 2, 4][Math.floor(t * 8) % 4];
    for (const cxp of [190, 206, 222, 240]) {
      c.fillStyle = '#000000'; c.fillRect(cxp - spin / 2 - 1, 82, spin + 2, 10); c.fillStyle = '#f8b800'; c.fillRect(cxp - spin / 2, 83, spin, 8); c.fillStyle = '#f8d878'; c.fillRect(cxp - spin / 2 + 1, 85, Math.max(1, spin - 4), 4);
    }
    // 右侧城堡
    const cx0 = 286, cy0 = 100;
    c.fillStyle = '#c84c0c'; c.fillRect(cx0, cy0 + 12, 30, 36); c.fillStyle = '#000000';
    for (let i = 0; i < 5; i++) c.fillRect(cx0 + i * 7, cy0 + 8, 4, 5);
    c.fillRect(cx0 + 10, cy0 + 30, 9, 18); c.fillStyle = '#000000'; c.fillRect(cx0 + 12, cy0 + 16, 4, 6); c.fillRect(cx0 + 22, cy0 + 16, 4, 6);
    c.fillStyle = '#000000'; for (let y = cy0 + 20; y < 148; y += 6) c.fillRect(cx0, y, 30, 1);
    c.fillStyle = '#fcfcfc'; c.fillRect(cx0 + 14, cy0, 1, 8); c.fillStyle = '#f83800'; c.fillRect(cx0 + 15, cy0, 7, 4);
    // 计数
    const score = 2040 + Math.floor(u * 30);
    T.pixelText(c, 'SCORE ' + String(score).padStart(6, '0'), 138, 8, 1, '#fcfcfc');
    T.pixelText(c, 'WORLD 20-1', 316, 8, 1, '#fcfcfc', 'right');
    T.pixelText(c, 'TIME ' + String(Math.max(0, 60 - Math.floor(u * 2))).padStart(3, '0'), 316, 19, 1, '#fcfcfc', 'right');
    T.pixelText(c, '1UP', 122, 8, 1, '#f83800', 'right');
  }
  function mapNes(r, g, b) {
    let best = 0, bd = 1e9;
    for (let i = 0; i < NES_RGB.length; i++) { const q = NES_RGB[i]; const d = (q[0] - r) * (q[0] - r) * 0.3 + (q[1] - g) * (q[1] - g) * 0.59 + (q[2] - b) * (q[2] - b) * 0.11; if (d < bd) { bd = d; best = i; } }
    return best;
  }
  const NES_RGB = NES.map(nesRgb);

  T.reg({
    id: 'bit8', zh: '8-bit 游戏', en: '8-BIT GAME', era: '约 1985 年',
    accent: '#f7d43a', swatch: '#4a8fe7',
    init() {
      this.pix = T.newCanvas(320, 180); this.pctx = this.pix.getContext('2d');
      this.rigPix = T.newCanvas(320, 180); this.rctx = this.rigPix.getContext('2d');
      this.rigImg = this.rctx.createImageData(320, 180);
      this.scratch = T.newCanvas(W, H); this.sctx = this.scratch.getContext('2d');
      this.lut = new Int16Array(32768).fill(-2);
    },
    draw(c, u, t, s) {
      const pc = s.pctx;
      pc.imageSmoothingEnabled = false;
      drawPixelWorld(pc, t, u);
      // 在全尺寸画布上画平涂骨架，再把每个 4×4 像素块取样、量化到 NES 调色板
      const sc = s.sctx; sc.clearRect(0, 0, W, H);
      const R = T.Rig.makeAt(t, { x: 506, y: 596, scale: 1.0 });
      const pal = {
        body: '#fcfcfc', bodyShade: null, outline: '#000000',
        bill: '#f8b800', billTip: '#e45c10', pouch: '#f8d878', pouchFold: '#e45c10', pouchHi: '#ffe8a0',
        wingTip: '#0058f8', wingLine: '#a4e4fc', wingInner: '#3cbcfc',
        scarf: '#f83800', scarfDark: '#a81000', scarfBand: '#f8b800',
        leg: '#e45c10', legFar: '#a84200', foot: '#e45c10', footFar: '#a84200',
        frame: '#00a800', frameHead: '#007800', fork: '#00a800', fender: '#f8b800',
        tire: '#000000', rim: '#bcbcbc', spoke: '#7c7c7c', hub: '#bcbcbc', crank: '#7c7c7c', pedal: '#000000',
        saddle: '#503000', handlebar: '#7c7c7c', basket: '#c84c0c', basketDark: '#503000', basketHi: '#f8b800',
        fish: '#3cbcfc', fishDark: '#0058f8', fishBelly: '#fcfcfc', eye: '#000000', eyeHi: '#fcfcfc',
      };
      T.Rig.paint(sc, R, pal, { lw: 4.4 });
      const sd = sc.getImageData(0, 0, W, H).data;
      const img = s.rigImg, id = img.data;
      id.fill(0);
      // 只扫描骨架可能出现的区域：x 74..188，y 38..164（逻辑像素）
      for (let py = 38; py < 164; py++) for (let px = 74; px < 192; px++) {
        const sx = px * 4 + 2, sy = py * 4 + 2, si = (sy * W + sx) * 4;
        if (sd[si + 3] < 110) continue;
        const idx = mapNes(sd[si], sd[si + 1], sd[si + 2]);
        const col = NES_RGB[idx];
        const di = (py * 320 + px) * 4;
        id[di] = col[0]; id[di + 1] = col[1]; id[di + 2] = col[2]; id[di + 3] = 255;
      }
      s.rctx.clearRect(0, 0, 320, 180);
      s.rctx.putImageData(img, 0, 0);
      pc.drawImage(s.rigPix, 0, 0);
      // 8-bit 化的头顶小标：生命 / 鱼
      T.pixelText(pc, 'x03', 74, 165, 1, '#fcfcfc');
      // 放大 4 倍铺满
      c.imageSmoothingEnabled = false;
      c.drawImage(s.pix, 0, 0, 320, 180, 0, 0, W, H);
    },
  });

  // =====================================================================
  // 19 蒸汽波
  // =====================================================================
  const SKY_STOPS = [[0, '#160836'], [0.3, '#43147a'], [0.58, '#a42aa8'], [0.8, '#ff5fa2'], [1, '#ff9a66']];
  function skyAt(y) {
    const k = T.clamp(y / 478, 0, 1);
    for (let i = 1; i < SKY_STOPS.length; i++) if (k <= SKY_STOPS[i][0]) {
      const a = SKY_STOPS[i - 1], b = SKY_STOPS[i], t = (k - a[0]) / (b[0] - a[0]);
      return T.mix(a[1], b[1], t);
    }
    return '#ff9a66';
  }
  function neonStroke(c, pts, color, w, blur, close, smooth, alpha) {
    c.save(); c.strokeStyle = color; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.globalAlpha = alpha == null ? 1 : alpha;
    c.shadowColor = color; c.shadowBlur = blur == null ? 14 : blur;
    if (smooth) T.smoothPath(c, pts, !!close, 0.5); else T.polyPath(c, pts, !!close);
    c.stroke(); c.restore();
  }
  function palm(c, x, baseY, height, lean, t, flip) {
    c.save(); c.translate(x, baseY);
    // 树干：分节的弯曲柱
    const topX = lean * 1.0, topY = -height;
    c.fillStyle = '#170a30'; c.strokeStyle = '#ff5fa2'; c.lineWidth = 3;
    const segs = 12, ptsL = [];
    for (let i = 0; i <= segs; i++) {
      const k = i / segs, xx = topX * Math.pow(k, 1.7) + Math.sin(t * 0.8 + k * 2 + x) * 6 * k, yy = -height * k;
      const w = T.lerp(16, 7, k);
      c.beginPath(); T.rr(c, xx - w / 2, yy - height / segs * 0.52, w, height / segs * 1.06, 4); c.fill(); c.stroke();
    }
    const hx = topX + Math.sin(t * 0.8 + 2 + x) * 6, hy = topY;
    const sway = Math.sin(t * 1.5 + x * 0.01) * 0.09;
    // 叶子
    const fr = [[-1.0, 176, -0.25], [-0.55, 190, -0.1], [-0.15, 186, 0.05], [0.3, 178, 0.2], [0.7, 168, 0.33], [-1.35, 150, -0.4], [1.05, 150, 0.45]];
    for (const [ang, len, droop] of fr) {
      const a = ang + Math.sin(t * 2 + ang * 3) * 0.04;
      const ex = hx + Math.cos(a) * len, ey = hy + Math.sin(a) * len + 58 + droop * 40;
      const mx = hx + Math.cos(a) * len * 0.56, my = hy + Math.sin(a) * len * 0.56 - 26;
      c.fillStyle = '#1a0b36'; c.strokeStyle = '#ff5fa2'; c.lineWidth = 2.4; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(hx, hy);
      c.quadraticCurveTo(mx - 14, my - 18, ex, ey); c.quadraticCurveTo(mx + 18, my + 16, hx, hy + 5); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(94,242,255,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(hx, hy + 2); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      // 叶脉小刺
      for (let i = 1; i < 6; i++) { const k = i / 6, px = T.lerp(hx, ex, k), py = T.lerp(hy, ey, k) - 10; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 10 * Math.cos(a + 1.2), py + 20); c.stroke(); }
    }
    c.restore();
  }
  function wirePyramid(c, x, y, k, t) {
    c.save(); c.translate(x, y + Math.sin(t * 1.5) * 10); c.scale(k, k); c.rotate(Math.sin(t * 0.6) * 0.1);
    const top = [0, -64], bl = [-52, 44], br = [52, 44], back = [22, 22];
    for (const [a, b, col] of [[top, bl, '#5ef2ff'], [top, br, '#ff5fa2'], [top, back, '#ff5fa2'], [bl, br, '#5ef2ff'], [bl, back, '#ff5fa2'], [br, back, '#5ef2ff']]) neonStroke(c, [a, b], col, 3, 12, false, false);
    c.restore();
  }
  function wireSphere(c, x, y, r, t) {
    c.save(); c.translate(x, y + Math.cos(t * 1.3) * 10);
    for (let i = 0; i < 3; i++) { c.save(); c.rotate(t * 0.5 + i * Math.PI / 3); c.beginPath(); c.ellipse(0, 0, r, r * 0.36, 0, 0, T.PI2); c.restore(); c.restore(); }
    c.save(); c.translate(x, y + Math.cos(t * 1.3) * 10);
    for (let i = 0; i < 3; i++) { c.save(); c.rotate(t * 0.5 + i * Math.PI / 3); neonStroke(c, T.arcPts(0, 0, r, r * 0.36, 0, T.PI2, 30), i === 1 ? '#ff5fa2' : '#5ef2ff', 2.8, 12, true, false); c.restore(); }
    neonStroke(c, T.arcPts(0, 0, r, r, 0, T.PI2, 34), '#ff5fa2', 3, 12, true, false);
    // 经线
    for (let i = 0; i < 2; i++) { c.save(); c.rotate(t * -0.4 + i * Math.PI / 2); neonStroke(c, T.arcPts(0, 0, r * 0.36, r, 0, T.PI2, 30), '#5ef2ff', 2.4, 10, true, false); c.restore(); }
    c.restore();
  }

  T.reg({
    id: 'vapor', zh: '蒸汽波', en: 'VAPORWAVE', era: '约 2012 年',
    accent: '#ff5fa2', swatch: '#ff71ce',
    init() {
      this.bg = T.staticLayer((c) => {
        const g = c.createLinearGradient(0, 0, 0, 480); SKY_STOPS.forEach((s2) => g.addColorStop(s2[0], s2[1]));
        c.fillStyle = g; c.fillRect(0, 0, W, 480); c.fillStyle = '#0c0318'; c.fillRect(0, 480, W, 240);
        const R = T.rng(0x7a90);
        // 星星和十字星
        for (let i = 0; i < 130; i++) { const x = R() * W, y = R() * 330; c.fillStyle = 'rgba(255,255,255,' + (0.2 + R() * 0.6) + ')'; const s2 = R() < 0.12 ? 2.4 : 1.2; c.fillRect(x, y, s2, s2); }
        for (let i = 0; i < 8; i++) { const x = 80 + R() * 1120, y = 40 + R() * 220, s2 = 5 + R() * 6; c.fillStyle = '#ffe8ff'; c.fillRect(x - s2, y - 1, s2 * 2, 2); c.fillRect(x - 1, y - s2, 2, s2 * 2); }
        // 远山剪影
        c.fillStyle = '#2a0a52'; T.smoothPath(c, [[0, 480], [0, 424], [86, 392], [170, 436], [262, 380], [360, 446], [452, 414], [560, 460], [680, 446], [790, 462], [900, 430], [1010, 456], [1110, 408], [1200, 444], [1280, 420], [1280, 480]], true, 0.35); c.fill();
        // 山的霓虹描边和三角网格
        const ridge = [[0, 424], [86, 392], [170, 436], [262, 380], [360, 446], [452, 414], [560, 460], [680, 446], [790, 462], [900, 430], [1010, 456], [1110, 408], [1200, 444], [1280, 420]];
        c.save(); c.strokeStyle = 'rgba(94,242,255,.55)'; c.lineWidth = 2.2; c.shadowColor = '#5ef2ff'; c.shadowBlur = 8;
        c.beginPath(); ridge.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
        c.strokeStyle = 'rgba(255,95,162,.42)'; c.lineWidth = 1.6;
        for (let i = 0; i < ridge.length - 1; i++) { c.beginPath(); c.moveTo(ridge[i][0], ridge[i][1]); c.lineTo(ridge[i + 1][0] - 14, 478); c.moveTo(ridge[i + 1][0], ridge[i + 1][1]); c.lineTo(ridge[i][0] + 18, 478); c.stroke(); }
        c.restore();
        // 地平线霓虹
        const hg = c.createLinearGradient(0, 466, 0, 492); hg.addColorStop(0, 'rgba(255,95,162,0)'); hg.addColorStop(0.5, 'rgba(255,140,220,.9)'); hg.addColorStop(1, 'rgba(94,242,255,0)');
        c.fillStyle = hg; c.fillRect(0, 464, W, 30);
        const lg = c.createLinearGradient(0, 478, 0, H); lg.addColorStop(0, '#2a0a52'); lg.addColorStop(0.25, '#160734'); lg.addColorStop(1, '#080214');
        c.fillStyle = lg; c.fillRect(0, 480, W, 240);
      });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      // 条纹夕阳
      const sx = 948, sy = 352, sr = 178;
      c.save(); c.beginPath(); c.arc(sx, sy, sr, 0, T.PI2); c.clip();
      const sg = c.createLinearGradient(0, sy - sr, 0, sy + sr); sg.addColorStop(0, '#fff6a8'); sg.addColorStop(0.35, '#ffd166'); sg.addColorStop(0.7, '#ff8a5c'); sg.addColorStop(1, '#ff4fa3');
      c.fillStyle = sg; c.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
      // 横向切条：越往下越宽
      const bars = 9;
      for (let i = 0; i < bars; i++) {
        const k = i / bars, yy = sy - 6 + k * (sr + 12) + Math.sin(t * 1.6 + i) * 2, hh = 2 + k * 15;
        c.fillStyle = skyAt(Math.min(477, yy + hh / 2)); c.fillRect(sx - sr, yy, sr * 2, hh);
      }
      c.restore();
      neonStroke(c, T.arcPts(sx, sy, sr + 5, sr + 5, 0, T.PI2, 46), 'rgba(255,225,150,.75)', 3, 18, true, false);
      // 透视霓虹网格地面
      c.save();
      const vy = 480, cx = 640;
      const scroll = T.mod(t * 0.42, 1);
      // 横向线：透视间距
      for (let i = 0; i < 11; i++) {
        const k = (i + scroll) / 11, yy = vy + (H - vy) * Math.pow(k, 2.2);
        if (yy > H + 4) continue;
        c.strokeStyle = '#ff4fd8'; c.shadowColor = '#ff4fd8'; c.shadowBlur = 12; c.lineWidth = 2 + k * 2.4; c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke();
      }
      for (let i = -10; i <= 10; i++) {
        const xb = cx + i * 170;
        c.strokeStyle = i % 2 ? '#5ef2ff' : '#ff6ae0'; c.shadowColor = c.strokeStyle; c.shadowBlur = 10; c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(cx + i * 24, vy); c.lineTo(xb + (cx + i * 24 - cx) * 0.8, H + 40); c.stroke();
      }
      // 消失点的光
      const vg = c.createRadialGradient(cx, vy, 0, cx, vy, 260); vg.addColorStop(0, 'rgba(255,170,240,.34)'); vg.addColorStop(1, 'rgba(255,170,240,0)');
      c.fillStyle = vg; c.fillRect(cx - 280, vy - 120, 560, 260);
      c.restore();
      // 棕榈、线框几何体
      palm(c, 78, 660, 390, 58, t, 1);
      palm(c, 1232, 680, 470, -70, t + 0.8, -1);
      wirePyramid(c, 824, 178, 0.9, t);
      wireSphere(c, 1012, 128, 34, t);
      // 右上角的 VHS 角标
      c.save(); c.fillStyle = 'rgba(94,242,255,.85)'; c.shadowColor = '#5ef2ff'; c.shadowBlur = 8;
      T.text(c, 'PLAY ▶', 1236, 60, { font: T.fonts.mono, weight: '700', size: 18, color: '#5ef2ff', align: 'right', ls: 2 });
      T.text(c, 'SP  00:' + String(20 + Math.floor(u * 2)).padStart(2, '0') + ':12', 1236, 84, { font: T.fonts.mono, size: 15, color: 'rgba(255,255,255,.8)', align: 'right', ls: 1.5 });
      c.restore();
      // 鹈鹕：青粉错位 + 霓虹勾线
      c.save(); c.globalAlpha = 0.5;
      T.Rig.stroke(c, T.Rig.makeAt(t, { x: T.RIG.x - 6, y: T.RIG.y + 2 }), '#5ef2ff', 4, { noSpokes: true, noEye: true });
      T.Rig.stroke(c, T.Rig.makeAt(t, { x: T.RIG.x + 6, y: T.RIG.y - 2 }), '#ff4fd8', 4, { noSpokes: true, noEye: true });
      c.restore();
      c.fillStyle = 'rgba(8,2,20,.4)'; c.beginPath(); c.ellipse(R.x + 4, R.y + 7, 186, 14, 0, 0, T.PI2); c.fill();
      const pal = {
        body: '#fdf4ff', bodyShade: 'rgba(255,95,162,.16)', outline: '#2a0a4a',
        bill: '#ffd166', billTip: '#ff5fa2', pouch: '#ff9ad5', pouchFold: '#c94aa0', pouchHi: 'rgba(255,255,255,.5)',
        wingTip: '#5ef2ff', wingLine: 'rgba(255,255,255,.85)', wingInner: '#9a7bff',
        scarf: '#5ef2ff', scarfDark: '#38b8e8', scarfBand: '#ff5fa2',
        leg: '#ff8ad8', legFar: '#c05ab0', foot: '#ff8ad8', footFar: '#c05ab0',
        frame: '#ff5fa2', frameHead: '#5ef2ff', fork: '#ff5fa2', fender: '#5ef2ff',
        tire: '#1a0630', rim: '#5ef2ff', spoke: 'rgba(94,242,255,.85)', hub: '#ff5fa2', crank: '#5ef2ff', pedal: '#1a0630',
        saddle: '#3a1260', handlebar: '#5ef2ff', basket: '#7b4fd0', basketDark: '#3a1260', basketHi: '#5ef2ff',
        fish: '#5ef2ff', fishDark: '#3a7fd0', fishBelly: '#fdf4ff', eye: '#1a0630', eyeHi: '#ffffff',
      };
      T.Rig.paint(c, R, pal, { lw: 3.2 });
      // 身体上的紫粉碎片
      c.save(); T.smoothPath(c, R.body, true, 0.45); c.clip();
      for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? 'rgba(154,123,255,.4)' : 'rgba(255,95,162,.3)'; const px = R.bodyC[0] - 60 + (i * 37) % 120, py = R.bodyC[1] - 30 + (i * 23) % 60; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 18, py + 4); c.lineTo(px + 8, py + 16); c.closePath(); c.fill(); }
      c.restore();
      // 霓虹勾线：白身青边、喙囊粉边、轮圈
      neonStroke(c, R.body, '#5ef2ff', 3, 18, true, 0.45, 0.9);
      neonStroke(c, R.pouch, '#ff5fa2', 2.6, 16, true, 0.4, 0.85);
      neonStroke(c, R.wing, '#ff5fa2', 2.2, 14, true, 0.45, 0.7);
      for (const wh of R.bike.wheels) neonStroke(c, T.arcPts(wh.c[0], wh.c[1], wh.r, wh.r, 0, T.PI2, 36), '#5ef2ff', 3, 16, true, false, 0.9);
      // 扫描线
      c.fillStyle = 'rgba(0,0,0,.14)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1.4);
      // VHS 故障条
      const g1 = Math.floor(T.mod(t * 0.37, 1) * 9), gy = 120 + g1 * 54, gh = 10 + (g1 % 3) * 8, gx = (g1 % 2 ? 1 : -1) * (14 + (g1 % 4) * 6);
      c.drawImage(c.canvas, 0, gy, W, gh, gx, gy, W, gh);
      c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, gy - 3, W, 2);
      T.vignette(c, W, H, 0.4, '#06010f');
    },
  });
})();

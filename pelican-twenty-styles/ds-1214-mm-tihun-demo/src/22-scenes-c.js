/* 11–15：星月夜、呐喊、立体主义、装饰艺术、波普艺术 */
(function () {
  const W = 1280, H = 720;

  // =====================================================================
  // 11 星月夜
  // =====================================================================
  function vgFlow(x, y) {
    // 天空的流场：横向波 + 三个漩涡
    let a = 0.25 + Math.sin(x * 0.007 + y * 0.013) * 0.55;
    const vs = [[280, 232, 150, 1.0], [705, 150, 128, -1.0], [1010, 300, 170, 0.9], [900, 470, 130, -0.8]];
    for (const [cx, cy, rad, spin] of vs) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      if (d < rad) {
        const w = Math.pow(1 - d / rad, 1.35) * spin * 2.3;
        a += w * (Math.atan2(dy, dx) * 0 + 1) * 0.75 + (Math.atan2(dy, dx) - a) * Math.min(1, w * 1.2);
      }
    }
    return a;
  }
  function vgStroke(c, x, y, len, col, lw, alpha, width) {
    const a = vgFlow(x, y);
    const dx = Math.cos(a) * len, dy = Math.sin(a) * len;
    const a2 = vgFlow(x + dx * 0.5, y + dy * 0.5);
    const mx = x + dx * 0.5 + Math.cos(a2) * len * 0.25, my = y + dy * 0.5 + Math.sin(a2) * len * 0.25;
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - dx / 2, y - dy / 2); c.quadraticCurveTo(mx, my, x + dx / 2, y + dy / 2); c.stroke(); c.restore();
  }
  const VG_BLUE = ['#1b3f95', '#2a57b5', '#3a6fd0', '#5b93e0', '#91bdf0', '#d7e8fb', '#16317a', '#244aa0'];
  const VG_YEL = ['#f6d75a', '#ffe98a', '#fff3c4', '#f3b83a', '#ffdf6e'];
  const VG_STARS = [[170, 120, 17], [330, 78, 13], [488, 154, 15], [640, 70, 12], [760, 104, 18], [868, 64, 12], [930, 204, 14], [796, 266, 13], [1130, 236, 12], [224, 328, 14], [610, 330, 12]];

  T.reg({
    id: 'starry', zh: '星月夜', en: 'THE STARRY NIGHT', era: '1889 年',
    accent: '#e8c547', swatch: '#1f3f8f',
    init() {
      this.bg = T.staticLayer((c) => {
        const R = T.rng(0x57a22);
        const g = c.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, '#0c1d52'); g.addColorStop(0.5, '#173a86'); g.addColorStop(1, '#2453a4');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        // 大漩涡的底色亮带
        for (const [cx, cy, rad] of [[280, 232, 150], [705, 150, 128], [1010, 300, 170], [900, 470, 130]]) {
          const rg = c.createRadialGradient(cx, cy, rad * 0.15, cx, cy, rad); rg.addColorStop(0, 'rgba(110,160,235,.42)'); rg.addColorStop(0.6, 'rgba(58,111,208,.28)'); rg.addColorStop(1, 'rgba(20,49,122,0)');
          c.fillStyle = rg; c.beginPath(); c.arc(cx, cy, rad, 0, T.PI2); c.fill();
        }
        // 满天的短笔触
        for (let i = 0; i < 880; i++) {
          const x = R() * W, y = R() * 590;
          const nearV = Math.hypot(x - 280, y - 232) < 170 || Math.hypot(x - 705, y - 150) < 150 || Math.hypot(x - 1010, y - 300) < 190 || Math.hypot(x - 900, y - 470) < 150;
          const col = R() < (nearV ? 0.3 : 0.16) ? VG_YEL[Math.floor(R() * VG_YEL.length)] : VG_BLUE[Math.floor(R() * VG_BLUE.length)];
          vgStroke(c, x, y, 18 + R() * 26, col, 3.2 + R() * 3.6, 0.62 + R() * 0.3);
        }
        // 漩涡的同心亮笔触
        for (const [cx, cy, rad, spin] of [[280, 232, 150, 1], [705, 150, 128, -1], [1010, 300, 170, 0.9], [900, 470, 130, -0.8]]) {
          for (let ring = 0; ring < 7; ring++) {
            const rr = rad * (0.16 + ring * 0.125);
            const segs = 8 + ring * 5;
            for (let s = 0; s < segs; s++) {
              const a0 = (s / segs) * T.PI2 + ring * 0.4 + R() * 0.15, da = (T.PI2 / segs) * (0.5 + R() * 0.3) * spin;
              c.save(); c.strokeStyle = R() < 0.28 ? VG_YEL[Math.floor(R() * VG_YEL.length)] : VG_BLUE[Math.floor(R() * 3 + 2)]; c.lineWidth = 4 + R() * 3.4; c.lineCap = 'round'; c.globalAlpha = 0.75 + R() * 0.22;
              c.beginPath(); c.arc(cx, cy, rr, a0, a0 + da, spin < 0); c.stroke(); c.restore();
            }
          }
        }
        // 星星：一圈圈黄白笔触
        for (const [sx, sy, sr] of VG_STARS) {
          for (let ring = 3; ring >= 1; ring--) {
            const rr = sr * (1 + ring * 0.72);
            for (let s = 0; s < 14 + ring * 5; s++) {
              const a0 = R() * T.PI2, da = 0.25 + R() * 0.45;
              c.strokeStyle = ring === 1 ? 'rgba(255,240,170,.95)' : ring === 2 ? 'rgba(250,214,96,.8)' : 'rgba(200,222,250,.55)';
              c.lineWidth = 3.2 + R() * 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(sx, sy, rr + (R() - 0.5) * 8, a0, a0 + da); c.stroke();
            }
          }
          c.fillStyle = '#fff7cf'; c.beginPath(); c.arc(sx, sy, sr * 0.62, 0, T.PI2); c.fill();
          c.fillStyle = '#f6d75a'; c.beginPath(); c.arc(sx, sy, sr * 0.88, 0, T.PI2); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#f3c64a';
        }
        // 月牙
        const mx = 1120, my = 128;
        for (let ring = 4; ring >= 1; ring--) {
          const rr = 44 + ring * 22;
          for (let s = 0; s < 22 + ring * 4; s++) { const a0 = R() * T.PI2, da = 0.25 + R() * 0.4; c.strokeStyle = ring < 3 ? 'rgba(250,214,96,.8)' : 'rgba(200,222,250,.5)'; c.lineWidth = 3.4 + R() * 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(mx, my, rr, a0, a0 + da); c.stroke(); }
        }
        c.fillStyle = '#f9dc62'; c.beginPath(); c.arc(mx, my, 50, 0, T.PI2); c.fill();
        c.fillStyle = '#ffef9a'; c.beginPath(); c.arc(mx - 6, my - 4, 34, 0, T.PI2); c.fill();
        c.fillStyle = '#173a86'; c.beginPath(); c.arc(mx + 17, my - 10, 44, 0, T.PI2); c.fill();
        c.strokeStyle = '#f9dc62'; c.lineWidth = 5; c.beginPath(); c.arc(mx + 17, my - 10, 44, 2.4, 4.2); c.stroke();
        // 山丘与村庄
        c.fillStyle = '#1b3c74'; T.smoothPath(c, [[0, 556], [180, 522], [430, 548], [700, 510], [980, 540], [1280, 500], [1280, 720], [0, 720]], true, 0.35); c.fill();
        c.strokeStyle = '#0e2152'; c.lineWidth = 5; T.smoothPath(c, [[0, 556], [180, 522], [430, 548], [700, 510], [980, 540], [1280, 500]], false, 0.35); c.stroke();
        for (let i = 0; i < 80; i++) { const x = R() * W, y = 540 + R() * 80; c.strokeStyle = R() < 0.4 ? 'rgba(110,160,235,.6)' : 'rgba(12,30,76,.7)'; c.lineWidth = 4 + R() * 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 24, y - 8, x + 48, y + 2); c.stroke(); }
        c.fillStyle = '#11295c'; T.smoothPath(c, [[0, 620], [220, 588], [520, 608], [760, 590], [1040, 600], [1280, 578], [1280, 720], [0, 720]], true, 0.35); c.fill();
        // 村庄：尖顶教堂和亮窗小屋
        const vx = 930, vy = 620;
        c.fillStyle = '#0b1b40'; c.strokeStyle = '#071230'; c.lineWidth = 4;
        // 教堂
        c.beginPath(); c.moveTo(vx - 44, vy); c.lineTo(vx - 44, vy - 70); c.lineTo(vx, vy - 164); c.lineTo(vx + 44, vy - 70); c.lineTo(vx + 44, vy); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#f6d75a'; c.fillRect(vx - 10, vy - 82, 20, 26);
        // 屋顶群
        for (const b of [[vx + 52, vy + 4, 74, 52, 26], [vx - 130, vy + 10, 68, 48, 24], [vx - 60, vy + 12, 54, 42, 20], [vx + 130, vy + 14, 80, 50, 22], [vx + 212, vy + 18, 64, 44, 20], [vx - 200, vy + 22, 70, 40, 18]]) {
          c.fillStyle = '#102453'; c.strokeStyle = '#071230'; c.lineWidth = 3.6;
          c.fillRect(b[0], b[1], b[2], b[3]); c.strokeRect(b[0], b[1], b[2], b[3]);
          c.fillStyle = '#1c3a72'; c.beginPath(); c.moveTo(b[0] - 8, b[1]); c.lineTo(b[0] + b[2] / 2, b[1] - b[4]); c.lineTo(b[0] + b[2] + 8, b[1]); c.closePath(); c.fill(); c.stroke();
          for (let wx = 0; wx < 2; wx++) for (let wy = 0; wy < 2; wy++) if (R() < 0.7) { c.fillStyle = '#f6d75a'; c.fillRect(b[0] + 12 + wx * (b[2] * 0.45), b[1] + 12 + wy * 18, 12, 11); }
        }
        // 柏树（右侧，像一团向上窜的深色火焰）
        const cxT = 1214;
        c.save();
        const cyPts = [[cxT - 64, 720], [cxT - 58, 610], [cxT - 44, 520], [cxT - 50, 430], [cxT - 28, 340], [cxT - 30, 250], [cxT - 6, 150], [cxT + 8, 228], [cxT + 24, 306], [cxT + 26, 404], [cxT + 46, 496], [cxT + 54, 590], [cxT + 66, 720]];
        c.fillStyle = '#0a1a24'; T.smoothPath(c, cyPts, true, 0.45); c.fill();
        c.strokeStyle = '#050d14'; c.lineWidth = 6; c.stroke();
        c.save(); T.smoothPath(c, cyPts, true, 0.45); c.clip();
        for (let i = 0; i < 130; i++) {
          const x = cxT - 70 + R() * 140, y = 140 + R() * 580;
          c.strokeStyle = R() < 0.3 ? '#1f4a3a' : R() < 0.6 ? '#16382f' : '#0b2024'; c.lineWidth = 4 + R() * 4; c.lineCap = 'round';
          c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 26, x + R() * 26 - 8, y - 48 - R() * 26); c.stroke();
        }
        c.restore(); c.restore();
        T.grain(c, W, H, 5, 1000, 0.06, '#ffffff', '#000000', 1.6);
      });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      // 星星呼吸
      for (const [sx, sy, sr] of VG_STARS) {
        const k = 0.55 + 0.45 * Math.sin(t * 4 + sx * 0.03);
        c.fillStyle = 'rgba(255,246,200,' + (0.35 * k) + ')'; c.beginPath(); c.arc(sx, sy, sr * (0.9 + 0.35 * k), 0, T.PI2); c.fill();
      }
      // 沿着流场游动的亮笔触
      const Q = T.rng(33);
      for (let i = 0; i < 48; i++) {
        const cx = Q(), cy = Q(), ph = Q() * 6.28, sp = 2.5 + Q() * 3;
        const x = (cx * W + Math.cos(t * 0.7 + ph) * 40 + t * 10) % W, y = 40 + cy * 480 + Math.sin(t * 0.9 + ph) * 24;
        const a = Math.max(0, Math.sin(t * sp + ph));
        if (a < 0.15) continue;
        vgStroke(c, x, y, 22 + (i % 4) * 5, i % 3 === 0 ? '#ffe98a' : '#a9cdf5', 4.2, a * 0.72);
      }
      c.fillStyle = 'rgba(5,12,40,.34)'; c.beginPath(); c.ellipse(R.x + 4, R.y + 6, 184, 13, 0, 0, T.PI2); c.fill();

      const pal = {
        body: '#f3e7b4', bodyShade: 'rgba(27,63,149,.2)', outline: '#0d1a44',
        bill: '#f4b53c', billTip: '#e8852c', pouch: '#f8d15b', pouchFold: '#c98a26', pouchHi: 'rgba(255,248,206,.5)',
        wingTip: '#1b3a8a', wingLine: 'rgba(160,200,246,.85)', wingInner: '#2b56b0',
        scarf: '#58c4c8', scarfDark: '#2f8fa8', scarfBand: '#f4b53c',
        leg: '#e8a23c', legFar: '#b57a2a', foot: '#e8a23c', footFar: '#b57a2a',
        frame: '#2e7f7a', frameHead: '#1f5e6c', fork: '#3a8e88', fender: '#e8c34a',
        tire: '#0d1838', rim: '#e8c34a', spoke: 'rgba(232,195,74,.82)', hub: '#f4b53c', crank: '#e8c34a', pedal: '#0d1838',
        saddle: '#1b2a58', handlebar: '#e8c34a', basket: '#b9762e', basketDark: '#1f3a78', basketHi: '#f4b53c',
        fish: '#6fb4c9', fishDark: '#2b56b0', fishBelly: '#f3e7b4', eye: '#0b1638', eyeHi: '#fff7cf',
      };
      T.Rig.paint(c, R, pal, { lw: 3.4 });
      // 星光般旋转的厚涂笔触
      const P = T.rng(1889);
      function swirlDabs(poly, cols, n, len, wid, alpha) {
        c.save(); T.smoothPath(c, poly, true, 0.42); c.clip();
        const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        for (let i = 0; i < n; i++) {
          const x = x0 + P() * (x1 - x0), y = y0 + P() * (y1 - y0), a = (P() - 0.5) * 1.4 + 0.3;
          c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = cols[Math.floor(P() * cols.length)]; c.lineWidth = wid * (0.7 + P() * 0.6); c.lineCap = 'round'; c.globalAlpha = alpha * (0.6 + P() * 0.4);
          const l = len * (0.7 + P() * 0.6); c.beginPath(); c.moveTo(-l / 2, 0); c.quadraticCurveTo(0, -wid * 0.9, l / 2, 0); c.stroke(); c.restore();
        }
        c.restore();
      }
      swirlDabs(R.body, ['#fff4c8', '#e8d79c', '#9db8e8', '#2a57b5', '#f6d75a'], 42, 24, 4.5, 0.78);
      swirlDabs(R.bodyC ? R.body : R.body, ['#0d1a44'], 1, 1, 1, 0);
      swirlDabs(R.wing, ['#3a6fd0', '#5b93e0', '#91bdf0', '#16317a', '#f6d75a'], 30, 24, 5, 0.8);
      swirlDabs(R.wingTip, ['#2b56b0', '#5b93e0', '#0d1a44', '#91bdf0'], 26, 22, 5, 0.75);
      swirlDabs(R.pouch, ['#ffe98a', '#f3b83a', '#ffd45a', '#e8852c', '#fff3c4'], 26, 22, 5, 0.8);
      swirlDabs(R.scarfTails[1], ['#7fd8d8', '#3fa8b8', '#b4ecec', '#2f8fa8'], 22, 22, 5, 0.85);
      swirlDabs(R.head, ['#fff4c8', '#e8d79c', '#b4cdf0'], 10, 16, 4.2, 0.7);
      // 深蓝粗轮廓（手绘式）
      c.save(); c.strokeStyle = '#0b183e'; c.lineWidth = 3.4; c.lineJoin = 'round'; c.lineCap = 'round';
      T.smoothPath(c, R.body, true, 0.45); c.stroke();
      T.smoothPath(c, R.pouch, true, 0.4); c.stroke();
      c.restore();
      // p5.brush 的厚涂亮线
      T.addBrush(T.arcPts(R.headC[0] - 2, R.headC[1] - 4, 108, 108, Math.PI * 0.86, Math.PI * 1.34, 14), 'rgba(246,215,90,.68)', 0.9, 'pastel', false);
      T.addBrush(T.arcPts(R.bodyC[0], R.bodyC[1], 96, 74, Math.PI * 1.1, Math.PI * 1.72, 12), 'rgba(255,238,170,.7)', 0.85, 'pastel', false);
      T.addBrush([[120, 250], [200, 200], [280, 236], [332, 300], [292, 352]], 'rgba(145,189,240,.62)', 0.92, 'pastel', false, true);
      T.addBrush([[610, 140], [680, 96], [754, 124], [792, 190], [748, 238], [676, 214]], 'rgba(255,233,138,.62)', 0.9, 'pastel', false, true);
      T.addBrush([[870, 290], [950, 246], [1040, 286], [1082, 360], [1020, 410], [932, 382]], 'rgba(91,147,224,.6)', 0.9, 'pastel', false, true);
      // 柏树的摆动笔触
      T.addBrush([[1214, 620], [1210, 480], [1218, 330], [1210, 210]], 'rgba(18,46,40,.7)', 0.8, '2B', false, true);
    },
  });

  // =====================================================================
  // 12 呐喊
  // =====================================================================
  function screamSky(c, t) {
    const bands = [
      ['#54202e', -40, 70, 26],
      ['#8f2630', 60, 26, 28],
      ['#c5392a', 110, 36, 32],
      ['#e65a2b', 168, 30, 34],
      ['#f18b3a', 222, 34, 30],
      ['#f6b04a', 286, 24, 28],
      ['#f6d27a', 336, 22, 24],
      ['#e98a3a', 392, 18, 22],
    ];
    // 先铺一层暖色底，避免色带之间露出底色
    const skyG = c.createLinearGradient(0, 0, 0, 420); skyG.addColorStop(0, '#54202e'); skyG.addColorStop(0.28, '#a52f2b'); skyG.addColorStop(0.55, '#e65a2b'); skyG.addColorStop(0.8, '#f18b3a'); skyG.addColorStop(1, '#f6d27a');
    c.fillStyle = skyG; c.fillRect(0, 0, W, 440);
    // 一道一道波浪色带
    for (const [col, base, amp, lw] of bands) {
      c.fillStyle = col; c.beginPath();
      const top = [], bot = [];
      for (let x = -20; x <= W + 20; x += 24) {
        const k = x / W;
        const w1 = Math.sin(x * 0.0062 + t * 1.1 + base * 0.017) * amp;
        const w2 = Math.sin(x * 0.014 - t * 0.8 + base * 0.01) * amp * 0.38;
        const bend = Math.sin(k * 3.1 + base * 0.03) * 26;
        top.push([x, base + w1 + w2 + bend - lw]);
        bot.push([x, base + w1 + w2 + bend + lw]);
      }
      c.moveTo(top[0][0], top[0][1]); for (const p of top) c.lineTo(p[0], p[1]);
      for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]);
      c.closePath(); c.fill();
      // 色带边缘的暗线
      c.strokeStyle = 'rgba(58,22,26,.55)'; c.lineWidth = 3.6; c.beginPath();
      top.forEach((p, i) => i ? c.lineTo(p[0], p[1] + 2) : c.moveTo(p[0], p[1] + 2)); c.stroke();
    }
    // 天空里的几道粗细笔触
    c.strokeStyle = 'rgba(255,214,120,.5)'; c.lineWidth = 6; c.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const y = 120 + i * 56 + Math.sin(t * 1.3 + i) * 16;
      c.beginPath(); c.moveTo(760 + i * 34, y); c.bezierCurveTo(900, y - 44, 1080, y + 36, 1280, y - 18); c.stroke();
    }
  }

  T.reg({
    id: 'scream', zh: '呐喊', en: 'THE SCREAM', era: '1893 年',
    accent: '#e85d2a', swatch: '#d94b2b',
    init() {
      this.bg = T.staticLayer((c) => {
        const R = T.rng(0x5c2ea);
        // 峡湾与远山
        const g = c.createLinearGradient(0, 390, 0, 720); g.addColorStop(0, '#294f6d'); g.addColorStop(0.45, '#1b3a55'); g.addColorStop(1, '#12283c');
        c.fillStyle = g; c.fillRect(0, 390, W, 330);
        // 远山
        c.fillStyle = '#16354f'; T.smoothPath(c, [[560, 430], [700, 360], [860, 386], [1010, 344], [1160, 392], [1280, 360], [1280, 470], [560, 470]], true, 0.4); c.fill();
        c.fillStyle = '#0f2a42'; T.smoothPath(c, [[700, 452], [860, 414], [1020, 440], [1180, 406], [1280, 420], [1280, 540], [700, 540]], true, 0.4); c.fill();
        // 水面的旋纹
        for (let i = 0; i < 120; i++) {
          const x = 420 + R() * 860, y = 444 + R() * 140;
          c.strokeStyle = R() < 0.45 ? 'rgba(96,156,176,.62)' : R() < 0.75 ? 'rgba(18,40,60,.7)' : 'rgba(226,150,80,.42)';
          c.lineWidth = 4 + R() * 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 26, y + (R() - 0.5) * 16, x + 54 + R() * 30, y + (R() - 0.5) * 12); c.stroke();
        }
        // 左下和右下的深色岸
        c.fillStyle = '#182a3c'; T.smoothPath(c, [[0, 610], [220, 580], [360, 610], [360, 720], [0, 720]], true, 0.35); c.fill();
        // 木桥的桥板（前景）
        c.fillStyle = '#6e4330'; c.fillRect(0, 598, W, 122);
        c.strokeStyle = '#2e1b16'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 598); c.lineTo(W, 598); c.stroke();
        for (let i = 0; i < 24; i++) {
          const x = i * 60 - 20;
          c.strokeStyle = 'rgba(40,24,18,.72)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 600); c.lineTo(x - 44, H); c.stroke();
        }
        for (let i = 0; i < 40; i++) { const x = R() * W, y = 606 + R() * 100; c.strokeStyle = 'rgba(180,110,70,.3)'; c.lineWidth = 3 + R() * 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30 + R() * 50, y + 4); c.stroke(); }
        // 斜向的桥栏：从画面中右一路向上
        const railA = [610, 592], railB = [1280, 404];
        c.save();
        // 栏杆的扶手
        c.strokeStyle = '#2a1814'; c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(railA[0], railA[1]); c.lineTo(railB[0], railB[1]); c.stroke();
        c.strokeStyle = '#8a5236'; c.lineWidth = 11; c.beginPath(); c.moveTo(railA[0], railA[1] - 3); c.lineTo(railB[0], railB[1] - 3); c.stroke();
        // 立柱
        for (let i = 0; i < 6; i++) {
          const k = i / 5, x = T.lerp(railA[0], railB[0], k), y = T.lerp(railA[1], railB[1], k);
          const hgt = 150 * (1 - k * 0.72);
          c.strokeStyle = '#2a1814'; c.lineWidth = 14 - k * 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - hgt * 0.12, y + hgt); c.stroke();
          c.strokeStyle = '#7a4830'; c.lineWidth = 7 - k * 2.5; c.beginPath(); c.moveTo(x - 1, y); c.lineTo(x - hgt * 0.12 - 1, y + hgt); c.stroke();
        }
        // 远处两个黑衣人
        for (const [fx, fy, fk] of [[1128, 482, 1.0], [1190, 448, 0.86]]) {
          c.fillStyle = '#141414'; T.smoothPath(c, [[fx - 12 * fk, fy], [fx - 16 * fk, fy - 58 * fk], [fx - 6 * fk, fy - 96 * fk], [fx + 8 * fk, fy - 96 * fk], [fx + 16 * fk, fy - 54 * fk], [fx + 12 * fk, fy]], true, 0.4); c.fill();
          c.fillStyle = '#e6d2b0'; c.beginPath(); c.arc(fx, fy - 108 * fk, 9 * fk, 0, T.PI2); c.fill();
          c.fillStyle = '#141414'; c.beginPath(); c.arc(fx, fy - 112 * fk, 10 * fk, Math.PI, T.PI2); c.fill();
        }
        c.restore();
        T.vignette(c, W, H, 0.34, '#160a0a');
      });
      this.scratch = T.newCanvas(W, H);
      this.sctx = this.scratch.getContext('2d');
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      // 天空（动态波动）盖在最底层
      screamSky(c, t);
      // 把峡湾和桥的下半部分叠上去：直接重画 bg 的下半部
      c.drawImage(s.bg, 0, 388, W, 332, 0, 388, W, 332);
      // 水面的流动亮笔触
      for (let i = 0; i < 22; i++) {
        const x = 480 + ((i * 73 + t * 34) % 760), y = 452 + (i * 37) % 118;
        c.strokeStyle = i % 3 === 0 ? 'rgba(236,160,86,.5)' : 'rgba(120,180,196,.48)'; c.lineWidth = 4.5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 26, y - 10 + Math.sin(t * 3 + i) * 6, x + 62, y + 2); c.stroke();
      }
      // 桥板往前滚
      for (let i = 0; i < 14; i++) {
        const x = T.mod(i * 110 - t * 200, 1500) - 80;
        c.strokeStyle = 'rgba(38,22,16,.5)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 600); c.lineTo(x - 40, 720); c.stroke();
        c.strokeStyle = 'rgba(190,120,76,.32)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 28, 606); c.lineTo(x - 8, 716); c.stroke();
      }
      // 把变形的鹈鹕画进暂存画布
      const sc = s.sctx; sc.clearRect(0, 0, W, H);
      const pal = {
        body: '#f1dfbf', bodyShade: 'rgba(210,90,50,.24)', outline: '#2a1a1c',
        bill: '#f2a13a', billTip: '#d84a28', pouch: '#f6c45a', pouchFold: '#b34a2c', pouchHi: 'rgba(255,232,190,.5)',
        wingTip: '#2b4a6c', wingLine: 'rgba(232,200,120,.8)', wingInner: '#3f6e88',
        scarf: '#2b7a8f', scarfDark: '#1f536b', scarfBand: '#e8a23a',
        leg: '#e89a3a', legFar: '#b26a2a', foot: '#e89a3a', footFar: '#b26a2a',
        frame: '#7a3a2a', frameHead: '#4f2a22', fork: '#7a3a2a', fender: null,
        tire: '#201820', rim: '#d99a4a', spoke: 'rgba(230,180,110,.72)', hub: '#d99a4a', crank: '#4f2a22', pedal: '#201820',
        saddle: '#4f2a22', handlebar: '#4f2a22', basket: '#a8643a', basketDark: '#5a3222', basketHi: '#e2a35f',
        fish: '#7fb0b8', fishDark: '#2f6a7e', fishBelly: '#f3e3c4', eye: '#2a1a1c', eyeHi: '#fff3da',
      };
      T.Rig.paint(sc, R, pal, { lw: 3.8 });
      // 声波环：从喙尖向外扩散
      const bx = R.bill[4][0], by = R.bill[4][1];
      for (let i = 0; i < 4; i++) {
        const ph = T.mod(t * 1.7 + i * 0.25, 1);
        const rr = 46 + ph * 130, alpha = (1 - ph) * 0.85;
        c.save(); c.strokeStyle = 'rgba(255,236,196,' + alpha + ')'; c.lineWidth = 7 - ph * 3; c.lineCap = 'round';
        c.beginPath(); c.arc(bx - 4, by, rr, -0.7, 0.75); c.stroke();
        c.strokeStyle = 'rgba(42,26,28,' + alpha * 0.8 + ')'; c.lineWidth = 2.6; c.beginPath(); c.arc(bx - 4, by, rr + 8, -0.62, 0.65); c.stroke(); c.restore();
      }
      // 水平切条扭曲
      const AMP = 9.5, STEP = 3;
      c.save();
      for (let y = 0; y < H; y += STEP) {
        const dy = y - R.y;
        const amp = AMP * (0.55 + 0.45 * Math.exp(-Math.pow(dy / 230, 2)));
        const dx = amp * Math.sin(y * 0.021 + t * 4.0) + amp * 0.4 * Math.sin(y * 0.047 - t * 2.4);
        c.drawImage(s.scratch, 0, y, W, STEP, dx, y, W, STEP);
      }
      c.restore();
      // 轮廓外再甩几笔，让它更不安
      c.save(); c.translate(-5 + Math.sin(t * 4) * 3, 2); T.Rig.stroke(c, R, 'rgba(42,26,28,.35)', 2.4, { noSpokes: true, noFish: true, scarf: false }); c.restore();
      // 桥栏上的风
      T.addBrush([[660, 596], [740, 552], [820, 528]], 'rgba(42,24,20,.72)', 0.95, '2B', false, true);
      T.addBrush([[250, 470], [330, 438], [410, 452]], 'rgba(120,40,28,.7)', 0.9, 'pastel', false, true);
      T.addBrush([[500, 260], [580, 228], [660, 250], [720, 228]], 'rgba(255,214,120,.7)', 0.95, 'pastel', false, true);
      T.addBrush([[840, 180], [920, 148], [1000, 168], [1060, 140]], 'rgba(232,90,43,.7)', 0.9, 'pastel', false, true);
      T.addBrush([[760, 360], [860, 330], [960, 350], [1050, 322]], 'rgba(246,176,74,.68)', 0.9, 'pastel', false, true);
    },
  });

  // =====================================================================
  // 13 立体主义
  // =====================================================================
  function cubistBg(c) {
    const R = T.rng(0xc8b15);
    const cols = ['#b49c74', '#8f8a7e', '#d4c6a8', '#6f6656', '#a58a62', '#7d8790', '#c2b08c', '#5e5446', '#988670'];
    c.fillStyle = '#6c6456'; c.fillRect(0, 0, W, H);
    // 大块分割面
    const lines = [];
    for (let i = 0; i < 26; i++) {
      const x = R() * W, y = R() * H, w = 160 + R() * 420, h = 130 + R() * 340, rot = (R() - 0.5) * 1.2;
      const pts = [[-w / 2, -h / 2], [w / 2, -h / 2 + (R() - 0.5) * 80], [w / 2 + (R() - 0.5) * 80, h / 2], [-w / 2 + (R() - 0.5) * 60, h / 2 + (R() - 0.5) * 50]].map((p) => T.rotatePt(p[0], p[1], 0, 0, rot)).map((p) => [p[0] + x, p[1] + y]);
      c.fillStyle = cols[Math.floor(R() * cols.length)]; c.globalAlpha = 0.42 + R() * 0.38; T.polyPath(c, pts, true); c.fill();
      c.globalAlpha = 1; c.strokeStyle = 'rgba(34,28,22,.72)'; c.lineWidth = 3.4 + R() * 2.4; T.polyPath(c, pts, true); c.stroke();
    }
    // 木纹块
    c.save(); c.translate(1120, 130); c.rotate(-0.20); c.fillStyle = '#9a7347'; c.fillRect(-130, -92, 260, 184); c.strokeStyle = '#2d231b'; c.lineWidth = 5; c.strokeRect(-130, -92, 260, 184);
    c.beginPath(); c.rect(-130, -92, 260, 184); c.clip();
    for (let i = 0; i < 12; i++) { c.strokeStyle = 'rgba(62,42,24,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-130, -80 + i * 15); c.bezierCurveTo(-50, -92 + i * 15 + Math.sin(i) * 10, 40, -68 + i * 15, 130, -82 + i * 15); c.stroke(); }
    c.restore();
    // 报纸拼贴
    c.save(); c.translate(1088, 560); c.rotate(0.08); c.fillStyle = '#e1d4b6'; c.strokeStyle = '#2d231b'; c.lineWidth = 4; c.fillRect(-128, -102, 256, 204); c.strokeRect(-128, -102, 256, 204);
    c.fillStyle = '#2d231b'; T.text(c, 'LE PELICAN', 0, -58, { font: T.fonts.serif, weight: '700', size: 36, align: 'center', color: '#2d231b' });
    c.fillRect(-116, -44, 232, 3); T.text(c, 'JOURNAL DES VINGT CADRES', 0, -22, { font: T.fonts.sans, weight: '600', size: 11, align: 'center', color: '#4a3a2c', ls: 1.2 });
    for (let col = 0; col < 3; col++) for (let j = 0; j < 8; j++) { c.fillStyle = 'rgba(52,42,32,.5)'; c.fillRect(-116 + col * 80, -4 + j * 11, 64 - (j % 3) * 12, 3.2); }
    c.restore();
    // 乐谱条
    c.save(); c.translate(1030, 326); c.rotate(-0.12); c.fillStyle = '#d7c9a8'; c.strokeStyle = '#2d231b'; c.lineWidth = 3.6; c.fillRect(-130, -62, 260, 124); c.strokeRect(-130, -62, 260, 124);
    c.strokeStyle = 'rgba(40,32,26,.75)'; c.lineWidth = 1.8; for (let st = 0; st < 2; st++) for (let l = 0; l < 5; l++) { c.beginPath(); c.moveTo(-118, -42 + st * 54 + l * 6); c.lineTo(118, -42 + st * 54 + l * 6); c.stroke(); }
    for (let i = 0; i < 8; i++) { const x = -102 + i * 28, y = -40 + (i % 4) * 5 + (i > 3 ? 54 : 0); c.fillStyle = '#2d231b'; c.beginPath(); c.ellipse(x, y, 6, 4.4, -0.4, 0, T.PI2); c.fill(); c.fillRect(x + 4, y - 20, 2.6, 20); }
    c.restore();
    // 棋盘格碎片
    c.save(); c.translate(118, 554); c.rotate(0.26); c.fillStyle = '#d6c8a9'; c.fillRect(-84, -84, 168, 168);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { c.fillStyle = (i + j) % 2 ? '#2d231b' : '#d6c8a9'; c.fillRect(-84 + i * 33.6, -84 + j * 33.6, 33.6, 33.6); }
    c.strokeStyle = '#2d231b'; c.lineWidth = 4; c.strokeRect(-84, -84, 168, 168); c.restore();
    // 酒瓶、吉他、高脚杯的轮廓
    c.strokeStyle = '#2a211a'; c.lineWidth = 5; c.lineJoin = 'round';
    c.save(); c.translate(786, 160); c.rotate(-0.08);
    c.beginPath(); c.moveTo(-16, -72); c.lineTo(-16, -30); c.quadraticCurveTo(-46, -8, -46, 26); c.lineTo(-46, 80); c.lineTo(46, 80); c.lineTo(46, 26); c.quadraticCurveTo(46, -8, 16, -30); c.lineTo(16, -72); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(-22, -72); c.lineTo(22, -72); c.stroke(); c.fillStyle = 'rgba(74,86,96,.35)'; c.fill();
    c.restore();
    c.save(); c.translate(182, 148); c.rotate(0.18); c.strokeStyle = '#2a211a'; c.lineWidth = 5.4;
    c.beginPath(); c.ellipse(0, 24, 44, 54, 0, 0, T.PI2); c.stroke(); c.beginPath(); c.ellipse(0, -8, 26, 30, 0, 0, T.PI2); c.stroke();
    c.beginPath(); c.moveTo(-8, -36); c.lineTo(-14, -140); c.lineTo(14, -140); c.lineTo(8, -36); c.stroke(); c.beginPath(); c.arc(0, 24, 12, 0, T.PI2); c.stroke();
    c.restore();
    // 印刷字母与数字
    T.text(c, '20', 1000, 232, { font: T.fonts.didone, weight: '700', size: 116, color: 'rgba(42,33,26,.72)' });
    T.text(c, 'PELICAN', 560, 96, { font: T.fonts.display, weight: '700', size: 40, color: 'rgba(42,33,26,.56)', ls: 6 });
    // 排线阴影
    for (let i = 0; i < 14; i++) {
      const x = 100 + R() * 1080, y = 100 + R() * 520;
      c.strokeStyle = 'rgba(36,28,22,.25)'; c.lineWidth = 2; c.save(); c.translate(x, y); c.rotate(-0.7);
      for (let j = 0; j < 6; j++) { c.beginPath(); c.moveTo(j * 9, -30); c.lineTo(j * 9 - 8, 30); c.stroke(); } c.restore();
    }
    T.grain(c, W, H, 77, 2000, 0.1, '#f4e8ce', '#241c16', 2);
    T.vignette(c, W, H, 0.32, '#241c14');
  }

  T.reg({
    id: 'cubism', zh: '立体主义', en: 'CUBISM', era: '约 1912 年',
    accent: '#6e5a43', swatch: '#9c8a6b',
    init() {
      this.bg = T.staticLayer(cubistBg);
      this.scratch = T.newCanvas(W, H);
      this.sctx = this.scratch.getContext('2d');
      // 把骨架的包围盒切成六块碎片，每块取一个错位的视角
      const cuts = [[280, 160], [800, 160], [800, 670], [280, 670]];
      const p1t = [532, 160], p1m = [462, 398], p1b = [430, 670];
      const p2t = [654, 160], p2m = [694, 376], p2b = [724, 670];
      const lY = [280, 398], rY = [800, 374];
      this.shards = [
        { pts: [cuts[0], p1t, p1m, lY], dx: -10, dy: 5, tint: 'rgba(206,188,150,.22)' },
        { pts: [p1t, p2t, p2m, p1m], dx: 6, dy: -8, tint: 'rgba(210,196,164,.16)' },
        { pts: [p2t, [800, 160], rY, p2m], dx: 12, dy: 2, tint: 'rgba(90,104,116,.18)' },
        { pts: [lY, p1m, p1b, cuts[3]], dx: -6, dy: -4, tint: 'rgba(84,100,112,.16)' },
        { pts: [p1m, p2m, p2b, p1b], dx: 4, dy: 8, tint: 'rgba(190,166,126,.18)' },
        { pts: [p2m, rY, cuts[2], p2b], dx: 11, dy: -5, tint: 'rgba(200,186,156,.16)' },
      ];
      this.cutLines = [[p1t, p1m, p1b], [p2t, p2m, p2b], [lY, p1m, p2m, rY]];
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      // 缓慢挪动的拼贴纸片和阴影
      c.save(); c.translate(Math.sin(t * 0.8) * 12, Math.cos(t * 0.7) * 8);
      c.fillStyle = 'rgba(38,30,24,.22)'; c.save(); c.translate(14, 16); c.beginPath(); c.arc(860, 168, 40, 0, T.PI2); c.fill(); c.restore();
      c.fillStyle = 'rgba(226,212,184,.85)'; c.strokeStyle = '#2b211a'; c.lineWidth = 4; c.beginPath(); c.arc(860, 168, 40, 0, T.PI2); c.fill(); c.stroke();
      c.fillStyle = '#2b211a'; c.beginPath(); c.arc(860, 168, 9, 0, T.PI2); c.fill(); c.restore();
      // 背景上浮动的斜线
      c.save(); c.strokeStyle = 'rgba(30,24,18,.4)'; c.lineWidth = 4; c.setLineDash([34, 16]); c.lineDashOffset = -t * 30;
      c.beginPath(); c.moveTo(60, 430); c.lineTo(1220, 300); c.stroke(); c.restore();

      // 先把平涂的骨架画到暂存画布
      const sc = s.sctx; sc.clearRect(0, 0, W, H);
      const pal = {
        body: '#d9c9a8', bodyShade: 'rgba(70,58,44,.2)', outline: '#2a211a',
        bill: '#b38c50', billTip: '#8a5a2c', pouch: '#cba35c', pouchFold: '#6e4a26', pouchHi: 'rgba(246,234,208,.36)',
        wingTip: '#4b5761', wingLine: 'rgba(42,33,26,.75)', wingInner: '#6d7a80',
        scarf: '#8f3a2a', scarfDark: '#5e2a22', scarfBand: '#b08a4e',
        leg: '#b58a4e', legFar: '#8b6a3c', foot: '#b58a4e', footFar: '#8b6a3c',
        frame: '#3b4b55', frameHead: '#2a343d', fork: '#3b4b55', fender: null,
        tire: '#241c16', rim: '#c9b080', spoke: 'rgba(180,160,120,.62)', hub: '#2a211a', crank: '#2a211a', pedal: '#241c16',
        saddle: '#4a3626', handlebar: '#2a211a', basket: '#9a7a4a', basketDark: '#5a4026', basketHi: '#d2b47a',
        fish: '#7b9199', fishDark: '#3f5560', fishBelly: '#e6d8bc', eye: '#2a211a', eyeHi: '#f6ecd4',
      };
      T.Rig.paint(sc, R, pal, { lw: 3.6 });
      // 第一层：错位的重影
      c.save(); c.globalAlpha = 0.32;
      for (const [ox, oy] of [[-9, 4], [9, -4]]) {
        c.save(); c.beginPath(); c.rect(260, 140, 560, 550); c.clip(); c.drawImage(s.scratch, ox, oy); c.restore();
      }
      c.restore();
      // 第二层：按碎片裁切，每块换一个视角
      for (const sh of s.shards) {
        c.save(); T.polyPath(c, sh.pts, true); c.clip();
        c.drawImage(s.scratch, sh.dx, sh.dy);
        c.fillStyle = sh.tint; c.fillRect(260, 140, 560, 550);
        c.restore();
      }
      // 第三层：切缝粗线
      c.save(); c.strokeStyle = '#2a211a'; c.lineWidth = 5; c.lineJoin = 'round'; c.lineCap = 'round';
      for (const ln of s.cutLines) { c.beginPath(); ln.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
      c.restore();
      // 第四层：身体上的半透明色面和第二个眼睛
      c.save(); T.smoothPath(c, R.body, true, 0.45); c.clip();
      c.fillStyle = 'rgba(196,150,84,.34)'; c.beginPath(); c.moveTo(R.bodyC[0] - 70, R.bodyC[1] - 40); c.lineTo(R.bodyC[0] + 14, R.bodyC[1] - 54); c.lineTo(R.bodyC[0] + 44, R.bodyC[1] + 10); c.lineTo(R.bodyC[0] - 30, R.bodyC[1] + 24); c.closePath(); c.fill();
      c.fillStyle = 'rgba(70,86,98,.28)'; c.beginPath(); c.moveTo(R.bodyC[0] - 20, R.bodyC[1] - 8); c.lineTo(R.bodyC[0] + 72, R.bodyC[1] - 30); c.lineTo(R.bodyC[0] + 80, R.bodyC[1] + 40); c.lineTo(R.bodyC[0] + 6, R.bodyC[1] + 40); c.closePath(); c.fill();
      c.restore();
      c.fillStyle = '#2a211a'; c.beginPath(); c.arc(R.bodyC[0] + 14 * R.s, R.bodyC[1] - 24 * R.s, 4.6, 0, T.PI2); c.fill();
      c.fillStyle = '#f4ead2'; c.beginPath(); c.arc(R.bodyC[0] + 12.6 * R.s, R.bodyC[1] - 25.4 * R.s, 1.5, 0, T.PI2); c.fill();
      // 多出来的一只轮弧
      c.strokeStyle = 'rgba(42,33,26,.72)'; c.lineWidth = 5.5; c.beginPath(); c.arc(R.bike.frontHub[0] + 16, R.bike.frontHub[1] - 6, R.bike.wheelR * 0.94, -1.2, 0.8); c.stroke();
      c.beginPath(); c.arc(R.bike.rearHub[0] - 12, R.bike.rearHub[1] + 4, R.bike.wheelR * 0.72, 0.4, 2.5); c.stroke();
      // 报纸一条斜贴在轮子上
      c.save(); c.translate(R.x + 104, R.y - 54); c.rotate(-0.16); c.fillStyle = 'rgba(226,212,184,.92)'; c.strokeStyle = '#2a211a'; c.lineWidth = 3.2; c.fillRect(-48, -17, 96, 34); c.strokeRect(-48, -17, 96, 34);
      T.text(c, 'LE PELICAN', 0, 5, { font: T.fonts.serif, weight: '700', size: 15, align: 'center', color: '#2a211a' }); c.restore();
      // p5.brush 炭条：切缝和暗部
      T.addBrush(R.body, 'rgba(40,31,24,.72)', 0.85, 'charcoal', true);
      T.addBrush(R.wing, 'rgba(40,31,24,.62)', 0.64, 'charcoal', true);
      T.addBrush(R.pouch, 'rgba(40,31,24,.64)', 0.68, 'charcoal', true);
      T.addBrush([[532, 168], [500, 300], [462, 398], [446, 560], [430, 660]], 'rgba(40,31,24,.75)', 0.85, 'charcoal', false, false);
      T.addBrush([[654, 168], [678, 300], [694, 376], [712, 540], [724, 660]], 'rgba(40,31,24,.75)', 0.85, 'charcoal', false, false);
      T.addBrush([[286, 398], [380, 396], [462, 398], [580, 386], [694, 376], [792, 374]], 'rgba(40,31,24,.72)', 0.8, 'charcoal', false, false);
    },
  });

  // =====================================================================
  // 14 装饰艺术
  // =====================================================================
  function decoWindowGrid(c, x, y, w, h, cols, rows, color, alpha, R) {
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const on = R() < 0.42;
      c.fillStyle = on ? T.rgba(color, (alpha == null ? 0.8 : alpha) * (0.55 + R() * 0.45)) : 'rgba(8,26,24,.7)';
      c.fillRect(x + i * (w / cols) + 3, y + j * (h / rows) + 3, w / cols - 6, h / rows - 6);
    }
  }
  function decoTower(c, x, baseY, w, h, steps, col, gold, R, spire) {
    c.save();
    // 阶梯状的塔身
    let cw = w, ch = h, cy = baseY;
    c.fillStyle = col; c.strokeStyle = gold; c.lineWidth = 3;
    for (let i = 0; i < steps; i++) {
      const sh = i === 0 ? ch * 0.62 : ch * 0.13;
      cy -= sh;
      c.fillStyle = i % 2 ? T.shade(col, 0.08) : col; c.fillRect(x - cw / 2, cy, cw, sh + 1); c.strokeRect(x - cw / 2, cy, cw, sh + 1);
      const cols = Math.max(2, Math.round(cw / 34)), rows = Math.max(2, Math.round(sh / 34));
      decoWindowGrid(c, x - cw / 2 + 10, cy + 12, cw - 20, sh - 24, cols, rows, '#f0d38a', 0.85, R);
      c.fillStyle = 'rgba(7,24,22,.85)'; c.fillRect(x - cw / 2 + 16, cy, cw - 32, 8);
      cw *= 0.72;
    }
    // 顶冠
    c.fillStyle = T.shade(col, 0.15); c.strokeStyle = gold; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - cw * 0.55, cy); c.lineTo(x, cy - cw * 0.9); c.lineTo(x + cw * 0.55, cy); c.closePath(); c.fill(); c.stroke();
    // 垂直线条
    for (let i = 1; i < 5; i++) { c.strokeStyle = 'rgba(240,211,138,.65)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - cw * 0.36 + i * cw * 0.18, cy - 4); c.lineTo(x, cy - cw * 0.7); c.stroke(); }
    if (spire) { c.strokeStyle = gold; c.lineWidth = 4; c.beginPath(); c.moveTo(x, cy - cw * 0.9); c.lineTo(x, cy - cw * 0.9 - 70); c.stroke(); c.fillStyle = gold; c.beginPath(); c.arc(x, cy - cw * 0.9 - 74, 5, 0, T.PI2); c.fill(); }
    c.restore();
    return cy;
  }

  T.reg({
    id: 'deco', zh: '装饰艺术', en: 'ART DECO', era: '约 1925 年',
    accent: '#c9a24b', swatch: '#0f3d3a',
    init() {
      this.bg = T.staticLayer((c) => {
        const R = T.rng(0xdec0);
        const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#061c1b'); g.addColorStop(0.45, '#0d3531'); g.addColorStop(0.72, '#0a2826'); g.addColorStop(1, '#041211');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        // 中央日晕
        const rg = c.createRadialGradient(506, 360, 20, 506, 360, 560); rg.addColorStop(0, 'rgba(226,192,108,.38)'); rg.addColorStop(0.4, 'rgba(180,140,62,.14)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = rg; c.fillRect(0, 0, W, H);
        // 地面反光
        const fg = c.createLinearGradient(0, 594, 0, H); fg.addColorStop(0, 'rgba(190,150,70,.18)'); fg.addColorStop(0.25, 'rgba(10,40,38,.6)'); fg.addColorStop(1, 'rgba(3,12,12,.95)');
        c.fillStyle = fg; c.fillRect(0, 594, W, 126);
        c.strokeStyle = '#d4af5f'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 594); c.lineTo(W, 594); c.stroke();
        // 两侧的摩天楼
        const gold = '#c9a24b';
        decoTower(c, 156, 650, 150, 470, 6, '#0c3a36', gold, R, true);
        decoTower(c, 62, 650, 108, 310, 5, '#0a2e2c', gold, R, false);
        decoTower(c, 278, 650, 92, 250, 5, '#114841', gold, R, false);
        decoTower(c, 1152, 650, 150, 430, 6, '#0d3c38', gold, R, true);
        decoTower(c, 1238, 650, 96, 280, 5, '#0b302d', gold, R, false);
        decoTower(c, 1034, 650, 86, 220, 5, '#10443e', gold, R, false);
        // 倒影
        c.save(); c.globalAlpha = 0.22;
        for (let i = 0; i < 24; i++) {
          const side = i % 2 ? 1 : 0, x = side ? 1010 + R() * 250 : 20 + R() * 280;
          c.fillStyle = R() < 0.5 ? '#d4af5f' : '#1d6a60'; c.fillRect(x, 600 + R() * 40, 4, 36 + R() * 70);
        }
        c.restore();
        // 装饰性云纹：横向的金色阶梯弧
        for (const [cx, cy, w] of [[238, 232, 150], [1048, 206, 170], [192, 304, 100], [1100, 286, 110]]) {
          for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(212,175,95,' + (0.7 - i * 0.18) + ')'; c.lineWidth = 4 - i * 0.7; c.beginPath(); c.arc(cx, cy + i * 14, w / 2 - i * 22, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }
        }
        // 外框：双重金线 + 阶梯转角
        const border = (inset, lw, col) => {
          const a = inset, b = inset, e = W - inset, f = H - inset, k = 24;
          c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'miter'; c.beginPath();
          c.moveTo(a + k, b); c.lineTo(e - k, b); c.lineTo(e - k, b + k); c.lineTo(e, b + k); c.lineTo(e, f - k); c.lineTo(e - k, f - k); c.lineTo(e - k, f); c.lineTo(a + k, f); c.lineTo(a + k, f - k); c.lineTo(a, f - k); c.lineTo(a, b + k); c.lineTo(a + k, b + k); c.closePath(); c.stroke();
        };
        border(18, 3, 'rgba(212,175,95,.9)'); border(30, 1.5, 'rgba(212,175,95,.55)');
        // 四角的扇形饰
        for (const [cx, cy, a0] of [[54, 54, 0], [W - 54, 54, Math.PI / 2], [W - 54, H - 54, Math.PI], [54, H - 54, -Math.PI / 2]]) {
          c.strokeStyle = 'rgba(212,175,95,.85)'; c.lineWidth = 3;
          for (let i = 0; i < 5; i++) { const a = a0 + i * 0.24; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46); c.stroke(); }
          c.beginPath(); c.arc(cx, cy, 46, a0, a0 + 0.96); c.stroke();
        }
        T.vignette(c, W, H, 0.36, '#02100f');
      });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      // 旋转的日芒
      const cx = 506, cy = 352, rot = t * 0.12;
      c.save(); c.translate(cx, cy);
      for (let i = 0; i < 44; i++) {
        const a = rot + i / 44 * T.PI2, long = i % 2 === 0;
        c.fillStyle = long ? 'rgba(226,192,108,.20)' : 'rgba(20,80,72,.28)';
        c.beginPath(); c.moveTo(0, 0);
        c.lineTo(Math.cos(a - 0.028) * 1050, Math.sin(a - 0.028) * 1050); c.lineTo(Math.cos(a + 0.028) * 1050, Math.sin(a + 0.028) * 1050); c.closePath(); c.fill();
        if (long) { c.strokeStyle = 'rgba(240,211,138,.46)'; c.lineWidth = 2; c.beginPath(); c.moveTo(Math.cos(a) * 240, Math.sin(a) * 240); c.lineTo(Math.cos(a) * 900, Math.sin(a) * 900); c.stroke(); }
      }
      // 同心金环
      for (const [rr, lw, al] of [[250, 3, 0.55], [286, 1.6, 0.4], [340, 2.2, 0.35]]) { c.strokeStyle = 'rgba(232,202,124,' + al + ')'; c.lineWidth = lw; c.beginPath(); c.arc(0, 0, rr, 0, T.PI2); c.stroke(); }
      c.restore();
      // 探照灯
      for (const [lx, ly, ph, dir] of [[156, 150, 0, 1], [1152, 172, 2.2, -1]]) {
        const a = -Math.PI / 2 + dir * (0.45 + Math.sin(t * 0.9 + ph) * 0.32);
        const bg = c.createLinearGradient(lx, ly, lx + Math.cos(a) * 700, ly + Math.sin(a) * 700); bg.addColorStop(0, 'rgba(246,224,160,.34)'); bg.addColorStop(1, 'rgba(246,224,160,0)');
        c.fillStyle = bg; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + Math.cos(a - 0.08) * 820, ly + Math.sin(a - 0.08) * 820); c.lineTo(lx + Math.cos(a + 0.08) * 820, ly + Math.sin(a + 0.08) * 820); c.closePath(); c.fill();
      }
      // 地面的金色反光条
      for (let i = 0; i < 10; i++) {
        const k = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.3);
        c.fillStyle = 'rgba(226,192,108,' + (0.06 + k * 0.12) + ')'; c.fillRect(180 + i * 96, 604 + (i % 3) * 14, 54, 3);
      }
      // 头后的金环
      c.save(); c.strokeStyle = '#d9b357'; c.lineWidth = 5; c.beginPath(); c.arc(R.headC[0] - 2, R.headC[1], 42, 0, T.PI2); c.stroke();
      c.strokeStyle = 'rgba(226,192,108,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(R.headC[0] - 2, R.headC[1], 52, 0, T.PI2); c.stroke(); c.restore();
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(R.x + 4, R.y + 6, 186, 13, 0, 0, T.PI2); c.fill();

      const pal = {
        body: '#f5ecd6', bodyShade: 'rgba(12,47,45,.14)', outline: '#061513',
        bill: '#d9b357', billTip: '#b8862f', pouch: '#e3c06d', pouchFold: '#8f6a28', pouchHi: 'rgba(255,246,214,.5)',
        wingTip: '#0e3d38', wingLine: 'rgba(226,192,108,.85)', wingInner: '#14524a',
        scarf: '#7a2233', scarfDark: '#521622', scarfBand: '#d9b357',
        leg: '#d9b357', legFar: '#a8843a', foot: '#d9b357', footFar: '#a8843a',
        frame: '#0f4a42', frameHead: '#d9b357', fork: '#d9b357', fender: '#d9b357',
        tire: '#061412', rim: '#e2c06d', spoke: 'rgba(226,192,108,.88)', hub: '#d9b357', crank: '#e2c06d', pedal: '#061412',
        saddle: '#5a1a26', handlebar: '#e2c06d', basket: '#a67c36', basketDark: '#6b4f1f', basketHi: '#e8ca7c',
        fish: '#6fa9a8', fishDark: '#2c5e62', fishBelly: '#f5ecd6', eye: '#061513', eyeHi: '#f6e3a4',
      };
      T.Rig.paint(c, R, pal, { lw: 3.0 });
      // 翅膀上的装饰艺术扇形
      c.save(); T.smoothPath(c, R.wingTip, true, 0.35); c.clip();
      const ox = R.wingTip[9][0] + 16 * R.s, oy = R.wingTip[9][1] + 22 * R.s;
      for (let i = 0; i < 7; i++) {
        const a0 = Math.PI * 1.02 + i * 0.17, a1 = a0 + 0.13;
        c.fillStyle = i % 2 ? '#e0bd6a' : '#1e6a60'; c.beginPath(); c.moveTo(ox, oy); c.arc(ox, oy, 112 * R.s, a0, a1); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(6,21,19,.65)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + Math.cos(a0) * 110 * R.s, oy + Math.sin(a0) * 110 * R.s); c.stroke();
      }
      c.restore();
      // 扇形的金边
      c.strokeStyle = '#e2c06d'; c.lineWidth = 3; c.beginPath(); c.arc(ox, oy, 100 * R.s, Math.PI * 1.0, Math.PI * 2.15); c.stroke();
      // 喙囊上的金色竖棱
      c.save(); T.smoothPath(c, R.pouch, true, 0.4); c.clip();
      c.strokeStyle = 'rgba(150,104,38,.72)'; c.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const x = R.pouch[0][0] + (44 + i * 24) * R.s, y = R.pouch[0][1] - (i * 3) * R.s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8 * R.s, y + 34 * R.s, x - 4 * R.s, y + 62 * R.s); c.stroke(); }
      c.restore();
      // 身体上的金线
      c.strokeStyle = 'rgba(217,179,87,.85)'; c.lineWidth = 2.6; c.lineCap = 'round';
      T.smoothPath(c, [[R.bodyC[0] - 52 * R.s, R.bodyC[1] - 24 * R.s], [R.bodyC[0] - 20 * R.s, R.bodyC[1] - 42 * R.s], [R.bodyC[0] + 22 * R.s, R.bodyC[1] - 36 * R.s]], false, 0.45); c.stroke();
      // 尾羽上的金线
      c.strokeStyle = '#e2c06d'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(R.tail[2][0], R.tail[2][1]); c.lineTo(R.tail[3][0], R.tail[3][1]); c.moveTo(R.tail[4][0], R.tail[4][1]); c.lineTo(R.tail[5][0], R.tail[5][1]); c.stroke();
      // 车架的金色高光
      c.strokeStyle = 'rgba(226,192,108,.8)'; c.lineWidth = 2;
      const B = R.bike; c.beginPath(); c.moveTo(B.tubes[3].a[0], B.tubes[3].a[1] - 2); c.lineTo(B.tubes[3].b[0], B.tubes[3].b[1] - 2); c.stroke();
      c.beginPath(); c.moveTo(B.tubes[4].a[0] - 2, B.tubes[4].a[1] + 3); c.lineTo(B.tubes[4].b[0] - 2, B.tubes[4].b[1]); c.stroke();
      // p5.brush 金线
      T.addBrush([[206, 300], [222, 224], [250, 168]], 'rgba(226,192,108,.62)', 0.72, 'HB', false);
      T.addBrush([[1062, 286], [1088, 214], [1120, 154], [1152, 122]], 'rgba(226,192,108,.62)', 0.72, 'HB', false);
      T.addBrush([[884, 596], [960, 590], [1010, 596]], 'rgba(226,192,108,.55)', 0.68, 'HB', false, true);
      // 飘动的金屑
      for (let i = 0; i < 26; i++) {
        const x = T.mod(i * 173 + Math.sin(t * 0.8 + i) * 40 + t * 8, W), y = 100 + T.mod(i * 97 - t * (12 + i % 4 * 5), 500);
        c.fillStyle = 'rgba(240,214,140,' + (0.2 + (i % 3) * 0.14) + ')'; c.fillRect(x, y, 3 + (i % 2) * 2, 3 + (i % 2) * 2);
      }
    },
  });

  // =====================================================================
  // 15 波普艺术
  // =====================================================================
  function benDay(c, x0, y0, w, h, step, color, rFn) {
    c.fillStyle = color;
    for (let y = y0, j = 0; y < y0 + h; y += step * 0.86, j++) {
      for (let x = x0 + (j % 2 ? step / 2 : 0), i = 0; x < x0 + w; x += step, i++) {
        const r = rFn((x - x0) / w, (y - y0) / h);
        if (r > 0.4) { c.beginPath(); c.arc(x, y, r, 0, T.PI2); c.fill(); }
      }
    }
  }
  function burst(c, cx, cy, r1, r2, n, rot, fill, stroke, lw) {
    c.save(); c.translate(cx, cy); c.rotate(rot);
    c.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * T.PI2, rr = i % 2 ? r2 : r1 * (0.9 + 0.14 * ((i * 7) % 5) / 4); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.closePath(); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 5; c.lineJoin = 'miter'; c.stroke(); }
    c.restore();
  }

  T.reg({
    id: 'pop', zh: '波普艺术', en: 'POP ART', era: '约 1962 年',
    accent: '#ef3e8f', swatch: '#f7d43a',
    caption: true,
    init() {
      this.bg = T.staticLayer((c) => {
        const R = T.rng(0xf0f7);
        c.fillStyle = '#ffe14a'; c.fillRect(0, 0, W, H);
        // 黄底上的红色网点
        benDay(c, 0, 0, 900, 640, 24, '#ff5a3c', (u, v) => 1.5 + 6.8 * Math.pow(Math.max(0, 1 - u * 0.9), 0.8) * (0.55 + 0.45 * (1 - v)));
        // 右侧漫画格
        c.fillStyle = '#111111'; c.fillRect(890, 0, 390, 644);
        const cg = c.createLinearGradient(898, 0, 1272, 640); cg.addColorStop(0, '#31c2ea'); cg.addColorStop(1, '#1c8fd0');
        c.fillStyle = cg; c.fillRect(898, 8, 382, 628);
        c.save(); c.beginPath(); c.rect(898, 8, 382, 628); c.clip();
        benDay(c, 760, 8, 520, 628, 22, 'rgba(255,255,255,.35)', (u, v) => (0.5 + 5.5 * u) * (0.5 + 0.4 * v));
        c.restore();
        // 金枪鱼罐头（波普主视觉）
        c.save(); c.translate(1082, 418);
        c.fillStyle = '#111111'; T.rr(c, -66, -118, 164, 268, 26); c.fill();
        const canG = c.createLinearGradient(-86, 0, 86, 0); canG.addColorStop(0, '#d8d8d8'); canG.addColorStop(0.18, '#ffffff'); canG.addColorStop(0.55, '#cfcfcf'); canG.addColorStop(0.85, '#f6f6f6'); canG.addColorStop(1, '#a9a9a9');
        c.fillStyle = canG; T.rr(c, -86, -134, 150, 250, 16); c.fill();
        c.fillStyle = '#e8226c'; T.rr(c, -86, -134, 150, 46, 16); c.fill(); c.fillRect(-86, -112, 150, 26);
        c.fillStyle = '#e8226c'; c.fillRect(-86, 70, 150, 46);
        c.strokeStyle = '#111111'; c.lineWidth = 6; T.rr(c, -86, -134, 150, 250, 16); c.stroke();
        // 白标签
        c.fillStyle = '#fff7e6'; c.fillRect(-86, -82, 150, 150); c.strokeStyle = '#111111'; c.lineWidth = 6; c.beginPath(); c.moveTo(-86, -82); c.lineTo(64, -82); c.moveTo(-86, 68); c.lineTo(64, 68); c.stroke();
        // 标签上的网点
        c.save(); c.beginPath(); c.rect(-83, -79, 144, 144); c.clip();
        benDay(c, 1000, 350, 170, 160, 15, 'rgba(236,34,108,.65)', (u, v) => 0.6 + 3.2 * (1 - v));
        c.restore();
        T.text(c, 'FISH', 12, -18, { font: T.fonts.display, weight: '700', size: 46, align: 'center', color: '#111111', ls: 1 });
        T.text(c, '鱼', 12, 40, { font: T.fonts.cjkSerif, weight: '700', size: 36, align: 'center', color: '#e8226c' });
        T.text(c, '20 FRAMES', -62, 92, { font: T.fonts.sans, weight: '700', size: 10, color: '#fff7e6', ls: 1.2 });
        T.text(c, 'NET 200g', -62, 108, { font: T.fonts.sans, weight: '700', size: 10, color: '#fff7e6', ls: 1.2 });
        // 罐身椭圆顶
        c.fillStyle = '#bdbdbd'; c.beginPath(); c.ellipse(-11, -134, 75, 16, 0, 0, T.PI2); c.fill(); c.strokeStyle = '#111111'; c.lineWidth = 6; c.stroke();
        c.fillStyle = '#e6e6e6'; c.beginPath(); c.ellipse(-11, -134, 52, 9, 0, 0, T.PI2); c.fill(); c.strokeStyle = '#777777'; c.lineWidth = 3; c.stroke();
        // 高光
        c.fillStyle = 'rgba(255,255,255,.7)'; T.rr(c, -70, -128, 16, 230, 8); c.fill();
        c.restore();
        // 蓝黄爆炸小星
        burst(c, 972, 566, 64, 38, 11, 0.2, '#ffd21f', '#111111', 5);
        T.text(c, 'POP!', 972, 572, { font: T.fonts.display, weight: '700', size: 30, align: 'center', color: '#e8226c' });
        // 底部斜条
        c.save(); c.beginPath(); c.rect(0, 640, W, 80); c.clip();
        c.fillStyle = '#111111'; c.fillRect(0, 640, W, 80);
        c.fillStyle = '#fff7e6'; for (let x = -100; x < W + 100; x += 64) { c.beginPath(); c.moveTo(x, 720); c.lineTo(x + 30, 640); c.lineTo(x + 62, 640); c.lineTo(x + 32, 720); c.closePath(); c.fill(); }
        c.restore();
        // 主格里的速度线
        c.fillStyle = '#111111'; c.fillRect(890, 0, 8, 644);
      });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      // 爆炸星：在鹈鹕背后跳动
      const pulse = 1 + 0.035 * Math.sin(t * 7.2);
      burst(c, 470, 388, 330 * pulse, 208 * pulse, 17, t * 0.12, '#22b8e6', '#111111', 7);
      burst(c, 470, 388, 292 * pulse, 184 * pulse, 15, -t * 0.1 + 0.2, '#ff7a2e', '#111111', 7);
      burst(c, 470, 388, 248 * pulse, 166 * pulse, 13, t * 0.14 + 0.4, '#ffd21f', '#111111', 6);
      // 漫画集中线
      c.save(); c.strokeStyle = 'rgba(17,17,17,.55)'; c.lineWidth = 5; c.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * T.PI2 + 0.2, r0 = 430 + (i % 3) * 34 + Math.sin(t * 7 + i) * 10, r1 = r0 + 60 + (i % 4) * 24;
        c.beginPath(); c.moveTo(470 + Math.cos(a) * r0 * 0.75, 388 + Math.sin(a) * r0 * 0.62); c.lineTo(470 + Math.cos(a) * r1 * 0.75, 388 + Math.sin(a) * r1 * 0.62); c.stroke();
      }
      c.restore();
      // 对话气泡
      c.save(); c.translate(1128 + Math.sin(t * 5) * 5, 178 + Math.cos(t * 4.4) * 4); c.rotate(-0.08 + Math.sin(t * 3.2) * 0.02);
      c.fillStyle = '#111111'; c.beginPath(); c.ellipse(7, 10, 148, 86, 0, 0, T.PI2); c.fill();
      c.fillStyle = '#fff7e6'; c.strokeStyle = '#111111'; c.lineWidth = 7; c.beginPath(); c.ellipse(0, 0, 148, 84, 0, 0, T.PI2); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-86, 62); c.lineTo(-140, 124); c.lineTo(-42, 78); c.closePath(); c.fill(); c.stroke();
      T.text(c, 'HONK!', 2, 20, { font: T.fonts.display, weight: '700', size: 86, align: 'center', color: '#e8226c', stroke: '#111111', strokeW: 9 });
      c.restore();
      // 鹈鹕的印刷重影
      c.save(); c.globalAlpha = 0.85;
      T.Rig.stroke(c, T.Rig.makeAt(t, { x: T.RIG.x - 7, y: T.RIG.y + 3 }), '#ff2d8f', 4.2, { noSpokes: true, noEye: true });
      T.Rig.stroke(c, T.Rig.makeAt(t, { x: T.RIG.x + 7, y: T.RIG.y - 3 }), '#25c8e8', 4.2, { noSpokes: true, noEye: true });
      c.restore();
      c.fillStyle = 'rgba(17,17,17,.22)'; c.beginPath(); c.ellipse(R.x + 10, R.y + 9, 190, 15, 0, 0, T.PI2); c.fill();

      const pal = {
        body: '#fffdf5', bodyShade: 'rgba(255,61,142,.14)', outline: '#111111',
        bill: '#ffd21f', billTip: '#ff4a2a', pouch: '#ff7a2e', pouchFold: '#c92a5a', pouchHi: 'rgba(255,255,255,.46)',
        wingTip: '#ff3d8e', wingLine: 'rgba(17,17,17,.82)', wingInner: '#22b8e6',
        scarf: '#25c8e8', scarfDark: '#e8226c', scarfBand: '#ffd21f',
        leg: '#ffb52e', legFar: '#e2762a', foot: '#ffb52e', footFar: '#e2762a',
        frame: '#e8217f', frameHead: '#111111', fork: '#22b8e6', fender: '#ffd21f',
        tire: '#111111', rim: '#fffdf5', spoke: 'rgba(17,17,17,.82)', hub: '#ffd21f', crank: '#111111', pedal: '#111111',
        saddle: '#22b8e6', handlebar: '#111111', basket: '#ffd21f', basketDark: '#c98a1a', basketHi: '#fffdf5',
        fish: '#22b8e6', fishDark: '#111111', fishBelly: '#fffdf5', eye: '#111111', eyeHi: '#ffffff',
      };
      T.Rig.paint(c, R, pal, { lw: 4.6 });
      // 网点叠印
      function dotsIn(poly, color, step, r, ox, oy) {
        c.save(); T.smoothPath(c, poly, true, 0.42); c.clip(); c.fillStyle = color;
        const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        let j = 0;
        for (let y = y0; y < y1; y += step * 0.87, j++) for (let x = x0 + (j % 2 ? step / 2 : 0); x < x1; x += step) { c.beginPath(); c.arc(x + (ox || 0), y + (oy || 0), r, 0, T.PI2); c.fill(); }
        c.restore();
      }
      dotsIn(R.body, 'rgba(255,61,142,.40)', 15, 2.7, 0, 0);
      dotsIn(R.pouch, 'rgba(17,17,17,.26)', 13, 2.4, 2, 0);
      dotsIn(R.wingTip, 'rgba(255,210,31,.72)', 14, 3, 0, 0);
      dotsIn(R.wing, 'rgba(17,17,17,.35)', 13, 2.3, 0, 0);
      dotsIn(R.bill, 'rgba(236,34,108,.4)', 14, 2.2, 0, 0);
      dotsIn(R.scarfTails[1], 'rgba(255,255,255,.6)', 13, 2.6, 0, 0);
      // 粗黑的阴影线（喙囊下、脖子下）
      c.save(); c.strokeStyle = '#111111'; c.lineWidth = 4; c.lineCap = 'round';
      for (let i = 0; i < 6; i++) { const p = R.pouch[5 + i]; c.beginPath(); c.moveTo(p[0] - 8, p[1] + 8); c.lineTo(p[0] + 2, p[1] + 22); c.stroke(); }
      c.restore();
      // 大号拟声小爆炸
      T.addBrush([[668, 322], [722, 286], [764, 300], [796, 268]], 'rgba(17,17,17,.8)', 0.95, 'marker', false, true);
      T.addBrush([[690, 380], [744, 360], [792, 374]], 'rgba(17,17,17,.75)', 0.85, 'marker', false, true);
      T.addBrush([[340, 590], [410, 596], [480, 592]], 'rgba(17,17,17,.7)', 0.85, 'marker', false, true);
    },
  });
})();

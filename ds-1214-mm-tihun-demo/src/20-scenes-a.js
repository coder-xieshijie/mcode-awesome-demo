/* 01–05：撒哈拉岩画、古埃及壁画、希腊黑绘陶、汉画像石、拜占庭镶嵌画 */
(function () {
  const W = 1280, H = 720;

  function roughStroke(c, pts, color, w, seed, close, smooth) {
    const R = T.rng(seed);
    const q = pts.map((p) => [p[0] + (R() - 0.5) * 3.4, p[1] + (R() - 0.5) * 3.4]);
    T.stroke(c, q, color, w, !!close, smooth || false);
  }
  function roughLine(c, x1, y1, x2, y2, color, w, seed) {
    roughStroke(c, [[x1, y1], [x2, y2]], color, w, seed, false, false);
  }

  // =====================================================================
  // 01 撒哈拉岩画
  // =====================================================================
  function rockHand(c, x, y, k, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    const R = T.rng(Math.round(x * 7 + y));
    // 喷出来的白垩粉晕
    const g = c.createRadialGradient(0, 0, 10 * k, 0, 0, 86 * k);
    g.addColorStop(0, 'rgba(247,228,196,.34)'); g.addColorStop(0.65, 'rgba(247,228,196,.18)'); g.addColorStop(1, 'rgba(247,228,196,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 86 * k, 0, T.PI2); c.fill();
    for (let i = 0; i < 150; i++) {
      const a = R() * T.PI2, r = (22 + R() * 60) * k;
      c.fillStyle = 'rgba(250,234,204,' + (0.08 + R() * 0.22) + ')';
      c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 0.7 + R() * 2.1 * k, 0, T.PI2); c.fill();
    }
    // 手形留白
    c.fillStyle = 'rgba(178,104,64,.9)';
    c.beginPath(); c.ellipse(0, 12 * k, 27 * k, 34 * k, 0, 0, T.PI2); c.fill();
    const fingers = [[-34, -54, -0.55, 46], [-14, -76, -0.2, 56], [8, -82, 0.06, 60], [28, -70, 0.3, 52], [44, -42, 0.72, 40]];
    for (const f of fingers) {
      c.save(); c.translate(f[0] * k * 0.55, 6 * k); c.rotate(f[2]);
      c.beginPath(); c.ellipse(f[0] * k * 0.25, -f[3] * k * 0.45, 8.5 * k, f[3] * k * 0.52, 0, 0, T.PI2); c.fill(); c.restore();
    }
    c.restore();
  }

  function rockBeast(c, x, y, k, col, seed, kind, flip) {
    const s = flip ? -1 : 1;
    const q = (a, b) => [x + a * k * s, y + b * k];
    c.save(); c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
    const R = T.rng(seed);
    const path = (pts, w, close) => {
      c.lineWidth = w * k; c.beginPath();
      pts.forEach((p, i) => { const v = q(p[0] + (R() - 0.5) * 3, p[1] + (R() - 0.5) * 3); if (i) c.lineTo(v[0], v[1]); else c.moveTo(v[0], v[1]); });
      if (close) c.closePath(); c.stroke();
    };
    if (kind === 'cattle') {
      path([[-58, -16], [-44, -46], [-10, -55], [30, -46], [52, -20], [38, 6], [-14, 10], [-50, 4]], 5.2, true);
      path([[48, -22], [76, -42], [98, -26], [88, -4], [54, 4]], 4.8, true);
      path([[74, -42], [66, -64], [58, -44]], 4.2, false);
      path([[84, -40], [98, -60], [94, -38]], 4.2, false);
      [-42, -26, 22, 38].forEach((lx, i) => { path([[lx, 8], [lx - 5, 54], [lx + 6, 58]], 4.4, false); });
      path([[-58, -18], [-84, -38], [-78, -54]], 3.6, false);
      c.fillStyle = col; c.beginPath(); c.arc(q(80, -24)[0], q(80, -24)[1], 3.2 * k, 0, T.PI2); c.fill();
    } else if (kind === 'antelope') {
      path([[-42, -18], [-28, -46], [16, -50], [44, -32], [48, -12], [16, 0], [-28, 2]], 4.8, true);
      path([[40, -34], [62, -62], [78, -58], [74, -42], [52, -24]], 4.4, true);
      path([[62, -62], [56, -88], [70, -74], [76, -90]], 3.6, false);
      [-28, -8, 24, 38].forEach((lx) => { path([[lx, 0], [lx - 10, 26], [lx - 2, 52]], 3.8, false); });
      path([[-42, -22], [-66, -36], [-62, -48]], 3.4, false);
      c.fillStyle = col; c.beginPath(); c.arc(q(64, -50)[0], q(64, -50)[1], 2.8 * k, 0, T.PI2); c.fill();
    } else if (kind === 'ostrich') {
      path([[-44, -18], [-30, -48], [4, -54], [36, -42], [48, -18], [32, 8], [-4, 13], [-36, 5]], 5.2, true);
      path([[24, -40], [44, -72], [56, -102], [66, -114]], 8.4, false);
      path([[60, -118], [76, -122], [88, -112], [80, -102], [64, -106]], 4.4, true);
      path([[86, -114], [102, -108], [88, -104]], 3.4, true);
      path([[-42, -30], [-64, -40], [-56, -24], [-68, -14], [-44, -12]], 4, false);
      const st = Math.sin(seed * 1.3) * 7;
      path([[-16, 10], [-6, 46], [-24 + st, 84], [-36 + st, 96]], 4.6, false);
      path([[14, 10], [22, 48], [30 - st, 86], [42 - st, 94]], 4.6, false);
      c.fillStyle = col; c.beginPath(); c.arc(q(74, -114)[0], q(74, -114)[1], 2.6 * k, 0, T.PI2); c.fill();
    } else {
      // 弓身猎人
      path([[-4, -48], [2, -10], [-12, 34]], 4.6, true);
      path([[-2, -10], [20, 36]], 4.4, false);
      path([[-2, -10], [-24, 34]], 4.4, false);
      path([[-4, -44], [24, -26]], 4.2, false);
      path([[10, -72], [42, -60], [36, -22], [12, -30]], 3.2, false); // 弓
      path([[10, -72], [12, -30]], 2.2, false);
      path([[8, -24], [58, -38]], 3.2, false);
      c.fillStyle = col; c.beginPath(); c.arc(q(-4, -60)[0], q(-4, -60)[1], 6.5 * k, 0, T.PI2); c.fill();
    }
    c.restore();
  }

  T.reg({
    id: 'sahara', zh: '撒哈拉岩画', en: 'SAHARA ROCK ART', era: '约公元前 6000 年',
    accent: '#9c3b20', swatch: '#b5663b',
    init() {
      this.bg = T.staticLayer((c) => {
        const R = T.rng(0x51a4a);
        const g = c.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, '#d69c63'); g.addColorStop(0.45, '#cb8b57'); g.addColorStop(1, '#aa6740');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        // 岩层带：一层层横向起伏的色带
        for (let i = 0; i < 22; i++) {
          const y0 = 30 + i * 34 + R() * 18, amp = 8 + R() * 16, ph = R() * 6, lw = 10 + R() * 26;
          c.strokeStyle = R() < 0.55 ? T.rgba('#7d4529', 0.07 + R() * 0.09) : T.rgba('#f0c391', 0.07 + R() * 0.09);
          c.lineWidth = lw; c.lineCap = 'round'; c.beginPath();
          for (let x = -20; x <= W + 20; x += 32) {
            const y = y0 + Math.sin(x * 0.012 + ph) * amp + Math.sin(x * 0.03 + ph * 2) * 4;
            if (x === -20) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.stroke();
        }
        // 大片岩石明暗
        for (let i = 0; i < 16; i++) {
          const x = R() * W, y = R() * H, rr = 120 + R() * 300;
          const rg = c.createRadialGradient(x, y, 0, x, y, rr);
          const light = R() < 0.5;
          rg.addColorStop(0, light ? 'rgba(244,196,140,.11)' : 'rgba(84,44,26,.13)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = rg; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        }
        // 裂缝
        for (let i = 0; i < 9; i++) {
          let x = R() * W, y = R() * H * 0.4, a = Math.PI / 2 + (R() - 0.5) * 0.8;
          c.strokeStyle = 'rgba(62,31,18,.28)'; c.lineWidth = 1.6 + R() * 1.6; c.beginPath(); c.moveTo(x, y);
          for (let j = 0; j < 26; j++) { a += (R() - 0.5) * 0.55; x += Math.cos(a) * 16; y += Math.sin(a) * 17; c.lineTo(x, y); }
          c.stroke();
        }
        c.fillStyle = 'rgba(50,25,14,.2)'; c.fillRect(0, 0, 26, H); c.fillRect(W - 26, 0, 26, H);
        // 手印
        rockHand(c, 178, 248, 0.92, -0.18);
        rockHand(c, 1092, 238, 0.78, 0.25);
        rockHand(c, 846, 116, 0.64, 0.05);
        // 螺旋日轮
        c.strokeStyle = 'rgba(126,55,30,.82)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
        for (let i = 0; i <= 120; i++) { const a = i / 120 * T.PI2 * 3.4, rr = 4 + i / 120 * 40; const x = 1132 + Math.cos(a) * rr, y = 140 + Math.sin(a) * rr; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
        c.stroke();
        // 小圆点、符号
        for (let i = 0; i < 46; i++) {
          const x = 60 + R() * (W - 120), y = 80 + R() * 560;
          if (Math.hypot(x - 505, y - 400) < 230) continue;
          c.fillStyle = T.rgba(R() < 0.5 ? '#7a3d22' : '#f1d4a8', 0.3 + R() * 0.35);
          c.beginPath(); c.arc(x, y, 2 + R() * 4, 0, T.PI2); c.fill();
        }
        T.grain(c, W, H, 71, 3200, 0.14, '#f6d7ab', '#4d2715', 2.2);
        T.vignette(c, W, H, 0.34, '#3a1b0e');
      });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, { bob: Math.sin(t * 5.2) * 2.1, nod: Math.sin(t * 5.2 + 0.7) * 1.8 });
      c.drawImage(s.bg, 0, 0, W, H);
      // 缓慢向左移动的岩画兽群和猎人
      const drift = u * 24;
      rockBeast(c, 836 - drift, 578, 0.74, 'rgba(84,38,21,.8)', 11, 'cattle', false);
      rockBeast(c, 1096 - drift, 592, 0.6, 'rgba(92,40,22,.72)', 23, 'cattle', true);
      rockBeast(c, 1206 - drift * 1.2, 574, 0.66, 'rgba(70,32,18,.76)', 31, 'ostrich', false);
      rockBeast(c, 1248 - drift * 1.5, 286, 0.5, 'rgba(124,52,26,.66)', 37, 'antelope', true);
      rockGiraffe(c, 1022 - drift * 0.8, 398, 0.6, 'rgba(118,58,28,.72)', 41);
      rockBeast(c, 904 - drift * 1.3, 442, 0.42, 'rgba(78,36,20,.62)', 47, 'antelope', false);
      rockBeast(c, 760 - drift * 0.4, 268, 0.48, 'rgba(74,34,20,.68)', 59, 'hunter', false);
      c.fillStyle = 'rgba(58,28,15,.28)'; c.beginPath(); c.ellipse(R.x + 6, R.y + 5, 190, 16, 0, 0, T.PI2); c.fill();
      const pal = {
        body: '#f1e3c9', bodyShade: 'rgba(92,48,24,.16)', outline: '#3a2013', lw: 2.3,
        bill: '#d6a469', billTip: '#a9562a', pouch: '#e5bd85', pouchFold: '#a25f35', pouchHi: 'rgba(255,244,220,.25)',
        wingTip: 'rgba(74,42,24,.82)', wingLine: 'rgba(58,32,18,.55)', wingInner: 'rgba(218,193,155,.5)',
        scarf: '#a53a22', scarfDark: '#7a2818', scarfBand: '#a53a22',
        leg: '#c27c3d', legFar: '#935729', foot: '#c27c3d', footFar: '#935729',
        frame: '#432b1c', frameHead: '#2f1d13', fork: '#432b1c', fender: null,
        tire: '#35200f', rim: '#d9b07a', spoke: 'rgba(62,36,20,.58)', hub: '#3a2214', crank: '#38241a', pedal: '#2a1b12',
        saddle: '#34200f', handlebar: '#34200f', basket: '#8f5c33', basketDark: '#5a341c', basketHi: '#d09b62',
        fish: '#dcc49c', fishDark: '#8c5c36', fishBelly: '#f6ecd5', eye: '#2f1b10', eyeHi: '#fff6e4',
      };
      // 白垩在岩面上的粗糙边：先铺一层浅色光晕
      c.save(); c.shadowColor = 'rgba(250,228,190,.28)'; c.shadowBlur = 16;
      T.Rig.paint(c, R, pal, { lw: 2.2 });
      c.restore();
      // 身体上的粉笔擦痕
      c.save(); T.polyPath(c, R.body, true); c.clip();
      const Q = T.rng(991);
      for (let i = 0; i < 36; i++) {
        c.fillStyle = 'rgba(255,246,228,' + (0.05 + Q() * 0.13) + ')';
        c.beginPath(); c.ellipse(R.bodyC[0] + (Q() - 0.5) * 130, R.bodyC[1] + (Q() - 0.5) * 86, 5 + Q() * 14, 2 + Q() * 6, Q() * 3, 0, T.PI2); c.fill();
      }
      c.restore();
      // p5.brush 炭条重描关键轮廓
      T.addBrush(R.body, 'rgba(52,28,16,.86)', 0.92, 'charcoal', true);
      T.addBrush(R.wing, 'rgba(52,28,16,.8)', 0.75, 'charcoal', true);
      T.addBrush(R.neck, 'rgba(52,28,16,.8)', 0.72, 'charcoal', true);
      T.addBrush(R.head, 'rgba(52,28,16,.8)', 0.7, 'charcoal', true);
      T.addBrush(R.pouch, 'rgba(52,28,16,.82)', 0.82, 'charcoal', true);
      T.addBrush(R.bill, 'rgba(52,28,16,.78)', 0.72, 'charcoal', true);
      T.addBrush(R.scarfTails[1], 'rgba(52,28,16,.74)', 0.72, 'charcoal', true);
      T.addBrush(R.wingFeathers[0], 'rgba(52,28,16,.6)', 0.55, '2B', false);
      T.addBrush(R.wingFeathers[1], 'rgba(52,28,16,.6)', 0.55, '2B', false);
      // 地面炭线
      T.addBrush([[342, 604], [436, 610], [540, 607], [650, 611]], 'rgba(56,29,16,.6)', 0.72, 'charcoal', false, false);
      // 飘尘
      for (let i = 0; i < 26; i++) {
        const x = T.mod(i * 197 + t * (8 + (i % 5) * 3), W), y = 100 + T.mod(i * 113 + Math.sin(t * 0.8 + i) * 28, 520);
        c.fillStyle = 'rgba(252,226,186,' + (0.12 + (i % 4) * 0.05) + ')';
        c.beginPath(); c.arc(x, y, 1 + (i % 3) * 0.7, 0, T.PI2); c.fill();
      }
    },
  });

  function rockGiraffe(c, x, y, k, col, seed) {
    c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
    const R = T.rng(seed);
    const P = (pts, w, close) => { c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => { const v = [p[0] + (R() - 0.5) * 3, p[1] + (R() - 0.5) * 3]; i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1]); }); if (close) c.closePath(); c.stroke(); };
    // 身体
    P([[-46, -16], [-34, -40], [4, -46], [36, -34], [46, -10], [30, 8], [-14, 10], [-42, 4]], 5, true);
    // 长颈与头
    P([[26, -32], [48, -78], [64, -126], [78, -148]], 11, false);
    P([[70, -152], [90, -158], [106, -148], [98, -136], [80, -138]], 5, true);
    P([[80, -152], [78, -168]], 3.4, false); P([[90, -154], [94, -168]], 3.4, false);
    P([[48, -70], [28, -56], [20, -40]], 4, false); // 鬃毛
    // 四条长腿
    [[-34, 0, -42, 62, -34, 122], [-18, 4, -14, 66, -22, 124], [22, 4, 28, 64, 20, 120], [36, 0, 46, 60, 40, 116]].forEach((l) => P([[l[0], l[1]], [l[2], l[3]], [l[4], l[5]]], 4.6, false));
    P([[-44, -18], [-66, -30], [-74, -50]], 3.8, false);
    // 斑点
    const spots = [[-26, -26], [-8, -18], [10, -32], [24, -18], [0, -34], [34, -52], [44, -76], [52, -100], [60, -120], [-16, -6], [12, -6]];
    for (const s of spots) { c.beginPath(); c.ellipse(s[0], s[1], 5, 4, -0.3, 0, T.PI2); c.fill(); }
    c.fillStyle = '#d69c63'; c.beginPath(); c.arc(86, -148, 2.4, 0, T.PI2); c.fill();
    c.restore();
  }
  function rockOstrich(c, x, y, k, col, seed) {
    c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
    const R = T.rng(seed);
    const P = (pts, w, close) => { c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => { const v = [p[0] + (R() - 0.5) * 3, p[1] + (R() - 0.5) * 3]; i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1]); }); if (close) c.closePath(); c.stroke(); };
    // 圆身
    P([[-46, -20], [-34, -48], [0, -56], [34, -44], [48, -18], [34, 8], [-4, 14], [-38, 4]], 5.2, true);
    // 长颈、小头、喙
    P([[24, -40], [44, -72], [56, -102], [66, -114]], 9, false);
    P([[60, -118], [76, -122], [88, -112], [80, -102], [64, -106]], 4.4, true);
    P([[86, -114], [102, -108], [88, -104]], 3.4, true);
    // 尾羽
    P([[-44, -30], [-66, -40], [-58, -24], [-70, -14], [-46, -12]], 4, false);
    // 两条长腿
    const st = Math.sin(seed * 1.3) * 8;
    P([[-18, 10], [-8, 46], [-26 + st, 84], [-38 + st, 96]], 4.6, false);
    P([[14, 10], [22, 48], [30 - st, 86], [42 - st, 94]], 4.6, false);
    P([[-26 + st, 84], [-12 + st, 90]], 3.4, false); P([[30 - st, 86], [46 - st, 88]], 3.4, false);
    c.fillStyle = '#d69c63'; c.beginPath(); c.arc(74, -114, 2.4, 0, T.PI2); c.fill();
    c.restore();
  }

  // =====================================================================
  // 02 古埃及壁画
  // =====================================================================
  function egyptGlyph(c, kind, x, y, k, col) {
    c.save(); c.translate(x, y); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3.2 * k; c.lineCap = 'round'; c.lineJoin = 'round';
    const P = (pts, close) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] * k, p[1] * k) : c.moveTo(p[0] * k, p[1] * k)); if (close) c.closePath(); c.stroke(); };
    if (kind === 'eye') {
      P([[-26, 0], [-10, -15], [10, -15], [26, 0], [10, 12], [-10, 12]], true);
      c.beginPath(); c.arc(0, -1 * k, 5.5 * k, 0, T.PI2); c.fill();
      P([[-26, -20], [-6, -28], [14, -24], [22, -16]], false);
      P([[-4, 16], [-12, 34]], false); P([[6, 16], [14, 34], [24, 32]], false);
    } else if (kind === 'ankh') {
      c.beginPath(); c.ellipse(0, -22 * k, 12 * k, 16 * k, 0, 0, T.PI2); c.stroke();
      P([[0, -6], [0, 36]], false); P([[-18, 4], [18, 4]], false);
    } else if (kind === 'water') {
      for (let r = 0; r < 2; r++) { c.beginPath(); for (let i = -4; i <= 4; i++) { const xx = i * 7 * k, yy = (r * 16 + (i % 2 ? 5 : -5)) * k; if (i === -4) c.moveTo(xx, yy); else c.lineTo(xx, yy); } c.stroke(); }
    } else if (kind === 'sun') {
      c.beginPath(); c.arc(0, 0, 14 * k, 0, T.PI2); c.stroke();
      c.beginPath(); c.arc(0, 0, 4.5 * k, 0, T.PI2); c.fill();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P([[Math.cos(a) * 19, Math.sin(a) * 19], [Math.cos(a) * 26, Math.sin(a) * 26]], false); }
    } else if (kind === 'bird') {
      P([[-26, 16], [-14, -8], [4, -20], [22, -14], [26, -2], [12, 2], [14, 22], [-2, 26], [-10, 12]], true);
      c.beginPath(); c.arc(12 * k, -10 * k, 3.2 * k, 0, T.PI2); c.fill();
      P([[8, 24], [8, 38]], false); P([[-4, 24], [-4, 38]], false);
    } else if (kind === 'reed') {
      P([[-6, 32], [-14, 4], [-4, -30], [12, -32], [12, -8], [4, 18]], true);
      P([[2, 26], [8, -22]], false);
    } else {
      // 篮子 / 半圆
      P([[-24, -10], [24, -10], [20, 14], [-20, 14]], true);
      P([[-28, -14], [28, -14]], false);
    }
    c.restore();
  }

  function egyptBoat(c, x, y, t) {
    c.save(); c.translate(x, y + Math.sin(t * 2.2) * 3);
    // 船身
    c.fillStyle = '#1f5d7a'; c.beginPath(); c.moveTo(-92, -6); c.quadraticCurveTo(-64, 26, 0, 22); c.quadraticCurveTo(70, 22, 100, -16); c.lineTo(88, -8); c.quadraticCurveTo(46, 10, -6, 10); c.quadraticCurveTo(-56, 10, -92, -6); c.closePath(); c.fill();
    c.strokeStyle = '#3a2312'; c.lineWidth = 2.6; c.stroke();
    // 纸莎草船头船尾
    c.strokeStyle = '#2f7b6c'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-90, -4); c.quadraticCurveTo(-112, -20, -102, -40); c.stroke();
    c.beginPath(); c.moveTo(98, -14); c.quadraticCurveTo(120, -26, 112, -46); c.stroke();
    // 桅杆与帆
    c.strokeStyle = '#3a2312'; c.lineWidth = 4; c.beginPath(); c.moveTo(-8, 10); c.lineTo(-8, -112); c.stroke();
    c.fillStyle = '#f6ead0'; c.strokeStyle = '#3a2312'; c.lineWidth = 2.8;
    c.beginPath(); c.moveTo(-8, -108); c.quadraticCurveTo(38, -92, 58, -48); c.quadraticCurveTo(28, -30, -8, -36); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-8, -108); c.quadraticCurveTo(-46, -92, -62, -50); c.quadraticCurveTo(-38, -32, -8, -36); c.closePath(); c.fill(); c.stroke();
    // 帆上的色带
    c.strokeStyle = '#c1472c'; c.lineWidth = 5; c.beginPath(); c.moveTo(-6, -70); c.lineTo(42, -66); c.stroke();
    c.strokeStyle = '#d8a43c'; c.lineWidth = 5; c.beginPath(); c.moveTo(-8, -52); c.lineTo(50, -52); c.stroke();
    c.restore();
  }

  T.reg({
    id: 'egypt', zh: '古埃及壁画', en: 'EGYPTIAN TOMB PAINTING', era: '约公元前 1350 年',
    accent: '#1f5f8b', swatch: '#d9a441',
    init() {
      this.bg = T.staticLayer((c) => {
        const R = T.rng(0xe61f7);
        // 纸莎草底
        const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ebc987'); g.addColorStop(0.6, '#e4bd76'); g.addColorStop(1, '#d6a860');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 90; i++) {
          const y = R() * H; c.strokeStyle = R() < 0.5 ? 'rgba(150,100,45,.10)' : 'rgba(255,240,200,.12)'; c.lineWidth = 0.8 + R() * 1.4;
          c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * 0.3, y + (R() - 0.5) * 14, W * 0.6, y + (R() - 0.5) * 14, W, y + (R() - 0.5) * 8); c.stroke();
        }
        // 风化的斑
        for (let i = 0; i < 20; i++) { const x = R() * W, y = R() * H, r = 40 + R() * 130; const rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, R() < 0.5 ? 'rgba(255,238,200,.20)' : 'rgba(150,96,40,.16)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(x - r, y - r, r * 2, r * 2); }

        // 顶部和底部色带
        const bands = [['#1d4f77', 0, 14], ['#d9a23a', 14, 8], ['#b64a2e', 22, 7], ['#2b9a8f', 29, 6], ['#e9c47f', 35, 4]];
        for (const b of bands) { c.fillStyle = b[0]; c.fillRect(0, b[1], W, b[2]); }
        // 底部几何饰带
        c.fillStyle = '#1d4f77'; c.fillRect(0, 640, W, 80);
        c.fillStyle = '#2b9a8f'; c.fillRect(0, 640, W, 6);
        c.fillStyle = '#d9a23a'; c.fillRect(0, 652, W, 8);
        c.fillStyle = '#b64a2e'; c.fillRect(0, 714, W, 6);
        for (let x = 0; x < W; x += 48) {
          c.fillStyle = (x / 48) % 2 ? '#d9a23a' : '#b64a2e';
          c.beginPath(); c.moveTo(x + 24, 664); c.lineTo(x + 44, 700); c.lineTo(x + 4, 700); c.closePath(); c.fill();
          c.fillStyle = '#2b9a8f'; c.beginPath(); c.moveTo(x + 24, 670); c.lineTo(x + 35, 696); c.lineTo(x + 13, 696); c.closePath(); c.fill();
          c.fillStyle = '#f1d9a6'; c.beginPath(); c.arc(x + 24, 686, 3.2, 0, T.PI2); c.fill();
        }
        // 太阳轮
        const sx = 922, sy = 156;
        c.fillStyle = '#c9472b'; c.beginPath(); c.arc(sx, sy, 72, 0, T.PI2); c.fill();
        c.strokeStyle = '#d9a23a'; c.lineWidth = 9; c.beginPath(); c.arc(sx, sy, 80, 0, T.PI2); c.stroke();
        c.strokeStyle = 'rgba(60,30,14,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(sx, sy, 72, 0, T.PI2); c.stroke();
        // 金字塔群
        const pyramids = [[1042, 530, 188, 224, 0.92], [1196, 530, 132, 154, 0.82], [946, 530, 84, 98, 0.7]];
        for (const p of pyramids) {
          const [px, base, half, hh, k] = p;
          c.fillStyle = '#d9a748'; c.beginPath(); c.moveTo(px, base - hh); c.lineTo(px + half, base); c.lineTo(px, base); c.closePath(); c.fill();
          c.fillStyle = '#b37d35'; c.beginPath(); c.moveTo(px, base - hh); c.lineTo(px - half, base); c.lineTo(px, base); c.closePath(); c.fill();
          c.fillStyle = '#e7c064'; c.beginPath(); c.moveTo(px, base - hh); c.lineTo(px + half * 0.22, base - hh * 0.78); c.lineTo(px - half * 0.22, base - hh * 0.78); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(74,44,18,.65)'; c.lineWidth = 3;
          c.beginPath(); c.moveTo(px, base - hh); c.lineTo(px + half, base); c.lineTo(px - half, base); c.closePath(); c.stroke();
          c.beginPath(); c.moveTo(px, base - hh); c.lineTo(px, base); c.stroke();
          c.strokeStyle = 'rgba(90,52,20,.28)'; c.lineWidth = 1.4;
          for (let j = 1; j < 6; j++) { const yy = base - hh * (j / 6); const wwR = half * (1 - j / 6), wwL = half * (1 - j / 6); c.beginPath(); c.moveTo(px, yy + 4); c.lineTo(px + wwR, yy + 4); c.stroke(); c.beginPath(); c.moveTo(px, yy + 4); c.lineTo(px - wwL, yy + 4); c.stroke(); }
          // 白色亮边
          c.strokeStyle = 'rgba(255,244,210,.55)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(px, base - hh); c.lineTo(px + half, base); c.stroke();
        }
        // 尼罗河
        const ng = c.createLinearGradient(0, 528, 0, 640); ng.addColorStop(0, '#3d90a4'); ng.addColorStop(1, '#1f647f');
        c.fillStyle = ng; c.fillRect(730, 528, 550, 114);
        c.strokeStyle = 'rgba(233,222,190,.6)'; c.lineWidth = 2.2;
        for (let j = 0; j < 14; j++) { const yy = 540 + j * 7.4; c.beginPath(); for (let x = 730; x <= 1280; x += 14) { const y2 = yy + ((Math.floor((x + j * 9) / 14) % 2) ? 3.2 : -3.2); if (x === 730) c.moveTo(x, y2); else c.lineTo(x, y2); } c.stroke(); }
        c.fillStyle = '#d9a748'; c.fillRect(730, 524, 550, 6);
        // 河岸和纸草
        for (let i = 0; i < 15; i++) {
          const x = 760 + i * 36 + (i % 2) * 8, hgt = 34 + (i % 4) * 14;
          c.strokeStyle = '#356b48'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x, 530); c.quadraticCurveTo(x - 4, 530 - hgt * 0.6, x + 2, 530 - hgt); c.stroke();
          c.fillStyle = '#4c8a55'; c.beginPath(); c.ellipse(x + 2, 530 - hgt - 4, 8, 12, -0.2, 0, T.PI2); c.fill();
        }
        // 右侧象形文字列
        const glyphs = ['eye', 'ankh', 'water', 'sun', 'bird', 'reed', 'basket', 'eye', 'sun', 'water', 'ankh', 'bird'];
        for (let i = 0; i < glyphs.length; i++) egyptGlyph(c, glyphs[i], 1234, 136 + i * 39, 0.62, '#4a2c16');
        // 左侧一列淡一些的
        const g2 = ['sun', 'reed', 'water', 'basket', 'bird', 'ankh', 'eye', 'water'];
        for (let i = 0; i < g2.length; i++) egyptGlyph(c, g2[i], 66, 150 + i * 52, 0.7, 'rgba(74,44,22,.72)');
        // 地面线
        c.strokeStyle = '#4a2c16'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 602); c.lineTo(735, 602); c.stroke();
        c.strokeStyle = 'rgba(74,44,22,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 610); c.lineTo(735, 610); c.stroke();
        T.grain(c, W, H, 33, 1800, 0.10, '#fff1cf', '#70431d', 2);
        T.vignette(c, W, H, 0.25, '#5a3315');
      });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      // 尼罗河上的纸莎草船与波光
      egyptBoat(c, 830, 574, t);
      for (let i = 0; i < 18; i++) {
        const x = 742 + T.mod(i * 47 + t * 16, 528), y = 546 + (i * 7) % 74;
        c.fillStyle = 'rgba(240,230,200,.28)'; c.fillRect(x, y, 16, 2);
      }
      // 飞鸟
      for (let i = 0; i < 4; i++) {
        const bx = 760 + i * 46 + Math.sin(t * 1.4 + i) * 12 + (u * 20), by = 292 - i * 13 + Math.sin(t * 2.3 + i) * 4;
        c.strokeStyle = 'rgba(58,34,18,.7)'; c.lineWidth = 2.4; c.lineCap = 'round';
        const f = Math.sin(t * 9 + i) * 5; c.beginPath(); c.moveTo(bx - 11, by - f); c.quadraticCurveTo(bx - 4, by - 2, bx, by); c.quadraticCurveTo(bx + 4, by - 2, bx + 11, by - f); c.stroke();
      }
      c.fillStyle = 'rgba(70,40,18,.22)'; c.beginPath(); c.ellipse(R.x + 8, R.y + 6, 190, 15, 0, 0, T.PI2); c.fill();

      const pal = {
        body: '#f7ebd3', bodyShade: 'rgba(31,95,139,.12)', outline: '#281a10',
        bill: '#e0ad44', billTip: '#b64a2e', pouch: '#dd9d3f', pouchFold: '#9d5c1e', pouchHi: 'rgba(255,240,200,.35)',
        wingTip: '#1f5a8c', wingLine: 'rgba(40,26,16,.55)', wingInner: '#2b9a8f',
        scarf: '#b64a2e', scarfDark: '#1f5a8c', scarfBand: '#d9a23a',
        leg: '#e0ac45', legFar: '#b0762b', foot: '#e0ac45', footFar: '#b0762b',
        frame: '#b64a2e', frameHead: '#1f5a8c', fork: '#1f5a8c', fender: '#d9a23a',
        tire: '#261a11', rim: '#d9a23a', spoke: 'rgba(216,164,60,.9)', hub: '#1f5a8c', crank: '#2f7b6c', pedal: '#261a11',
        saddle: '#1f5a8c', handlebar: '#d9a23a', basket: '#c8923d', basketDark: '#7c531e', basketHi: '#edc873',
        fish: '#7fb4c5', fishDark: '#2f6f86', fishBelly: '#eef2e6', eye: '#22150d', eyeHi: '#ffffff',
      };
      T.Rig.paint(c, R, pal, { lw: 3.0 });
      // 宽项圈：在围巾带上画条纹
      c.save(); T.smoothPath(c, R.scarfBand, true, 0.4); c.clip();
      const cols = ['#1f5a8c', '#d9a23a', '#2b9a8f', '#b64a2e', '#f7ebd3'];
      for (let i = 0; i < 9; i++) {
        c.strokeStyle = cols[i % cols.length]; c.lineWidth = 2.4; c.beginPath();
        c.moveTo(R.scarfBand[0][0] - 20 + i * 4.5, R.scarfBand[0][1] - 8 + i * 3.4); c.lineTo(R.scarfBand[0][0] + 26 + i * 4.5, R.scarfBand[0][1] - 20 + i * 3.4); c.stroke();
      }
      c.restore();
      // 翅膀上的金线羽纹
      c.save(); T.smoothPath(c, R.wingTip, true, 0.35); c.clip();
      for (let i = 0; i < 3; i++) {
        c.strokeStyle = 'rgba(224,178,74,.9)'; c.lineWidth = 2.6; c.beginPath();
        c.arc(R.bodyC[0] - 64 * R.s, R.bodyC[1] + (i * 9 - 2) * R.s, (30 + i * 4) * R.s, -1.1, 0.5); c.stroke();
      }
      c.restore();
      // 眼线
      c.strokeStyle = '#1d140d'; c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath();
      c.moveTo(R.eye[0] - 7, R.eye[1] - 5); c.quadraticCurveTo(R.eye[0] + 6, R.eye[1] - 10, R.eye[0] + 15, R.eye[1] - 2); c.stroke();
      // 鹈鹕头后的日轮小光环
      c.strokeStyle = 'rgba(217,162,58,.9)'; c.lineWidth = 4; c.beginPath(); c.arc(R.headC[0] - 4, R.headC[1], 34, 0, T.PI2); c.stroke();
    },
  });

  // =====================================================================
  // 03 希腊黑绘陶
  // =====================================================================
  function meander(c, y, h, bg, fg) {
    c.fillStyle = bg; c.fillRect(0, y, W, h);
    c.strokeStyle = fg; c.lineWidth = Math.max(2.4, h * 0.085); c.lineCap = 'square'; c.lineJoin = 'miter';
    const cell = h * 1.35, top = y + h * 0.2, bot = y + h * 0.8;
    c.beginPath();
    for (let x = -cell; x < W + cell; x += cell) {
      c.moveTo(x, bot); c.lineTo(x, top); c.lineTo(x + cell * 0.72, top); c.lineTo(x + cell * 0.72, bot - (bot - top) * 0.12);
      c.lineTo(x + cell * 0.3, bot - (bot - top) * 0.12); c.lineTo(x + cell * 0.3, top + (bot - top) * 0.32); c.lineTo(x + cell * 0.48, top + (bot - top) * 0.32);
    }
    c.stroke();
  }
  function palmette(c, x, y, k, col) {
    c.save(); c.translate(x, y); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.36;
      c.save(); c.rotate(a + Math.PI / 2);
      c.beginPath(); c.ellipse(0, -22 * k, 5.5 * k, 21 * k, 0, 0, T.PI2); c.fill();
      c.restore();
    }
    c.lineWidth = 3 * k; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, 26 * k); c.stroke();
    c.beginPath(); c.arc(0, 4 * k, 8 * k, 0.2, Math.PI - 0.2); c.stroke();
    c.restore();
  }
  function trireme(c, x, y, t) {
    c.save(); c.translate(x, y + Math.sin(t * 2.4) * 2.5);
    // 船体黑色剪影
    c.fillStyle = '#18120e';
    c.beginPath(); c.moveTo(-206, -4); c.quadraticCurveTo(-150, 34, -10, 30); c.quadraticCurveTo(140, 30, 214, -34);
    c.quadraticCurveTo(200, -2, 232, 8); c.lineTo(188, 10); c.quadraticCurveTo(150, 52, 20, 48); c.quadraticCurveTo(-130, 50, -186, 14); c.quadraticCurveTo(-230, 4, -238, -28); c.closePath(); c.fill();
    // 船头冲角
    c.beginPath(); c.moveTo(-206, 4); c.quadraticCurveTo(-236, 10, -248, 26); c.lineTo(-196, 34); c.closePath(); c.fill();
    // 船尾卷曲
    c.strokeStyle = '#18120e'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(214, -30); c.quadraticCurveTo(252, -38, 244, -70); c.quadraticCurveTo(238, -88, 220, -80); c.stroke();
    // 船身眼睛
    c.fillStyle = '#cf6e2d'; c.beginPath(); c.ellipse(-162, 10, 15, 8, -0.1, 0, T.PI2); c.fill();
    c.fillStyle = '#18120e'; c.beginPath(); c.arc(-166, 10, 4.2, 0, T.PI2); c.fill();
    // 桅杆、帆
    c.strokeStyle = '#18120e'; c.lineWidth = 7; c.beginPath(); c.moveTo(-18, 30); c.lineTo(-18, -158); c.stroke();
    c.fillStyle = '#18120e'; c.beginPath(); c.moveTo(-18, -146); c.quadraticCurveTo(-104, -128, -116, -70); c.quadraticCurveTo(-70, -48, -18, -52); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-18, -146); c.quadraticCurveTo(68, -128, 88, -70); c.quadraticCurveTo(44, -46, -18, -52); c.closePath(); c.fill();
    // 刻线
    c.strokeStyle = '#cf6e2d'; c.lineWidth = 2.2;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-100 + i * 18, -118 + i * 4); c.lineTo(-100 + i * 18, -62 + i * 2); c.stroke(); c.beginPath(); c.moveTo(72 - i * 18, -118 + i * 4); c.lineTo(72 - i * 18, -62 + i * 2); c.stroke(); }
    c.beginPath(); c.moveTo(-18, -146); c.lineTo(-18, -52); c.stroke();
    // 桨
    c.strokeStyle = '#18120e'; c.lineWidth = 4.4; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const bx = -150 + i * 26, sway = Math.sin(t * 4 + i * 0.5) * 5;
      c.beginPath(); c.moveTo(bx, 22); c.lineTo(bx - 22 + sway, 72); c.stroke();
    }
    // 船身刻点
    c.strokeStyle = '#cf6e2d'; c.lineWidth = 2;
    for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-120 + i * 42, 22, 3, 0, T.PI2); c.stroke(); }
    c.restore();
  }

  function trireme2(c, x, y, t) {
    const bob = Math.sin(t * 2.4) * 2.5;
    c.save(); c.translate(x, y + bob);
    const K = '#18120e', clay = '#d37531';
    c.lineCap = 'round'; c.lineJoin = 'round';
    // 船桨
    c.strokeStyle = K; c.lineWidth = 4.6;
    for (let i = 0; i < 12; i++) {
      const bx = -150 + i * 27, sway = Math.sin(t * 4.2 + i * 0.45) * 6;
      c.beginPath(); c.moveTo(bx, 18); c.lineTo(bx - 20 + sway, 62); c.stroke();
    }
    // 船身：左边是撞角，右边是高翘的船尾
    c.fillStyle = K; c.beginPath();
    c.moveTo(-198, -2); c.quadraticCurveTo(-150, 24, -20, 22); c.quadraticCurveTo(110, 20, 192, -16);
    c.quadraticCurveTo(182, 6, 214, 16); c.lineTo(170, 12); c.quadraticCurveTo(124, 44, 8, 42);
    c.quadraticCurveTo(-118, 42, -176, 16); c.closePath(); c.fill();
    // 撞角
    c.beginPath(); c.moveTo(-196, 8); c.quadraticCurveTo(-234, 12, -246, 26); c.lineTo(-190, 32); c.closePath(); c.fill();
    // 船尾卷曲
    c.strokeStyle = K; c.lineWidth = 12; c.beginPath(); c.moveTo(196, -18); c.quadraticCurveTo(236, -24, 230, -58); c.quadraticCurveTo(224, -78, 204, -70); c.stroke();
    // 船腹刻线
    c.strokeStyle = clay; c.lineWidth = 3; c.beginPath(); c.moveTo(-162, 10); c.quadraticCurveTo(-104, 26, -8, 26); c.quadraticCurveTo(104, 24, 170, 0); c.stroke();
    // 船眼
    c.fillStyle = clay; c.beginPath(); c.ellipse(-150, 8, 17, 9, -0.12, 0, T.PI2); c.fill();
    c.fillStyle = K; c.beginPath(); c.arc(-154, 8, 4.6, 0, T.PI2); c.fill();
    c.strokeStyle = clay; c.lineWidth = 2.6; c.beginPath(); c.arc(-150, 8, 22, Math.PI * 1.06, Math.PI * 1.84); c.stroke();
    // 桅杆、横桁
    c.strokeStyle = K; c.lineWidth = 8; c.beginPath(); c.moveTo(-16, 22); c.lineTo(-16, -166); c.stroke();
    c.lineWidth = 7; c.beginPath(); c.moveTo(-112, -150); c.lineTo(82, -150); c.stroke();
    // 方帆：被风鼓起的四边形
    c.fillStyle = K; c.beginPath();
    c.moveTo(-102, -148); c.quadraticCurveTo(-116, -100, -98, -52); c.quadraticCurveTo(-8, -34, 84, -56);
    c.quadraticCurveTo(98, -102, 74, -148); c.closePath(); c.fill();
    // 帆上的刻线
    c.strokeStyle = clay; c.lineWidth = 2.6;
    for (let i = 1; i <= 5; i++) { const xx = -102 + i * 30; c.beginPath(); c.moveTo(xx, -144); c.quadraticCurveTo(xx - 3, -96, xx + 1, -52 + Math.abs(i - 2.5) * 1.2); c.stroke(); }
    c.beginPath(); c.moveTo(-106, -120); c.quadraticCurveTo(-8, -106, 88, -122); c.stroke();
    c.beginPath(); c.moveTo(-102, -82); c.quadraticCurveTo(-8, -66, 88, -84); c.stroke();
    // 帆心的圆盘纹章
    c.fillStyle = clay; c.beginPath(); c.arc(-14, -102, 13, 0, T.PI2); c.fill();
    c.fillStyle = K; c.beginPath(); c.arc(-14, -102, 6.5, 0, T.PI2); c.fill();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.strokeStyle = clay; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-14 + Math.cos(a) * 16, -102 + Math.sin(a) * 16); c.lineTo(-14 + Math.cos(a) * 23, -102 + Math.sin(a) * 23); c.stroke(); }
    // 缆绳
    c.strokeStyle = K; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-16, -166); c.lineTo(-190, 0); c.moveTo(-16, -166); c.lineTo(196, -76); c.stroke();
    // 船头的小浪花
    c.strokeStyle = K; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-252, 30); c.quadraticCurveTo(-264, 22, -258, 12); c.moveTo(-234, 34); c.quadraticCurveTo(-248, 36, -250, 44); c.stroke();
    c.restore();
  }

  T.reg({
    id: 'greek', zh: '希腊黑绘陶', en: 'GREEK BLACK-FIGURE', era: '约公元前 530 年',
    accent: '#c96a2a', swatch: '#cf6f2e',
    init() {
      this.bg = T.staticLayer((c) => {
        const R = T.rng(0x6eece);
        const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#da7a33'); g.addColorStop(0.45, '#cd6a2a'); g.addColorStop(1, '#bd5d24');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        // 陶轮旋纹和釉面光泽
        for (let i = 0; i < 26; i++) { c.strokeStyle = 'rgba(96,40,14,.08)'; c.lineWidth = 1 + R() * 2; c.beginPath(); c.moveTo(0, 70 + i * 22); c.bezierCurveTo(320, 64 + i * 22, 960, 78 + i * 22, W, 70 + i * 22); c.stroke(); }
        const sh = c.createLinearGradient(0, 0, 640, 520); sh.addColorStop(0, 'rgba(255,210,160,.22)'); sh.addColorStop(0.5, 'rgba(255,200,150,0)');
        c.fillStyle = sh; c.fillRect(0, 0, W, H);
        meander(c, 0, 48, '#18120e', '#d37531');
        meander(c, 672, 48, '#18120e', '#d37531');
        // 顶部棕榈叶饰带
        c.strokeStyle = '#18120e'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 74); c.lineTo(W, 74); c.stroke();
        for (let i = 0; i < 8; i++) palmette(c, 112 + i * 156, 98, 0.62, '#18120e');
        // 海面
        c.strokeStyle = '#18120e'; c.lineWidth = 3.4;
        for (let r = 0; r < 4; r++) {
          c.beginPath();
          for (let x = 740; x <= W + 20; x += 26) {
            const yy = 566 + r * 15 + ((Math.floor(x / 26) + r) % 2 ? 5 : -5);
            if (x === 740) c.moveTo(x, yy); else c.lineTo(x, yy);
          }
          c.stroke();
        }
        // 海豚
        for (const d of [[790, 520, 0.8, 1], [1196, 506, 0.9, -1]]) {
          c.save(); c.translate(d[0], d[1]); c.scale(d[3], 1); c.fillStyle = '#18120e';
          c.beginPath(); c.moveTo(-44, 0); c.quadraticCurveTo(-10, -30, 40, -6); c.lineTo(54, -20); c.lineTo(50, 0); c.lineTo(56, 18); c.lineTo(40, 6); c.quadraticCurveTo(-8, 28, -44, 0); c.closePath(); c.fill();
          c.fillStyle = '#cf6e2d'; c.beginPath(); c.arc(28, -6, 3, 0, T.PI2); c.fill();
          c.restore();
        }
        // 地面线
        c.fillStyle = '#18120e'; c.fillRect(0, 598, 740, 5);
        T.grain(c, W, H, 12, 1600, 0.10, '#ffd2a0', '#3b1608', 1.8);
        T.vignette(c, W, H, 0.34, '#341105');
      });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      trireme2(c, 1016, 534, t);
      // 船边的黑色浪尖
      T.addBrush(T.arcPts(1006, 590, 150, 14, Math.PI * 0.05, Math.PI * 0.95, 14), 'rgba(24,18,14,.9)', 0.85, 'marker', false, true);
      T.addBrush(T.arcPts(900, 592, 90, 10, Math.PI * 0.05, Math.PI * 0.9, 12), 'rgba(24,18,14,.85)', 0.75, 'marker', false, true);
      c.fillStyle = 'rgba(40,15,6,.3)'; c.beginPath(); c.ellipse(R.x + 6, R.y + 6, 190, 14, 0, 0, T.PI2); c.fill();

      const K = '#18120e', clay = '#cf6e2d';
      const pal = {
        body: K, bodyShade: null, outline: '#0f0b08',
        bill: K, billTip: clay, pouch: K, pouchFold: clay, pouchHi: 'rgba(207,110,45,.0)',
        wingTip: '#0f0b08', wingLine: clay, wingInner: K,
        scarf: K, scarfDark: '#0f0b08', scarfBand: K,
        leg: K, legFar: '#0f0b08', foot: K, footFar: '#0f0b08',
        frame: K, frameHead: K, fork: K, fender: clay,
        tire: K, rim: clay, spoke: clay, hub: clay, crank: K, pedal: clay,
        saddle: K, handlebar: K, basket: K, basketDark: clay, basketHi: clay,
        fish: K, fishDark: clay, fishBelly: K, eye: clay, eyeHi: clay,
      };
      T.Rig.paint(c, R, pal, { lw: 2.6, highlight: false });
      // 刻线：陶土色细线刻进黑色剪影
      c.save(); c.strokeStyle = clay; c.lineWidth = 2.2; c.lineCap = 'round'; c.lineJoin = 'round';
      // 身体与翅膀的刻纹
      for (let i = 0; i < 3; i++) {
        c.beginPath(); c.arc(R.bodyC[0] + 10 * R.s, R.bodyC[1] - 4 * R.s, (34 + i * 12) * R.s, 1.75 + i * 0.12, 2.72 - i * 0.08); c.stroke();
      }
      for (const f of R.wingFeathers) { c.strokeStyle = clay; c.lineWidth = 2; T.smoothPath(c, f, false, 0.5); c.stroke(); }
      // 脖子上的一圈刻点
      for (let i = 0; i < 7; i++) {
        const p = R.neckCenter[Math.floor((i + 1) / 8 * (R.neckCenter.length - 1))];
        c.fillStyle = clay; c.beginPath(); c.arc(p[0] - 3 * R.s, p[1], 2.2, 0, T.PI2); c.fill();
      }
      // 白妆点：眼睛和翅根
      c.fillStyle = '#f3e6cd'; c.beginPath(); c.arc(R.eye[0] - 0.8, R.eye[1] - 0.9, 1.5, 0, T.PI2); c.fill();
      c.beginPath(); c.arc(R.bodyC[0] - 24 * R.s, R.bodyC[1] - 16 * R.s, 3.2, 0, T.PI2); c.fill();
      // 车架上刻亮线
      c.strokeStyle = clay; c.lineWidth = 1.8;
      const B = R.bike;
      c.beginPath(); c.moveTo(B.tubes[3].a[0], B.tubes[3].a[1]); c.lineTo(B.tubes[3].b[0], B.tubes[3].b[1]); c.stroke();
      c.beginPath(); c.moveTo(B.tubes[4].a[0], B.tubes[4].a[1]); c.lineTo(B.tubes[4].b[0], B.tubes[4].b[1]); c.stroke();
      c.strokeStyle = '#18120e'; c.lineWidth = 2.4;
      for (const f of [R.wingFeathers[0]]) T.smoothPath(c, f, false, 0.5), c.stroke();
      c.restore();
      // 翼尖加白色一点
      c.fillStyle = '#f3e6cd'; c.beginPath(); c.arc(R.wingTip[2][0] + 13, R.wingTip[2][1] + 10, 2.6, 0, T.PI2); c.fill();
      // p5.brush 刻线
      T.addBrush(R.wingFeathers[1], 'rgba(207,110,45,.85)', 0.55, 'HB', false);
      T.addBrush(R.pouchFold, 'rgba(207,110,45,.85)', 0.6, 'HB', false);
      T.addBrush([[390, 306], [430, 322], [470, 330]], 'rgba(207,110,45,.7)', 0.5, 'HB', false);
      // 陶轮上一缕反光
      c.save(); c.globalAlpha = 0.08 + 0.03 * Math.sin(t * 3);
      const lg = c.createLinearGradient(0, 80, 500, 520); lg.addColorStop(0, 'rgba(255,220,170,1)'); lg.addColorStop(1, 'rgba(255,220,170,0)');
      c.fillStyle = lg; c.beginPath(); c.moveTo(60, 88); c.lineTo(280, 88); c.lineTo(520, 560); c.lineTo(380, 560); c.closePath(); c.fill(); c.restore();
    },
  });

  // =====================================================================
  // 04 汉画像石
  // =====================================================================
  function hanCloud(c, x, y, k, col, lw, flip) {
    c.save(); c.translate(x, y); c.scale(flip ? -k : k, k); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-66, 8); c.bezierCurveTo(-44, 16, -28, -10, -10, -4); c.bezierCurveTo(-2, -28, 28, -30, 30, -8); c.bezierCurveTo(56, -6, 54, 16, 36, 14); c.bezierCurveTo(48, 4, 42, -2, 32, 2); c.stroke();
    c.beginPath(); c.moveTo(-22, 2); c.bezierCurveTo(-14, -14, 6, -14, 10, -2); c.bezierCurveTo(14, 8, 4, 12, 2, 4); c.stroke();
    c.beginPath(); c.moveTo(66, 8); c.bezierCurveTo(88, 16, 100, -2, 92, -12); c.stroke();
    c.restore();
  }
  function hanSeal(c, x, y, size, txt) {
    c.save();
    c.fillStyle = '#b03526'; T.rr(c, x, y, size, size, 4); c.fill();
    c.strokeStyle = 'rgba(255,235,220,.75)'; c.lineWidth = 2; T.rr(c, x + 3, y + 3, size - 6, size - 6, 2); c.stroke();
    T.text(c, txt, x + size / 2, y + size / 2 + 1, { font: T.fonts.cjkSerif, weight: '700', size: size * 0.62, color: '#f7eadb', align: 'center', baseline: 'middle' });
    // 斑驳
    const R = T.rng(Math.round(x + y * 3 + size));
    for (let i = 0; i < 18; i++) { c.fillStyle = 'rgba(176,53,38,' + (0.3 + R() * 0.5) + ')'; c.fillRect(x + R() * size, y + R() * size, 2 + R() * 4, 1 + R() * 2); }
    c.restore();
  }
  function hanHorse(c, x, y, k, col, lw, seed) {
    c.save(); c.translate(x, y); c.scale(k, k);
    const s = (pts, close) => roughStroke(c, pts, col, lw, seed + pts.length, !!close, false);
    // 马身
    s([[-46, -6], [-34, -34], [-2, -42], [30, -36], [46, -18], [36, 2], [-10, 6], [-42, 2]], true);
    // 颈与头
    s([[28, -34], [46, -62], [62, -78], [78, -72], [76, -58], [58, -42], [44, -20]], true);
    s([[62, -78], [60, -94], [68, -80]], false);
    // 鬃毛
    for (let i = 0; i < 4; i++) s([[44 - i * 2, -60 + i * 9], [34 - i * 2, -48 + i * 8]], false);
    // 四腿作奔跑状
    s([[-34, 0], [-58, 22], [-74, 44], [-60, 46]], false);
    s([[-20, 2], [-28, 28], [-18, 52], [-8, 52]], false);
    s([[22, 0], [40, 24], [56, 40], [66, 34]], false);
    s([[34, -6], [58, 12], [76, 16], [84, 8]], false);
    // 尾
    s([[-46, -10], [-70, -24], [-80, -44], [-72, -54]], false);
    c.restore();
  }
  function hanTower(c, x, y, k, col, lw) {
    c.save(); c.translate(x, y); c.scale(k, k);
    const S = (pts, close, w) => roughStroke(c, pts, col, w || lw, 51 + pts.length, !!close, false);
    // 台基
    S([[-88, 0], [88, 0], [78, -20], [-78, -20]], true, lw * 1.2);
    // 一层
    S([[-58, -20], [-58, -112], [58, -112], [58, -20]], false);
    S([[-46, -40], [-2, -40], [0, -104], [-44, -104]], true, lw * 0.8); // 门
    S([[10, -40], [44, -40], [44, -100], [10, -100]], true, lw * 0.8);
    for (let i = 0; i < 3; i++) { S([[6, -84 + i * 15], [48, -84 + i * 15]], false, lw * 0.6); }
    S([[-72, -112], [72, -112], [56, -126], [-56, -126]], true, lw * 1.15);
    S([[-88, -124], [-44, -124], [-66, -138], [-84, -136]], true, lw);
    S([[88, -124], [44, -124], [66, -138], [84, -136]], true, lw);
    // 二层
    S([[-42, -126], [-42, -198], [42, -198], [42, -126]], false);
    S([[-14, -154], [14, -154], [14, -190], [-14, -190]], true, lw * 0.75);
    S([[-56, -198], [56, -198], [40, -212], [-40, -212]], true, lw * 1.15);
    S([[-76, -210], [-32, -210], [-52, -228], [-70, -226]], true, lw);
    S([[76, -210], [32, -210], [52, -228], [70, -226]], true, lw);
    // 顶
    S([[-4, -212], [-4, -252], [4, -252], [4, -212]], false);
    S([[-28, -236], [28, -236], [16, -252], [-16, -252]], true, lw * 1.1);
    S([[0, -252], [0, -286]], false);
    S([[0, -286], [26, -276], [0, -266]], true, lw * 0.9); // 旗
    // 瓦线
    for (let i = 0; i < 5; i++) S([[-68 + i * 6, -118 - i * 0], [-54 + i * 6, -118]], false, lw * 0.55);
    c.restore();
  }
  function hanTree(c, x, y, k, col, lw) {
    c.save(); c.translate(x, y); c.scale(k, k);
    roughStroke(c, [[0, 0], [-6, -48], [4, -96], [-4, -148]], col, lw * 1.3, 71, false, false);
    for (let i = 0; i < 5; i++) {
      const yy = -56 - i * 20, side = i % 2 ? 1 : -1;
      roughStroke(c, [[0, yy], [side * 28, yy - 22], [side * 44, yy - 42]], col, lw, 80 + i, false, false);
      roughStroke(c, [[side * 36, yy - 26], [side * 56, yy - 22], [side * 62, yy - 38]], col, lw * 0.8, 90 + i, false, false);
      roughStroke(c, [[side * 28, yy - 22], [side * 20, yy - 42], [side * 32, yy - 52]], col, lw * 0.8, 95 + i, false, false);
    }
    c.restore();
  }
  function hanChariot(c, x, y, k, col, lw, t) {
    c.save(); c.translate(x, y); c.scale(k, k);
    // 车轮
    const wy = -34, wr = 34, ang = t * 3.2;
    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
    c.beginPath(); c.arc(0, wy, wr, 0, T.PI2); c.stroke();
    c.beginPath(); c.arc(0, wy, wr - 6, 0, T.PI2); c.stroke();
    for (let i = 0; i < 10; i++) { const a = ang + i * Math.PI / 5; c.beginPath(); c.moveTo(Math.cos(a) * 5, wy + Math.sin(a) * 5); c.lineTo(Math.cos(a) * (wr - 6), wy + Math.sin(a) * (wr - 6)); c.stroke(); }
    // 车厢、伞盖
    roughStroke(c, [[-34, -40], [-34, -88], [40, -88], [40, -40]], col, lw, 111, false, false);
    roughStroke(c, [[-10, -88], [-10, -142], [46, -142]], col, lw * 0.9, 112, false, false);
    roughStroke(c, [[-20, -136], [56, -136], [68, -150], [-34, -150]], col, lw, 113, true, false);
    roughStroke(c, [[-4, -40], [30, -40]], col, lw * 0.8, 114, false, false);
    // 车辕与马
    roughStroke(c, [[40, -54], [108, -46], [190, -52]], col, lw, 115, false, false);
    roughStroke(c, [[40, -46], [110, -34], [190, -40]], col, lw * 0.8, 116, false, false);
    // 马（两匹）
    for (let m = 0; m < 2; m++) {
      const hx = 206 + m * 74, hy = -58 - m * 4;
      c.save(); c.translate(hx - 206, 0);
      // 用同一套汉马线条，但缩小一点
      c.save(); c.translate(hx - 36, hy + 38); const sc = 0.58; c.scale(sc, sc);
      roughStroke(c, [[-46, -6], [-34, -34], [-2, -42], [30, -36], [46, -18], [36, 2], [-10, 6], [-42, 2]], col, lw / sc, 120 + m, true, false);
      roughStroke(c, [[28, -34], [46, -62], [62, -78], [78, -72], [76, -58], [58, -42], [44, -20]], col, lw / sc, 130 + m, true, false);
      roughStroke(c, [[62, -78], [60, -96], [68, -80]], col, lw / sc, 131 + m, false, false);
      const step = Math.sin(t * 8 + m * 1.6) * 10;
      roughStroke(c, [[-34, 0], [-58 - step, 26], [-72 - step, 48], [-58 - step, 50]], col, lw / sc, 132 + m, false, false);
      roughStroke(c, [[-20, 2], [-26 + step, 30], [-16 + step, 54], [-6 + step, 54]], col, lw / sc, 133 + m, false, false);
      roughStroke(c, [[22, 0], [40 + step, 26], [56 + step, 42], [66 + step, 36]], col, lw / sc, 134 + m, false, false);
      roughStroke(c, [[34, -6], [58 - step, 14], [74 - step, 18], [82 - step, 10]], col, lw / sc, 135 + m, false, false);
      roughStroke(c, [[-46, -10], [-70, -24], [-80, -44], [-72, -54]], col, lw / sc, 136 + m, false, false);
      c.restore();
      c.restore();
    }
    // 御者
    roughStroke(c, [[8, -88], [4, -118]], col, lw * 0.8, 140, false, false);
    c.fillStyle = col; c.beginPath(); c.arc(4, -124, 6, 0, T.PI2); c.fill();
    roughStroke(c, [[4, -112], [20, -96]], col, lw * 0.7, 141, false, false);
    c.restore();
  }

  T.reg({
    id: 'han', zh: '汉画像石', en: 'HAN STONE RELIEF', era: '约公元 150 年',
    accent: '#b03526', swatch: '#57514a',
    init() {
      this.bg = T.staticLayer((c) => {
        const R = T.rng(0x4a4e);
        c.fillStyle = '#211e1b'; c.fillRect(0, 0, W, H);
        // 墨拓斑驳
        for (let i = 0; i < 70; i++) {
          const x = R() * W, y = R() * H, r = 20 + R() * 110;
          const rg = c.createRadialGradient(x, y, 0, x, y, r);
          rg.addColorStop(0, R() < 0.55 ? 'rgba(82,76,68,.22)' : 'rgba(8,7,6,.30)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = rg; c.fillRect(x - r, y - r, r * 2, r * 2);
        }
        T.grain(c, W, H, 44, 5200, 0.16, '#c9c0b0', '#000000', 1.8);
        T.grain(c, W, H, 45, 1300, 0.18, '#e9dfcc', '#e9dfcc', 1.4);
        const ivory = '#e8dec9', dim = 'rgba(232,222,201,.78)';
        // 边框
        c.strokeStyle = dim; c.lineWidth = 2.4;
        c.strokeRect(28, 22, W - 56, H - 44);
        c.strokeStyle = 'rgba(232,222,201,.35)'; c.lineWidth = 1.2; c.strokeRect(36, 30, W - 72, H - 60);
        // 顶部云气纹带
        for (let i = 0; i < 9; i++) hanCloud(c, 100 + i * 136, 64, 0.62, 'rgba(232,222,201,.8)', 2.6, i % 2 === 0);
        c.strokeStyle = dim; c.lineWidth = 2; c.beginPath(); c.moveTo(36, 92); c.lineTo(W - 36, 92); c.stroke();
        // 底部云气
        for (let i = 0; i < 9; i++) hanCloud(c, 140 + i * 132, 676, 0.6, 'rgba(232,222,201,.75)', 2.6, i % 2 === 1);
        c.strokeStyle = dim; c.lineWidth = 2; c.beginPath(); c.moveTo(36, 642); c.lineTo(W - 36, 642); c.stroke();
        // 右侧：阙楼、树、车马
        hanTree(c, 1206, 596, 1.05, ivory, 3.2);
        hanTower(c, 1078, 560, 0.98, ivory, 3.0);
        // 阙楼下的台地
        roughStroke(c, [[900, 564], [1010, 560], [1250, 564]], dim, 3, 200, false, false);
        // 天空中的飞鸟与云
        hanCloud(c, 880, 148, 1.0, 'rgba(232,222,201,.8)', 3, false);
        hanCloud(c, 1000, 252, 0.8, 'rgba(232,222,201,.65)', 2.8, true);
        for (const b of [[806, 196, 1, 0.5], [846, 174, 0.8, 0.45], [900, 204, 0.9, 0.5]]) {
          c.strokeStyle = ivory; c.lineWidth = 2.6; c.beginPath(); c.moveTo(b[0] - 16, b[1] - 5); c.quadraticCurveTo(b[0] - 6, b[1] - 14, b[0], b[1]); c.quadraticCurveTo(b[0] + 6, b[1] - 14, b[0] + 16, b[1] - 5); c.stroke();
        }
        // 题榜与铭文
        c.strokeStyle = dim; c.lineWidth = 2.2; c.strokeRect(836, 112, 56, 216);
        const chars = '白鹈鹕骑行图';
        for (let i = 0; i < chars.length; i++) T.text(c, chars[i], 864, 152 + i * 38, { font: T.fonts.cjkSerif, weight: '700', size: 32, color: ivory, align: 'center', baseline: 'middle' });
        // 红色印章
        hanSeal(c, 856, 592, 44, '鹈');
        hanSeal(c, 912, 628, 30, '画');
        hanSeal(c, 122, 602, 40, '汉');
        // 左下草叶 / 小树
        hanTree(c, 78, 612, 0.7, dim, 2.6);
        // 静态车马（动态再画会重影，所以整个车马在 draw 里画）
        T.vignette(c, W, H, 0.38, '#000000');
      });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      const ivory = '#e8dec9';
      hanChariot(c, 792, 598, 0.98, ivory, 3.0, t);
      // 地面粗线
      roughStroke(c, [[60, 602], [300, 606], [560, 600], [730, 604]], 'rgba(232,222,201,.55)', 2.6, 321, false, false);
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(R.x + 4, R.y + 7, 190, 15, 0, 0, T.PI2); c.fill();

      // 拓片里的鹈鹕：白线阴刻，身体略施粉黛
      c.save();
      c.fillStyle = 'rgba(232,222,201,.12)';
      T.smoothPath(c, R.body, true, 0.45); c.fill();
      T.smoothPath(c, R.pouch, true, 0.4); c.fill();
      T.polyPath(c, R.wingTip, true); c.fill();
      c.restore();
      // 先外圈粗线，再内圈细线，像刀凿的顿挫
      c.save(); c.globalAlpha = 0.32; T.Rig.stroke(c, R, ivory, 4.6, {}); c.restore();
      T.Rig.stroke(c, R, ivory, 2.7, {});
      // 车轮在拓片上再加一道外圈
      c.strokeStyle = 'rgba(232,222,201,.85)'; c.lineWidth = 2;
      for (const wh of R.bike.wheels) { c.beginPath(); c.arc(wh.c[0], wh.c[1], wh.r - 7 * R.s, 0, T.PI2); c.stroke(); }
      // 身体上的凿点
      const Q = T.rng(414);
      c.save(); T.smoothPath(c, R.body, true, 0.45); c.clip();
      for (let i = 0; i < 46; i++) { c.fillStyle = 'rgba(232,222,201,' + (0.15 + Q() * 0.4) + ')'; c.fillRect(R.bodyC[0] + (Q() - 0.5) * 120 * R.s, R.bodyC[1] + (Q() - 0.5) * 80 * R.s, 2 + Q() * 4, 1.6 + Q() * 2.4); }
      c.restore();
      // 红印补色：围巾与一点朱砂
      c.save(); c.globalAlpha = 0.72; c.fillStyle = '#a63426'; T.smoothPath(c, R.scarfTails[1], true, 0.35); c.fill(); T.smoothPath(c, R.scarfBand, true, 0.4); c.fill(); c.restore();
      T.stroke(c, R.scarfTails[1], 'rgba(232,222,201,.85)', 2.2, true, 0.35);
      // p5.brush 在石面上走几道粉笔线
      T.addBrush(R.body, 'rgba(232,222,201,.78)', 0.85, 'HB', true);
      T.addBrush(R.wing, 'rgba(232,222,201,.72)', 0.7, 'HB', true);
      T.addBrush(R.pouch, 'rgba(232,222,201,.72)', 0.7, 'HB', true);
      T.addBrush(R.neck, 'rgba(232,222,201,.7)', 0.65, 'HB', true);
      T.addBrush([[928, 118], [966, 108], [1004, 120], [1042, 106]], 'rgba(232,222,201,.5)', 0.7, 'HB', false, true);
      // 浮尘
      for (let i = 0; i < 18; i++) {
        const x = T.mod(i * 231 + t * 9, W), y = 100 + T.mod(i * 137 + t * (3 + i % 4), 540);
        c.fillStyle = 'rgba(232,222,201,' + (0.08 + (i % 3) * 0.04) + ')'; c.beginPath(); c.arc(x, y, 1.2 + (i % 3) * 0.6, 0, T.PI2); c.fill();
      }
    },
  });

  // =====================================================================
  // 05 拜占庭镶嵌画
  // =====================================================================
  function tessTile(c, x, y, sz, rot, color) {
    c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = color; c.fillRect(-sz / 2, -sz / 2, sz, sz); c.restore();
  }
  const GOLD = ['#d9ae48', '#c99a35', '#e3bc5c', '#b98a2e', '#edd07a', '#d2a23f'];
  const LAPIS = ['#1d3a6e', '#244a86', '#162c56', '#2d5798', '#1a3564'];
  const GREEN = ['#255a43', '#347355', '#1c4634', '#438462', '#2b654a'];
  const CREAM = ['#efe2c4', '#e5d3ad', '#f6ecd4', '#dcc79d'];

  T.reg({
    id: 'byzantine', zh: '拜占庭镶嵌画', en: 'BYZANTINE MOSAIC', era: '约公元 547 年',
    accent: '#c99a2e', swatch: '#d4a63a',
    init() {
      const R = T.rng(0xb7a47);
      const S = 13;
      // 背景：金底、光环、草地、柏树与圆形徽章
      this.bg = T.staticLayer((c) => {
        c.fillStyle = '#2a2016'; c.fillRect(0, 0, W, H);
        const cols = Math.ceil(W / S), rows = Math.ceil(H / S);
        for (let j = -1; j < rows + 1; j++) for (let i = -1; i < cols + 1; i++) {
          const x = i * S + S / 2 + (j % 2 ? S / 2 : 0), y = j * S + S / 2;
          const rr = R(), r2 = R();
          let pal = GOLD, shade = 0.05 + R() * 0.12;
          const dxh = x - 506, dyh = y - 388, dh = Math.hypot(dxh, dyh);
          const dxc = x - 1034, dyc = y - 174, dc = Math.hypot(dxc, dyc);
          if (y > 600) { pal = GREEN; }
          // 草地上的花
          if (y > 606 && R() < 0.035) pal = [['#b6402c'], ['#efe2c4'], ['#d9ae48']][Math.floor(R() * 3)];
          // 柏树
          for (const tx of [904, 1204]) {
            const ty = 60 + Math.pow(Math.abs(x - tx) / 38, 2) * 0 + Math.max(0, 1 - Math.abs(x - tx) / 42) * 0; // 占位
            const halfW = 34 * Math.max(0, 1 - Math.max(0, y - 300) / 330);
            if (y > 250 && y < 624 && Math.abs(x - tx) < halfW) pal = GREEN;
            if (y >= 614 && y < 660 && Math.abs(x - tx) < 8) pal = ['#5a3b24', '#3f2818'];
          }
          // 底部边界
          if (y > 686) pal = y < 698 ? LAPIS : CREAM;
          // 迈锡尼式圆徽：右上角蓝底金十字
          if (dc < 68) {
            pal = dc < 58 ? LAPIS : CREAM;
            if (dc < 44 && (Math.abs(x - 1034) < 9 || Math.abs(y - 174) < 9)) pal = GOLD;
            if (dc < 16) pal = ['#b6402c'];
            if (Math.abs(dxh) < 9 && Math.abs(dyh) < 9) pal = ['#b6402c'];
          }
          // 中央大光环
          if (dh < 292) {
            if (dh < 162) pal = ['#1d3a6e', '#244a86', '#162c56', '#2d5798', '#1a3564'];
            else if (dh < 174) pal = CREAM;
            else if (dh < 194) pal = LAPIS;
            else if (dh < 206) pal = ['#efe2c4', '#d9ae48'];
            else if (dh < 224) pal = ['#a93a26', '#8f2b1c', '#bb4a30'];
            else if (dh < 286) pal = ['#c99a35', '#b98a2e', '#d9ae48'];
            else pal = LAPIS;
            if (dh >= 286 && dh < 296) pal = CREAM;
          }
          // 四角：蓝底
          if (dh >= 296 && (x < 110 || x > 1100 || y < 100)) pal = LAPIS;
          if (dh >= 296 && x > 760 && y < 90) pal = LAPIS;
          let color = pal[Math.floor(R() * pal.length)];
          if (R() < 0.045) color = T.mix(color, '#2a1c0e', 0.55);
          color = T.mix(color, R() < 0.5 ? '#fff5d8' : '#1a120a', 0.02 + R() * 0.09);
          const jx = (r2 - 0.5) * 1.6, jy = (R() - 0.5) * 1.6, rot = (R() - 0.5) * 0.18;
          tessTile(c, x + jx, y + jy, S - 2.2, rot, color);
        }
        // 大光环外沿的金色小三角（光芒）
        for (let i = 0; i < 34; i++) {
          const a = i / 34 * T.PI2, r0 = 300, r1 = 320;
          const x0 = 506 + Math.cos(a) * r0, y0 = 388 + Math.sin(a) * r0, x1 = 506 + Math.cos(a) * r1, y1 = 388 + Math.sin(a) * r1;
          c.strokeStyle = GOLD[i % GOLD.length]; c.lineWidth = 8; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        }
        T.vignette(c, W, H, 0.34, '#1c1208');
      });
      this.scratch = T.newCanvas(W, H);
      this.sctx = this.scratch.getContext('2d');
      // 固定的闪烁点
      this.glints = [];
      const Q = T.rng(555);
      for (let i = 0; i < 90; i++) this.glints.push({ x: Math.floor(Q() * 98) * 13 + 6, y: Math.floor(Q() * 55) * 13 + 6, ph: Q() * 6.28, sp: 2.5 + Q() * 4 });
    },
    draw(c, u, t, s) {
      const R = T.Rig.makeAt(t, {});
      c.drawImage(s.bg, 0, 0, W, H);
      // 金色微光：几片瓦片随光转动
      for (const g of s.glints) {
        const a = Math.max(0, Math.sin(t * g.sp + g.ph));
        if (a < 0.25) continue;
        c.fillStyle = 'rgba(255,240,190,' + (a * 0.5) + ')';
        c.fillRect(g.x - 5, g.y - 5, 10, 10);
      }
      // 把骨架平涂进暂存画布，再按 10px 的镶嵌格重新采样
      const sc = s.sctx;
      sc.clearRect(0, 0, W, H);
      const pal = {
        body: '#f2e7cd', bodyShade: null, outline: '#3b2a17',
        bill: '#f0c860', billTip: '#c84a2c', pouch: '#f2c85a', pouchFold: '#a86a22', pouchHi: 'rgba(255,244,210,.4)',
        wingTip: '#2f8a78', wingLine: '#f2e7cd', wingInner: '#46a896',
        scarf: '#c84a2c', scarfDark: '#2f8a78', scarfBand: '#f0c860',
        leg: '#e8b24a', legFar: '#b07a2a', foot: '#e8b24a', footFar: '#b07a2a',
        frame: '#d9ae48', frameHead: '#c84a2c', fork: '#d9ae48', fender: '#efe2c4',
        tire: '#261810', rim: '#d9ae48', spoke: '#d9ae48', hub: '#c84a2c', crank: '#d9ae48', pedal: '#261810',
        saddle: '#8a3a22', handlebar: '#f0c860', basket: '#c98a3e', basketDark: '#6d3f1a', basketHi: '#f0c860',
        fish: '#5ea8c0', fishDark: '#2f6d8a', fishBelly: '#f2e7cd', eye: '#261810', eyeHi: '#fff6dc',
      };
      T.Rig.paint(sc, R, pal, { lw: 5.6 });
      // 镶嵌画的“轮廓线”要够重，轮胎再加粗一圈
      sc.save(); sc.strokeStyle = '#261810'; sc.lineWidth = 13; for (const wh of R.bike.wheels) { sc.beginPath(); sc.arc(wh.c[0], wh.c[1], wh.r, 0, T.PI2); sc.stroke(); }
      sc.strokeStyle = '#d9a43c'; sc.lineWidth = 4; for (const wh of R.bike.wheels) { sc.beginPath(); sc.arc(wh.c[0], wh.c[1], wh.r - 7, 0, T.PI2); sc.stroke(); } sc.restore();
      T.Rig.stroke(sc, R, '#261810', 2.6, { noSpokes: true, noFish: true });
      const TILE = 7, x0 = 300, y0 = 170, iw = 490, ih = 490;
      const QP = [[242, 231, 205], [255, 247, 232], [44, 28, 16], [217, 164, 60], [232, 198, 108], [182, 64, 44], [30, 63, 110], [47, 95, 150], [43, 122, 108], [31, 90, 80], [224, 138, 46], [90, 149, 176], [168, 107, 46], [224, 160, 64], [154, 139, 116]];
      const quant = (r, g, b) => { let bi = 0, bd = 1e9; for (let i = 0; i < QP.length; i++) { const q = QP[i], d = (q[0] - r) * (q[0] - r) * 0.3 + (q[1] - g) * (q[1] - g) * 0.59 + (q[2] - b) * (q[2] - b) * 0.11; if (d < bd) { bd = d; bi = i; } } return QP[bi]; };
      const img = sc.getImageData(x0, y0, iw, ih).data;
      const at = (x, y) => {
        const ix = Math.floor((x - x0) / TILE), iy = Math.floor((y - y0) / TILE);
        if (ix < 0 || iy < 0 || ix >= iw / TILE || iy >= ih / TILE) return 0;
        return img[((iy * TILE + 3) * iw + ix * TILE + 3) * 4 + 3];
      };
      const Q = T.rng(909);
      for (let gy = y0; gy < y0 + ih; gy += TILE) for (let gx = x0; gx < x0 + iw; gx += TILE) {
        const cx = gx + TILE / 2, cy = gy + TILE / 2;
        const ix = Math.floor((cx - x0) / TILE), iy = Math.floor((cy - y0) / TILE);
        const idx = ((iy * TILE + 3) * iw + ix * TILE + 3) * 4;
        const a = img[idx + 3];
        if (a < 90) continue;
        const qc = quant(img[idx], img[idx + 1], img[idx + 2]);
        const edge = at(cx - TILE, cy) < 90 || at(cx + TILE, cy) < 90 || at(cx, cy - TILE) < 90 || at(cx, cy + TILE) < 90;
        const k = 0.97 + Q() * 0.06;
        let r = T.clamp(Math.round(qc[0] * k), 0, 255), g = T.clamp(Math.round(qc[1] * k), 0, 255), b = T.clamp(Math.round(qc[2] * k), 0, 255);
        if (edge) tessTile(c, cx, cy, TILE + 0.5, 0, '#261810');
        tessTile(c, cx, cy, TILE - 0.7, 0, 'rgb(' + r + ',' + g + ',' + b + ')');
      }
      // 镶嵌画上的细金线：给光环添一点光泽
      const sh = (t * 0.5) % 1;
      c.save(); c.globalCompositeOperation = 'soft-light';
      const lg = c.createLinearGradient(100 + sh * 1280 - 300, 0, 400 + sh * 1280 - 300, 720);
      lg.addColorStop(0, 'rgba(255,240,200,0)'); lg.addColorStop(0.5, 'rgba(255,240,200,.28)'); lg.addColorStop(1, 'rgba(255,240,200,0)');
      c.fillStyle = lg; c.fillRect(0, 0, W, H); c.restore();
      // p5.brush 勾一道光环
      T.addBrush(T.arcPts(506, 388, 276, 276, Math.PI * 1.08, Math.PI * 1.42, 26), 'rgba(233,198,106,.55)', 0.7, 'pastel', false);
    },
  });
})();

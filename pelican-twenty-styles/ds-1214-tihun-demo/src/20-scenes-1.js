/* 01–07：史前到宋。每一幅都换一套世界的画法和鹈鹕的上色方法。 */
(function () {
  const T = window.T, W = T.W, H = T.H;

  function roughLine(x1, y1, x2, y2, color, w, seed) {
    const R = T.rng(seed);
    noFill(); stroke(color); strokeWeight(w); strokeCap(ROUND);
    beginShape();
    for (let i = 0; i <= 5; i++) {
      const k = i / 5;
      vertex(T.lerp(x1, x2, k) + (R() - 0.5) * 4, T.lerp(y1, y2, k) + (R() - 0.5) * 4);
    }
    endShape();
  }
  function roughPoly(pts, color, w, seed, close, fillC) {
    const R = T.rng(seed);
    if (fillC) fill(fillC); else noFill();
    stroke(color); strokeWeight(w); strokeCap(ROUND); strokeJoin(ROUND);
    beginShape();
    for (const p of pts) vertex(p[0] + (R() - 0.5) * 3, p[1] + (R() - 0.5) * 3);
    if (close !== false) endShape(CLOSE); else endShape();
  }
  function spiral(cx, cy, r, turns, color, w) {
    noFill(); stroke(color); strokeWeight(w); strokeCap(ROUND);
    beginShape();
    for (let i = 0; i <= 110; i++) {
      const a = (i / 110) * turns * Math.PI * 2;
      const rr = r * (i / 110);
      vertex(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    endShape();
  }
  function rockCow(x, y, k, col, seed, flip) {
    const s = flip ? -1 : 1;
    const q = (a, b) => [x + a * k * s, y + b * k];
    roughPoly([q(-58, -18), q(-44, -46), q(-12, -55), q(26, -45), q(50, -18), q(38, 7), q(-10, 12), q(-50, 4)], col, 4.4 * k, seed, true, 'rgba(181,82,37,0.06)');
    // head and horns
    roughPoly([q(42, -22), q(70, -40), q(94, -26), q(86, -4), q(52, 5)], col, 4.0 * k, seed + 1, true, 'rgba(181,82,37,0.05)');
    roughLine(q(72, -40)[0], q(72, -40)[1], q(70, -62)[0], q(70, -62)[1], col, 3.2 * k, seed + 2);
    roughLine(q(80, -38)[0], q(80, -38)[1], q(96, -54)[0], q(96, -54)[1], col, 3.2 * k, seed + 3);
    // legs
    for (const [lx, ly] of [[-40, 8], [-22, 11], [20, 10], [35, 6]]) {
      roughLine(q(lx, ly)[0], q(lx, ly)[1], q(lx - 4, 58)[0], q(lx - 4, 58)[1], col, 3.4 * k, seed + 20 + lx);
      roughLine(q(lx - 4, 58)[0], q(lx - 4, 58)[1], q(lx + 8, 60)[0], q(lx + 8, 60)[1], col, 3.0 * k, seed + 30 + lx);
    }
    roughLine(q(-58, -18)[0], q(-58, -18)[1], q(-82, -40)[0], q(-82, -40)[1], col, 3.2 * k, seed + 40);
  }
  function handStencil(cx, cy, k, color, seed) {
    const R = T.rng(seed);
    noStroke();
    fill(color);
    ellipse(cx, cy, 52 * k, 62 * k);
    for (let i = 0; i < 5; i++) {
      const a = -1.15 + i * 0.42;
      const bx = cx + Math.cos(a) * 28 * k, by = cy + Math.sin(a) * 22 * k;
      push(); translate(bx, by); rotate(a + Math.PI / 2);
      ellipse(0, -19 * k, 13 * k, 42 * k);
      pop();
    }
    // 掌纹的方向感
    fill('rgba(84,40,24,0.22)');
    ellipse(cx + (R() - 0.5) * 7, cy + 5 * k, 20 * k, 30 * k);
  }

  // =====================================================================
  // 01 撒哈拉岩画
  // =====================================================================
  T.reg({
    id: 'sahara', zh: '撒哈拉岩画', en: "Tassili n'Ajjer · c. 8000 BCE",
    paper: '#ce955f', wipe: '#ce955f', swatch: '#b56b3f', accent: '#a13f25',
    init() {
      const R = T.rng(0x5a4a);
      this.blobs = [];
      for (let i = 0; i < 28; i++) this.blobs.push({
        x: R() * W, y: R() * H, rx: 90 + R() * 250, ry: 18 + R() * 55,
        c: T.pick(['#d39b64', '#bd8251', '#c68e58', '#d9a773', '#b17748'], R()), a: 0.14 + R() * 0.16, rot: R() * 3,
      });
      this.herd = [
        { x: 170, y: 520, k: 0.82, c: '#5c2b19', seed: 11, flip: false },
        { x: 900, y: 505, k: 0.64, c: '#8c3a22', seed: 37, flip: true },
        { x: 1120, y: 530, k: 0.74, c: '#66301c', seed: 53, flip: false },
      ];
      this.hands = [[150, 250, 0.95, 4], [1128, 310, 0.8, 8], [872, 180, 0.7, 12]];
      this.pebbles = [];
      for (let i = 0; i < 85; i++) this.pebbles.push({ x: R() * W, y: 590 + R() * 105, r: 2 + R() * 7, c: T.pick(['#6f3b22', '#4a2717', '#89522e', '#d5a26e'], R()), a: 0.2 + R() * 0.35 });
    },
    draw(u, t, tt, s) {
      const drift = u * 78;
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      for (const b of s.blobs) { fill(T.rgba(b.c, b.a)); push(); translate(b.x, b.y); rotate(b.rot); ellipse(0, 0, b.rx, b.ry); pop(); }
      // 岩层
      stroke('rgba(87,43,24,.18)'); strokeWeight(2);
      for (let y = 120; y < 590; y += 68) {
        beginShape(); for (let x = 0; x <= W; x += 80) vertex(x, y + Math.sin(x * 0.012 + y) * 5 + (T.noise1(x * 0.008, y) - 0.5) * 16); endShape();
      }
      // 洞顶的暗影
      noStroke(); fill('rgba(74,37,20,.22)');
      beginShape(); vertex(0, 0); vertex(W, 0); vertex(W, 64); for (let x = W; x >= 0; x -= 80) vertex(x, 42 + T.noise1(x * 0.01, 33) * 66); endShape(CLOSE);
      // 太阳
      const sunX = 1106 - drift * 0.11, sunY = 146;
      spiral(sunX, sunY, 50, 2.6, '#8e3d20', 7);
      fill('rgba(168,68,34,.35)'); ellipse(sunX, sunY, 26, 26);
      // 手印
      for (let i = 0; i < s.hands.length; i++) {
        const h = s.hands[i];
        handStencil(h[0] - drift * 0.22, h[1], h[2], 'rgba(238,214,173,.52)', 71 + h[3]);
      }
      // 牛群
      for (const c of s.herd) rockCow(c.x - drift * 0.65, c.y, c.k, c.c, c.seed, c.flip);
      // 猎人
      for (const [hx, hy, k, seed] of [[248, 448, 0.9, 21], [962, 425, 0.75, 44]]) {
        const x = hx - drift * 0.5;
        roughLine(x, hy, x + 5, hy - 48 * k, '#5b2b19', 6 * k, seed);
        roughLine(x + 5, hy - 44 * k, x - 16, hy - 88 * k, '#5b2b19', 5 * k, seed + 1);
        roughLine(x + 5, hy - 44 * k, x + 26, hy - 80 * k, '#5b2b19', 5 * k, seed + 2);
        roughLine(x - 26, hy - 102 * k, x + 42, hy - 114 * k, '#6e2e1a', 3.2 * k, seed + 3);
        roughLine(x, hy - 48 * k, x - 14, hy - 10 * k, '#5b2b19', 4 * k, seed + 4);
        roughLine(x, hy - 48 * k, x + 18, hy - 10 * k, '#5b2b19', 4 * k, seed + 5);
      }
      // 地面
      noStroke(); fill('#b77c4b');
      beginShape(); vertex(0, 592); for (let x = 0; x <= W; x += 60) vertex(x, 589 + T.noise1(x * 0.02, 8) * 22); vertex(W, H); vertex(0, H); endShape(CLOSE);
      fill('rgba(78,40,23,.22)'); rect(0, 612, W, 3);
      stroke('rgba(82,40,22,.38)'); strokeWeight(2);
      for (let i = 0; i < 18; i++) {
        const px = T.mod(i * 87 - drift * 0.9, W + 120) - 60;
        line(px, 641 + (i % 5) * 9, px + 24, 639 + (i % 5) * 9);
      }
      for (const q of s.pebbles) {
        noStroke(); fill(T.rgba(q.c, q.a));
        ellipse(T.mod(q.x - drift * 0.9, W + 40) - 20, q.y, q.r * 2.2, q.r);
      }
      // 画框里的尘
      noStroke(); fill('rgba(246,222,182,.22)');
      for (let i = 0; i < 24; i++) {
        const x = T.mod(i * 173 + tt * 15, W), y = 120 + T.mod(i * 91 + tt * 8, 430);
        ellipse(x, y, 2.2, 2.2);
      }

      // 白鹈鹕：白垩填色，炭笔勾线
      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.7) * 2.3, nod: Math.sin(t * 8.7 + 0.8) * 1.5,
        crank: t * 4.5 + 0.5, wheel: t * 6.2, wave: t * 4.8, open: 0,
      });
      const pal = T.pal({
        body: '#f2e4ca', wing: '#dbc5a0', wingDark: '#b1966d', neck: '#f2e4ca', head: '#f2e4ca', tail: '#d5bc95',
        bill: '#d7ad72', billTip: '#b57b42', pouch: '#e7c998', pouchShade: '#b88a55', scarf: '#a83c24', scarfDark: '#7d2918',
        leg: '#cf9357', legFar: '#a87042', foot: '#cf9357', footFar: '#a87042',
        tire: '#3b2417', rim: '#3b2417', spoke: 'rgba(53,32,20,.8)', hub: '#3b2417', frame: '#3c2a1f', saddle: '#2f2017', crank: '#2d2118', pedal: '#2d2118',
      });
      T.paintRig(rig, pal, { outline: 'rgba(62,35,22,.82)', outlineW: 1.8, tireW: 9, lineW: 7 });
      // 炭笔轮廓：只给几道关键线，避免 40 个顶点的形状被笔刷涂成一团
      T.brushRig(rig, '#3a2015', 0.95, '2B');
      // 白垩的指印
      const R = T.rng(0x15);
      for (let i = 0; i < 19; i++) {
        const x = rig.bodyCenter[0] + (R() - 0.5) * 140, y = rig.bodyCenter[1] + (R() - 0.5) * 100;
        if (T.pointInPoly(x, y, rig.body)) { noStroke(); fill('rgba(255,247,226,.22)'); ellipse(x, y, 14 + R() * 16, 10 + R() * 12); }
      }
    },
  });

  // =====================================================================
  // 02 古埃及壁画
  // =====================================================================
  function egyptGlyph(kind, x, y, k, col) {
    push(); translate(x, y);
    noFill(); stroke(col); strokeWeight(3.2 * k); strokeCap(ROUND); strokeJoin(ROUND);
    if (kind === 'eye') {
      beginShape(); vertex(-24 * k, 0); vertex(-10 * k, -15 * k); vertex(10 * k, -15 * k); vertex(24 * k, 0); vertex(10 * k, 12 * k); vertex(-10 * k, 12 * k); endShape();
      fill(col); noStroke(); ellipse(0, -1 * k, 9 * k, 9 * k);
      noFill(); stroke(col); strokeWeight(3 * k); beginShape(); vertex(-24 * k, -18 * k); vertex(-4 * k, -28 * k); vertex(14 * k, -24 * k); vertex(20 * k, -18 * k); endShape();
      line(-6 * k, 20 * k, -16 * k, 31 * k); line(-16 * k, 31 * k, -8 * k, 37 * k);
    } else if (kind === 'ankh') {
      ellipse(0, -18 * k, 22 * k, 28 * k);
      line(0, -4 * k, 0, 32 * k); line(-17 * k, 4 * k, 17 * k, 4 * k);
    } else if (kind === 'water') {
      beginShape(); for (let i = -3; i <= 3; i++) vertex(i * 9 * k, Math.sin(i * 1.7) * 7 * k); endShape();
      beginShape(); for (let i = -3; i <= 3; i++) vertex(i * 9 * k, 15 * k + Math.sin(i * 1.7) * 7 * k); endShape();
    } else if (kind === 'sun') {
      ellipse(0, 0, 30 * k, 30 * k); fill(col); noStroke(); ellipse(0, 0, 8 * k, 8 * k);
      noFill(); stroke(col); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(Math.cos(a) * 21 * k, Math.sin(a) * 21 * k, Math.cos(a) * 29 * k, Math.sin(a) * 29 * k); }
    } else if (kind === 'bird') {
      beginShape(); vertex(-26 * k, 14 * k); vertex(-10 * k, -8 * k); vertex(12 * k, -16 * k); vertex(26 * k, -4 * k); vertex(38 * k, 6 * k); vertex(21 * k, 8 * k); vertex(10 * k, 26 * k); vertex(-10 * k, 28 * k); endShape();
      fill(col); noStroke(); ellipse(20 * k, -8 * k, 6 * k, 6 * k);
      noFill(); stroke(col); line(-6 * k, 16 * k, -7 * k, 34 * k); line(10 * k, 14 * k, 10 * k, 34 * k);
    } else if (kind === 'reed') {
      beginShape(); vertex(-8 * k, 28 * k); vertex(-18 * k, -4 * k); vertex(9 * k, -30 * k); vertex(22 * k, -32 * k); vertex(21 * k, -10 * k); vertex(10 * k, 14 * k); endShape();
      line(2 * k, 22 * k, 14 * k, -20 * k);
    } else if (kind === 'feather') {
      beginShape(); vertex(-20 * k, 28 * k); vertex(-24 * k, 2 * k); vertex(-6 * k, -30 * k); vertex(22 * k, -34 * k); vertex(16 * k, -6 * k); vertex(4 * k, 18 * k); endShape();
      line(-15 * k, 21 * k, 11 * k, -24 * k);
    } else if (kind === 'djed') {
      line(0, -26 * k, 0, 34 * k); for (let i = 0; i < 4; i++) line(-15 * k, (i * 11 - 16) * k, 15 * k, (i * 11 - 16) * k);
      noFill(); stroke(col); line(-16 * k, 30 * k, 16 * k, 30 * k);
    } else if (kind === 'basket') {
      beginShape(); vertex(-24 * k, 6 * k); vertex(-22 * k, 32 * k); vertex(22 * k, 32 * k); vertex(24 * k, 6 * k); endShape();
      beginShape(); vertex(-18 * k, 6 * k); vertex(-14 * k, -18 * k); vertex(0, -18 * k); vertex(14 * k, -18 * k); vertex(18 * k, 6 * k); endShape();
    } else if (kind === 'half') {
      beginShape(); vertex(-20 * k, 18 * k); vertex(-20 * k, -12 * k); vertex(0, -12 * k); vertex(0, 18 * k); endShape();
      ellipse(0, -12 * k, 8 * k, 18 * k);
    } else {
      line(-20 * k, 0, 20 * k, 0); line(-20 * k, 14 * k, 20 * k, 14 * k);
    }
    pop();
  }
  function egyptBoat(x, y, k, drift) {
    push(); translate(x - drift, y); scale(k);
    noStroke(); fill('#3e4f3a');
    beginShape();
    vertex(-100, 0); vertex(-80, 26); vertex(80, 26); vertex(100, 0); vertex(78, 40); vertex(28, 46); vertex(0, 46); vertex(-40, 46); vertex(-82, 34); endShape(CLOSE);
    fill('#d8bf83'); beginShape(); vertex(-26, 4); vertex(22, 4); vertex(18, 22); vertex(-22, 22); endShape(CLOSE);
    stroke('#302317'); strokeWeight(3); noFill(); line(0, 4, 0, -78);
    beginShape(); vertex(0, -74); vertex(58, -54); vertex(0, -30); endShape(CLOSE);
    fill('#d8bf83'); noStroke(); beginShape(); vertex(0, -74); vertex(58, -54); vertex(0, -30); endShape(CLOSE);
    stroke('#9d3f29'); strokeWeight(3); for (let i = 0; i < 4; i++) { line(0, -66 + i * 9, 42 - i * 6, -48 - i * 3); }
    stroke('#302317'); strokeWeight(2.4); for (const ox of [-58, -30, 34, 64]) { line(ox, 18, ox - 28, 48); }
    fill('#2a2118'); noStroke(); ellipse(72, 7, 13, 9);
    pop();
  }
  T.reg({
    id: 'egypt', zh: '古埃及壁画', en: 'Tomb painting · c. 1350 BCE',
    paper: '#d4ad63', wipe: '#d4ad63', swatch: '#1f5f83', accent: '#1f6287',
    init() {
      const R = T.rng(0xe6);
      this.blots = [];
      for (let i = 0; i < 22; i++) this.blots.push({ x: R() * W, y: R() * H, rx: 80 + R() * 240, ry: 20 + R() * 80, c: T.pick(['#c59b54', '#e0ba75', '#b78945', '#d8b06b'], R()), a: 0.08 + R() * 0.12 });
      this.left = ['eye', 'ankh', 'water', 'sun', 'bird', 'reed', 'basket', 'feather'];
      this.right = ['sun', 'feather', 'djed', 'eye', 'half', 'bird', 'ankh', 'water'];
    },
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      for (const b of s.blots) { fill(T.rgba(b.c, b.a)); ellipse(b.x, b.y, b.rx, b.ry); }
      // 顶部色带
      fill('#1f5f83'); rect(0, 0, W, 38);
      fill('#e3c17b'); rect(0, 38, W, 10);
      fill('#b33c2d'); rect(0, 48, W, 8);
      fill('#1f5f83'); rect(0, 56, W, 4);
      // 象形文字栏
      for (let i = 0; i < s.left.length; i++) {
        egyptGlyph(s.left[i], 62, 114 + i * 67, 0.85, '#4f311b');
        egyptGlyph(s.right[i], W - 62, 114 + i * 67, 0.85, '#4f311b');
      }
      // 太阳
      fill('rgba(174,72,38,.18)'); ellipse(914, 194, 280, 280);
      fill('#c38a30'); ellipse(914, 194, 210, 210);
      fill('#e3bf77'); ellipse(914, 194, 182, 182);
      fill('#b6462b'); ellipse(914, 194, 148, 148);
      // 金字塔与沙丘
      fill('#a47d45'); beginShape(); vertex(734, 540); vertex(882, 392); vertex(1020, 540); endShape(CLOSE);
      fill('#bd9355'); beginShape(); vertex(830, 540); vertex(1010, 368); vertex(1170, 540); endShape(CLOSE);
      fill('rgba(241,214,160,.28)'); beginShape(); vertex(882, 392); vertex(1010, 368); vertex(1170, 540); vertex(1110, 540); endShape(CLOSE);
      // 河岸
      noStroke(); fill('#8da57b');
      beginShape(); vertex(0, 555); for (let x = 0; x <= W; x += 80) vertex(x, 548 + Math.sin(x * 0.02) * 14); vertex(W, H); vertex(0, H); endShape(CLOSE);
      fill('#2f6178'); beginShape(); vertex(0, 602); for (let x = 0; x <= W; x += 80) vertex(x, 592 + Math.sin(x * 0.02 + 0.8) * 10); vertex(W, H); vertex(0, H); endShape(CLOSE);
      // 船
      egyptBoat(224, 548, 1.0, u * 46);
      // 莎草与莲花
      for (const [fx, fy, k] of [[70, 564, 0.8], [1176, 572, 0.9], [1030, 556, 0.6]]) {
        stroke('#365b36'); strokeWeight(4 * k); noFill(); line(fx, fy, fx, fy - 70 * k);
        fill('#e3b7a5'); noStroke(); for (let j = 0; j < 5; j++) { ellipse(fx + Math.cos(j * 1.25 - 2.3) * 18 * k, fy - 70 * k + Math.sin(j * 1.25 - 2.3) * 12 * k, 12 * k, 28 * k); }
        fill('#e7c760'); ellipse(fx, fy - 70 * k, 10 * k, 10 * k);
      }
      // 水纹
      noFill(); stroke('rgba(211,229,206,.45)'); strokeWeight(2);
      for (let row = 0; row < 4; row++) {
        beginShape();
        for (let x = 0; x <= W; x += 34) vertex(x, 636 + row * 20 + Math.sin(x * 0.035 + row * 1.3) * 4);
        endShape();
      }
      // 地面
      noStroke(); fill('#cda760'); rect(0, 602, W, 5);
      fill('rgba(73,44,23,.3)'); rect(0, 607, W, 2);

      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.4) * 2.0, nod: Math.sin(t * 8.4 + 0.7) * 1.4,
        crank: t * 4.4 + 0.3, wheel: t * 6.1, wave: t * 4.2, open: 0,
      });
      const pal = T.pal({
        body: '#f6ebd0', wing: '#5b8c98', wingDark: '#2a5e6e', neck: '#f6ebd0', head: '#f6ebd0', tail: '#ead8b4',
        bill: '#e0a13a', billTip: '#bd7625', pouch: '#edc173', pouchShade: '#b98446', scarf: '#1f5f83', scarfDark: '#164459',
        leg: '#c37a3e', legFar: '#9c5c2f', foot: '#c37a3e', footFar: '#9c5c2f',
        tire: '#251c14', rim: '#d4a13a', spoke: '#d4a13a', hub: '#d4a13a', frame: '#1f5f83', saddle: '#4a2d1b', crank: '#d4a13a', pedal: '#2a1e15',
        eyeWhite: '#fff7dd', eyeRing: '#1d1711', pupil: '#17120e',
      });
      T.paintRig(rig, pal, { outline: '#22170f', outlineW: 2.6, tireW: 8, lineW: 7, spokeW: 1.7 });
      // 埃及宽项圈
      for (const [k, col, w] of [[0.24, '#bf3b2b', 8], [0.34, '#d7a63c', 6], [0.44, '#1f5f83', 8], [0.53, '#e9cf8b', 4]]) {
        const a = T.along(rig.neckCenter, k), b = T.along(rig.neckCenter, Math.min(k + 0.03, 1));
        let dx = b[0] - a[0], dy = b[1] - a[1]; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
        noFill(); stroke(col); strokeWeight(w); line(a[0] - dy * 22, a[1] + dx * 22, a[0] + dy * 22, a[1] - dx * 22);
      }
      // 眼线
      noFill(); stroke('#1b140f'); strokeWeight(2.2);
      line(rig.eye.x - 6, rig.eye.y - 1, rig.eye.x - 20, rig.eye.y - 7);
      line(rig.eye.x - 14, rig.eye.y + 4, rig.eye.x - 18, rig.eye.y + 10);
      // 太阳光芒（p5.brush）
      T.brush.prep();
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2 + 0.12;
        T.brush.poly([[914 + Math.cos(a) * 118, 194 + Math.sin(a) * 118], [914 + Math.cos(a) * 138, 194 + Math.sin(a) * 138]], 'rgba(193,121,44,.75)', 0.62, '2B', false);
      }
    },
  });

  // =====================================================================
  // 03 希腊黑绘陶
  // =====================================================================
  function greekKey(y, color, bg, w) {
    noStroke(); fill(bg); rect(0, y, W, w);
    noFill(); stroke(color); strokeWeight(2.6);
    for (let x = -30; x < W + 20; x += 38) {
      beginShape();
      vertex(x, y + w - 5); vertex(x, y + 7); vertex(x + 26, y + 7); vertex(x + 26, y + w - 13);
      vertex(x + 12, y + w - 13); vertex(x + 12, y + 17); vertex(x + 18, y + 17);
      endShape();
    }
    line(0, y + 3, W, y + 3); line(0, y + w - 3, W, y + w - 3);
  }
  function trireme(x, y, k, drift) {
    push(); translate(x - drift, y); scale(k);
    noStroke(); fill('#17130f');
    beginShape();
    vertex(-170, 20); vertex(-110, 58); vertex(110, 58); vertex(170, 10); vertex(182, -10);
    vertex(150, 12); vertex(100, 38); vertex(-100, 38); vertex(-150, 20); endShape(CLOSE);
    beginShape(); vertex(-170, 20); vertex(-190, -36); vertex(-162, -28); endShape(CLOSE);
    beginShape(); vertex(178, -6); vertex(200, -48); vertex(166, -26); endShape(CLOSE);
    fill('#17130f'); noStroke(); rect(-6, -128, 8, 142);
    fill('#241a12'); beginShape(); vertex(4, -120); vertex(118, -82); vertex(4, -38); endShape(CLOSE);
    stroke('#c66a36'); strokeWeight(3); noFill(); line(4, -120, 4, -38); line(4, -112, 96, -82); line(4, -48, 96, -80);
    stroke('#17130f'); strokeWeight(5);
    for (let i = 0; i < 10; i++) line(-112 + i * 24, 37, -138 + i * 24, 93);
    // 船身的 incision
    stroke('#c66a36'); strokeWeight(2); noFill();
    beginShape(); vertex(-120, 44); vertex(-50, 48); vertex(0, 48); endShape();
    fill('#c66a36'); noStroke(); ellipse(-132, 16, 22, 13);
    fill('#17130f'); ellipse(-132, 16, 9, 9);
    pop();
  }
  T.reg({
    id: 'greek', zh: '希腊黑绘陶', en: 'Attic black-figure · c. 530 BCE',
    paper: '#c56733', wipe: '#c56733', swatch: '#1b1511', accent: '#8f3320',
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      // 陶土的不均匀
      fill('rgba(225,138,77,.20)'); ellipse(220, 300, 520, 420);
      fill('rgba(120,50,22,.11)'); ellipse(1080, 450, 520, 420);
      fill('rgba(238,169,103,.10)'); ellipse(740, 170, 620, 300);
      // 上下的回纹
      greekKey(20, '#c56733', '#17130f', 46);
      greekKey(652, '#c56733', '#17130f', 46);
      // 船
      trireme(560, 542, 1.0, u * 58);
      trireme(1010, 505, 0.5, u * 58);
      // 橄榄枝
      noFill(); stroke('#2c1a11'); strokeWeight(3);
      beginShape(); for (let i = 0; i <= 20; i++) vertex(36 + i * 15, 112 + Math.sin(i * 0.8) * 12); endShape();
      for (let i = 0; i < 20; i++) {
        const x = 36 + i * 15, y = 112 + Math.sin(i * 0.8) * 12;
        fill(i % 2 ? '#9a3f28' : '#2c1a11'); noStroke();
        push(); translate(x, y); rotate(i % 2 ? -0.5 : 0.5); ellipse(0, -15, 8, 22); pop();
      }
      // 红赭色土地
      noStroke(); fill('#b4582b'); rect(0, 596, W, 14);
      fill('rgba(66,32,17,.3)'); rect(0, 610, W, 3);
      for (let i = 0; i < 26; i++) { stroke('rgba(58,28,16,.28)'); strokeWeight(1.5); line(i * 54 + 12, 630 + (i % 3) * 10, i * 54 + 34, 628 + (i % 3) * 10); }

      const rig = T.rig({
        x: 508, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.6) * 2.0, nod: Math.sin(t * 8.6 + 0.8) * 1.4,
        crank: t * 4.6 + 0.4, wheel: t * 6.2, wave: t * 4.5, open: 0,
      });
      const B = '#18130f', CLAY = '#c56733', RED = '#91341f';
      const pal = T.pal({
        body: B, wing: '#211811', wingDark: CLAY, neck: B, head: B, tail: '#1c150f',
        bill: B, billTip: B, pouch: '#231910', pouchShade: CLAY, scarf: RED, scarfDark: RED,
        leg: B, legFar: B, foot: B, footFar: B,
        tire: B, rim: B, spoke: CLAY, hub: B, frame: B, saddle: B, crank: B, pedal: B,
        eyeWhite: CLAY, eyeRing: CLAY, pupil: B, eyeShine: false,
      });
      T.paintRig(rig, pal, {
        wheelFill: B, outline: null, tireW: 2, rimW: 2, spokeW: 1.6, lineW: 7.5,
        ringW: 3.5, armW: 4.2, wingLine: CLAY, wingLineW: 1.5, pouchLineW: 1.5,
      });
      // 刻线
      noFill(); stroke(CLAY); strokeWeight(1.4); strokeCap(ROUND);
      T.poly(rig.neckCenter, false);
      T.poly(rig.wingCenter, false);
      // 眼睛和腿上的刻线
      fill(CLAY); noStroke(); ellipse(rig.eye.x, rig.eye.y, rig.eye.r * 2.6, rig.eye.r * 2.6);
      fill(B); ellipse(rig.eye.x, rig.eye.y, rig.eye.r * 1.4, rig.eye.r * 1.4);
      for (const leg of rig.legs) {
        noFill(); stroke(CLAY); strokeWeight(1.2);
        for (const f of [0.28, 0.5, 0.72]) {
          const a = [T.lerp(leg.shank[0][0], leg.shank[1][0], f), T.lerp(leg.shank[0][1], leg.shank[1][1], f)];
          line(a[0] - 5, a[1] - 1, a[0] + 5, a[1] + 1);
        }
      }
      // 尾羽刻线
      for (let i = 0; i < 3; i++) {
        noFill(); stroke(CLAY); strokeWeight(1.2);
        beginShape(); vertex(rig.tail[0][0] + 10 - i * 8, rig.tail[0][1] + 8 + i * 7); vertex(rig.tail[1][0] + 8, rig.tail[1][1] + 20 + i * 8); endShape();
      }
    },
    overlay() {
      T.type.text('ΚΑΛΟΣ', W - 62, 43, { size: 21, font: T.fonts.serif, color: '#d59453', align: 'right', letterSpacing: 5, weight: '600' });
    },
  });

  // =====================================================================
  // 04 汉画像石
  // =====================================================================
  function cloudScroll(x, y, k, col, dir) {
    noFill(); stroke(col); strokeWeight(3 * k); strokeCap(ROUND);
    beginShape();
    for (let i = 0; i <= 42; i++) {
      const a = i * 0.19 * (dir || 1), r = (4 + i * 2.0) * k;
      vertex(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.55);
    }
    endShape();
    beginShape();
    for (let i = 0; i <= 30; i++) {
      const a = i * 0.22 * (dir || 1), r = (3 + i * 1.7) * k;
      vertex(x - 120 * k + Math.cos(a) * r, y + 10 * k + Math.sin(a) * r * 0.55);
    }
    endShape();
  }
  function hanChariot(x, y, k, drift) {
    push(); translate(x - drift, y); scale(k);
    noFill(); stroke('#d8cfbc'); strokeWeight(3.6); strokeCap(ROUND); strokeJoin(ROUND);
    // 伞盖
    beginShape(); vertex(-150, -88); vertex(-80, -118); vertex(10, -114); vertex(70, -84); endShape();
    line(-32, -94, -32, -52);
    // 车舆
    beginShape(); vertex(-78, -52); vertex(62, -52); vertex(82, -8); vertex(-60, -8); endShape(CLOSE);
    line(-44, -40, 40, -40);
    // 车轮
    ellipse(-26, 2, 48, 48); ellipse(48, 2, 48, 48);
    for (const cx of [-26, 48]) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; line(cx - Math.cos(a) * 20, 2 - Math.sin(a) * 20, cx + Math.cos(a) * 20, 2 + Math.sin(a) * 20); }
    // 马
    for (const ox of [98, 152]) {
      beginShape();
      vertex(ox, 8); vertex(ox - 20, -38); vertex(ox + 24, -48); vertex(ox + 46, -28);
      vertex(ox + 78, -48); vertex(ox + 90, -34); vertex(ox + 62, -14);
      vertex(ox + 54, 24); vertex(ox + 26, 44); vertex(ox, 8); endShape(CLOSE);
      line(ox + 12, 24, ox + 2, 78); line(ox + 32, 30, ox + 40, 82);
      line(ox + 2, 78, ox + 12, 80); line(ox + 40, 82, ox + 50, 80);
      beginShape(); vertex(ox + 66, -42); vertex(ox + 88, -64); vertex(ox + 102, -58); vertex(ox + 106, -42); endShape();
    }
    // 御者
    noFill(); stroke('#d8cfbc'); strokeWeight(3.2);
    ellipse(-8, -78, 22, 22);
    beginShape(); vertex(-18, -66); vertex(-20, -22); vertex(6, -22); vertex(4, -64); endShape(CLOSE);
    line(4, -54, 50, -40);
    pop();
  }
  T.reg({
    id: 'han', zh: '汉画像石', en: 'Eastern Han stone relief · c. 150 CE',
    paper: '#56534e', wipe: '#56534e', swatch: '#8d887e', accent: '#c0b9aa',
    init() {
      const R = T.rng(0x150);
      this.marks = [];
      for (let i = 0; i < 300; i++) this.marks.push({ x: R() * W, y: R() * H, len: 6 + R() * 28, a: R() * Math.PI, c: R() < 0.5 ? 'rgba(214,207,193,.12)' : 'rgba(18,17,15,.16)', w: 1 + R() });
      this.chips = [];
      for (let i = 0; i < 60; i++) this.chips.push({ x: R() * W, y: R() * H, rx: 10 + R() * 40, ry: 5 + R() * 19, a: 0.05 + R() * 0.11 });
    },
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      for (const c of s.chips) { fill('rgba(220,210,192,' + c.a + ')'); ellipse(c.x, c.y, c.rx, c.ry); }
      for (const m of s.marks) {
        stroke(m.c); strokeWeight(m.w);
        line(m.x, m.y, m.x + Math.cos(m.a) * m.len, m.y + Math.sin(m.a) * m.len);
      }
      // 石面裂纹
      stroke('rgba(24,22,19,.35)'); strokeWeight(1.5); noFill();
      beginShape(); vertex(18, 120); vertex(120, 150); vertex(150, 226); vertex(280, 250); endShape();
      beginShape(); vertex(1000, 80); vertex(1060, 170); vertex(1010, 260); vertex(1100, 320); endShape();
      beginShape(); vertex(180, 470); vertex(270, 460); vertex(330, 510); endShape();
      // 上下边饰
      noStroke(); fill('rgba(28,26,23,.30)'); rect(0, 64, W, 88); rect(0, 614, W, 64);
      noFill(); stroke('#cfc6b4'); strokeWeight(2.4);
      for (let x = -30; x < W + 60; x += 96) cloudScroll(x, 214, 0.7, '#cfc6b4', 1);
      for (let x = 20; x < W + 80; x += 160) {
        beginShape();
        vertex(x, 52); vertex(x + 26, 52); vertex(x + 26, 78); vertex(x + 8, 78); vertex(x + 8, 64); vertex(x + 18, 64);
        endShape();
      }
      // 车马与阙
      hanChariot(956, 540, 0.86, u * 34);
      // 阙
      noFill(); stroke('#d8cfbc'); strokeWeight(3); strokeJoin(ROUND);
      beginShape(); vertex(1085, 570); vertex(1085, 300); vertex(1160, 300); vertex(1160, 570); endShape(CLOSE);
      line(1070, 330, 1176, 330); line(1070, 300, 1176, 300);
      beginShape(); vertex(1065, 300); vertex(1095, 252); vertex(1120, 284); vertex(1148, 250); vertex(1178, 300); endShape();
      noFill(); for (const yy of [380, 452]) { beginShape(); vertex(1103, yy); vertex(1142, yy); vertex(1142, yy + 38); vertex(1103, yy + 38); endShape(CLOSE); }
      for (let i = 0; i < 7; i++) { beginShape(); vertex(1105, 530 - i * 13); vertex(1140, 530 - i * 13); endShape(); }
      // 远云
      cloudScroll(176, 326, 1.0, 'rgba(216,207,188,.8)', -1);
      cloudScroll(866, 198, 0.78, 'rgba(216,207,188,.68)', 1);
      // 地面
      noFill(); stroke('#d8cfbc'); strokeWeight(2); line(0, 600, W, 600);
      // 鹈鹕：石刻填色 + 白色阴线
      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.3) * 1.8, nod: Math.sin(t * 8.3 + 0.7) * 1.2,
        crank: t * 4.3 + 0.5, wheel: t * 6, wave: t * 4, open: 0,
      });
      const stone = T.pal({
        body: '#b6ad9d', wing: '#999183', wingDark: '#d8cfbc', neck: '#b9b0a0', head: '#c2b9a8', tail: '#979081',
        bill: '#cdc0a8', billTip: '#d9cdb6', pouch: '#c4b69e', pouchShade: '#ded2ba', scarf: '#a2523e', scarfDark: '#7e3b2c',
        leg: '#c0b29d', legFar: '#978c7c', foot: '#c0b29d', footFar: '#978c7c',
        tire: 'rgba(0,0,0,0)', rim: 'rgba(0,0,0,0)', spoke: '#d8cfbc', hub: '#d8cfbc', frame: 'rgba(0,0,0,0)',
        saddle: '#4a463f', crank: '#d8cfbc', pedal: '#d8cfbc',
        eyeWhite: '#d8cfbc', eyeRing: '#d8cfbc', pupil: '#2a2723', eyeShine: false,
      });
      T.paintRig(rig, stone, { outline: null, wingLine: '#d8cfbc', wingLineW: 1.3, tire: false, rim: false });
      T.strokeRig(rig, '#e2d9c7', 1.8);
      // 凿痕
      noFill(); stroke('rgba(233,225,210,.65)'); strokeWeight(1.1);
      const R = T.rng(0x44);
      for (let i = 0; i < 24; i++) {
        const x = rig.bodyCenter[0] + (R() - 0.5) * 150, y = rig.bodyCenter[1] + (R() - 0.5) * 96;
        if (T.pointInPoly(x, y, rig.body)) line(x, y, x + 6 + R() * 9, y - 4 - R() * 5);
      }
      // 石面凿点（p5.brush）
      T.brush.prep();
      for (let i = 0; i < 10; i++) {
        const x = 210 + i * 23, y = 270 + (i % 3) * 14;
        T.brush.poly([[x, y], [x + 18, y - 5]], 'rgba(197,187,168,.55)', 0.6, 'HB', false);
      }
    },
    overlay() {
      T.type.vertical('车马出行', W - 78, 152, { size: 22, color: 'rgba(232,223,206,.76)', gap: 28 });
      T.type.roundRect(W - 94, 288, 36, 36, 2, { fill: 'rgba(155,62,42,.9)' });
      T.type.text('汉', W - 76, 314, { size: 21, font: T.fonts.cjkSerif, color: '#eadbc4', align: 'center', weight: '600' });
    },
  });

  // =====================================================================
  // 05 拜占庭镶嵌画
  // =====================================================================
  const BYZ = {
    gold: ['#d5a93d', '#c99b2d', '#e2ba4c', '#b98a28', '#ddb247'],
    goldLight: ['#f0d589', '#e6c36d', '#f7e0a2', '#dabb64'],
    blue: ['#1a3f5c', '#224b69', '#17344d', '#2a5878'],
    red: ['#a63a2a', '#8e2f22', '#bc4731'],
    cream: ['#e9dcc1', '#ddcfb1', '#f1e7d3'],
    green: ['#2d5b40', '#386b4d', '#254a35', '#447b5b'],
  };
  function byzPick(arr, x, y, s) {
    const i = (T.hash(x, y, s || 1) % 997) % arr.length;
    return arr[i];
  }
  function byzRigTiles(rig, cell) {
    const pick = (arr, x, y, s) => byzPick(arr, x, y, s);
    function tile(x, y, c) {
      const px = Math.floor(x / cell) * cell, py = Math.floor(y / cell) * cell;
      noStroke(); fill(c); rect(px + 1, py + 1, cell - 2, cell - 2);
    }
    function tileLine(a, b, colors, w) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(1, Math.ceil(len / cell));
      for (let i = 0; i <= n; i++) {
        const x = T.lerp(a[0], b[0], i / n), y = T.lerp(a[1], b[1], i / n);
        for (const [ox, oy] of (w > 0 ? [[0, 0], [cell * 0.5, 0], [0, cell * 0.5]] : [[0, 0]])) tile(x + ox, y + oy, pick(colors, x + ox, y + oy, 7));
      }
    }
    function tileMask(pts, colors, role) {
      if (!pts) return;
      const bb = T.bbox(pts);
      for (let y = Math.floor(bb.y0 / cell) * cell; y <= bb.y1; y += cell) {
        for (let x = Math.floor(bb.x0 / cell) * cell; x <= bb.x1; x += cell) {
          if (T.pointInPoly(x + cell / 2, y + cell / 2, pts)) tile(x, y, pick(colors, x, y, role));
        }
      }
    }
    function tileOutline(pts, role) {
      if (!pts) return;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (cell * 0.7)));
        for (let j = 0; j < n; j++) {
          const x = T.lerp(a[0], b[0], j / n), y = T.lerp(a[1], b[1], j / n);
          tile(x, y, pick(outlineC, x, y, role || 17));
        }
      }
    }
    const bodyC = ['#f2e7ce', '#e8dcc1', '#f8efda', '#efe1c4'];
    const wingC = ['#6a9fa6', '#588c94', '#7eb1b5', '#4b7d84'];
    const outlineC = ['#2a1e16', '#38281c', '#1f150f'];
    const billC = ['#daa234', '#c98c2b', '#e4b142'];
    const pouchC = ['#c96a40', '#b25833', '#d47a49'];
    const scarfC = ['#a33129', '#8d2821', '#b43c30'];
    const legC = ['#d4873d', '#bf6d30', '#e29b50'];
    const frameC = ['#1e455d', '#193a50', '#254f67'];
    const tireC = ['#1e1813', '#30261d', '#15110e'];
    const rimC = ['#d5ad55', '#bf963f', '#e2bd68'];
    const saddleC = ['#5b2e1a', '#442013', '#6e3c22'];
    const dark = ['#1b1611', '#282019'];
    // 远侧的腿
    for (const leg of [rig.legs[0]]) {
      tileLine(leg.thigh[0], leg.thigh[1], legC.map((c) => T.shade(c, -0.25)), 1);
      tileLine(leg.shank[0], leg.shank[1], legC.map((c) => T.shade(c, -0.25)), 0);
      tileMask(leg.footPoly, legC.map((c) => T.shade(c, -0.2)), 'farfoot');
    }
    // 车轮、辐条与车架
    for (const c of [rig.bike.rear, rig.bike.front]) {
      const r = rig.bike.wheelR;
      for (let i = 0; i < 46; i++) {
        const a = (i / 46) * Math.PI * 2;
        tile(c[0] + Math.cos(a) * (r - 4), c[1] + Math.sin(a) * (r - 4), pick(tireC, i, c[0], 3));
        tile(c[0] + Math.cos(a) * (r - 15), c[1] + Math.sin(a) * (r - 15), pick(rimC, i, c[1], 5));
      }
      for (const sp of rig.bike.spokeLines) tileLine(sp[0], sp[1], rimC, 0);
      tile(c[0], c[1], byzPick(rimC, c[0], c[1], 9));
    }
    for (const l of rig.bike.frameLines) tileLine(l[0], l[1], frameC, 1);
    tileLine(rig.bike.handlebar[0], rig.bike.handlebar[rig.bike.handlebar.length - 1], frameC, 0);
    tileMask(rig.bike.saddle, saddleC, 'saddle');
    for (const arm of [rig.bike.crank.armA, rig.bike.crank.armB]) tileLine(arm[0], arm[1], rimC, 0);
    for (const p of [rig.bike.crank.pedalA, rig.bike.crank.pedalB]) tile(p[0], p[1], frameC[0]);
    // 尾巴、身体、围巾、近侧的腿、脖子、翅膀、头、喙
    tileMask(rig.tail, ['#d9c8a8', '#c9b593', '#e3d2b4'], 'tail');
    tileMask(rig.body, bodyC, 'body');
    tileOutline(rig.body);
    tileMask(rig.scarf, scarfC, 'scarf');
    const near = rig.legs[1];
    tileLine(near.thigh[0], near.thigh[1], legC, 1);
    tileLine(near.shank[0], near.shank[1], legC, 0);
    tileMask(near.footPoly, legC, 'foot');
    tileMask(rig.neck, bodyC, 'neck');
    tileOutline(rig.neck, 19);
    tileMask(rig.wing, wingC, 'wing');
    tileOutline(rig.wing, 23);
    tileMask(rig.head, bodyC, 'head');
    tileOutline(rig.head, 29);
    tileMask(rig.pouch, pouchC, 'pouch');
    tileOutline(rig.pouch, 31);
    tileMask(rig.bill, billC, 'bill');
    tileOutline(rig.bill, 37);
    // 眼睛：两块深色小片
    const ex = Math.floor(rig.eye.x / cell) * cell + cell / 2, ey = Math.floor(rig.eye.y / cell) * cell + cell / 2;
    tile(ex, ey, dark[0]); tile(ex + cell, ey, BYZ.cream[0]);
    // 几片金片作翅缘
    noStroke(); fill(rimC[0]);
    for (let i = 0; i < 5; i++) { const p = rig.wingCenter[i]; rect(Math.floor(p[0] / cell) * cell + 1, Math.floor(p[1] / cell) * cell + 1, cell - 2, cell - 2); }
  }
  T.reg({
    id: 'byzantine', zh: '拜占庭镶嵌画', en: 'Ravenna mosaic · c. 547 CE',
    paper: '#2b2115', wipe: '#2b2115', swatch: '#d2a53e', accent: '#b78b2d',
    init() {
      const cell = 12, cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
      const tiles = [];
      const cxA = 640, spring = 330, rA = 312, bottom = 662;
      function inArch(x, y) {
        if (y > bottom) return false;
        if (y < spring) return (x - cxA) * (x - cxA) + (y - spring) * (y - spring) < rA * rA;
        return Math.abs(x - cxA) < rA;
      }
      function archDist(x, y) {
        if (y < spring) return Math.abs(Math.hypot(x - cxA, y - spring) - rA);
        if (y <= bottom) return Math.abs(Math.abs(x - cxA) - rA);
        return Math.abs(y - bottom);
      }
      function inCypress(x, y, cx, top, base, w, seed) {
        if (y < top || y > base) return false;
        const k = (y - top) / (base - top);
        const ww = w * k + 5 + Math.sin(y * 0.12 + seed) * 4;
        return Math.abs(x - cx) < ww;
      }
      for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
        const x = gx * cell + cell / 2, y = gy * cell + cell / 2;
        let c;
        const ad = archDist(x, y);
        if (inArch(x, y)) {
          const dxh = x - 612, dyh = y - 190, dh = Math.hypot(dxh, dyh);
          if (dh > 155 && dh < 180) c = (gx + gy) % 2 ? byzPick(BYZ.blue, x, y, 2) : byzPick(BYZ.cream, x, y, 2);
          else if (dh <= 155) c = byzPick(BYZ.goldLight, x, y, 4);
          else c = byzPick(BYZ.gold, x, y, 1);
        } else if (ad < 31) {
          c = (Math.floor((x + y) / 15) % 2 === 0) ? byzPick(BYZ.cream, x, y, 3) : byzPick(BYZ.red, x, y, 5);
        } else if (inCypress(x, y, 116, 384, 662, 46, 2) || inCypress(x, y, 1158, 392, 662, 42, 5)) {
          c = byzPick(BYZ.green, x, y, 6);
        } else if (y < 250) {
          c = (T.hash(gx, gy, 31) % 47 === 0) ? byzPick(BYZ.gold, x, y, 8) : byzPick(BYZ.blue, x, y, 7);
        } else {
          c = byzPick(['#253d36', '#2e4a41', '#1d312c'], x, y, 9);
        }
        // 上下的边框
        if (gy <= 1) c = gy === 0 ? byzPick(BYZ.goldLight, x, y, 11) : byzPick(BYZ.red, x, y, 12);
        tiles.push({ x: gx * cell + 1, y: gy * cell + 1, c });
      }
      this.tiles = tiles;
    },
    draw(u, t, tt, s) {
      noStroke(); fill('#251c11'); rect(0, 0, W, H);
      const cell = 12;
      for (const q of s.tiles) { fill(q.c); rect(q.x, q.y, cell - 2, cell - 2); }
      // 金箔上的一点噪
      const R = T.rng(0xb12);
      for (let i = 0; i < 40; i++) {
        fill('rgba(255,232,165,' + (0.08 + R() * 0.12) + ')');
        rect(Math.floor(R() * (W - 20)) + 10, Math.floor(R() * (H - 20)) + 10, 3, 3);
      }
      const rig = T.rig({
        x: 530, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.2) * 1.8, nod: Math.sin(t * 8.2 + 0.8) * 1.2,
        crank: t * 4.2 + 0.3, wheel: t * 5.7, wave: t * 4, open: 0,
      });
      byzRigTiles(rig, cell);
      // 马赛克的勾缝：一条暗线
      noFill(); stroke('rgba(120,88,38,.15)'); strokeWeight(1);
      for (let x = 0; x < W; x += 90) line(x, 0, x, H);
      for (let y = 0; y < H; y += 90) line(0, y, W, y);
    },
  });

  // =====================================================================
  // 06 敦煌壁画
  // =====================================================================
  function dunCloud(x, y, k, col, seed, dir) {
    noFill(); stroke(col); strokeWeight(3.2 * k); strokeCap(ROUND);
    for (let j = 0; j < 3; j++) {
      beginShape();
      for (let i = 0; i <= 26; i++) {
        const a = i * 0.24 * (dir || 1), r = (4 + i * 1.7 + j * 5) * k;
        vertex(x + (dir || 1) * j * 25 * k + Math.cos(a) * r, y + j * 14 * k + Math.sin(a) * r * 0.55);
      }
      endShape();
    }
  }
  function dunLotus(x, y, k, petal, center) {
    push(); translate(x, y); scale(k);
    for (let layer = 0; layer < 2; layer++) {
      const n = layer ? 7 : 9;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI + Math.PI;
        fill(layer ? T.shade(petal, -0.12) : petal);
        noStroke();
        push(); rotate(-a + Math.PI * 0.5);
        ellipse(0, -layer * 8 - 18, 24 - layer * 4, 56 - layer * 8);
        pop();
      }
    }
    fill(center); noStroke(); ellipse(0, -12, 30, 30);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; fill('#f5dd8e'); ellipse(Math.cos(a) * 18, -12 + Math.sin(a) * 9, 4, 4); }
    pop();
  }
  function apsara(x, y, k, dir, t) {
    push(); translate(x, y); scale(k * dir, k);
    const wave = Math.sin(t * 4 + x * 0.02) * 8;
    // 飘带
    noFill();
    for (const [col, off, w] of [['#2e7b82', 0, 7], ['#c14b31', 15, 5], ['#e6ce8d', -16, 4]]) {
      stroke(col); strokeWeight(w); beginShape();
      for (let i = 0; i <= 24; i++) {
        const xx = -i * 11;
        const yy = Math.sin(i * 0.62 + t * 5 + off) * (10 + i * 0.8) + off;
        vertex(xx, yy);
      }
      endShape();
    }
    // 身体
    noStroke(); fill('#d9ad70'); ellipse(0, 0, 38, 16);
    fill('#e4bd82'); ellipse(34, -12, 20, 20);
    fill('#7e3f2a'); ellipse(38, -22, 20, 11);
    fill('#d7a165'); ellipse(48, 5, 28, 10);
    // 手臂与莲花
    stroke('#8a4a2b'); strokeWeight(5); noFill();
    beginShape(); vertex(16, -9); vertex(38, -22); vertex(54, -34); endShape();
    beginShape(); vertex(18, 2); vertex(42, 10); vertex(62, 4); endShape();
    fill('#e8c16c'); noStroke(); ellipse(58, -42, 17, 11);
    fill('#d97f79'); ellipse(58, -47, 9, 9);
    pop();
  }
  T.reg({
    id: 'dunhuang', zh: '敦煌壁画', en: 'Dunhuang cave mural · c. 700 CE',
    paper: '#a95832', wipe: '#a95832', swatch: '#3e7e73', accent: '#c1462d',
    init() {
      const R = T.rng(0xd0);
      this.a = [];
      for (let i = 0; i < 30; i++) this.a.push({ x: R() * W, y: R() * H, rx: 60 + R() * 220, ry: 20 + R() * 70, a: 0.05 + R() * 0.1, c: T.pick(['#c17948', '#8b4028', '#d2935a', '#7d3c2a'], R()) });
      this.aps = [{ x: 140, y: 170, k: 0.9, dir: 1 }, { x: W - 110, y: 205, k: 0.8, dir: -1 }];
      this.lotus = [[150, 606, 0.9], [W - 160, 620, 1.0], [880, 622, 0.7]];
      this.cracks = [];
      for (let i = 0; i < 20; i++) { let x = R() * W, y = R() * H; const pts = [[x, y]]; for (let j = 0; j < 4; j++) { x += (R() - 0.5) * 80; y += 20 + R() * 60; pts.push([x, y]); } this.cracks.push(pts); }
    },
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      for (const b of s.a) { fill(T.rgba(b.c, b.a)); ellipse(b.x, b.y, b.rx, b.ry); }
      // 背光
      fill('#4f2a20'); ellipse(640, 348, 790, 760);
      fill('#285a69'); ellipse(640, 342, 730, 710);
      fill('#cf9f4a'); ellipse(640, 336, 664, 650);
      fill('#2e6e6f'); ellipse(640, 330, 598, 588);
      fill('#b44631'); ellipse(640, 324, 514, 512);
      fill('#d6b16a'); ellipse(640, 318, 430, 436);
      // 背光上的花纹
      noFill(); stroke('rgba(238,205,139,.7)'); strokeWeight(2.5);
      for (const r of [286, 246, 211, 175]) { ellipse(640, 320, r * 2, r * 2); }
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * Math.PI * 2;
        fill('rgba(231,194,119,.55)'); noStroke(); ellipse(640 + Math.cos(a) * 267, 320 + Math.sin(a) * 267, 13, 13);
        fill('rgba(190,70,48,.6)'); ellipse(640 + Math.cos(a + 0.16) * 226, 320 + Math.sin(a + 0.16) * 226, 9, 9);
      }
      // 飞天
      for (const a of s.aps) apsara(a.x + Math.sin(t * 1.6 + a.x) * 12, a.y + Math.sin(t * 1.9 + a.y) * 8, a.k, a.dir, t);
      // 云气
      for (const [x, y, k, c, seed, dir] of [[60, 340, 0.95, '#e3c785', 1, 1], [1040, 130, 0.8, '#e6cd91', 2, -1], [960, 350, 0.7, '#e7c98a', 3, 1], [400, 90, 0.66, '#dbbd7d', 4, -1]]) dunCloud(x, y, k, c, seed, dir);
      // 莲池
      fill('#2b5f63'); beginShape(); vertex(0, 608); for (let x = 0; x <= W; x += 80) vertex(x, 604 + Math.sin(x * 0.018) * 9); vertex(W, H); vertex(0, H); endShape(CLOSE);
      fill('rgba(26,48,51,.42)'); beginShape(); vertex(0, 638); for (let x = 0; x <= W; x += 80) vertex(x, 634 + Math.sin(x * 0.022 + 0.9) * 9); vertex(W, H); vertex(0, H); endShape(CLOSE);
      for (const [x, y, k] of s.lotus) {
        fill('rgba(46,105,81,.85)'); noStroke(); ellipse(x + 92, y + 26, 128 * k, 45 * k); ellipse(x - 100, y + 34, 110 * k, 34 * k);
        dunLotus(x, y, k, '#e5b5a2', '#d93f2e');
      }
      noFill(); stroke('rgba(232,213,160,.45)'); strokeWeight(2);
      for (let row = 0; row < 4; row++) { beginShape(); for (let x = 0; x <= W; x += 34) vertex(x, 654 + row * 15 + Math.sin(x * 0.034 + row * 1.7) * 4); endShape(); }
      for (const c of s.cracks) { noFill(); stroke('rgba(61,29,21,.30)'); strokeWeight(1.2); T.poly(c, false); }
      // 地面
      noStroke(); fill('#6b3b2b'); rect(0, 603, W, 4);
      fill('rgba(34,19,14,.2)'); rect(0, 607, W, 2);
      // 鹈鹕
      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.1) * 1.8, nod: Math.sin(t * 8.1 + 0.6) * 1.2,
        crank: t * 4.2 + 0.2, wheel: t * 5.6, wave: t * 4.2, open: 0,
      });
      // 头光
      noFill(); stroke('#d8b15c'); strokeWeight(5); ellipse(rig.headC[0] - 8, rig.headC[1] - 8, 158, 158);
      stroke('#2a6c72'); strokeWeight(3); ellipse(rig.headC[0] - 8, rig.headC[1] - 8, 140, 140);
      fill('rgba(222,186,100,.30)'); noStroke(); ellipse(rig.headC[0] - 8, rig.headC[1] - 8, 132, 132);
      // 飘带
      for (const [col, off, k] of [['#2f7e83', 0, 1], ['#d9a34a', 28, 0.9], ['#bb432f', -22, 0.8]]) {
        const pts = [];
        for (let i = 0; i < 8; i++) pts.push([rig.neckCenter[0][0] - 18 - i * 33 * k, rig.neckCenter[0][1] + 4 + Math.sin(t * 5 + i * 1.25 + off) * (10 + i * 1.6) + off * 0.4]);
        fill(col); noStroke(); T.poly(T.ribbon(pts, [11, 12, 11, 10, 8, 7, 5, 3].map((v) => v * k)), true);
      }
      const pal = T.pal({
        body: '#f0e1c2', wing: '#d7a857', wingDark: '#8f552e', neck: '#f0e1c2', head: '#f0e1c2', tail: '#dbc49f',
        bill: '#d3a04b', billTip: '#9f682f', pouch: '#d8874e', pouchShade: '#9f532d', scarf: '#2c7f86', scarfDark: '#1f5a60',
        leg: '#bf6d37', legFar: '#95512a', foot: '#bf6d37', footFar: '#95512a',
        tire: '#3e2417', rim: '#d4a34b', spoke: 'rgba(212,163,75,.8)', hub: '#d4a34b', frame: '#355d59', saddle: '#5a2e1b', crank: '#d4a34b', pedal: '#3b2117',
      });
      T.paintRig(rig, pal, { outline: '#5d2e1c', outlineW: 2.5, tireW: 8, lineW: 7, wingLine: '#8f552e', wingLineW: 1.6 });
      // 翅膀上的小花纹
      noStroke(); fill('rgba(239,205,124,.75)');
      for (let i = 0; i < 6; i++) { const x = rig.bodyCenter[0] - 62 + i * 19, y = rig.bodyCenter[1] - 12 + (i % 3) * 18; ellipse(x, y, 10, 10); }
      // 眼睛与喙线
      noFill(); stroke('rgba(101,50,29,.75)'); strokeWeight(1.5);
      T.poly([rig.bill[0], rig.pouch[4], rig.pouch[5]], false);
      // 云气笔触（p5.brush）
      T.brush.prep();
      T.brush.poly([[940, 90], [1010, 110], [1060, 88], [1120, 112]], 'rgba(244,214,154,.75)', 0.7, 'HB', false);
      T.brush.poly([[60, 430], [112, 452], [164, 430], [210, 448]], 'rgba(244,214,154,.65)', 0.65, 'HB', false);
    },
  });

  // =====================================================================
  // 07 宋代山水
  // =====================================================================
  function songPeak(cx, baseY, w, h, seed, wob) {
    const pts = [];
    const n = 18;
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = cx - w / 2 + u * w;
      const peak = Math.sin(u * Math.PI) * h;
      const jag = (T.noise1(u * 6 + seed, seed) - 0.5) * h * (wob || 0.25);
      pts.push([x, baseY - peak - jag]);
    }
    return pts;
  }
  function songPine(x, y, k, col, seed) {
    noFill(); stroke(col); strokeWeight(7 * k); strokeCap(ROUND);
    beginShape(); vertex(x, y); vertex(x - 10 * k, y - 80 * k); vertex(x + 1 * k, y - 160 * k); vertex(x - 8 * k, y - 238 * k); endShape();
    strokeWeight(3 * k);
    for (let i = 0; i < 5; i++) {
      const yy = y - 90 * k - i * 32 * k, dir = i % 2 ? 1 : -1, len = (56 - i * 5) * k;
      beginShape(); vertex(x, yy); vertex(x + dir * len * 0.6, yy - 16 * k); vertex(x + dir * len, yy - 20 * k); endShape();
      for (let j = 0; j < 5; j++) {
        fill(col); noStroke(); push(); translate(x + dir * (len * 0.3 + j * 10 * k), yy - 16 * k - (j % 2) * 9 * k);
        rotate(dir * 0.5); ellipse(0, 0, 11 * k, 27 * k); pop();
      }
    }
  }
  T.reg({
    id: 'song', zh: '宋代山水', en: 'Northern Song ink landscape · c. 1100',
    paper: '#e6ddc7', wipe: '#e6ddc7', swatch: '#d7cfb9', accent: '#a23e2b',
    init() {
      const R = T.rng(0x500);
      this.speck = [];
      for (let i = 0; i < 250; i++) this.speck.push([R() * W, R() * H, 0.3 + R() * 0.8]);
      this.mist = [];
      for (let i = 0; i < 16; i++) this.mist.push({ x: R() * W, y: 330 + R() * 200, w: 180 + R() * 420, h: 10 + R() * 22, a: 0.10 + R() * 0.12 });
      this.birds = [[1040, 180, 1], [1080, 205, 0.8], [1012, 220, 0.65], [884, 160, 0.6]];
    },
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      for (const q of s.speck) { fill('rgba(114,93,59,' + (0.03 + q[2] * 0.05) + ')'); ellipse(q[0], q[1], 1.4, 1.4); }
      const drift = u * 34;
      // 远山
      fill('rgba(157,158,144,.30)');
      beginShape(); vertex(0, 560);
      for (const p of songPeak(300 - drift * 0.1, 520, 540, 210, 11, 0.32)) vertex(p[0], p[1]);
      for (const p of songPeak(980 - drift * 0.1, 520, 720, 260, 22, 0.3)) vertex(p[0], p[1]);
      vertex(W, 560); endShape(CLOSE);
      // 中山
      fill('rgba(97,103,96,.38)');
      beginShape(); vertex(0, 610);
      for (const p of songPeak(720 - drift * 0.22, 590, 470, 300, 33, 0.3)) vertex(p[0], p[1]);
      for (const p of songPeak(1180 - drift * 0.22, 590, 380, 220, 44, 0.3)) vertex(p[0], p[1]);
      vertex(W, 610); endShape(CLOSE);
      // 山的墨线
      noFill(); stroke('rgba(46,48,42,.62)'); strokeWeight(2.4); strokeCap(ROUND);
      T.poly(songPeak(720 - drift * 0.22, 590, 470, 300, 33, 0.3), false);
      T.poly(songPeak(300 - drift * 0.1, 520, 540, 210, 11, 0.32), false);
      strokeWeight(1.2);
      for (let j = 0; j < 18; j++) {
        const x = 560 + j * 17 - drift * 0.22, y0 = 470 + (j % 4) * 15;
        beginShape(); vertex(x, y0); vertex(x + 24, y0 + 26); vertex(x + 14, y0 + 54); endShape();
      }
      // 云雾
      for (const m of s.mist) {
        noStroke(); fill('rgba(232,224,205,' + m.a + ')');
        ellipse(T.mod(m.x - drift * 0.16, W + 500) - 250, m.y + Math.sin(t * 0.4 + m.x) * 4, m.w, m.h);
      }
      // 水
      fill('rgba(176,184,178,.38)'); rect(0, 570, W, 120);
      fill('rgba(230,221,202,.42)'); rect(0, 610, W, 80);
      noFill(); stroke('rgba(65,74,70,.30)'); strokeWeight(1.4);
      for (let i = 0; i < 28; i++) {
        const x = T.mod(i * 81 - drift * 0.64, W + 140) - 70, y = 588 + (i % 6) * 14;
        line(x, y, x + 46, y + Math.sin(i) * 2);
      }
      // 近岸
      fill('rgba(88,92,80,.42)');
      beginShape(); vertex(0, 650); for (let x = 0; x <= W; x += 60) vertex(x, 642 + T.noise1(x * 0.014 - drift * 0.01, 5) * 28); vertex(W, H); vertex(0, H); endShape(CLOSE);
      // 小亭
      noFill(); stroke('rgba(52,51,43,.78)'); strokeWeight(2.8); strokeCap(ROUND);
      const px = 960 - drift * 0.3, py = 572;
      beginShape(); vertex(px, py); vertex(px + 28, py + 30); vertex(px - 28, py + 30); endShape(CLOSE);
      line(px - 32, py + 30, px + 32, py + 30); line(px - 22, py + 30, px - 22, py + 66); line(px + 22, py + 30, px + 22, py + 66);
      noFill(); stroke('rgba(52,51,43,.65)'); for (const dx of [-8, 8]) line(px + dx, py + 30, px + dx, py + 62);
      // 松树
      songPine(1134, 610, 1.05, 'rgba(45,52,43,.88)', 4);
      songPine(1060, 640, 0.65, 'rgba(45,52,43,.72)', 8);
      // 远鸟
      noFill(); stroke('rgba(48,45,37,.6)'); strokeWeight(1.7);
      const bx = 880 - drift * 0.25;
      for (const [x, y, k] of s.birds) { beginShape(); vertex(bx + x - 12 * k, y + 4 * k); vertex(bx + x, y); vertex(bx + x + 12 * k, y + 4 * k); endShape(); }
      // 地面
      noStroke(); fill('rgba(37,33,26,.18)'); rect(0, 601, W, 2);
      // 鹈鹕
      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.0) * 1.8, nod: Math.sin(t * 8.0 + 0.6) * 1.2,
        crank: t * 4.1 + 0.4, wheel: t * 5.8, wave: t * 4, open: 0,
      });
      const pal = T.pal({
        body: '#f0e8d5', wing: '#c7c1b0', wingDark: '#34352f', neck: '#f2ebd8', head: '#f2ebd8', tail: '#c2bca9',
        bill: '#b7a78c', billTip: '#38352e', pouch: '#d4c4a4', pouchShade: '#575043', scarf: '#a34f39', scarfDark: '#7c3828',
        leg: '#9b7c56', legFar: '#735a3e', foot: '#9b7c56', footFar: '#735a3e',
        tire: '#26231d', rim: '#26231d', spoke: 'rgba(45,42,35,.65)', hub: '#26231d', frame: '#27241e', saddle: '#38332a', crank: '#26231d', pedal: '#26231d',
      });
      T.paintRig(rig, pal, { outline: '#24211b', outlineW: 2.1, tireW: 7, lineW: 6.2, wingLine: '#34352f', wingLineW: 1.4 });
      T.brushRig(rig, '#29251d', 0.72, '2B');
      // 苔点
      const R = T.rng(0x73);
      for (let i = 0; i < 16; i++) {
        const x = rig.bodyCenter[0] + (R() - 0.5) * 110, y = rig.bodyCenter[1] + (R() - 0.5) * 70;
        if (T.pointInPoly(x, y, rig.body)) { noStroke(); fill('rgba(63,64,53,.25)'); ellipse(x, y, 5, 3); }
      }
    },
    overlay() {
      T.type.vertical('一羽过千山', W - 102, 130, { size: 26, color: 'rgba(35,32,26,.80)', gap: 34, font: T.fonts.cjkSerif });
      T.type.roundRect(W - 118, 376, 32, 32, 1, { fill: 'rgba(164,55,38,.9)' });
      T.type.text('宋', W - 102, 399, { size: 19, font: T.fonts.cjkSerif, color: '#f0dfc5', align: 'center', weight: '600' });
    },
  });
})();

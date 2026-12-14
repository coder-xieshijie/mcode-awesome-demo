/* 08–14：从文艺复兴到包豪斯的七幅画。 */
(function () {
  const T = window.T, W = T.W, H = T.H;

  // =====================================================================
  // 08 文艺复兴手稿
  // =====================================================================
  T.reg({
    id: 'renaissance', zh: '文艺复兴手稿', en: 'Renaissance study · c. 1490',
    paper: '#cfba95', wipe: '#cfba95', swatch: '#b49a70', accent: '#7e4c27',
    init() {
      const R = T.rng(0x1490);
      this.dots = [];
      for (let i = 0; i < 420; i++) this.dots.push([R() * W, R() * H, 0.25 + R() * 0.6]);
      this.hatch = [];
      for (let i = 0; i < 30; i++) this.hatch.push([R() * 160, R() * 100 + 30, R() * 80 + 30, R() * 90 + 20]);
    },
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      for (const q of s.dots) { fill('rgba(87,61,32,' + (0.025 + q[2] * 0.05) + ')'); ellipse(q[0], q[1], 1.4, 1.4); }
      const drift = u * 22;
      // 远处的山与水
      fill('rgba(129,104,66,.28)');
      beginShape(); vertex(0, 398); vertex(170, 320); vertex(280, 360); vertex(420, 300); vertex(590, 370); vertex(740, 320); vertex(930, 394); vertex(W, 360); vertex(W, 460); vertex(0, 460); endShape(CLOSE);
      noFill(); stroke('rgba(86,61,34,.45)'); strokeWeight(1.2);
      for (let i = 0; i < 15; i++) { beginShape(); vertex(80 + i * 78, 425 + (i % 3) * 8); vertex(118 + i * 78, 430 + (i % 2) * 6); endShape(); }
      // 一点透视的铺地
      const vp = [760, 382];
      stroke('rgba(94,68,38,.26)'); strokeWeight(1.1);
      for (let x = -600; x <= 1900; x += 78) line(vp[0], vp[1], x, H);
      for (let y = 400; y <= H; y += 28) line(0, y, W, y);
      line(0, vp[1], W, vp[1]);
      // 拱与柱
      noFill(); stroke('rgba(72,49,26,.55)'); strokeWeight(2.5);
      beginShape(); vertex(40, 580); vertex(40, 290); vertex(62, 290); vertex(62, 580); endShape();
      beginShape(); vertex(100, 580); vertex(100, 290); vertex(122, 290); vertex(122, 580); endShape();
      line(22, 288, 140, 288);
      for (let i = 0; i < 3; i++) { fill('rgba(94,67,37,.10)'); stroke('rgba(94,67,37,.24)'); strokeWeight(1.2); ellipse(362, 340, 280 - i * 26, 380 - i * 30); }
      line(222, 540, 222, 300); line(502, 540, 502, 300); line(222, 300, 268, 260); line(502, 300, 550, 260);
      // 维特鲁威式的圆与方
      noFill(); stroke('rgba(88,60,31,.40)'); strokeWeight(1.8);
      rect(848, 236, 310, 310); ellipse(1003, 391, 350, 350);
      stroke('rgba(150,74,45,.45)'); strokeWeight(1.4);
      line(1003, 206, 1003, 576); line(828, 391, 1178, 391);
      // 左边的排线
      noFill(); stroke('rgba(89,66,39,.25)'); strokeWeight(1.1);
      for (let i = 0; i < 24; i++) line(66 + i * 6, 110, 66 + i * 6 + 120, 210);
      // 地面阴影
      noStroke(); fill('rgba(58,39,22,.18)'); ellipse(540, 606, 460, 22);
      // 鹈鹕：棕色墨线与粉笔白
      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.1) * 1.8, nod: Math.sin(t * 8.1 + 0.7) * 1.2,
        crank: t * 4.2 + 0.4, wheel: t * 5.8, wave: t * 4, open: 0,
      });
      const pal = T.pal({
        body: 'rgba(243,233,209,.82)', wing: 'rgba(208,191,157,.82)', wingDark: '#7b5a39', neck: 'rgba(247,238,216,.83)', head: 'rgba(248,239,217,.86)', tail: 'rgba(215,200,171,.82)',
        bill: 'rgba(208,173,109,.9)', billTip: '#8e6035', pouch: 'rgba(225,195,136,.86)', pouchShade: '#9f7b4c', scarf: 'rgba(158,67,45,.9)', scarfDark: '#8e3d2b',
        leg: '#a37c50', legFar: '#7d5d3b', foot: '#a37c50', footFar: '#7d5d3b',
        tire: '#3a291a', rim: '#5e472c', spoke: 'rgba(53,38,22,.55)', hub: '#3a291a', frame: '#4a3723', saddle: '#3b2a1b', crank: '#3a291a', pedal: '#3a291a',
        eyeWhite: '#f5ead2', eyeRing: '#6c4b2c', pupil: '#22170e',
      });
      T.paintRig(rig, pal, { outline: '#523921', outlineW: 2.2, tireW: 5.5, lineW: 5.4, wingLine: '#6d4e31', wingLineW: 1.2 });
      // 排线
      noFill(); stroke('rgba(83,57,31,.35)'); strokeWeight(1);
      const bb = T.bbox(rig.body);
      for (let x = bb.x0 + 8; x < bb.x1; x += 9) {
        for (let y = bb.y0; y < bb.y1; y += 9) {
          if (T.pointInPoly(x, y, rig.body) && !T.pointInPoly(x, y, rig.wing)) line(x, y, x + 12, y + 12);
        }
      }
      for (const l of rig.wingLines) { noFill(); stroke('rgba(83,57,31,.30)'); strokeWeight(1); T.poly(l, false); }
      // 粉笔高光
      noFill(); stroke('rgba(255,249,228,.55)'); strokeWeight(1.4);
      line(rig.headC[0] - 18, rig.headC[1] - 18, rig.headC[0] + 2, rig.headC[1] - 26);
      line(rig.bodyCenter[0] - 55, rig.bodyCenter[1] - 52, rig.bodyCenter[0] - 10, rig.bodyCenter[1] - 62);
      // 题签
      T.type.text('fol. 20 — de volatu pelicano', 76, 90, { size: 13, font: T.fonts.serif, color: 'rgba(68,45,23,.65)', italic: true });
      // 纸上的构造笔触（p5.brush）
      T.brush.prep();
      T.brush.poly([[860, 550], [990, 600], [1130, 594]], 'rgba(91,65,39,.34)', 0.6, 'HB', false);
      T.brush.poly([[90, 210], [170, 260], [250, 238]], 'rgba(91,65,39,.30)', 0.55, 'HB', false);
    },
  });

  // =====================================================================
  // 09 浮世绘
  // =====================================================================
  function ukiyoWave(x, y, k, col, foam) {
    push(); translate(x, y); scale(k);
    noStroke(); fill(col);
    beginShape();
    vertex(-160, 180); vertex(-120, 70); vertex(-74, 8); vertex(-18, -38); vertex(38, -52); vertex(84, -38);
    vertex(100, -8); vertex(78, 0); vertex(56, -10); vertex(34, 4); vertex(56, 38); vertex(92, 82);
    vertex(126, 144); vertex(146, 200); vertex(-160, 210); endShape(CLOSE);
    fill(foam);
    for (let i = 0; i < 20; i++) {
      const a = -0.7 + i * 0.075;
      const px = Math.cos(a) * 120 - 10, py = Math.sin(a) * 72 - 20;
      ellipse(px, py, 18 + (i % 3) * 6, 12 + (i % 4) * 4);
    }
    ellipse(76, -10, 28, 18); ellipse(98, -26, 16, 12);
    // 浪里的爪
    noFill(); stroke(foam); strokeWeight(3.2);
    for (let i = 0; i < 6; i++) { const px = 70 + i * 13, py = 12 + i * 12; beginShape(); vertex(px, py); vertex(px + 16, py - 5); vertex(px + 24, py + 2); endShape(); }
    pop();
  }
  T.reg({
    id: 'ukiyoe', zh: '浮世绘', en: 'Ukiyo-e woodblock · c. 1831',
    paper: '#e8ddc3', wipe: '#e8ddc3', swatch: '#315c74', accent: '#a63e2f',
    init() {
      const R = T.rng(0x1831);
      this.petals = [];
      for (let i = 0; i < 32; i++) this.petals.push({ x: R() * W, y: R() * 370, s: 0.5 + R() * 0.8, ph: R() * 6, a: 0.4 + R() * 0.5 });
      this.boats = [[880, 540, 0.6], [1160, 500, 0.45]];
    },
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      // 天空的ぼかし
      for (let i = 0; i < 26; i++) {
        fill(T.mix('#d6c9ae', '#587e95', Math.pow(i / 25, 1.6)));
        rect(0, 58 + i * 18, W, 19);
      }
      fill('rgba(236,226,205,.58)'); rect(0, 60, W, 34);
      // 富士
      const fx = 982, fy = 510;
      noStroke(); fill('#6b8292'); beginShape(); vertex(fx - 230, fy); vertex(fx - 54, 304); vertex(fx - 18, 296); vertex(fx + 24, 318); vertex(fx + 240, fy); endShape(CLOSE);
      fill('#eee7d3'); beginShape(); vertex(fx - 66, 300); vertex(fx - 18, 296); vertex(fx + 24, 318); vertex(fx + 68, 326); vertex(fx + 18, 356); vertex(fx - 16, 328); vertex(fx - 42, 352); endShape(CLOSE);
      // 海
      noStroke(); fill('#315b73'); rect(0, 446, W, 274);
      noFill(); stroke('rgba(228,219,197,.55)'); strokeWeight(2);
      for (let row = 0; row < 8; row++) {
        noFill(); stroke('rgba(228,219,197,.42)'); strokeWeight(1.5);
        beginShape();
        for (let x = 0; x <= W; x += 40) vertex(T.mod(x + row * 23 + u * 24, W + 80) - 40, 460 + row * 31 + Math.sin(x * 0.025 + row) * 6);
        endShape();
      }
      // 浪与船
      ukiyoWave(182 - u * 22, 506, 1.0, '#23485f', '#ede4cf');
      ukiyoWave(320 - u * 22, 610, 0.84, '#1f4058', '#e7dcc5');
      for (const [x, y, k] of s.boats) {
        noStroke(); fill('#3b2e22');
        beginShape(); vertex(x - 54 * k, y); vertex(x + 42 * k, y); vertex(x + 22 * k, y + 14 * k); vertex(x - 32 * k, y + 14 * k); endShape(CLOSE);
        fill('#d6b36b'); ellipse(x - 10 * k, y - 8 * k, 16 * k, 10 * k);
        noFill(); stroke('#2e251d'); strokeWeight(2); line(x, y - 4 * k, x + 2 * k, y - 46 * k);
      }
      // 樱花
      noStroke();
      for (const p of s.petals) {
        const x = T.mod(p.x + u * 28 + Math.sin(t + p.ph) * 22, W + 80) - 40, y = p.y + u * 32 + Math.sin(t * 1.4 + p.ph) * 8;
        fill('rgba(208,108,108,' + p.a + ')');
        push(); translate(x, y); rotate(p.ph + t * 0.6); ellipse(0, 0, 12 * p.s, 7 * p.s); pop();
      }
      // 云
      noStroke();
      for (const [x, y, w] of [[680, 170, 280], [1120, 250, 220], [460, 130, 180]]) {
        fill('rgba(244,237,219,.72)'); ellipse(x + Math.sin(t + y) * 9, y, w, 24); ellipse(x + 40, y + 10, w * 0.72, 20);
      }
      // 地面
      noStroke(); fill('rgba(34,31,26,.28)'); rect(0, 602, W, 4);
      // 鹈鹕
      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.2) * 1.8, nod: Math.sin(t * 8.2 + 0.7) * 1.2,
        crank: t * 4.3 + 0.3, wheel: t * 5.9, wave: t * 4.4, open: 0,
      });
      const pal = T.pal({
        body: '#f6eedb', wing: '#b9c8c9', wingDark: '#3d5c6c', neck: '#f7f0de', head: '#f7f0de', tail: '#e4d7bd',
        bill: '#dfa13a', billTip: '#a96a21', pouch: '#edc36a', pouchShade: '#b27a3a', scarf: '#315b73', scarfDark: '#223f50',
        leg: '#c57f3d', legFar: '#985f2e', foot: '#c57f3d', footFar: '#985f2e',
        tire: '#1c1a18', rim: '#1c1a18', spoke: 'rgba(28,26,24,.7)', hub: '#1c1a18', frame: '#274a5c', saddle: '#3e2c20', crank: '#1c1a18', pedal: '#1c1a18',
        eyeWhite: '#fff8e8', eyeRing: '#1c1916', pupil: '#151210',
      });
      T.paintRig(rig, pal, { outline: '#1a1815', outlineW: 2.6, tireW: 7, lineW: 6.4, wingLine: '#3d5c6c', wingLineW: 1.5 });
      T.brushRig(rig, '#1c1a17', 0.55, 'HB');
      // 云纹与浪尖（p5.brush）
      T.brush.prep();
      for (let i = 0; i < 6; i++) T.brush.poly([[80 + i * 22, 380 - i * 8], [104 + i * 22, 352 - i * 8], [126 + i * 22, 358 - i * 8]], 'rgba(244,237,219,.72)', 0.7, 'HB', false);
      // 题签
      T.type.roundRect(1084, 78, 82, 220, 2, { fill: 'rgba(238,229,207,.92)', stroke: 'rgba(30,26,21,.72)', w: 1.6 });
      T.type.vertical('白鹈鹕', 1125, 128, { size: 30, color: '#1d1915', gap: 42, weight: '600' });
      T.type.text('浮世', 1125, 292, { size: 12, font: T.fonts.cjkSans, color: 'rgba(29,25,21,.65)', align: 'center', letterSpacing: 2 });
      T.type.rect(1114, 312, 24, 24, { color: 'rgba(164,55,37,.9)' });
      T.type.text('画', 1126, 330, { size: 15, font: T.fonts.cjkSerif, color: '#f0e4cf', align: 'center' });
    },
  });

  // =====================================================================
  // 10 印象派
  // =====================================================================
  T.reg({
    id: 'impression', zh: '印象派', en: 'Impressionism · c. 1874',
    paper: '#9fb5c2', wipe: '#9fb5c2', swatch: '#8da9b8', accent: '#c7633e',
    init() {
      const R = T.rng(0x1874);
      this.dabs = [];
      const sky = ['#6f92b2', '#88a7bd', '#b5c2bb', '#d9cbb6', '#e7caa0', '#7e9ab5', '#9bb1bd'];
      const water = ['#466b8a', '#557b95', '#7b8fa1', '#3f5e7c', '#a4b1b0', '#d59f6c'];
      for (let i = 0; i < 1450; i++) {
        const y = 60 + R() * 540, x = R() * W;
        let c;
        if (y < 390) c = T.pick(sky, R());
        else c = T.pick(water, R());
        if (y > 388 && Math.abs(x - 900) < 120 + (y - 390) * 0.35) c = T.pick(['#d88954', '#e5ad66', '#c96d47', '#f0c07a', '#e9d0a0'], R());
        this.dabs.push({ x, y, len: 18 + R() * 65, w: 3 + R() * 5, a: -0.10 + R() * 0.18, c, k: R() });
      }
      this.sun = [];
      for (let i = 0; i < 150; i++) {
        const a = R() * Math.PI * 2, r = R() * 62;
        this.sun.push({ x: 900 + Math.cos(a) * r, y: 210 + Math.sin(a) * r * 0.86, len: 12 + R() * 28, w: 3 + R() * 4, a: R() * 0.4, c: T.pick(['#e98245', '#f0a155', '#d35d3c', '#f6c36a', '#f2d891'], R()) });
      }
      this.boat = [{ x: 320, y: 455, len: 70, w: 9, a: -0.02, c: '#3c4b5a' }, { x: 348, y: 448, len: 34, w: 10, a: 0.02, c: '#7b5442' }];
    },
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      // 天空和水的底色
      fill('#88a6ba'); rect(0, 0, W, 390);
      fill('rgba(227,197,154,.65)'); rect(0, 280, W, 110);
      fill('#4c6d86'); rect(0, 390, W, 330);
      // 碎笔触
      noFill(); strokeCap(ROUND);
      for (const d of s.dabs) {
        stroke(d.c); strokeWeight(d.w);
        line(d.x, d.y, d.x + Math.cos(d.a) * d.len, d.y + Math.sin(d.a) * d.len);
      }
      // 太阳与倒影
      for (const d of s.sun) {
        stroke(d.c); strokeWeight(d.w);
        line(d.x, d.y, d.x + Math.cos(d.a) * d.len, d.y + Math.sin(d.a) * d.len);
      }
      for (let i = 0; i < 34; i++) {
        const y = 386 + i * 6.2, x = 900 + Math.sin(i * 1.7) * 26 + Math.sin(t * 1.2 + i) * 8;
        stroke(i % 3 ? '#e4a05d' : '#d5784c'); strokeWeight(6);
        line(x - 34 - i * 1.2, y, x + 34 + i * 1.2, y + Math.sin(i) * 1.6);
      }
      for (const b of s.boat) { stroke(b.c); strokeWeight(b.w); line(b.x, b.y, b.x + Math.cos(b.a) * b.len, b.y + Math.sin(b.a) * b.len); }
      // 鹈鹕：先平涂，再叠碎笔触
      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.3) * 1.8, nod: Math.sin(t * 8.3 + 0.6) * 1.2,
        crank: t * 4.2 + 0.4, wheel: t * 5.7, wave: t * 4.3, open: 0,
      });
      const pal = T.pal({
        body: '#f2dfb9', wing: '#d5b9ad', wingDark: '#a7796c', neck: '#f2e2c0', head: '#f0dfbd', tail: '#d8c4b2',
        bill: '#dd9147', billTip: '#b9672e', pouch: '#e6b75c', pouchShade: '#b77d3e', scarf: '#c94945', scarfDark: '#9c3336',
        leg: '#c77c46', legFar: '#9b5f3f', foot: '#c77c46', footFar: '#9b5f3f',
        tire: '#3c4d78', rim: '#b68a70', spoke: 'rgba(62,76,112,.55)', hub: '#3c4d78', frame: '#42558d', saddle: '#6e4a3b', crank: '#3b4c74', pedal: '#3b4c74',
        eyeWhite: '#f7efe0', eyeRing: '#6c4b39', pupil: '#2d2220',
      });
      T.paintRig(rig, pal, { outline: null, tireW: 6.5, lineW: 6, wingLine: '#a7796c', wingLineW: 1.6 });
      // 身体上的短笔触
      const R = T.rng(0x874);
      noFill(); strokeCap(ROUND);
      const masks = T.rigMasks(rig);
      for (let i = 0; i < 100; i++) {
        const px = 280 + R() * 600, py = 80 + R() * 530;
        let inside = false;
        for (const [role, pts] of masks) if (role !== 'scarf' && T.pointInPoly(px, py, pts)) { inside = true; break; }
        if (!inside) continue;
        const c = T.pick(['#f5e6c7', '#e7c9a5', '#d59b73', '#cb6e55', '#b7a9c2', '#f2d48e', '#bfd0cf'], R());
        stroke(c); strokeWeight(2.5 + R() * 3.5);
        line(px, py, px + 14 + R() * 24, py - 5 + R() * 10);
      }
      // 画布上的几道厚涂（p5.brush）
      T.brush.prep();
      for (let i = 0; i < 8; i++) {
        T.brush.poly([[1160 + i * 8, 470 + i * 8], [1232 + i * 8, 486 + i * 8]], 'rgba(235,190,120,.62)', 1.1, 'pastel', false);
      }
      noFill(); stroke('rgba(64,74,90,.45)'); strokeWeight(1.2);
      line(0, 390, W, 390);
    },
  });

  // =====================================================================
  // 11 星月夜
  // =====================================================================
  function starryStroke(cx, cy, r0, r1, a0, a1, col, w) {
    noFill(); stroke(col); strokeWeight(w); strokeCap(ROUND);
    beginShape();
    for (let i = 0; i <= 14; i++) {
      const a = T.lerp(a0, a1, i / 14), r = T.lerp(r0, r1, i / 14);
      vertex(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    endShape();
  }
  function starryStar(x, y, r, t, col) {
    noStroke(); fill('rgba(239,207,96,.15)'); ellipse(x, y, r * 5.2, r * 5.2);
    fill('rgba(239,207,96,.25)'); ellipse(x, y, r * 3.4, r * 3.4);
    fill(col); ellipse(x, y, r * 1.5, r * 1.5);
    noFill(); stroke('rgba(243,220,132,.55)'); strokeWeight(2);
    for (let i = 1; i < 4; i++) ellipse(x, y, r * (1.6 + i * 0.8), r * (1.6 + i * 0.8));
    fill('rgba(255,244,191,.85)'); noStroke(); ellipse(x - r * 0.15, y - r * 0.15, r * 0.55, r * 0.55);
  }
  function starryHouse(x, y, w, h, roof, win) {
    noStroke(); fill('#1d3150'); rect(x, y - h, w, h);
    fill('#253b5e'); rect(x + w * 0.12, y - h, w * 0.76, h * 0.28);
    fill(roof); beginShape(); vertex(x - 5, y - h); vertex(x + w * 0.5, y - h - 30); vertex(x + w + 5, y - h); endShape(CLOSE);
    fill(win); for (let i = 0; i < Math.floor(w / 22); i++) rect(x + 10 + i * 22, y - h + 16, 8, 12);
  }
  T.reg({
    id: 'starry', zh: '星月夜', en: 'Post-Impressionism · 1889',
    paper: '#14284e', wipe: '#14284e', swatch: '#243f78', accent: '#e3c34e',
    init() {
      const R = T.rng(0x1889);
      this.stars = [[176, 132, 10], [360, 88, 7], [530, 178, 8], [864, 112, 13], [720, 78, 6], [1020, 172, 9], [1150, 330, 7], [86, 340, 8]];
      this.strokes = [];
      for (let i = 0; i < 70; i++) {
        this.strokes.push({ x: R() * W, y: 90 + R() * 300, len: 50 + R() * 130, amp: 12 + R() * 28, ph: R() * 6, c: T.pick(['#2b4f8d', '#3e68aa', '#1f3f77', '#5c83bc'], R()), w: 4 + R() * 5 });
      }
      this.village = [
        { x: 30, y: 610, w: 150, h: 72, roof: '#2a3146', win: '#e5bd55' },
        { x: 204, y: 610, w: 96, h: 58, roof: '#34384a', win: '#eac45e' },
        { x: 318, y: 610, w: 124, h: 72, roof: '#252d43', win: '#e9bd4e' },
        { x: 470, y: 610, w: 150, h: 86, roof: '#1f2b41', win: '#eac45e' },
        { x: 648, y: 610, w: 110, h: 62, roof: '#31374c', win: '#e9bd4e' },
        { x: 792, y: 610, w: 132, h: 76, roof: '#252d43', win: '#eac45e' },
      ];
    },
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      // 夜空
      fill('#1b3a70'); rect(0, 0, W, 470);
      fill('rgba(31,63,114,.6)'); rect(0, 160, W, 220);
      for (const q of s.strokes) {
        noFill(); stroke(q.c); strokeWeight(q.w);
        beginShape();
        for (let i = 0; i <= 14; i++) {
          const k = i / 14;
          vertex(q.x + k * q.len, q.y + Math.sin(k * Math.PI * 2 + q.ph + t * 0.35) * q.amp);
        }
        endShape();
      }
      // 漩涡
      for (const [cx, cy, r0, r1, a0, a1, col, w] of [
        [440, 196, 34, 118, 2.4, 5.6, '#4d77b5', 8], [440, 196, 70, 34, 5.3, 8.2, '#dcbf5a', 4],
        [760, 244, 30, 118, 0.3, 3.3, '#426cac', 8], [760, 244, 70, 30, 3.8, 6.4, '#f0d26f', 4],
        [1010, 120, 30, 112, 4.6, 1.8, '#547fbe', 7], [1010, 120, 70, 30, 1.4, 4.6, '#eed36f', 4],
      ]) starryStroke(cx, cy, r0, r1, a0 + Math.sin(t * 0.25) * 0.1, a1 + Math.sin(t * 0.25) * 0.1, col, w);
      // 月亮
      noStroke(); fill('rgba(242,212,98,.25)'); ellipse(1060, 144, 190, 190);
      fill('#eccf68'); ellipse(1060, 144, 96, 96);
      fill('#1b3a70'); ellipse(1086, 126, 80, 80);
      fill('rgba(255,243,177,.9)'); ellipse(1043, 136, 22, 22);
      // 星星
      for (const [x, y, r] of s.stars) starryStar(x, y + Math.sin(t * 0.8 + x) * 3, r, t, '#efd064');
      // 山
      noStroke(); fill('#243652'); beginShape(); vertex(0, 560); vertex(80, 500); vertex(230, 524); vertex(360, 480); vertex(520, 512); vertex(700, 476); vertex(860, 518); vertex(1030, 486); vertex(1220, 536); vertex(W, 510); vertex(W, 620); vertex(0, 620); endShape(CLOSE);
      // 村庄
      for (const h of s.village) starryHouse(h.x - (u * 33), 610, h.w, h.h, h.roof, h.win);
      // 教堂
      noStroke(); fill('#1a2a45'); rect(688, 536, 42, 74); beginShape(); vertex(698, 536); vertex(708, 452); vertex(718, 536); endShape(CLOSE);
      fill('#e8be56'); rect(704, 494, 8, 12);
      // 柏树
      fill('#122a2e');
      beginShape(); vertex(1090, 618); vertex(1128, 360); vertex(1174, 618); endShape(CLOSE);
      beginShape(); vertex(1130, 618); vertex(1166, 294); vertex(1208, 618); endShape(CLOSE);
      noFill(); stroke('#0d1d24'); strokeWeight(4);
      for (let i = 0; i < 10; i++) { beginShape(); vertex(1120 + i * 5, 610 - i * 31); vertex(1150 + i * 4, 590 - i * 31); endShape(); }
      // 地面
      noStroke(); fill('#1b2b40'); rect(0, 610, W, 110);
      // 鹈鹕
      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.0) * 1.7, nod: Math.sin(t * 8.0 + 0.7) * 1.1,
        crank: t * 4.1 + 0.3, wheel: t * 5.6, wave: t * 4.2, open: 0,
      });
      const pal = T.pal({
        body: '#dde5df', wing: '#8fa6bd', wingDark: '#20375e', neck: '#e6ebe2', head: '#eaece1', tail: '#b6c4d1',
        bill: '#e4a83d', billTip: '#a77427', pouch: '#ebc15a', pouchShade: '#a87b36', scarf: '#dfbf4d', scarfDark: '#a88b2e',
        leg: '#b97738', legFar: '#8e592b', foot: '#b97738', footFar: '#8e592b',
        tire: '#17264b', rim: '#d7b956', spoke: 'rgba(235,211,118,.65)', hub: '#d7b956', frame: '#263e6b', saddle: '#312e3a', crank: '#d7b956', pedal: '#17264b',
        eyeWhite: '#f8f1dd', eyeRing: '#173153', pupil: '#1e2a3e',
      });
      T.paintRig(rig, pal, { outline: '#1b2b48', outlineW: 2.4, tireW: 7, lineW: 6.5, wingLine: '#20375e', wingLineW: 1.5 });
      // 身体上的漩涡
      noFill(); stroke('rgba(64,101,159,.8)'); strokeWeight(5);
      const cx = rig.bodyCenter[0], cy = rig.bodyCenter[1];
      for (const [r0, r1, a0, a1, c] of [[20, 66, 2.4, 5.4, 'rgba(75,116,177,.75)'], [26, 48, 4.4, 7.2, 'rgba(233,207,100,.85)'], [35, 74, 0.2, 2.8, 'rgba(45,76,128,.65)']]) {
        noFill(); stroke(c); strokeWeight(4.2); beginShape();
        for (let i = 0; i <= 14; i++) { const a = T.lerp(a0, a1, i / 14), r = T.lerp(r0, r1, i / 14); vertex(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.72); }
        endShape();
      }
      // 柏树上的笔触与月晕（p5.brush）
      T.brush.prep();
      T.brush.poly([[1000, 160], [1020, 90], [1028, 40]], 'rgba(239,211,103,.65)', 1.0, 'pastel', false);
      T.brush.poly([[1086, 600], [1124, 410], [1134, 330]], 'rgba(39,84,74,.8)', 1.2, 'pastel', false);
    },
  });

  // =====================================================================
  // 12 呐喊
  // =====================================================================
  function screamBand(y0, y1, amp, phase, color) {
    noStroke(); fill(color);
    beginShape();
    for (let x = 0; x <= W; x += 32) vertex(x, y0 + Math.sin(x * 0.008 + phase) * amp + Math.sin(x * 0.02 + phase * 1.7) * amp * 0.35);
    for (let x = W; x >= 0; x -= 32) vertex(x, y1 + Math.sin(x * 0.009 + phase + 0.8) * amp + Math.sin(x * 0.021 + phase * 2.1) * amp * 0.32);
    endShape(CLOSE);
  }
  T.reg({
    id: 'scream', zh: '呐喊', en: 'Expressionism · 1893',
    paper: '#c9613e', wipe: '#c9613e', swatch: '#d26b3e', accent: '#8c2e2a',
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      // 天空的波动色带
      const sky = [[-30, 88, 22, 0.2, '#d58a51'], [88, 142, 28, 0.8, '#dc7149'], [142, 212, 30, 1.6, '#d2533f'], [212, 286, 35, 2.3, '#c64a39'], [286, 354, 32, 3.1, '#b23f39'], [354, 422, 26, 3.8, '#7c3745']];
      for (const b of sky) screamBand(b[0], b[1], b[2], b[3] + t * 0.35, b[4]);
      // 太阳
      fill('rgba(237,186,87,.85)'); ellipse(924, 208, 124, 112);
      fill('rgba(222,131,60,.4)'); ellipse(924, 208, 164, 150);
      // 峡湾
      screamBand(418, 474, 15, 4.6 + t * 0.4, '#254c63');
      screamBand(474, 530, 18, 5.2 + t * 0.4, '#1b3e57');
      screamBand(530, 590, 12, 5.9 + t * 0.4, '#18364d');
      // 远岸
      noStroke(); fill('#1c2830');
      beginShape(); vertex(0, 430); vertex(180, 380); vertex(330, 404); vertex(490, 372); vertex(650, 412); vertex(820, 396); vertex(1010, 428); vertex(1280, 400); vertex(1280, 450); vertex(0, 450); endShape(CLOSE);
      // 桥
      fill('#2d1c17');
      beginShape(); vertex(0, 560); vertex(W, 610); vertex(W, H); vertex(0, H); endShape(CLOSE);
      noFill(); stroke('#39241c'); strokeWeight(8); line(0, 560, W, 610);
      stroke('rgba(102,70,51,.7)'); strokeWeight(3);
      for (let i = 0; i < 13; i++) line(i * 110, 566 + i * 4.2, i * 110 + 4, 738 + i * 4.2);
      stroke('#6c4532'); strokeWeight(6); line(0, 522, W, 578);
      for (let i = 0; i < 9; i++) line(i * 170, 560, i * 170, 682 + i * 8);
      // 远处的两个人
      for (const [x, y] of [[1020, 520], [1080, 526]]) {
        fill('#16191b'); noStroke(); rect(x - 10, y - 58, 20, 76, 4); ellipse(x, y - 72, 20, 20);
        rect(x - 20, y, 8, 34, 2); rect(x + 12, y, 8, 34, 2);
      }
      // 鹈鹕：波形扭曲
      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.3) * 2, nod: Math.sin(t * 8.3 + 0.7) * 1.4,
        crank: t * 4.4 + 0.4, wheel: t * 6, wave: t * 4.8, open: 0.42 + Math.sin(t * 3.8) * 0.18,
      });
      const warp = (p) => [p[0] + Math.sin(p[1] * 0.035 + t * 2.2) * 5.2, p[1] + Math.sin(p[0] * 0.022 + t * 1.9) * 4.0];
      const pal = T.pal({
        body: '#f1dfc4', wing: '#dfb592', wingDark: '#8c4e3f', neck: '#f1e1c8', head: '#f4e3c9', tail: '#d8bca0',
        bill: '#dfa03e', billTip: '#9d6123', pouch: '#eabb60', pouchShade: '#a67b3c', scarf: '#a43f32', scarfDark: '#782b27',
        leg: '#b9713b', legFar: '#834d2e', foot: '#b9713b', footFar: '#834d2e',
        tire: '#2f2531', rim: '#6e4b3e', spoke: 'rgba(42,27,35,.72)', hub: '#2a1f2c', frame: '#332a37', saddle: '#35231f', crank: '#2a1f2c', pedal: '#2a1f2c',
        eyeWhite: '#fff2db', eyeRing: '#2c2332', pupil: '#241a27',
      });
      T.paintRig(rig, pal, { mod: warp, outline: '#2b2232', outlineW: 2.4, tireW: 7, lineW: 6.4, wingLine: '#7f4639', wingLineW: 1.5 });
      // 尖叫的波纹
      const hx = rig.headC[0] + 100, hy = rig.headC[1] + 4;
      for (let k = 0; k < 4; k++) {
        noFill(); stroke('rgba(103,37,40,' + (0.58 - k * 0.12) + ')'); strokeWeight(3.3);
        T.poly(T.ellipsePts(hx, hy, 32 + k * 17, 47 + k * 20, 36, 0).map((p) => warp(p)), true);
      }
      // 桥栏上的风声（p5.brush）
      T.brush.prep();
      T.brush.poly([[52, 510], [160, 446], [286, 462]], 'rgba(62,37,34,.7)', 1.0, '2B', false);
      T.brush.poly([[1138, 598], [1200, 530], [1248, 546]], 'rgba(62,37,34,.65)', 1.0, '2B', false);
    },
  });

  // =====================================================================
  // 13 立体主义
  // =====================================================================
  T.reg({
    id: 'cubism', zh: '立体主义', en: 'Cubism · c. 1912',
    paper: '#c7b18b', wipe: '#c7b18b', swatch: '#a58a62', accent: '#6a4f35',
    init() {
      const R = T.rng(0x1912);
      this.planes = [];
      for (let i = 0; i < 26; i++) {
        const x = R() * W, y = R() * H, n = 3 + (R() * 2 | 0), pts = [];
        const rad = 80 + R() * 320;
        for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2 + R(); pts.push([x + Math.cos(a) * rad * (0.5 + R()), y + Math.sin(a) * rad * 0.6 * (0.5 + R())]); }
        this.planes.push({ pts, a: 0.18 + R() * 0.35, c: T.pick(['#d8c7a9', '#b49c78', '#8f7b5e', '#e1d1b5', '#c9ad83', '#a58e6b', '#d0b995'], R()) });
      }
      this.newspaper = { x: 916, y: 84, w: 278, h: 164, rot: -0.12 };
    },
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      for (const p of s.planes) {
        fill(T.rgba(p.c, p.a)); stroke('rgba(54,43,31,.55)'); strokeWeight(1.6);
        T.poly(p.pts, true);
      }
      // 木纹
      noFill(); stroke('rgba(76,55,37,.32)'); strokeWeight(2);
      for (let i = 0; i < 18; i++) { beginShape(); for (let x = 0; x <= 400; x += 40) vertex(x, 620 + Math.sin(x * 0.03 + i * 0.7) * 12 + i * 5); endShape(); }
      // 报纸
      push(); translate(s.newspaper.x + s.newspaper.w / 2, s.newspaper.y + s.newspaper.h / 2); rotate(s.newspaper.rot);
      noStroke(); fill('rgba(231,220,196,.92)'); rect(-s.newspaper.w / 2, -s.newspaper.h / 2, s.newspaper.w, s.newspaper.h);
      stroke('rgba(51,42,31,.55)'); strokeWeight(1.2);
      for (let i = 0; i < 8; i++) line(-s.newspaper.w / 2 + 20, -s.newspaper.h / 2 + 44 + i * 13, s.newspaper.w / 2 - 20 - (i % 3) * 30, -s.newspaper.h / 2 + 44 + i * 13);
      pop();
      // 字母与纸片
      T.type.text('LE PELICAN', s.newspaper.x + 28, s.newspaper.y + 58, { size: 23, font: T.fonts.serif, weight: '600', color: 'rgba(44,35,26,.82)', rotate: s.newspaper.rot, letterSpacing: 1 });
      T.type.text('JOURNAL · 1912', s.newspaper.x + 30, s.newspaper.y + 78, { size: 10, font: T.fonts.mono, color: 'rgba(44,35,26,.62)', rotate: s.newspaper.rot, letterSpacing: 1.6 });
      // 纸片
      noStroke(); fill('rgba(233,220,195,.7)'); push(); translate(160, 146); rotate(0.18); rect(-76, -50, 152, 100); pop();
      noFill(); stroke('rgba(66,51,36,.3)'); strokeWeight(1.2); push(); translate(160, 146); rotate(0.18); rect(-76, -50, 152, 100); for (let i = 0; i < 4; i++) line(-56, -24 + i * 16, 52 - i * 13, -24 + i * 16); pop();
      // 酒瓶
      fill('rgba(83,75,61,.9)'); beginShape(); vertex(970, 564); vertex(986, 420); vertex(980, 372); vertex(1004, 372); vertex(998, 420); vertex(1014, 564); endShape(CLOSE);
      fill('rgba(222,207,179,.6)'); rect(984, 462, 28, 30);
      // 鹈鹕
      const rig = T.rig({
        x: 495, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.2) * 1.9, nod: Math.sin(t * 8.2 + 0.7) * 1.3,
        crank: t * 4.3 + 0.4, wheel: t * 5.9, wave: t * 4, open: 0,
      });
      const pal = T.pal({
        body: '#d0bea0', wing: '#819294', wingDark: '#4d493e', neck: '#d8c7a8', head: '#d9c8aa', tail: '#b4a186',
        bill: '#bd8d47', billTip: '#6e4c28', pouch: '#c9a667', pouchShade: '#856b42', scarf: '#a44537', scarfDark: '#753229',
        leg: '#ad7a49', legFar: '#80593b', foot: '#ad7a49', footFar: '#80593b',
        tire: '#27231f', rim: '#b4a07c', spoke: 'rgba(44,36,28,.65)', hub: '#27231f', frame: '#454139', saddle: '#3d2e20', crank: '#27231f', pedal: '#27231f',
        eyeWhite: '#efe4cf', eyeRing: '#3e3227', pupil: '#1f1812',
      });
      T.paintRig(rig, pal, { outline: '#2b241d', outlineW: 2.3, tireW: 7, lineW: 6.4, wingLine: '#4d493e', wingLineW: 1.5 });
      // 破碎的切面
      const R = T.rng(0xC0B);
      const bb = T.bbox(rig.body);
      for (let i = 0; i < 9; i++) {
        const x = bb.x0 + R() * bb.w, y = bb.y0 + bb.h * (0.58 + R() * 0.4);
        if (!T.pointInPoly(x, y, rig.body)) continue;
        const a = [x, y], b = [x + 38 + R() * 38, y - 28 + R() * 20], c = [x + 18 + R() * 30, y + 36 + R() * 28];
        if (!T.pointInPoly(b[0], b[1], rig.body) || !T.pointInPoly(c[0], c[1], rig.body)) continue;
        fill(T.pick(['#dccdad', '#b6a082', '#c6ae8c', '#92856d', '#e5d7bb'], R())); stroke('rgba(44,35,27,.65)'); strokeWeight(1.4); T.poly([a, b, c], true);
      }
      // 错位的轮廓
      noFill(); stroke('rgba(62,48,34,.6)'); strokeWeight(1.5);
      T.strokePoly(T.offset(rig.head, 12, -8), 'rgba(62,48,34,.6)', 1.5, true);
      T.strokePoly(T.offset(rig.wing, -12, 10), 'rgba(58,44,31,.45)', 1.3, true);
      stroke('rgba(61,75,80,.55)'); strokeWeight(1.3); T.strokePoly(T.offset(rig.bill, 9, 5), 'rgba(61,75,80,.55)', 1.3, true);
      // 第二只眼睛
      noStroke(); fill('#eee2cc'); ellipse(rig.eye.x + 26, rig.eye.y - 5, rig.eye.r * 2.4, rig.eye.r * 2.4);
      fill('#292019'); ellipse(rig.eye.x + 26, rig.eye.y - 5, rig.eye.r * 1.2, rig.eye.r * 1.2);
      // 车轮的裁切弧
      noFill(); stroke('rgba(53,84,94,.66)'); strokeWeight(6);
      T.poly(T.arcPts(rig.bike.rear[0], rig.bike.rear[1], rig.bike.wheelR - 4, rig.bike.wheelR - 4, 2.3, 4.8, 20), false);
      T.poly(T.arcPts(rig.bike.front[0], rig.bike.front[1], rig.bike.wheelR - 4, rig.bike.wheelR - 4, 4.2, 1.2 + Math.PI * 2, 20), false);
      // 纸面的铅笔线（p5.brush）
      T.brush.prep();
      T.brush.poly([[102, 430], [250, 390], [370, 440]], 'rgba(63,48,34,.36)', 0.65, 'HB', false);
      T.brush.poly([[640, 618], [860, 610], [1010, 628]], 'rgba(63,48,34,.33)', 0.6, 'HB', false);
    },
  });

  // =====================================================================
  // 14 包豪斯
  // =====================================================================
  T.reg({
    id: 'bauhaus', zh: '包豪斯', en: 'Bauhaus geometry · c. 1923',
    paper: '#e8e1d0', wipe: '#e8e1d0', swatch: '#dd372d', accent: '#1e5ea8',
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      // 背景平面
      fill('#e3d8bc'); beginShape(); vertex(0, 0); vertex(620, 0); vertex(0, 430); endShape(CLOSE);
      fill('#e0b93c'); ellipse(1140, 166, 210, 210);
      fill('#1e5ea8'); ellipse(1140, 166, 160, 160);
      fill('#dd372d'); rect(58, 502, 170, 170);
      fill('#1f1d1a'); beginShape(); vertex(940, 720); vertex(1100, 490); vertex(1260, 720); endShape(CLOSE);
      fill('#e8e1d0'); beginShape(); vertex(1010, 720); vertex(1100, 594); vertex(1190, 720); endShape(CLOSE);
      stroke('rgba(31,29,26,.2)'); strokeWeight(1);
      for (let x = 0; x < W; x += 80) line(x, 0, x, H);
      for (let y = 0; y < H; y += 80) line(0, y, W, y);
      stroke('#1f1d1a'); strokeWeight(8); noFill();
      beginShape(); vertex(690, 0); vertex(690, 235); vertex(910, 235); endShape();
      line(0, 620, W, 620);
      // 自行车与几何鹈鹕
      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.2) * 1.8, nod: Math.sin(t * 8.2 + 0.7) * 1.2,
        crank: t * 4.3 + 0.3, wheel: t * 5.8, wave: t * 4, open: 0,
      });
      const blink = (Math.sin(t * 3.1) > 0.985);
      // 车架
      noFill(); stroke('#1f1d1a'); strokeWeight(8); strokeCap(ROUND);
      for (const seg of rig.bike.frameLines) line(seg[0][0], seg[0][1], seg[1][0], seg[1][1]);
      T.poly(rig.bike.handlebar, false);
      // 车轮
      for (const c of [rig.bike.rear, rig.bike.front]) {
        noFill(); stroke('#1f1d1a'); strokeWeight(7); ellipse(c[0], c[1], rig.bike.wheelR * 2, rig.bike.wheelR * 2);
        strokeWeight(1.7); for (const sp of rig.bike.spokeLines) if (T.distToSeg((sp[0][0] + sp[1][0]) / 2, (sp[0][1] + sp[1][1]) / 2, c[0], c[1], sp[0][0], sp[0][1]) < 50) line(sp[0][0], sp[0][1], sp[1][0], sp[1][1]);
        fill('#1e5ea8'); noStroke(); ellipse(c[0], c[1], 18, 18);
      }
      // 腿
      noFill(); stroke('#dd7f2f'); strokeWeight(10);
      for (const leg of rig.legs) { T.poly(leg.thigh, false); T.poly(leg.shank, false); }
      noStroke(); fill('#dd7f2f'); for (const leg of rig.legs) { push(); translate(leg.pedal[0], leg.pedal[1]); rect(-16, -5, 32, 10); pop(); }
      // 尾巴
      fill('#1f1d1a'); T.poly([rig.tail[0], rig.tail[1], rig.tail[4], rig.tail[5]], true);
      // 身体：椭圆与三角翅膀
      const bodyPts = T.ellipsePts(rig.bodyCenter[0], rig.bodyCenter[1], rig.bodyRx * 0.96, rig.bodyRy * 0.96, 40, -0.06);
      fill('#f4efe2'); stroke('#1f1d1a'); strokeWeight(7); T.poly(bodyPts, true);
      fill('#e0b93c'); stroke('#1f1d1a'); strokeWeight(5); T.poly([rig.bodyCenter, rig.wingCenter[1], rig.wingCenter[3]], true);
      fill('#dd372d'); noStroke(); ellipse(rig.bodyCenter[0] - 34, rig.bodyCenter[1] + 28, 30, 30);
      // 围巾
      fill('#dd372d'); stroke('#1f1d1a'); strokeWeight(4);
      T.poly(T.ribbon(rig.scarfCenter.slice(0, 5), [12, 10, 9, 7, 4]), true);
      // 脖子
      fill('#f4efe2'); stroke('#1f1d1a'); strokeWeight(6);
      T.poly(T.ribbon(rig.neckCenter, [22, 18, 15, 12, 10]), true);
      // 头
      noStroke(); fill('#e0b93c'); ellipse(rig.headC[0], rig.headC[1], rig.headR * 2.7, rig.headR * 2.7);
      fill('#f4efe2'); stroke('#1f1d1a'); strokeWeight(5); ellipse(rig.headC[0], rig.headC[1], rig.headR * 2.1, rig.headR * 2.1);
      // 喙与喉囊
      fill('#dd372d'); stroke('#1f1d1a'); strokeWeight(5);
      T.poly([rig.headC, [rig.bill[4][0], rig.bill[4][1]], [rig.bill[5][0], rig.bill[5][1]]], true);
      fill('#e0b93c'); T.poly([rig.bill[0], rig.pouch[4], rig.pouch[5], rig.pouch[6]], true);
      // 眼睛
      if (!blink) { fill('#1f1d1a'); noStroke(); ellipse(rig.eye.x, rig.eye.y + 1, 10, 10); }
      // 鞍座与曲柄
      fill('#1f1d1a'); noStroke(); T.poly(rig.bike.saddle, true);
      noFill(); stroke('#1f1d1a'); strokeWeight(5); ellipse(rig.bike.chainring.cx, rig.bike.chainring.cy, rig.bike.chainring.r * 2, rig.bike.chainring.r * 2);
      line(rig.bike.crank.armA[0][0], rig.bike.crank.armA[0][1], rig.bike.crank.armA[1][0], rig.bike.crank.armA[1][1]);
      line(rig.bike.crank.armB[0][0], rig.bike.crank.armB[0][1], rig.bike.crank.armB[1][0], rig.bike.crank.armB[1][1]);
      // 海鸥与锚点
      noFill(); stroke('#1f1d1a'); strokeWeight(4);
      line(760, 342, 846, 342); line(803, 310, 803, 374);
      fill('#1e5ea8'); noStroke(); ellipse(803, 342, 18, 18);
      // 文字
      T.type.text('bauhaus', 76, 96, { size: 42, font: T.fonts.sans, weight: '700', color: '#1f1d1a', letterSpacing: -1 });
      T.type.text('form follows function / 1923', 78, 122, { size: 12, font: T.fonts.mono, color: 'rgba(31,29,26,.65)', letterSpacing: 1.2 });
    },
  });
})();

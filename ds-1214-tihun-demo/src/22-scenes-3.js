/* 15–19：波普、VHS 故障、示波器、8-bit、蒸汽波。 */
(function () {
  const T = window.T, W = T.W, H = T.H;

  function burst(cx, cy, r1, r2, n, color, line) {
    noStroke(); fill(color);
    beginShape();
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 - 0.15, r = i % 2 ? r2 : r1;
      vertex(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    endShape(CLOSE);
    if (line) { noFill(); stroke(line); strokeWeight(4); T.poly(burstPts(cx, cy, r1, r2, n), true); }
  }
  function burstPts(cx, cy, r1, r2, n) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 - 0.15, r = i % 2 ? r2 : r1;
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return out;
  }

  // =====================================================================
  // 15 波普艺术
  // =====================================================================
  T.reg({
    id: 'pop', zh: '波普艺术', en: 'Pop art · c. 1962',
    paper: '#f5d63d', wipe: '#f5d63d', swatch: '#ef3e36', accent: '#e62c8e',
    init() {
      const R = T.rng(0x1962);
      this.halftone = [];
      for (let y = 0; y < 430; y += 18) for (let x = 0; x < 540; x += 18) this.halftone.push([x + (Math.floor(y / 18) % 2) * 9, y, 2.5 + 1.5 * R()]);
    },
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      // 背景的漫画分格
      fill('#27b8e4'); rect(0, 0, W, 472);
      fill('#f5d63d'); rect(0, 472, W, 248);
      fill('#ef3e36'); beginShape(); vertex(0, 408); vertex(W, 285); vertex(W, 380); vertex(0, 520); endShape(CLOSE);
      // 大爆炸星形
      burst(636, 324, 462, 284, 22, '#ffdf3b', '#15110d');
      burst(636, 324, 330, 216, 18, '#ef3e36', '#15110d');
      // 中心圆与放射线
      fill('#f6efda'); ellipse(636, 324, 290, 290);
      stroke('rgba(21,17,13,.18)'); strokeWeight(2);
      for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; line(636 + Math.cos(a) * 110, 324 + Math.sin(a) * 110, 636 + Math.cos(a) * 600, 324 + Math.sin(a) * 600); }
      // 半色调网点
      noStroke(); fill('rgba(230,44,142,.64)');
      for (const [x, y, r] of s.halftone) ellipse(x, y, r, r);
      fill('rgba(39,184,228,.55)');
      for (let y = 500; y < 700; y += 20) for (let x = 620; x < W; x += 20) ellipse(x, y, 6 + (x % 7), 6 + (x % 7));
      // 斜向白条
      fill('rgba(250,244,228,.82)'); push(); translate(1000, 390); rotate(-0.28); rect(-240, -14, 480, 28); pop();
      fill('rgba(21,17,13,.88)'); push(); translate(1000, 390); rotate(-0.28); rect(-240, 20, 480, 8); pop();
      // 鹈鹕的错位套色
      const mk = (dx) => T.rig({
        x: 512 + dx, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.4) * 2, nod: Math.sin(t * 8.4 + 0.7) * 1.4,
        crank: t * 4.4 + 0.3, wheel: t * 5.9, wave: t * 4.5, open: 0,
      });
      const rigC = mk(-8), rigM = mk(7), rig = mk(0);
      T.paintRig(rigC, T.monoPal('rgba(39,184,228,.85)'), { outline: null, wheelFill: 'rgba(39,184,228,.85)' });
      T.paintRig(rigM, T.monoPal('rgba(230,44,142,.85)'), { outline: null, wheelFill: 'rgba(230,44,142,.85)' });
      const pal = T.pal({
        body: '#fbf5e2', wing: '#7ad3e8', wingDark: '#15110d', neck: '#fbf5e2', head: '#fbf5e2', tail: '#f3e5c0',
        bill: '#ffd23f', billTip: '#ef7a24', pouch: '#ff8f3a', pouchShade: '#cf5a1b', scarf: '#ff2f8e', scarfDark: '#cf1467',
        leg: '#ff8f3a', legFar: '#d66820', foot: '#ff8f3a', footFar: '#d66820',
        tire: '#15110d', rim: '#15110d', spoke: 'rgba(21,17,13,.8)', hub: '#15110d', frame: '#ef3e36', saddle: '#15110d', crank: '#15110d', pedal: '#15110d',
        eyeWhite: '#ffffff', eyeRing: '#15110d', pupil: '#15110d',
      });
      T.paintRig(rig, pal, { outline: '#15110d', outlineW: 4.0, tireW: 9, lineW: 8, wingLine: '#15110d', wingLineW: 2.2, eyeRingW: 2.2 });
      // 网点阴影
      const R = T.rng(0x62);
      for (let i = 0; i < 95; i++) {
        const x = rig.bodyCenter[0] + (R() - 0.5) * 170, y = rig.bodyCenter[1] + (R() - 0.5) * 130;
        if (!T.pointInPoly(x, y, rig.body) || T.pointInPoly(x, y, rig.wing)) continue;
        if (x < rig.bodyCenter[0] - 30 || y > rig.bodyCenter[1] + 20) { noStroke(); fill('rgba(21,17,13,.62)'); ellipse(x, y, 4.2, 4.2); }
      }
      // 对白框
      fill('#fbf5e2'); stroke('#15110d'); strokeWeight(4); ellipse(1028, 166, 300, 144);
      beginShape(); vertex(860, 238); vertex(782, 286); vertex(890, 206); endShape(CLOSE);
      noFill(); stroke('#15110d'); strokeWeight(4); line(856, 238, 786, 282);
      // 漫画拟声词
      T.type.text('HONK!', 1028, 184, { size: 60, font: T.fonts.sans, weight: '900', color: '#15110d', align: 'center', letterSpacing: -1, rotate: -0.08 });
      T.type.text('!', 1180, 96, { size: 62, font: T.fonts.sans, weight: '900', color: '#15110d', rotate: 0.16 });
      T.type.text('POP', 84, 122, { size: 56, font: T.fonts.sans, weight: '900', color: '#fbf5e2', rotate: -0.08, stroke: '#15110d', strokeW: 5 });
      T.type.text('20', 84, 188, { size: 52, font: T.fonts.sans, weight: '900', color: '#fbf5e2', rotate: -0.08, stroke: '#15110d', strokeW: 5 });
    },
  });

  // =====================================================================
  // 16 VHS 故障
  // =====================================================================
  T.reg({
    id: 'vhs', zh: 'VHS 故障', en: 'Analog video · 1987',
    paper: '#090a12', wipe: '#090a12', swatch: '#3c3972', accent: '#45e7ff',
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      const bars = ['#f4f3ee', '#f3df43', '#2ce8f0', '#37d568', '#f14cc1', '#ee3434', '#3348e9'];
      const bw = W / 7;
      // 上半屏的彩条
      noStroke();
      for (let i = 0; i < 7; i++) { fill(bars[i]); rect(i * bw, 56, bw + 1, 372); }
      // 下半屏的灰度阶
      for (let i = 0; i < 8; i++) { const v = 22 + i * 29; fill('rgb(' + v + ',' + v + ',' + v + ')'); rect(i * W / 8, 428, W / 8 + 1, 294); }
      // 彩条的 tracking 位移
      const Tband = [
        [92, 24, 16], [175, 14, -22], [262, 18, 10], [348, 12, -12], [510, 20, 26], [604, 22, -18],
      ];
      for (const [y, h, dx] of Tband) {
        for (let i = 0; i < 7; i++) { fill(bars[i]); rect(i * bw + dx, y + Math.sin(tt * 6 + i) * 2, bw + 2, h); }
        fill('rgba(6,7,14,.28)'); rect(0, y + h, W, 3);
      }
      // 过曝与扫描
      fill('rgba(7,8,16,.18)'); rect(0, 0, W, H);
      // static / dropout
      const R = T.rng(0x1987 + Math.floor(tt * 30));
      for (let i = 0; i < 260; i++) {
        const x = R() * W, y = R() * H, w = 2 + R() * 36;
        fill('rgba(255,255,255,' + (0.04 + R() * 0.18) + ')'); rect(x, y, w, 1.5);
      }
      // 一个横贯屏幕的跟踪亮带
      const ty = T.mod(180 + tt * 94, H);
      fill('rgba(244,244,255,.10)'); rect(0, ty, W, 16);
      fill('rgba(244,244,255,.18)'); rect(0, ty + 16, W, 1.5);
      // 鹈鹕的 RGB 通道错位
      const mk = (dx) => T.rig({
        x: 512 + dx, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.1) * 1.8, nod: Math.sin(t * 8.1 + 0.7) * 1.2,
        crank: t * 4.2 + 0.4, wheel: t * 5.8, wave: t * 4.2, open: 0,
      });
      const rigR = mk(-7), rigB = mk(7), rig = mk(0);
      T.paintRig(rigR, T.monoPal('rgba(255,48,96,.78)'), { outline: null, wheelFill: 'rgba(255,48,96,.78)' });
      T.paintRig(rigB, T.monoPal('rgba(52,231,255,.78)'), { outline: null, wheelFill: 'rgba(52,231,255,.78)' });
      const pal = T.pal({
        body: '#f5f1e5', wing: '#aebbd1', wingDark: '#1a1a25', neck: '#f5f1e5', head: '#f5f1e5', tail: '#ddd6c5',
        bill: '#ffd15a', billTip: '#d68d28', pouch: '#ff9a54', pouchShade: '#a4522f', scarf: '#ff3fa4', scarfDark: '#b01f70',
        leg: '#ffb85c', legFar: '#bd7b3a', foot: '#ffb85c', footFar: '#bd7b3a',
        tire: '#08090c', rim: '#c0c9ff', spoke: 'rgba(200,210,255,.75)', hub: '#090a12', frame: '#42e1ff', saddle: '#3b2d5c', crank: '#c0c9ff', pedal: '#08090c',
        eyeWhite: '#f9f4e7', eyeRing: '#08090c', pupil: '#08090c',
      });
      T.paintRig(rig, pal, { outline: '#08090c', outlineW: 2.7, tireW: 8, lineW: 7, wingLine: '#1a1a25', wingLineW: 1.7 });
      // 扫描线
      noStroke();
      for (let y = 0; y < H; y += 4) { fill('rgba(7,8,16,.15)'); rect(0, y, W, 1.5); }
      // 彩条式的切片故障
      for (let i = 0; i < 4; i++) {
        const y = 160 + i * 103 + Math.sin(tt * 9 + i) * 14, h = 7 + (i % 3) * 4, dx = Math.sin(tt * 7 + i * 2) * 38;
        fill('rgba(9,10,18,.34)'); rect(dx, y, W, h);
        fill('rgba(255,255,255,.18)'); rect(dx + 20, y, 160, 2);
      }
    },
    overlay() {
      const c = T.type.ctx;
      T.type.text('PLAY ▶', 54, 46, { size: 21, font: T.fonts.mono, color: '#f4f1e4', letterSpacing: 2, shadow: 'rgba(0,0,0,.55)', shadowBlur: 8 });
      T.type.text('SP', 54, 74, { size: 14, font: T.fonts.mono, color: 'rgba(244,241,228,.72)', letterSpacing: 2 });
      T.type.text('AM 2:14', W - 60, 46, { size: 19, font: T.fonts.mono, color: '#f4f1e4', align: 'right', letterSpacing: 1.5, shadow: 'rgba(0,0,0,.55)', shadowBlur: 8 });
      T.type.text('DEC 25 1987', W - 60, 72, { size: 14, font: T.fonts.mono, color: 'rgba(244,241,228,.78)', align: 'right', letterSpacing: 1.5 });
      T.type.text('CH 03', W - 60, H - 42, { size: 13, font: T.fonts.mono, color: 'rgba(244,241,228,.68)', align: 'right', letterSpacing: 2 });
    },
  });

  // =====================================================================
  // 17 示波器
  // =====================================================================
  function oscWave(cx, cy, len, amp, cycles, phases, color, w, alpha, close) {
    noFill(); stroke(color); strokeWeight(w); strokeCap(ROUND);
    beginShape();
    if (close) {
      for (let i = 0; i <= 150; i++) { const a = i / 150 * Math.PI * 2 * cycles + phases; vertex(cx + Math.cos(a) * len, cy + Math.sin(a) * amp); }
    } else {
      for (let i = 0; i <= 120; i++) { const x = cx - len + (i / 120) * len * 2; vertex(x, cy + Math.sin(i / 120 * Math.PI * 2 * cycles + phases) * amp); }
    }
    endShape();
  }
  T.reg({
    id: 'scope', zh: '示波器', en: 'Oscilloscope · 1978',
    paper: '#04100b', wipe: '#04100b', swatch: '#163b25', accent: '#65ff96',
    draw(u, t, tt, s) {
      noStroke(); fill(s.paper); rect(0, 0, W, H);
      // 刻度格
      stroke('rgba(85,255,138,.15)'); strokeWeight(1);
      for (let x = 0; x <= W; x += 40) line(x, 0, x, H);
      for (let y = 0; y <= H; y += 40) line(0, y, W, y);
      stroke('rgba(85,255,138,.36)'); strokeWeight(1.4);
      line(640, 0, 640, H); line(0, 360, W, 360);
      for (let x = 0; x <= W; x += 80) line(x, 354, x, 366);
      for (let y = 0; y <= H; y += 80) line(634, y, 646, y);
      // 屏幕上的世界：正弦波与方波
      for (const [w, a] of [[15, 0.06], [7, 0.16], [2.6, 0.78]]) {
        oscWave(0, 200, W, 54, 2.3, -tt * 1.2, 'rgba(66,255,128,' + a + ')', w, 1, false);
        noFill(); stroke('rgba(66,255,128,' + a + ')'); strokeWeight(w); beginShape();
        for (let i = 0; i <= 120; i++) { const x = T.lerp(0, W, i / 120); vertex(x, 510 + Math.sin(i * 0.45 - tt * 2) * 34); }
        endShape();
      }
      // 方波楼群
      stroke('rgba(88,255,145,.78)'); strokeWeight(2.4); noFill();
      const step = 54;
      beginShape();
      for (let i = 0; i <= 26; i++) {
        const x = i * step, h = 110 + (i % 5) * 48 + ((i * 7) % 3) * 38;
        vertex(x, 600); vertex(x, 600 - h);
        if (i < 26) vertex(x + step, 600 - h);
      }
      endShape();
      // 太阳与星
      stroke('rgba(88,255,145,.78)'); strokeWeight(2.2);
      ellipse(940, 196, 164, 164); noFill(); ellipse(940, 196, 118, 118);
      for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; line(940 + Math.cos(a) * 92, 196 + Math.sin(a) * 92, 940 + Math.cos(a) * 116, 196 + Math.sin(a) * 116); }
      for (const [x, y] of [[182, 138], [392, 284], [720, 112], [1120, 446], [564, 562], [1070, 84]]) {
        line(x - 8, y, x + 8, y); line(x, y - 8, x, y + 8);
      }
      // 李萨如图形
      for (const [w, a] of [[12, 0.06], [5, 0.17], [2, 0.72]]) oscWave(250, 478, 84, 62, 1, t * 1.6, 'rgba(80,255,141,' + a + ')', w, 1, true);
      // 鹈鹕：先遮住背后的信号，再画荧光
      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.2) * 1.8, nod: Math.sin(t * 8.2 + 0.7) * 1.2,
        crank: t * 4.3 + 0.3, wheel: t * 5.8, wave: t * 4.2, open: 0,
      });
      noStroke(); fill('rgba(4,16,11,.92)');
      for (const p of [rig.tail, rig.body, rig.neck, rig.wing, rig.head, rig.pouch, rig.bill, rig.scarf]) T.poly(p, true);
      for (const p of [rig.bike.saddle]) T.poly(p, true);
      for (const l of rig.legs) T.poly(T.ribbon(l.thigh, [6, 3]), true);
      for (const c of [rig.bike.rear, rig.bike.front]) { fill('rgba(4,16,11,.92)'); ellipse(c[0], c[1], (rig.bike.wheelR - 4) * 2, (rig.bike.wheelR - 4) * 2); }
      // 分层的残余辉光
      T.strokeRig(rig, 'rgba(88,255,145,.11)', 13);
      T.strokeRig(rig, 'rgba(88,255,145,.22)', 6);
      T.strokeRig(rig, 'rgba(115,255,166,.94)', 1.9);
      // 示波器的读数与刻度文字
      T.type.text('CH1  1.00 V', 34, 88, { size: 13, font: T.fonts.mono, color: 'rgba(125,255,165,.72)', letterSpacing: 1.2 });
      T.type.text('CH2  0.50 V', 34, 108, { size: 13, font: T.fonts.mono, color: 'rgba(125,255,165,.52)', letterSpacing: 1.2 });
      T.type.text('T 10 ms', W - 38, 88, { size: 13, font: T.fonts.mono, color: 'rgba(125,255,165,.72)', align: 'right', letterSpacing: 1.2 });
      T.type.text("TRIG'D", W - 38, 108, { size: 13, font: T.fonts.mono, color: 'rgba(125,255,165,.72)', align: 'right', letterSpacing: 1.2 });
      T.type.text('X-Y / PELICAN', W - 38, 128, { size: 11, font: T.fonts.mono, color: 'rgba(125,255,165,.42)', align: 'right', letterSpacing: 1.2 });
    },
  });

  // =====================================================================
  // 18 8-bit
  // =====================================================================
  function bitText(ctx, str, x, y, cell, color) { T.pixText(ctx, str, x, y, cell, color); }
  function bitRig(rig, cell, pal, ink) {
    const cells = new Map();
    const stamp = (x, y, role) => { const gx = Math.floor(x / cell) * cell, gy = Math.floor(y / cell) * cell; cells.set(gx + ',' + gy, [gx, gy, role]); };
    function mask(pts, role) {
      const bb = T.bbox(pts);
      for (let y = Math.floor(bb.y0 / cell) * cell; y <= bb.y1; y += cell) for (let x = Math.floor(bb.x0 / cell) * cell; x <= bb.x1; x += cell) {
        if (T.pointInPoly(x + cell / 2, y + cell / 2, pts)) stamp(x, y, role);
      }
    }
    function line(l, role, thick) {
      const len = Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]), n = Math.max(1, Math.ceil(len / (cell * 0.55)));
      for (let i = 0; i <= n; i++) {
        const x = T.lerp(l[0][0], l[1][0], i / n), y = T.lerp(l[0][1], l[1][1], i / n);
        stamp(x, y, role);
        if (thick) { stamp(x + cell, y, role); stamp(x, y + cell, role); }
      }
    }
    // 自行车
    for (const c of [rig.bike.rear, rig.bike.front]) {
      const r = rig.bike.wheelR;
      for (let y = c[1] - r - 8; y <= c[1] + r + 8; y += cell) for (let x = c[0] - r - 8; x <= c[0] + r + 8; x += cell) {
        const d = Math.hypot(x + cell / 2 - c[0], y + cell / 2 - c[1]);
        if (Math.abs(d - r) < cell * 1.15) stamp(x, y, 'tire');
        else if (d < r - cell * 1.2) {
          const p = [x + cell / 2, y + cell / 2];
          for (const sp of rig.bike.spokeLines) {
            if (T.distToSeg(p[0], p[1], sp[0][0], sp[0][1], sp[1][0], sp[1][1]) < cell * 0.52) { stamp(x, y, 'spoke'); break; }
          }
        }
      }
      for (let a = 0; a < 8; a++) { const an = a * Math.PI / 4; for (let i = 1; i < 6; i++) stamp(c[0] + Math.cos(an) * i * 10, c[1] + Math.sin(an) * i * 10, 'spoke'); }
      mask(T.ellipsePts(c[0], c[1], 13, 13, 12, 0), 'hub');
    }
    for (const l of rig.bike.frameLines) line(l, 'frame', true);
    line([rig.bike.handlebar[0], rig.bike.handlebar[rig.bike.handlebar.length - 1]], 'frame', true);
    mask(rig.bike.saddle, 'saddle');
    mask(T.ellipsePts(rig.bike.chainring.cx, rig.bike.chainring.cy, rig.bike.chainring.r, rig.bike.chainring.r, 16, 0), 'crank');
    // 远侧腿、尾巴、身体
    const leg = rig.legs[0];
    line(leg.thigh, 'legFar', true); line(leg.shank, 'legFar', false); mask(leg.footPoly, 'footFar');
    mask(rig.tail, 'tail');
    mask(rig.body, 'body');
    mask(rig.scarf, 'scarf');
    const leg2 = rig.legs[1];
    line(leg2.thigh, 'leg', true); line(leg2.shank, 'leg', false); mask(leg2.footPoly, 'foot');
    mask(rig.neck, 'neck');
    mask(rig.wing, 'wing');
    mask(rig.head, 'head');
    mask(rig.pouch, 'pouch');
    mask(rig.bill, 'bill');
    // 眼睛
    const ex = Math.floor(rig.eye.x / cell) * cell, ey = Math.floor(rig.eye.y / cell) * cell;
    cells.set((ex + cell) + ',' + ey, [ex + cell, ey, 'eye']);
    // 外描边
    const outline = new Set(), keys = new Set(cells.keys());
    for (const [k, q] of cells) {
      for (const [dx, dy] of [[-cell, 0], [cell, 0], [0, -cell], [0, cell]]) {
        const key = (q[0] + dx) + ',' + (q[1] + dy);
        if (!keys.has(key)) outline.add(key + ':' + (q[0] + dx) + ':' + (q[1] + dy));
      }
    }
    noStroke();
    for (const o of outline) { const p = o.split(':').map(Number); fill(ink); rect(p[1], p[2], cell, cell); }
    for (const q of cells.values()) {
      const [x, y, role] = q;
      const list = pal[role] || pal.body;
      const idx = T.hash(x / cell, y / cell, role.length) % list.length;
      fill(list[idx]); rect(x, y, cell, cell);
    }
  }
  T.reg({
    id: 'bit8', zh: '8-bit 游戏', en: '8-bit platformer · 1988',
    paper: '#5c8cfc', wipe: '#5c8cfc', swatch: '#4c84e0', accent: '#f8b800',
    init() {
      const R = T.rng(0x88);
      this.clouds = [];
      for (let i = 0; i < 5; i++) this.clouds.push({ x: 80 + i * 290 + R() * 50, y: 84 + R() * 100, w: 70 + R() * 70 });
      this.coins = [];
      for (let i = 0; i < 5; i++) this.coins.push({ x: 196 + i * 185, y: 330 + (i % 2) * 70 });
    },
    draw(u, t, tt, s) {
      const G = 5;
      noStroke();
      fill('#5c94fc'); rect(0, 0, W, H);
      // 像素云
      for (const c of s.clouds) {
        const x = T.mod(c.x + u * 14, W + 200) - 100, y = c.y;
        fill('#fcfcfc'); for (let i = 0; i < 5; i++) rect(x + i * 20, y + 20, 20, 20); rect(x + 20, y, 20, 20); rect(x + 40, y, 20, 20); rect(x + 60, y + 20, 20, 20);
        fill('#b8d8fc'); rect(x, y + 40, 120, 10);
      }
      // 远山
      fill('#00a800');
      for (let i = 0; i < 5; i++) {
        const cx = i * 330 - u * 32 + 120, base = 590, r = 90;
        for (let x = -r; x <= r; x += 10) {
          const h = Math.round(Math.sqrt(Math.max(0, r * r - x * x)) * 0.62 / 10) * 10;
          rect(cx + x, base - h, 10, h);
        }
        fill('#006800'); for (let k = 0; k < 5; k++) rect(cx - 50 + k * 22, base - 34 - (k % 2) * 12, 10, 10); fill('#00a800');
      }
      // 金币和砖块
      for (const c of s.coins) {
        const x = T.mod(c.x - u * 26, W + 100) - 50, y = c.y;
        fill('#f8b800'); rect(x, y, 30, 40); fill('#f8e070'); rect(x + 8, y + 8, 8, 20);
        fill('#b07000'); rect(x - 5, y + 12, 40, 6);
      }
      for (const qx of [880, 1120]) {
        const x = qx - u * 26;
        fill('#c84c0c'); rect(x, 420, 60, 60); fill('#fc9878'); rect(x, 420, 60, 5); fill('#7c2c00'); rect(x + 26, 430, 8, 40); rect(x, 446, 60, 8);
      }
      // 地面
      fill('#c84c0c'); rect(0, 600, W, 120);
      for (let x = -((u * 42) % 80); x < W; x += 80) {
        fill('#e49c6c'); rect(x, 600, 48, 18); fill('#7c2c00'); rect(x + 48, 600, 32, 18);
        fill('#a04000'); for (let i = 0; i < 4; i++) rect(x + (i % 2) * 40, 618 + Math.floor(i / 2) * 24, 40, 24);
        fill('#843000'); for (let i = 0; i < 3; i++) rect(x + (i % 2) * 40, 642 + i * 6, 40, 6);
      }
      // 问号砖
      fill('#f8b800'); rect(760, 276, 44, 44); fill('#883000'); rect(760, 276, 44, 5); rect(776, 290, 12, 18); rect(772, 304, 20, 6);
      // 鹈鹕
      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.4) * 2, nod: Math.sin(t * 8.4 + 0.7) * 1.4,
        crank: t * 4.5 + 0.4, wheel: t * 6, wave: t * 4.5, open: 0,
      });
      const pal = {
        body: ['#fcfcfc', '#e4e4e4', '#fcfcfc'], wing: ['#bcbcbc', '#9c9c9c'], neck: ['#fcfcfc'], head: ['#fcfcfc'], tail: ['#d8d8d8'],
        bill: ['#f8b800', '#e09000'], pouch: ['#f87858', '#d85838'], scarf: ['#f83800', '#c02800'],
        leg: ['#f8b800'], legFar: ['#c07000'], foot: ['#f8b800'], footFar: ['#c07000'],
        tire: ['#101010'], frame: ['#00a8a8', '#008888'], saddle: ['#503000'], crank: ['#686868'], spoke: ['#686868'], hub: ['#a8a8a8'],
        eye: ['#f8f8f8'], pupil: ['#101010'],
      };
      bitRig(rig, G, pal, '#101010');
      // HUD（像素字）
      const c = T.type.ctx;
      bitText(c, 'SCORE 001337', 46, 34, 3, '#fcfcfc');
      bitText(c, 'WORLD 1-1', W - 290, 34, 3, '#fcfcfc');
      bitText(c, 'TIME 280', W - 290, 65, 3, '#fcfcfc');
      bitText(c, 'X07', 64, 70, 3, '#f8b800');
    },
  });

  // =====================================================================
  // 19 蒸汽波
  // =====================================================================
  function vaporPalm(x, y, k, col) {
    noStroke(); fill(col);
    beginShape();
    vertex(x - 12 * k, y); vertex(x - 4 * k, y - 90 * k); vertex(x, y - 200 * k); vertex(x + 14 * k, y - 288 * k);
    vertex(x + 22 * k, y - 286 * k); vertex(x + 14 * k, y - 200 * k); vertex(x + 10 * k, y - 90 * k); vertex(x + 3 * k, y);
    endShape(CLOSE);
    for (let i = 0; i < 7; i++) {
      const a = -2.72 + i * 0.42;
      beginShape();
      vertex(x + 14 * k, y - 286 * k);
      vertex(x + 14 * k + Math.cos(a) * 92 * k, y - 286 * k + Math.sin(a) * 42 * k - 10 * k);
      vertex(x + 14 * k + Math.cos(a) * 196 * k, y - 286 * k + Math.sin(a) * 100 * k + 80 * k);
      vertex(x + 14 * k + Math.cos(a) * 190 * k, y - 286 * k + Math.sin(a) * 104 * k + 90 * k);
      vertex(x + 14 * k + Math.cos(a) * 80 * k, y - 286 * k + Math.sin(a) * 50 * k + 16 * k);
      endShape(CLOSE);
    }
  }
  T.reg({
    id: 'vapor', zh: '蒸汽波', en: 'Vaporwave · 1995',
    paper: '#190a34', wipe: '#190a34', swatch: '#e75ea7', accent: '#5ff3ff',
    init() {
      const R = T.rng(0x1995);
      this.stars = [];
      for (let i = 0; i < 80; i++) this.stars.push([R() * W, R() * 280, R() * 1.7 + 0.4]);
    },
    draw(u, t, tt, s) {
      noStroke();
      // 天空的彩色渐变
      for (let i = 0; i < 64; i++) {
        fill(T.mix('#13072e', '#ff708e', Math.pow(i / 63, 1.8)));
        rect(0, i * 7, W, 8);
      }
      fill('rgba(255,188,150,.25)'); rect(0, 342, W, 88);
      for (const [x, y, r] of s.stars) { fill('rgba(255,255,255,' + (0.2 + (x % 7) * 0.08) + ')'); ellipse(x, y, r, r); }
      // 条纹太阳
      const cx = 868, cy = 264, rad = 156;
      for (let y = -rad; y < rad; y += 7) {
        const yy = y + 3.5, w = Math.sqrt(Math.max(0, rad * rad - yy * yy));
        if (Math.floor((yy + rad) / 24) % 4 === 3) continue;
        fill(T.mix('#ffe67c', '#ff3f8e', T.clamp((yy + rad) / (rad * 2), 0, 1)));
        rect(cx - w, cy + y, w * 2, 7);
      }
      // 城市剪影
      fill('#1a0b37');
      for (let i = 0; i < 16; i++) {
        const x = i * 86, h = 28 + ((i * 7) % 4) * 20 + Math.sin(i * 1.7) * 12;
        rect(x, 438 - h, 68, h);
      }
      // 霓虹透视网格
      fill('#13062c'); rect(0, 438, W, 282);
      const vx = 640, vy = 438;
      stroke('#ff4fd8'); strokeWeight(2); noFill();
      for (let i = -16; i <= 16; i++) line(vx, vy, vx + i * 110, H + 60);
      for (let i = 0; i < 14; i++) {
        const y = vy + Math.pow(i / 13, 2.0) * 300;
        line(0, y, W, y);
      }
      stroke('rgba(95,243,255,.65)'); strokeWeight(1);
      for (let i = -10; i <= 10; i++) line(vx, vy, vx + i * 170, H + 80);
      // 地平线的光
      noStroke(); fill('rgba(255,126,190,.6)'); rect(0, 436, W, 3);
      // 棕榈和古典柱
      vaporPalm(132, 600, 1.0, '#170a2e');
      vaporPalm(1150, 604, 0.88, '#1a0b37');
      fill('rgba(255,163,212,.42)');
      for (const x of [52, 1228]) {
        rect(x - 18, 250, 36, 320); rect(x - 28, 238, 56, 18); rect(x - 26, 570, 52, 20);
        rect(x - 26, 306, 52, 8); rect(x - 26, 470, 52, 8);
      }
      // 鹈鹕
      const rig = T.rig({
        x: 512, y: 600, scale: 0.84,
        bob: Math.sin(t * 8.2) * 1.8, nod: Math.sin(t * 8.2 + 0.6) * 1.2,
        crank: t * 4.2 + 0.4, wheel: t * 5.7, wave: t * 4.3, open: 0,
      });
      // 霓虹外沿
      T.strokeRig(rig, 'rgba(255,78,219,.18)', 19);
      T.strokeRig(rig, 'rgba(77,240,255,.20)', 9);
      const pal = T.pal({
        body: '#fbf2ff', wing: '#78e6f2', wingDark: '#2a0a4a', neck: '#fbf2ff', head: '#fbf2ff', tail: '#e7cdf7',
        bill: '#ffb34d', billTip: '#ff5f8f', pouch: '#ff8ca8', pouchShade: '#b9358b', scarf: '#ff3fa4', scarfDark: '#a11c78',
        leg: '#ffb88f', legFar: '#c66f78', foot: '#ffb88f', footFar: '#c66f78',
        tire: '#2a0a4a', rim: '#5ff3ff', spoke: 'rgba(95,243,255,.55)', hub: '#ff4fd8', frame: '#ff4fd8', saddle: '#3a165a', crank: '#5ff3ff', pedal: '#2a0a4a',
        eyeWhite: '#fff8ff', eyeRing: '#2a0a4a', pupil: '#1b0735',
      });
      T.paintRig(rig, pal, { outline: '#2a0a4a', outlineW: 2.7, tireW: 8, lineW: 7, wingLine: '#2a0a4a', wingLineW: 1.6 });
      // 扫描线
      noStroke();
      for (let y = 0; y < H; y += 4) { fill('rgba(12,4,32,.12)'); rect(0, y, W, 1.4); }
      // 霓虹字
      T.type.text('白 日 夢', 86, 154, { size: 66, font: T.fonts.cjkSerif, weight: '600', gradient: ['#ffffff', '#ffd4f2', '#5ff3ff'], align: 'left', letterSpacing: 12, shadow: 'rgba(255,70,214,.75)', shadowBlur: 22 });
      T.type.text('PELICAN · 1995', 88, 196, { size: 13, font: T.fonts.mono, color: 'rgba(255,235,250,.78)', letterSpacing: 3 });
      T.type.text('A DREAM IN 20 FRAMES', W - 84, 668, { size: 13, font: T.fonts.mono, color: 'rgba(255,235,250,.70)', align: 'right', letterSpacing: 2 });
    },
  });
})();

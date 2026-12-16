/* 16–20：波普艺术、示波器、8-bit 游戏、蒸汽波、代码编辑器里的 SVG */
'use strict';

/* ---------- 16 波普艺术 ---------- */
SCENES.push({
  id: 'pop', name: '波普艺术', era: '1962 年 · 沃霍尔与利希滕斯坦', frame: 'gold', boil: 4,
  bake(c) {
    const R = c.R, K = '#111111';
    background('#ffd400');
    const dots = [];
    for (let y = 8, row = 0; y < H; y += 16, row++) for (let x = (row % 2) * 8; x < WW; x += 16) { const s = 2 + 9 * (y / H); dots.push({ x, y, w: s, h: s, rot: 0.785, c: '#e4002b' }); }
    nBatch(dots);
    const panel = (x, y, w, h, bg, dc) => {
      nPoly(rectPts(x, y, w, h), css(bg));
      const it = [];
      for (let yy = y + 10, row = 0; yy < y + h - 6; yy += 18, row++) for (let xx = x + 10 + (row % 2) * 9; xx < x + w - 6; xx += 18) { const s = 3 + 8 * (yy - y) / h; it.push({ x: xx, y: yy, w: s, h: s, rot: 0.785, c: dc }); }
      nBatch(it);
      nPath(rectPts(x, y, w, h), K, 9, true);
    };
    const burst = (cx, cy, r1, r2, n, col, rot = 0) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * TAU, r = i % 2 ? r2 : r1; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } nPoly(p, css(col), K, 6); };
    const word = (text, x, y, size, rot, fillCol) => {
      const s = new Sprite(460, 200), g = s.c;
      s.clear(); g.translate(230, 100); g.rotate(rot); g.font = '900 ' + size + 'px Impact,"Arial Black","Helvetica Neue",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = K; g.strokeText(text, 0, 0); g.fillStyle = fillCol; g.fillText(text, 0, 0);
      s.commit(); image(s.img, x - 230, y - 100);
    };
    panel(70, 60, 500, 300, '#00a9e0', '#ffffff'); burst(320, 210, 140, 84, 14, '#e4002b', 0.2); burst(320, 210, 86, 52, 14, '#ffd400', 0.2); word('POP!', 320, 214, 104, -0.12, '#ffffff');
    panel(640, 96, 500, 300, '#ec008c', '#ff8fd0');
    nPath(catmull([[890, 170], [800, 230], [790, 300], [850, 350], [930, 350], [990, 300], [980, 230]], true, 6), K, 6, true); nPoly(catmull([[890, 170], [800, 230], [790, 300], [850, 350], [930, 350], [990, 300], [980, 230]], true, 6), '#e4002b', K, 6);
    nPoly([[890, 346], [900, 400], [930, 348]], '#e4002b', K, 6);
    word('WOW', 890, 262, 96, 0.08, '#ffffff');
    panel(1210, 60, 500, 300, '#ffffff', '#00a9e0'); nPoly([[1480, 80], [1400, 230], [1460, 230], [1420, 340], [1540, 190], [1480, 190], [1520, 80]], '#ffd400', K, 6); word('ZAP!', 1330, 300, 76, -0.1, '#e4002b');
    panel(1780, 96, 420, 300, '#ffd400', '#ffffff');
    nPoly(catmull([[1900, 170], [1860, 230], [1900, 300], [2080, 300], [2120, 230], [2080, 170]], true, 6), '#ffffff', K, 6); nPoly([[1930, 296], [1900, 350], [1970, 298]], '#ffffff', K, 6); word('?!', 1990, 236, 110, 0, '#ec008c');
    // 路
    nPoly(rectPts(0, 590, WW, 62), '#ffffff'); nPath([[0, 590], [WW, 590]], K, 6); nPath([[0, 652], [WW, 652]], K, 6);
    for (let x = 14; x < WW; x += 28) nDisc(x, 621, 7, '#00a9e0');
    nPoly(rectPts(0, 656, WW, 64), '#0057b8');
    for (let x = 10, i = 0; x < WW; x += 20, i++) nDisc(x, 688 + (i % 2) * 12, 5, '#ffffff');
    grain(R, 4000, '#000000', 0.06, 1, 2);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#ffffff', wing: '#00a9e0', feather: '#ec008c', wingtip: '#111111', tail: '#ffffff', neck: '#ffffff', head: '#ffffff',
      bill: '#ffd400', pouch: '#ec008c', eyepatch: '#ffd400', eye: '#111111',
      leg: '#e4002b', legFar: '#111111', foot: '#e4002b', footFar: '#111111',
      frame: '#0057b8', bar: '#111111', saddle: '#111111', tire: '#111111', rim: '#ffffff', spoke: '#111111', hub: '#ffd400', crank: '#111111', pedal: '#111111', chain: '#111111',
    });
    push(); translate(6, 5); drawPartsFlat(rig.parts, { tire: '#ec008c', rim: '#ec008c', spoke: '#ec008c', hub: '#ec008c', frame: '#ec008c', bar: '#ec008c', saddle: '#ec008c', crank: '#ec008c', pedal: '#ec008c', chain: '#ec008c', leg: '#ec008c', legFar: '#ec008c', foot: '#ec008c', footFar: '#ec008c' }); pop();   // 套色错位
    drawPartsFlat(rig.parts, pal);
    // 身体背光面的网点
    const body = rig.parts.find(p => p.role === 'body'), it = [];
    if (body) for (let y = GY - 300, row = 0; y < GY - 170; y += 9, row++) for (let x = PX - 150 + (row % 2) * 4.5; x < PX + 60; x += 9) if (pointInPoly(x, y, body.pts) && (x - PX) * 0.5 + (y - (GY - 300)) > 14) it.push({ x, y, w: 4.4, h: 4.4, rot: 0.785, c: '#00a9e0' });
    nBatch(it);
    outlineParts(rig.parts, '#111111', 4.5);
  },
});

/* ---------- 17 示波器 ---------- */
SCENES.push({
  id: 'scope', name: '示波器', era: '1965 年 · 矢量显示器', frame: 'crt', boil: 0,
  bake(c) {
    const R = c.R;
    background('#04120a');
    grain(R, 5000, '#0f3a22', 0.25, 1, 2);
  },
  live(c) {
    const T = c.T, sx = c.sx;
    stroke('#0f3a22'); strokeWeight(1);
    for (let x = 0; x <= W; x += 128) line(x, 0, x, H);
    for (let y = 0; y <= H; y += 90) line(0, y, W, y);
    for (let x = 0; x <= W; x += 32) { line(x, H / 2 - 4, x, H / 2 + 4); line(W / 2 - 4, x * H / W, W / 2 + 4, x * H / W); }
    if (!this._hud) {
      const s = this._hud = new Sprite(760, 34), g = s.c;
      s.clear(); g.font = '18px ' + FONT_MONO; g.fillStyle = '#3dff8a'; g.textBaseline = 'middle';
      g.fillText('CH1 2.00V   CH2 500mV   M 5.00ms   TRIG AUTO', 4, 18);
      s.commit();
    }
    this._hud.draw(36, 24);
    blendMode(ADD);
    const trace = (pts, w, col) => { noFill(); for (const [k, a] of [[9, 0.1], [4.5, 0.22], [1.6, 1]]) { stroke(css(col, a)); strokeWeight(w * k); beginShape(); for (const p of pts) vertex(p[0], p[1]); endShape(); } };
    trace(lineOf(0, W, x => 96 + 30 * (Math.sin((x + sx) / 150) > 0 ? 1 : -1), 4), 1.6, '#9dffb0');
    trace(lineOf(0, W, x => 270 + 90 * Math.sin((x + sx) / 110 + T * 2), 6), 2, '#3dff8a');
    trace(lineOf(0, W, x => GY + 1.5 * Math.sin((x + sx) / 23) + 0.8 * Math.sin((x + sx) / 7), 6), 2.2, '#3dff8a');
    const lx = 1760 - sx, ly = 330, lis = [];
    for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU; lis.push([lx + 120 * Math.sin(3 * a + T * 0.8), ly + 86 * Math.sin(2 * a)]); }
    trace(lis, 1.6, '#9dffb0');
    blendMode(BLEND);
  },
  pelican(c, rig) {
    blendMode(ADD);
    noFill();
    for (const [k, a] of [[11, 0.07], [5.5, 0.18], [1.8, 1]]) outlineParts(rig.parts, css('#5cff9a', a), k);
    blendMode(BLEND);
  },
});

/* ---------- 18 8-bit 游戏 ---------- */
const PIX = {
  '0': '01110100011001110101110011000101110', '1': '00100011000010000100001000010001110', '2': '01110100010000100110010001000011111', '3': '11110000010000101110000010000111110',
  '4': '00010001100101010010111110001000010', '5': '11111100001111000001000011000101110', '6': '01110100001111010001100011000101110', '7': '11111000010001000100010000100001000',
  '8': '01110100011000101110100011000101110', '9': '01110100011000101111000010000101110', 'S': '01111100001000001110000010000111110', 'C': '01110100011000010000100001000101110',
  'O': '01110100011000110001100011000101110', 'R': '11110100011000111110101001001010001', 'E': '11111100001000011110100001000011111', 'I': '01110001000010000100001000010001110',
  'N': '10001110011010110011100011000110001', 'W': '10001100011000110101101011101110001', 'L': '10000100001000010000100001000011111', 'D': '11110100011000110001100011000111110',
  'T': '11111001000010000100001000010000100', 'M': '10001110111010110101100011000110001', 'x': '00000000001000101010001000101010001', '-': '00000000000000011111000000000000000',
  ' ': '00000000000000000000000000000000000',
};
function pixText(items, text, x, y, s, col) {
  for (const ch of text) {
    const g = PIX[ch] || PIX[' '];
    for (let i = 0; i < 35; i++) if (g[i] === '1') items.push({ x: x + (i % 5) * s + s / 2, y: y + Math.floor(i / 5) * s + s / 2, w: s, h: s, rot: 0, c: col });
    x += 6 * s;
  }
}
SCENES.push({
  id: 'pixel', name: '8-bit 游戏', era: '1985 年 · 家用游戏机', frame: 'crt', boil: 0,
  bake(c) {
    const R = c.R, lw = WW / 4, lh = H / 4, G = 150;
    const lo = createFramebuffer({ width: lw, height: lh, density: 1, antialias: false, depth: false });
    lo.begin(); push(); translate(-lw / 2, -lh / 2); noStroke();
    const px = (x, y, w, h, col) => { fill(col); rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    px(0, 0, lw, lh, '#5c94fc');
    for (let x = 20; x < lw; x += rr(R, 90, 150)) { const y = rr(R, 22, 50); px(x, y, 34, 12, '#fcfcfc'); px(x + 6, y - 6, 20, 6, '#fcfcfc'); px(x + 10, y + 12, 18, 3, '#bcbcbc'); }
    const hill = (cx, base, r, col, edge) => { for (let x = -r; x <= r; x++) { const h = Math.round(Math.sqrt(r * r - x * x) * 0.62); px(cx + x, base - h, 1, h, col); if (h > 0) px(cx + x, base - h, 1, 1, edge); } for (let k = 0; k < 5; k++) px(cx + rr(R, -r * 0.5, r * 0.5), base - rr(R, 8, r * 0.35), 2, 4, edge); };
    hill(70, G, 46, '#00a800', '#006800'); hill(230, G, 30, '#00a800', '#006800'); hill(400, G, 52, '#00a800', '#006800'); hill(520, G, 26, '#00a800', '#006800');
    for (let x = 0; x < lw; x += 16) { px(x, G, 16, 30, '#c84c0c'); px(x, G, 16, 2, '#fcbcb0'); px(x, G + 2, 1, 28, '#000000'); px(x + 15, G + 2, 1, 28, '#000000'); px(x + 1, G + 14, 14, 1, '#000000'); px(x + 8, G + 3, 1, 11, '#000000'); px(x + 4, G + 15, 1, 13, '#000000'); px(x + 12, G + 15, 1, 13, '#000000'); }
    for (const x of [118, 300, 468]) { px(x, G - 34, 26, 34, '#00a800'); px(x + 3, G - 34, 4, 34, '#80d010'); px(x + 23, G - 34, 3, 34, '#006800'); px(x - 2, G - 46, 30, 13, '#00a800'); px(x + 1, G - 46, 5, 13, '#80d010'); px(x - 2, G - 34, 30, 1, '#006800'); px(x - 2, G - 46, 30, 1, '#006800'); px(x - 2, G - 46, 1, 13, '#006800'); px(x + 27, G - 46, 1, 13, '#006800'); }
    for (let x = 176, i = 0; x < 256; x += 16, i++) { if (i === 2 || i === 3) { px(x, 82, 16, 16, '#fc9838'); px(x + 1, 83, 14, 1, '#fcc48c'); px(x + 6, 85, 4, 2, '#7c4c00'); px(x + 8, 87, 2, 3, '#7c4c00'); px(x + 6, 90, 4, 2, '#7c4c00'); px(x + 7, 93, 2, 2, '#7c4c00'); } else { px(x, 82, 16, 16, '#c84c0c'); px(x + 1, 83, 14, 1, '#fcbcb0'); px(x, 89, 16, 1, '#000000'); px(x + 7, 84, 1, 5, '#000000'); px(x + 3, 90, 1, 7, '#000000'); px(x + 12, 90, 1, 7, '#000000'); } }
    for (let x = 184; x < 250; x += 24) { px(x, 56, 8, 12, '#fbd000'); px(x + 1, 57, 2, 10, '#fcfcfc'); px(x + 7, 56, 1, 12, '#7c4c00'); }
    px(534, 40, 2, 110, '#fcfcfc'); px(532, 148, 6, 2, '#006800'); px(536, 42, 16, 10, '#00a800'); px(536, 46, 12, 2, '#80d010');
    px(0, 0, 1, 1, '#ff00ff');                                   // 方向标记
    pop(); lo.end();
    // 读回低分辨率像素，再按 4 倍放大成方块
    const gl = drawingContext, buf = new Uint8Array(lw * lh * 4), prev = gl.getParameter(gl.FRAMEBUFFER_BINDING);
    gl.bindFramebuffer(gl.FRAMEBUFFER, lo._framebufferToBind ? lo._framebufferToBind() : lo.framebuffer);
    gl.readPixels(0, 0, lw, lh, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    gl.bindFramebuffer(gl.FRAMEBUFFER, prev);
    const items = [], topDown = buf[0] > 200 && buf[1] < 60 && buf[2] > 200;
    for (let y = 0; y < lh; y++) for (let x = 1; x < lw; x++) { const k = ((topDown ? y : lh - 1 - y) * lw + x) * 4; items.push({ x: x * 4 + 2, y: y * 4 + 2, w: 4, h: 4, rot: 0, c: [buf[k], buf[k + 1], buf[k + 2]] }); }
    nBatch(items, 4);
    lo.remove();
  },
  live(c) {
    const it = [], score = String(20000 + Math.floor(c.lt * 1370)).padStart(6, '0');
    pixText(it, 'SCORE ' + score, 40, 28, 4, '#fcfcfc'); pixText(it, 'COIN x07', 420, 28, 4, '#fcfcfc'); pixText(it, 'WORLD 1-1', 760, 28, 4, '#fcfcfc'); pixText(it, 'TIME ' + String(400 - Math.floor(c.lt * 9)).padStart(3, '0'), 1060, 28, 4, '#fcfcfc');
    nBatch(it);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#fcfcfc', wing: '#bcbcbc', feather: '#fcfcfc', wingtip: '#000000', tail: '#fcfcfc', neck: '#fcfcfc', head: '#fcfcfc',
      bill: '#f8b800', pouch: '#f87858', eyepatch: '#f8d878', eye: '#000000',
      leg: '#f83800', legFar: '#a81000', foot: '#f83800', footFar: '#a81000',
      frame: '#f83800', bar: '#000000', saddle: '#887000', tire: '#000000', rim: '#bcbcbc', spoke: '#fcfcfc', hub: '#f8b800', crank: '#bcbcbc', pedal: '#887000', chain: '#000000',
    });
    const cs = 4, g = sampleCells(rig.parts, pal, cs), items = [];
    for (let y = 0; y < g.gh; y++) for (let x = 0; x < g.gw; x++) {
      const k = g.cols[y * g.gw + x]; if (k < 0) continue;
      const edge = g.at(x - 1, y) < 0 || g.at(x + 1, y) < 0 || g.at(x, y - 1) < 0 || g.at(x, y + 1) < 0;
      const big = Math.floor(x / 2) !== Math.floor((x - 1) / 2) || Math.floor(y / 2) !== Math.floor((y - 1) / 2);
      items.push({ x: FX0 + x * cs + 2, y: FY0 + y * cs + 2, w: 4, h: 4, rot: 0, c: edge ? [0, 0, 0] : (big ? shade(g.table[k], -0.12) : g.table[k]) });
    }
    nBatch(items, 4);
  },
});

/* ---------- 19 蒸汽波 ---------- */
// 竖向三段渐变填充：按扫描线把多边形切成横条
function gradFill(pts, c0, c1, c2) {
  let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  noStroke();
  for (let y = Math.floor(y0); y < y1; y += 2) {
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] <= y + 1 && b[1] > y + 1) || (b[1] <= y + 1 && a[1] > y + 1)) xs.push(a[0] + (y + 1 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
    xs.sort((a, b) => a - b);
    const t = (y - y0) / Math.max(1, y1 - y0);
    fill(css(t < 0.5 ? mixc(c0, c1, t * 2) : mixc(c1, c2, t * 2 - 1)));
    for (let k = 0; k + 1 < xs.length; k += 2) rect(xs[k], y, xs[k + 1] - xs[k], 2.2);
  }
}
SCENES.push({
  id: 'vapor', name: '蒸汽波', era: '2014 年 · 网络亚文化', frame: 'neon', boil: 4,
  bake(c) {
    const R = c.R, HZ = 430;
    vgrad(0, 0, WW, HZ, [[0, '#12062e'], [0.45, '#4a1670'], [0.8, '#c23a8a'], [1, '#ff8a5c']]);
    // 太阳：上黄下粉，被几道横条切开
    const sx = 1380, sy = 300, sr = 176;
    for (let y = -sr; y < sr; y++) {
      const hw = Math.sqrt(sr * sr - y * y), t = (y + sr) / (2 * sr);
      if (t > 0.45 && ((t * 12) % 1) < (t - 0.45) * 1.3) continue;
      noStroke(); fill(css(mixc('#fff07a', '#ff4f9a', t))); rect(sx - hw, sy + y, hw * 2, 1.2);
    }
    // 远山
    for (let x = -60; x < WW + 100; x += rr(R, 120, 240)) { const h = rr(R, 50, 130), w = rr(R, 120, 220); nPoly([[x - w, HZ], [x, HZ - h], [x + w, HZ]], '#2a0f4a'); nPath([[x - w, HZ], [x, HZ - h], [x + w, HZ]], '#ff3fb4', 1.5); }
    // 棕榈
    const palm = (x, y, s) => {
      const tr = catmull([[x, y], [x + 10 * s, y - 80 * s], [x + 34 * s, y - 150 * s]], false, 8);
      nPath(thick(tr, 12 * s, 7 * s).concat([tr[tr.length - 1]]), '#12062e', 1, true);
      for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.5, ex = x + 34 * s + Math.cos(a) * 110 * s, ey = y - 150 * s + Math.sin(a) * 70 * s + 30 * s; const fr = catmull([[x + 34 * s, y - 150 * s], [(x + 34 * s + ex) / 2, (y - 150 * s + ey) / 2 - 26 * s], [ex, ey]], false, 8); nPath(thick(fr, 16 * s, 2 * s).concat([fr[fr.length - 1]]), '#12062e', 1, true); }
    };
    [[240, HZ + 6, 1.2], [860, HZ + 6, 0.9], [1900, HZ + 6, 1.3], [2180, HZ + 6, 0.8]].forEach(a => palm(...a));
    vgrad(0, HZ, WW, H - HZ, [[0, '#2a0f4a'], [1, '#12062e']]);
  },
  live(c) {
    const HZ = 430, sx = c.sx;
    blendMode(ADD);
    for (const [k, a] of [[7, 0.12], [2.4, 0.5], [1.2, 1]]) {
      stroke(css('#23e6ff', a)); strokeWeight(k);
      for (let i = 0; i < 9; i++) { const t = ((i + (c.T * 0.55) % 1) / 9) ** 2.2, y = HZ + t * (H - HZ); line(0, y, W, y); }
      for (let i = -14; i <= 14; i++) { const xb = W / 2 + (i * 170 - (sx * 1.6) % 170) * 4.2; line(W / 2 + (xb - W / 2) * 0.02, HZ, xb, H); }
    }
    blendMode(BLEND);
    // 扫描线与偶尔的错位色条
    noStroke(); fill(0, 0, 0, 30);
    for (let y = 0; y < H; y += 4) rect(0, y, W, 1.5);
    const g = Math.floor(c.T * 9);
    for (let k = 0; k < 3; k++) { const h = hash2(k, g, 5); if (h < 0.5) { fill(css(k % 2 ? '#ff3fb4' : '#23e6ff', 0.16)); rect(0, hash2(k, g, 9) * H, W, 6 + hash2(k, g, 13) * 30); } }
  },
  pelican(c, rig) {
    const flat = {}; for (const k in PELICAN_PAL) flat[k] = k === 'tire' || k === 'rim' || k === 'spoke' || k === 'frame' || k === 'bar' || k === 'saddle' || k === 'crank' || k === 'pedal' || k === 'chain' || k === 'hub' || k === 'leg' || k === 'legFar' || k === 'foot' || k === 'footFar' ? '#ff3fb4' : '#23e6ff';
    push(); translate(-5, 0); drawPartsFlat(rig.parts, flat); pop();
    push(); translate(5, 0); drawPartsFlat(rig.parts, flat); pop();
    for (const p of rig.parts) {
      if (p.t === 'poly') {
        if (p.role === 'bill' || p.role === 'pouch') gradFill(p.pts, '#fff07a', '#ffb36b', '#ff4f9a');
        else if (p.role === 'wingtip' || p.role === 'eye') nPoly(p.pts, '#2a0f4a');
        else gradFill(p.pts, '#b8f6ff', '#ffffff', '#ffb3e6');
      } else if (p.t === 'line' || p.t === 'path') nPath(p.pts, p.role === 'frame' ? '#ff3fb4' : '#fff07a', p.w);
      else if (p.t === 'ring') nRing(p.c[0], p.c[1], p.r, '#23e6ff', p.w);
      else if (p.t === 'disc') nDisc(p.c[0], p.c[1], p.r, '#fff07a');
      else if (p.t === 'spokes') { stroke('#ffffff'); strokeWeight(1.5); for (let k = 0; k < p.n; k++) { const a = p.a + k * TAU / p.n; line(p.c[0], p.c[1], p.c[0] + p.r * Math.cos(a), p.c[1] + p.r * Math.sin(a)); } }
    }
    blendMode(ADD); noFill();
    outlineParts(rig.parts, css('#ff3fb4', 0.3), 7);
    blendMode(BLEND);
    outlineParts(rig.parts, '#ffffff', 1.8);
  },
});

/* ---------- 20 代码编辑器 ---------- */
// 折行、简化路径后的 SVG 元素表
function svgSource(parts, pal) {
  const els = partsToSVG(parts.map(p => {
    if (p.t !== 'poly' || p.pts.length <= 14) return p;
    const n = p.pts.length, step = n / 14, pts = [];
    for (let i = 0; i < 14; i++) pts.push(p.pts[Math.floor(i * step)]);
    return Object.assign({}, p, { pts });
  }), pal);
  const lines = [];
  for (const e of els) {
    const max = 56;
    if (e.code.length <= max) { lines.push({ text: e.code, el: e }); continue; }
    let i = 0;
    while (i < e.code.length) {
      let j = Math.min(e.code.length, i + max);
      if (j < e.code.length) { const sp = e.code.lastIndexOf(' ', j); if (sp > i + 24) j = sp + 1; }
      lines.push({ text: e.code.slice(i, j), el: i === 0 ? e : null }); i = j;
    }
  }
  return { els, lines };
}
function drawCode(g, s, typed, lt, done) {
  const PW = 620, TOP = 40, LH = 22, PH = H - TOP - 30;
  g.fillStyle = '#16161f'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1e1e2a'; g.fillRect(0, 0, PW, H);
  g.fillStyle = '#23232f'; g.fillRect(0, 0, W, TOP);
  for (const [i, col] of ['#ff5f57', '#febc2e', '#28c840'].entries()) { g.fillStyle = col; g.beginPath(); g.arc(22 + i * 22, 20, 6.5, 0, TAU); g.fill(); }
  g.font = '14px ' + FONT_MONO; g.textBaseline = 'middle'; g.textAlign = 'left';
  g.fillStyle = '#16161f'; g.fillRect(96, 6, 132, 34); g.fillStyle = '#ff7ab2'; g.fillText('pelican.svg', 112, 23);
  g.fillStyle = '#6a6a80'; g.fillText('README.md', 250, 23);
  g.fillStyle = '#ff7ab2'; g.fillRect(96, 38, 132, 2);
  // 逐行累计字符数，定位光标所在行
  let acc = 0, cur = 0, curCol = 0;
  for (let i = 0; i < s.lines.length; i++) { const n = s.lines[i].text.length; if (typed >= acc + n) { acc += n; cur = i + 1; } else { cur = i; curCol = typed - acc; break; } }
  const first = Math.max(0, cur - 23);
  g.save(); g.beginPath(); g.rect(0, TOP, PW, PH); g.clip();
  for (let i = first; i < s.lines.length && i < first + 30; i++) {
    const y = TOP + 18 + (i - first) * LH, text = i < cur ? s.lines[i].text : i === cur ? s.lines[i].text.slice(0, curCol) : '';
    g.fillStyle = '#4a4a60'; g.textAlign = 'right'; g.fillText(String(i + 1), 40, y);
    g.textAlign = 'left';
    const toks = text.split(/(<\/?[\w]+|\/?>|\s[\w-]+=|"[^"]*")/);
    let x = 58;
    for (const tk of toks) {
      if (!tk) continue;
      g.fillStyle = /^</.test(tk) ? '#ff7ab2' : /^\s[\w-]+=$/.test(tk) ? '#7ad7ff' : /^"/.test(tk) ? '#ffe66b' : '#d6d6e2';
      g.fillText(tk, x, y); x += g.measureText(tk).width;
    }
    if (i === cur && !done) { g.fillStyle = '#f2f2f7'; g.fillRect(x + 1, y - 9, 8, 18); }
  }
  g.restore();
  g.fillStyle = '#23232f'; g.fillRect(0, H - 30, W, 30);
  g.fillStyle = '#7ad7ff'; g.fillText('SVG', 18, H - 15); g.fillStyle = '#8a8aa0';
  g.fillText('Ln ' + (cur + 1) + ', Col ' + (curCol + 1) + '    Spaces: 2    UTF-8', 70, H - 15);
  if (done) { g.fillStyle = '#28c840'; g.fillText('✓ ' + s.els.length + ' 个元素 · 已保存', 400, H - 15); }
}
function drawPreview(g, s, typed, fillA, PW, PH) {
  g.fillStyle = '#101018'; g.fillRect(0, 0, PW, PH);
  g.fillStyle = '#1c1c28';
  for (let y = 20; y < PH; y += 24) for (let x = 20; x < PW; x += 24) g.fillRect(x, y, 2, 2);
  g.save();
  const k = 0.96; g.translate(PW / 2 - 520 * k, PH / 2 - 392 * k); g.scale(k, k);
  g.lineCap = 'round'; g.lineJoin = 'round';
  let acc = 0;
  for (const e of s.els) {
    const n = e.code.length, p = clamp((typed - acc) / n); acc += n;
    if (p <= 0) continue;
    g.strokeStyle = e.color; g.lineWidth = Math.max(2.5, e.w);
    g.setLineDash([e.len, e.len]); g.lineDashOffset = e.len * (1 - p);
    e.draw(g, p, false);
    g.setLineDash([]);
    if (fillA > 0 && (e.t === 'poly' || e.t === 'disc')) { g.globalAlpha = fillA; e.draw(g, 1, true); g.globalAlpha = 1; }
  }
  g.restore();
  g.fillStyle = '#6a6a80'; g.font = '13px ' + FONT_MONO; g.textBaseline = 'middle'; g.textAlign = 'left';
  g.fillText('预览', 16, 18);
}
SCENES.push({
  id: 'editor', name: '代码编辑器', era: '2026 年 · 一行行 SVG', frame: 'crt', boil: 0,
  bake(c) { background('#16161f'); },
  live(c) {
    if (!this._src) {
      this._src = svgSource(rigAt(19 * SCENE_DUR - BAR_LEAD + 2.75).parts, PELICAN_PAL);
      this._total = this._src.lines.reduce((a, l) => a + l.text.length, 0);
      this._code = new Sprite(W, H); this._pv = new Sprite(W - 620, H - 70);
    }
    const s = this._src, typed = Math.round(this._total * clamp((c.lt - 0.3) / 2.4)), done = c.lt >= 2.75;
    drawCode(this._code.c, s, typed, c.lt, done); this._code.commit();
    drawPreview(this._pv.c, s, typed, smoothstep(2.75, 3.0, c.lt), this._pv.w, this._pv.h); this._pv.commit();
    this._code.draw(0, 0);
    this._pv.draw(620, 40);
  },
});

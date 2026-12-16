/* ==========================================================================
   26-pixel.js — World 6 · 八位游龙 (8-bit pixel game)
   Rendered into a 320×180 palette buffer and blitted 4× with nearest-neighbour:
   integer pixels, 16 colours, HUD, coins, a pearl and a 1UP moment.
   ========================================================================== */
const PixelWorld = (() => {
  const LW = 320, LH = 180, S = 4;
  const PAL_HEX = [
    '#070b1a', '#111a3d', '#22307a', '#3b5fc9', '#69d7ff', '#fff6e0', '#ffc83d', '#ff8c2e',
    '#e33b3b', '#8f1f2e', '#2e9b5b', '#8be07a', '#6d3fb5', '#ff7bb5', '#8892ab', '#7a4a2b'
  ];
  const C = { K: 0, NAVY: 1, INDIGO: 2, BLUE: 3, CYAN: 4, WHITE: 5, GOLD: 6, ORANGE: 7, RED: 8, DRED: 9, GREEN: 10, MINT: 11, PURPLE: 12, PINK: 13, GRAY: 14, BROWN: 15 };
  const PAL32 = PAL_HEX.map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
  });

  const COIN_T = [1.15, 1.95, 2.75, 3.55, 4.35];
  const COIN_VAL = 50, PEARL_VAL = 1000, PC_T = 5.25;
  const WORLD_T0_PIX = 38.5;

  /* ---------------------------------------------------------- 5x7 pixel font */
  const FONT = {
    '0': '01110/10001/10011/10101/11001/10001/01110', '1': '00100/01100/00100/00100/00100/00100/01110',
    '2': '01110/10001/00001/00010/00100/01000/11111', '3': '11110/00001/00001/01110/00001/00001/11110',
    '4': '00010/00110/01010/10010/11111/00010/00010', '5': '11111/10000/11110/00001/00001/10001/01110',
    '6': '00110/01000/10000/11110/10001/10001/01110', '7': '11111/00001/00010/00100/01000/01000/01000',
    '8': '01110/10001/10001/01110/10001/10001/01110', '9': '01110/10001/10001/01111/00001/00010/01100',
    'A': '01110/10001/10001/11111/10001/10001/10001', 'B': '11110/10001/10001/11110/10001/10001/11110',
    'C': '01110/10001/10000/10000/10000/10001/01110', 'D': '11100/10010/10001/10001/10001/10010/11100',
    'E': '11111/10000/10000/11110/10000/10000/11111', 'F': '11111/10000/10000/11110/10000/10000/10000',
    'G': '01110/10001/10000/10111/10001/10001/01111', 'H': '10001/10001/10001/11111/10001/10001/10001',
    'I': '01110/00100/00100/00100/00100/00100/01110', 'J': '00111/00010/00010/00010/00010/10010/01100',
    'K': '10001/10010/10100/11000/10100/10010/10001', 'L': '10000/10000/10000/10000/10000/10000/11111',
    'M': '10001/11011/10101/10101/10001/10001/10001', 'N': '10001/11001/10101/10011/10001/10001/10001',
    'O': '01110/10001/10001/10001/10001/10001/01110', 'P': '11110/10001/10001/11110/10000/10000/10000',
    'Q': '01110/10001/10001/10001/10101/10010/01101', 'R': '11110/10001/10001/11110/10100/10010/10001',
    'S': '01111/10000/10000/01110/00001/00001/11110', 'T': '11111/00100/00100/00100/00100/00100/00100',
    'U': '10001/10001/10001/10001/10001/10001/01110', 'V': '10001/10001/10001/10001/10001/01010/00100',
    'W': '10001/10001/10001/10101/10101/11011/10001', 'X': '10001/10001/01010/00100/01010/10001/10001',
    'Y': '10001/10001/01010/00100/00100/00100/00100', 'Z': '11111/00001/00010/00100/01000/10000/11111',
    ' ': '00000/00000/00000/00000/00000/00000/00000', '-': '00000/00000/00000/11111/00000/00000/00000',
    ':': '00000/00100/00100/00000/00100/00100/00000', '!': '00100/00100/00100/00100/00100/00000/00100',
    '.': '00000/00000/00000/00000/00000/00000/00100', '/': '00001/00001/00010/00100/01000/10000/10000',
    '?': '01110/10001/00001/00010/00100/00000/00100', '+': '00000/00100/00100/11111/00100/00100/00000',
    'x': '00000/10001/01010/00100/01010/10001/00000', '*': '00000/10101/01110/11111/01110/10101/00000'
  };
  const FONT_ROWS = {};
  for (const k in FONT) FONT_ROWS[k] = FONT[k].split('/').map(r => parseInt(r, 2));

  const HEART = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'];

  /* ------------------------------------------------------------- pixel buffer */
  class PixBuf {
    constructor(w = LW, h = LH) { this.w = w; this.h = h; this.d = new Uint8Array(w * h); }
    clear(c) { this.d.fill(c); }
    px(x, y, c) { x |= 0; y |= 0; if (x >= 0 && x < this.w && y >= 0 && y < this.h) this.d[y * this.w + x] = c; }
    rect(x, y, w, h, c) {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
      let x0 = Math.max(0, x), x1 = Math.min(this.w, x + w), y0 = Math.max(0, y), y1 = Math.min(this.h, y + h);
      for (let yy = y0; yy < y1; yy++) this.d.fill(c, yy * this.w + x0, yy * this.w + x1);
    }
    hline(x0, x1, y, c) { if (x1 < x0) { const t = x0; x0 = x1; x1 = t; } this.rect(x0, y, x1 - x0 + 1, 1, c); }
    vline(x, y0, y1, c) { if (y1 < y0) { const t = y0; y0 = y1; y1 = t; } this.rect(x, y0, 1, y1 - y0 + 1, c); }
    disk(cx, cy, r, c) {
      const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r), y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r), rr = (r + 0.35) * (r + 0.35);
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
        const dx = xx - cx, dy = yy - cy; if (dx * dx + dy * dy <= rr) this.px(xx, yy, c);
      }
    }
    line(x0, y0, x1, y1, c, t = 1) {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1, err = dx + dy;
      const o = (t - 1) >> 1;
      for (let guard = 0; guard < 900; guard++) {
        this.rect(x0 - o, y0 - o, t, t, c);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
      }
    }
    polyline(pts, c, t = 1) {
      for (let i = 0; i < pts.length - 1; i++) this.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, t);
    }
    poly(pts, c) {
      // even-odd scanline, pixel centres at (x+0.5, y+0.5)
      let minY = 1e9, maxY = -1e9;
      for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
      const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(this.h - 1, Math.ceil(maxY));
      for (let yy = y0; yy <= y1; yy++) {
        const yc = yy + 0.5, xs = [];
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[(i + 1) % pts.length];
          if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) {
            xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
          }
        }
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const xa = Math.ceil(xs[k] - 0.5), xb = Math.floor(xs[k + 1] - 0.5);
          if (xb >= xa) this.rect(Math.max(0, xa), yy, Math.min(this.w - 1, xb) - Math.max(0, xa) + 1, 1, c);
        }
      }
    }
    text(str, x, y, c, scale = 1) {
      let cx = Math.round(x);
      for (const ch of String(str)) {
        const rows = FONT_ROWS[ch] || FONT_ROWS['?'];
        for (let r = 0; r < 7; r++) {
          const bits = rows[r];
          for (let b = 0; b < 5; b++) if (bits & (1 << (4 - b))) this.rect(cx + b * scale, y + r * scale, scale, scale, c);
        }
        cx += 6 * scale;
      }
    }
    textOutline(str, x, y, c, oc, scale = 1) {
      this.text(str, x - 1, y, oc, scale); this.text(str, x + 1, y, oc, scale);
      this.text(str, x, y - 1, oc, scale); this.text(str, x, y + 1, oc, scale);
      this.text(str, x - 1, y - 1, oc, scale); this.text(str, x + 1, y - 1, oc, scale);
      this.text(str, x - 1, y + 1, oc, scale); this.text(str, x + 1, y + 1, oc, scale);
      this.text(str, x, y, c, scale);
    }
    heart(x, y) {
      for (let r = 0; r < 5; r++) for (let q = 0; q < 5; q++) {
        if (HEART[r][q] === 'x') this.px(x + q, y + r, C.RED);
      }
      this.px(x + 1, y + 1, C.WHITE);
    }
  }

  let bgBuf = null, buf = null, pixCanvas = null, pixCtx = null, pixImg = null, pix32 = null;
  let UP_PTS = null, JAW_PTS = null, MOUTH_PTS = null;
  let COIN_POS = [], PEARL_POS = { x: 0, y: 0 };

  /* ----------------------------------------------------------- pixel art bits */
  function drawPagoda(b, cx, baseY) {
    // foundation
    b.rect(cx - 14, baseY - 4, 29, 4, C.GRAY); b.rect(cx - 16, baseY - 1, 33, 1, C.K); b.rect(cx - 12, baseY - 3, 25, 1, C.WHITE);
    function roof(yBottom, halfW, innerHalf) {
      const h = 6;
      for (let i = 0; i < h; i++) {
        const w = Math.round(innerHalf + (halfW - innerHalf) * Math.pow(i / (h - 1), 0.82));
        b.rect(cx - w, yBottom - h + i, w * 2 + 1, 1, i === 0 ? C.WHITE : C.GOLD);
      }
      b.rect(cx - halfW - 3, yBottom - 1, 3, 1, C.GOLD); b.rect(cx + halfW + 1, yBottom - 1, 3, 1, C.GOLD);
      b.rect(cx - halfW - 4, yBottom - 2, 2, 1, C.GOLD); b.rect(cx + halfW + 3, yBottom - 2, 2, 1, C.GOLD);
      b.rect(cx - halfW, yBottom, halfW * 2 + 1, 1, C.ORANGE); b.rect(cx - halfW, yBottom + 1, halfW * 2 + 1, 1, C.K);
    }
    function walls(yTop, half, h) {
      b.rect(cx - half, yTop, half * 2 + 1, h, C.RED);
      b.rect(cx - half, yTop, 2, h, C.DRED); b.rect(cx + half - 1, yTop, 2, h, C.DRED);
      b.rect(cx - half, yTop, half * 2 + 1, 1, C.K);
      // glowing windows
      b.rect(cx - 2, yTop + 3, 5, 6, C.K); b.rect(cx - 1, yTop + 4, 3, 4, C.GOLD); b.rect(cx, yTop + 4, 1, 4, C.ORANGE);
      if (half > 8) { b.rect(cx - half + 3, yTop + 4, 2, 4, C.K); b.rect(cx + half - 5, yTop + 4, 2, 4, C.K); b.rect(cx - half + 4, yTop + 5, 1, 2, C.ORANGE); b.rect(cx + half - 4, yTop + 5, 1, 2, C.ORANGE); }
    }
    // tier 1
    walls(baseY - 17, 11, 13);
    roof(baseY - 17, 18, 9);
    // tier 2
    walls(baseY - 32, 8, 9);
    roof(baseY - 32, 14, 6);
    // tier 3
    walls(baseY - 45, 5, 7);
    roof(baseY - 45, 11, 4);
    // spire
    b.rect(cx - 1, baseY - 60, 3, 10, C.GOLD); b.px(cx - 1, baseY - 62, C.GOLD); b.px(cx + 1, baseY - 62, C.GOLD); b.px(cx, baseY - 64, C.WHITE);
    b.rect(cx - 2, baseY - 55, 5, 1, C.WHITE); b.px(cx - 3, baseY - 54, C.GOLD); b.px(cx + 3, baseY - 54, C.GOLD);
  }

  function drawGate(b, cx, baseY) {
    // little Chinese gate (paifang) on the right
    b.rect(cx - 15, baseY - 3, 31, 3, C.GRAY); b.rect(cx - 17, baseY - 1, 35, 1, C.K);
    // pillars
    for (const px of [cx - 11, cx + 9]) { b.rect(px, baseY - 32, 3, 30, C.RED); b.rect(px, baseY - 32, 1, 30, C.DRED); b.rect(px - 1, baseY - 3, 5, 3, C.WHITE); }
    // crossbeams
    b.rect(cx - 14, baseY - 30, 29, 3, C.RED); b.rect(cx - 14, baseY - 30, 29, 1, C.ORANGE);
    b.rect(cx - 12, baseY - 22, 25, 2, C.DRED); b.rect(cx - 8, baseY - 27, 17, 5, C.K); b.rect(cx - 6, baseY - 26, 13, 3, C.GOLD);
    // roof
    for (let i = 0; i < 5; i++) { const w = Math.round(11 + 9 * (i / 4)); b.rect(cx - w, baseY - 41 + i, w * 2 + 1, 1, i === 0 ? C.WHITE : C.GOLD); }
    b.rect(cx - 23, baseY - 38, 3, 1, C.GOLD); b.rect(cx + 21, baseY - 38, 3, 1, C.GOLD); b.rect(cx - 24, baseY - 39, 2, 1, C.GOLD); b.rect(cx + 23, baseY - 39, 2, 1, C.GOLD);
    b.rect(cx - 20, baseY - 36, 41, 1, C.ORANGE); b.rect(cx - 20, baseY - 35, 41, 1, C.K);
    b.rect(cx - 1, baseY - 46, 3, 5, C.GOLD); b.px(cx, baseY - 48, C.WHITE);
    // hanging red lanterns
    for (const lx of [cx - 6, cx + 4]) { b.rect(lx, baseY - 18, 1, 3, C.K); b.rect(lx - 1, baseY - 15, 4, 5, C.RED); b.rect(lx, baseY - 14, 1, 2, C.ORANGE); b.px(lx, baseY - 10, C.GOLD); }
  }

  function brickPlatform(b, x, y, w) {
    b.rect(x, y - 1, w, 1, C.K);
    b.rect(x, y, w, 1, C.ORANGE);
    for (let r = 0; r < 7; r++) {
      const yy = y + 1 + r, row = Math.floor(r / 4);
      for (let xx = 0; xx < w; xx++) {
        const gx = (xx + (row % 2 ? 4 : 0)) % 8, gy = r % 4;
        const mortar = gy === 3 || gx === 7;
        b.px(x + xx, yy, mortar ? C.K : (gy === 0 ? C.ORANGE : C.BROWN));
        if (!mortar && gy === 1 && gx === 1) b.px(x + xx, yy, C.ORANGE);
      }
    }
    b.rect(x, y + 8, w, 1, C.K);
  }
  function qBlock(b, x, y, kind = 0) {
    const col = kind === 0 ? C.GOLD : C.ORANGE;
    b.rect(x, y, 10, 10, C.K); b.rect(x + 1, y + 1, 8, 8, col);
    b.rect(x + 1, y + 1, 8, 1, C.WHITE); b.rect(x + 1, y + 8, 8, 1, C.ORANGE);
    b.px(x + 1, y + 1, C.K); b.px(x + 8, y + 1, C.K); b.px(x + 1, y + 8, C.K); b.px(x + 8, y + 8, C.K);
    if (kind === 0) {
      const q = ['01110', '10001', '00001', '00110', '00100', '00000', '00100'];
      for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (q[r][c] === '1') b.px(x + 3 + c, y + 2 + r, C.K);
    } else { b.rect(x + 4, y + 4, 2, 2, C.WHITE); b.px(x + 2, y + 2, C.WHITE); b.px(x + 7, y + 7, C.ORANGE); }
  }
  function scatterTree(b, x, y, s = 1) {
    b.rect(x, y - 7 * s, 2 * s, 7 * s, C.BROWN);
    b.disk(x + s, y - 10 * s, 4.5 * s, C.GREEN); b.disk(x + s - 2 * s, y - 11 * s, 3 * s, C.MINT); b.disk(x + s + 3 * s, y - 11 * s, 3 * s, C.GREEN);
    b.rect(x - 4 * s, y - 9 * s, 10 * s, 2 * s, C.GREEN);
  }
  function makeBg() {
    const b = new PixBuf();
    // sky bands
    b.rect(0, 0, LW, LH, C.K);
    b.rect(4, 22, 312, 154, C.K);
    b.rect(4, 22, 312, 22, C.K);
    b.rect(4, 44, 312, 24, C.NAVY);
    b.rect(4, 68, 312, 24, C.INDIGO);
    b.rect(4, 92, 312, 68, C.NAVY);
    // stars
    const rr = rng(909);
    for (let i = 0; i < 46; i++) {
      const sx = 8 + Math.floor(rr() * 304), sy = 25 + Math.floor(rr() * 66);
      const col = [C.WHITE, C.CYAN, C.GOLD, C.GRAY][Math.floor(rr() * 4)];
      b.px(sx, sy, col); if (rr() > 0.82) { b.px(sx - 1, sy, col); b.px(sx + 1, sy, col); b.px(sx, sy - 1, col); b.px(sx, sy + 1, col); }
    }
    // moon (top right)
    b.disk(273, 49, 13, C.GOLD); b.disk(272, 48, 12, C.WHITE);
    b.disk(277, 53, 6, C.WHITE); b.rect(264, 42, 9, 8, C.WHITE); // carve the moon phase slightly
    b.px(268, 45, C.GOLD); b.px(272, 50, C.GOLD); b.px(269, 52, C.GOLD); b.rect(273, 42, 5, 1, C.GOLD);
    // moon halo pixels
    for (const [hx, hy] of [[254, 44], [258, 34], [290, 38], [296, 54], [262, 64], [286, 66]]) b.px(hx, hy, C.INDIGO);
    // far mountains
    function peak(cx, hw, top, base, col, hi) {
      for (let yy = top; yy <= base; yy++) {
        const t = (yy - top) / (base - top), half = Math.round(hw * t);
        b.rect(cx - half, yy, half * 2 + 1, 1, col);
      }
      if (hi != null) for (let yy = top; yy < Math.min(base, top + 16); yy++) { const half = Math.round(hw * (yy - top) / (base - top)); b.px(cx - half, yy, hi); }
    }
    peak(76, 74, 88, 160, C.NAVY, C.INDIGO); peak(176, 90, 80, 162, C.INDIGO, C.BLUE); peak(272, 66, 96, 160, C.NAVY, C.INDIGO);
    peak(128, 52, 110, 160, C.NAVY, C.INDIGO); peak(224, 46, 112, 160, C.NAVY, C.INDIGO);
    // tiny distant pagoda silhouettes
    for (const [tx, ty] of [[176, 80], [72, 88]]) { b.rect(tx - 2, ty, 5, 4, C.BLUE); b.rect(tx - 3, ty - 1, 7, 1, C.CYAN); b.rect(tx - 1, ty - 4, 3, 3, C.BLUE); b.rect(tx, ty - 7, 1, 3, C.CYAN); }
    // mid hills
    function hill(cx, hw, top, base, col, hi) {
      for (let yy = top; yy <= base; yy++) {
        const q = (yy - top) / (base - top), half = Math.round(hw * Math.sqrt(q));
        b.rect(cx - half, yy, half * 2 + 1, 1, col);
      }
      if (hi != null) for (let xx = -hw; xx <= hw; xx += 2) { const q = 1 - Math.pow(Math.abs(xx) / hw, 1.4); const yy = Math.round(base - q * (base - top)); b.px(cx + xx, yy, hi); }
    }
    hill(66, 96, 122, 162, C.GREEN, C.MINT); hill(262, 108, 116, 162, C.GREEN, C.MINT); hill(166, 72, 138, 162, C.GREEN, C.MINT);
    // trees on hills
    scatterTree(b, 112, 150, 1); scatterTree(b, 198, 148, 1); scatterTree(b, 238, 146, 1); scatterTree(b, 14, 152, 1); scatterTree(b, 302, 148, 1);
    // pagoda + gate
    drawPagoda(b, 44, 160); drawGate(b, 292, 160);
    // floating brick platforms + ? blocks
    brickPlatform(b, 178, 42, 28); qBlock(b, 190, 31, 0);
    // hanging lanterns
    for (const lx of [16, 64, 210]) {
      b.rect(lx, 22, 1, 7, C.K);
      b.rect(lx - 3, 29, 7, 9, C.RED); b.rect(lx - 4, 30, 9, 2, C.GOLD); b.rect(lx - 4, 36, 9, 2, C.GOLD);
      b.rect(lx - 1, 32, 2, 4, C.ORANGE); b.rect(lx, 39, 1, 4, C.GOLD); b.px(lx - 2, 32, C.DRED); b.px(lx + 2, 32, C.DRED);
    }
    // --- ground ---
    b.rect(4, 160, 312, 16, C.BROWN);
    b.rect(4, 160, 312, 1, C.MINT); b.rect(4, 161, 312, 2, C.GREEN); b.rect(4, 163, 312, 1, C.K);
    // grass tufts
    for (let gx = 6; gx < 314; gx += 13) { b.px(gx, 159, C.GREEN); b.px(gx + 1, 158, C.MINT); b.px(gx + 2, 159, C.GREEN); }
    // brick pattern
    for (let yy = 164; yy < 176; yy++) for (let xx = 4; xx < 316; xx++) {
      const row = Math.floor((yy - 164) / 4), gy = (yy - 164) % 4, gx = (xx + (row % 2 ? 8 : 0)) % 16;
      const mortar = gy === 3 || gx === 15;
      b.px(xx, yy, mortar ? C.K : (gy === 0 ? C.ORANGE : C.BROWN));
      if (!mortar && gy === 1 && gx === 2) b.px(xx, yy, C.ORANGE);
    }
    // tiny flowers in grass
    for (const [fx, fy, fc] of [[30, 160, C.PINK], [150, 161, C.WHITE], [204, 160, C.GOLD], [286, 161, C.PINK]]) { b.px(fx, fy, fc); b.px(fx + 1, fy - 1, fc); }

    // --- arcade frame (rings only, never cover the playfield) + HUD bar ---
    function ring(inset, t, col) {
      b.rect(inset, inset, LW - inset * 2, t, col); b.rect(inset, LH - inset - t, LW - inset * 2, t, col);
      b.rect(inset, inset + t, t, LH - inset * 2 - t * 2, col); b.rect(LW - inset - t, inset + t, t, LH - inset * 2 - t * 2, col);
    }
    ring(0, 1, C.DRED); ring(1, 2, C.GOLD); ring(3, 1, C.K);
    // corner studs
    for (const [qx, qy] of [[0, 0], [LW - 4, 0], [0, LH - 4], [LW - 4, LH - 4]]) { b.rect(qx, qy, 4, 4, C.GOLD); b.rect(qx + 1, qy + 1, 2, 2, C.DRED); }
    // HUD panel
    b.rect(4, 4, 312, 18, C.NAVY); b.rect(4, 4, 312, 1, C.INDIGO); b.rect(4, 21, 312, 1, C.GOLD); b.rect(4, 22, 312, 1, C.K);
    // frame rivets
    for (let rx = 12; rx < LW - 6; rx += 20) { b.px(rx, 2, C.WHITE); b.px(rx, LH - 3, C.WHITE); }
    for (let ry = 28; ry < LH - 6; ry += 20) { b.px(2, ry, C.WHITE); b.px(LW - 3, ry, C.WHITE); }
    return b;
  }

  function init() {
    bgBuf = makeBg(); buf = new PixBuf();
    pixCanvas = makeCanvas(LW, LH); pixCtx = pixCanvas.getContext('2d');
    pixImg = pixCtx.createImageData(LW, LH); pix32 = new Uint32Array(pixImg.data.buffer);
    UP_PTS = catmull(HEAD.upper.concat([HEAD.upper[0]]), 4);
    JAW_PTS = catmull(HEAD.jaw.concat([HEAD.jaw[0]]), 4);
    MOUTH_PTS = catmull(HEAD.mouth.concat([HEAD.mouth[0]]), 4);
    COIN_POS = COIN_T.map(tc => { const p = headPath(WORLD_T0_PIX + tc); return { x: Math.round(p.x / S), y: Math.round(p.y / S) }; });
    const pp = headPath(WORLD_T0_PIX + PC_T); PEARL_POS = { x: Math.round(pp.x / S), y: Math.round(pp.y / S) - 1 };
  }

  /* ------------------------------------------------------ live 8-bit scene bits */
  function drawPixelCloud(b, x, y, top, shade) {
    // hand-built puffy cloud 24x8
    const rows = [
      '........######..........',
      '.....###########....#...',
      '...###################..',
      '..#####################.',
      '.#######################',
      '########################',
      '.ssssssssssssssssssssss.',
      '..ssssssssssssssssssss..'
    ];
    for (let r = 0; r < rows.length; r++) for (let c = 0; c < rows[r].length; c++) {
      const ch = rows[r][c]; if (ch === '#') b.px(x + c, y + r, top); else if (ch === 's') b.px(x + c, y + r, shade);
    }
  }
  function drawSkyLive(b, lt) {
    // twinkling stars (kept in the upper sky band, above the mountains)
    for (let k = 0; k < 10; k++) {
      const tw = hash1(Math.floor(lt * 5) + k * 7.3) > 0.5;
      if (!tw) continue;
      const sx = 10 + Math.floor(hash1(k * 3.7) * 296), sy = 26 + Math.floor(hash1(k * 8.1) * 46);
      b.px(sx, sy, C.WHITE); b.px(sx - 1, sy, C.CYAN); b.px(sx + 1, sy, C.CYAN);
    }
    // drifting pixel clouds
    const clouds = [
      { x0: 60,  y: 50, sp: 2.2, top: C.BLUE, shade: C.INDIGO },
      { x0: 200, y: 34, sp: 1.5, top: C.INDIGO, shade: C.NAVY },
      { x0: 250, y: 68, sp: 2.6, top: C.GRAY, shade: C.BLUE }
    ];
    for (const cl of clouds) {
      const x = wrap(cl.x0 + lt * cl.sp, LW + 30) - 24;
      drawPixelCloud(b, x, cl.y, cl.top, cl.shade);
    }
  }

  function coinPos(i) { return COIN_POS[i]; }
  function pearlPos(lt) { return { x: PEARL_POS.x, y: PEARL_POS.y + Math.round(Math.sin(lt * 4.2) * 1.4) }; }

  function drawCoin(b, x, y, frame) {
    // 7x7 spinning coin: frames [wide, mid, thin, mid]
    const w = [5, 3, 1, 3][frame % 4];
    b.rect(x - Math.floor(w / 2), y - 3, w, 7, C.GOLD);
    b.rect(x - Math.floor(w / 2), y - 3, w, 1, C.WHITE); b.rect(x - Math.floor(w / 2), y + 3, w, 1, C.ORANGE);
    if (w >= 3) { b.vline(x - Math.floor(w / 2) + 1, y - 1, y + 1, C.WHITE); b.px(x + Math.floor(w / 2), y - 2, C.ORANGE); b.px(x + Math.floor(w / 2), y + 2, C.ORANGE); }
    else { b.px(x, y - 3, C.WHITE); b.px(x, y + 3, C.ORANGE); }
  }
  function drawPearl(b, x, y, lt, collected) {
    if (collected) return;
    // golden bracket ring
    const r = 7;
    for (let a = 0; a < 24; a++) {
      const ang = a * TAU / 24 + lt * 0.8;
      const px = x + Math.round(Math.cos(ang) * r), py = y + Math.round(Math.sin(ang) * r);
      b.px(px, py, a % 2 ? C.GOLD : C.ORANGE);
    }
    b.disk(x, y, 5.6, C.CYAN); b.disk(x - 0.5, y - 0.5, 4.8, C.WHITE);
    b.rect(x + 1, y + 2, 3, 2, C.CYAN); b.px(x + 2, y - 3, C.WHITE); b.px(x - 2, y - 2, C.CYAN);
    // sparkles
    const tw = Math.floor(lt * 6) % 4;
    b.px(x - 9, y - 5 + tw, C.WHITE); b.px(x + 8, y + 3 - tw, C.GOLD); b.px(x - 6, y + 8, C.CYAN);
  }

  /* ------------------------------------------------------------- 8-bit dragon */
  function drawPixelDragon(b, rig, lt) {
    const inv = 1 / S, sc = rig.scale;
    const F = rig.frames.map(f => ({ x: f.x * inv, y: f.y * inv, r: Math.max(1.6, f.r * inv), fx: f.fwdX, fy: f.fwdY, dx: f.downX, dy: f.downY }));
    const h = rig.head, hx = h.x * inv, hy = h.y * inv, hs = h.scale * inv;
    const hc = Math.cos(h.angle), hsn = Math.sin(h.angle);
    const hp = (lx, ly) => [hx + (lx * hc - ly * hsn) * hs, hy + (lx * hsn + ly * hc) * hs];
    const lp = (p, dx, dy) => [p[0] * inv + dx, p[1] * inv + dy];
    const S4 = (pts) => pts.map(p => lp(p));
    function jawPt(p) {
      const c = HEAD.hinge, cs = Math.cos(h.jaw), sn = Math.sin(h.jaw);
      const dx = p[0] - c[0], dy = p[1] - c[1];
      return hp(c[0] + dx * cs - dy * sn, c[1] + dx * sn + dy * cs);
    }

    /* tail flames */
    const tailCols = [C.ORANGE, C.RED, C.GOLD, C.RED];
    for (let j = 0; j < rig.tailTuft.length; j++) {
      const t = rig.tailTuft[j], P = t.pts.map(p => [p[0] * inv, p[1] * inv]);
      b.polyline(P, C.K, 5);
      b.polyline(P.slice(0, 7), tailCols[j], 3);
      b.polyline(P.slice(0, 5), j === 2 ? C.GOLD : C.ORANGE, 1);
    }

    /* limbs */
    function limb(leg, far) {
      const a = [leg.root[0] * inv, leg.root[1] * inv], e = [leg.elbow[0] * inv, leg.elbow[1] * inv], w = [leg.wrist[0] * inv, leg.wrist[1] * inv], hd = [leg.hand[0] * inv, leg.hand[1] * inv];
      // upper strut
      b.line(a[0], a[1], e[0], e[1], C.K, 5);
      b.line(a[0], a[1], e[0], e[1], far ? C.INDIGO : C.GREEN, 3);
      if (!far) b.line(a[0] - 1, a[1] - 1, e[0] - 1, e[1] - 1, C.MINT, 1);
      // lower strut
      b.line(e[0], e[1], w[0], w[1], C.K, 5);
      b.line(e[0], e[1], w[0], w[1], far ? C.BLUE : C.GREEN, 3);
      if (!far) b.line(e[0] - 1, e[1] - 1, w[0] - 1, w[1] - 1, C.GOLD, 1);
      // joint knuckles
      b.disk(e[0], e[1], 2.3, C.K); b.px(e[0], e[1], far ? C.CYAN : C.GOLD); b.px(e[0] - 1, e[1] - 1, far ? C.BLUE : C.ORANGE);
      b.disk(w[0], w[1], 1.8, C.K);
      // claws
      for (let t = 0; t < leg.claws.length; t++) {
        const cp = catmull(leg.claws[t], 3).map(p => [p[0] * inv, p[1] * inv]);
        b.polyline(cp, C.K, 3);
        b.polyline(cp, far ? C.GRAY : (t % 2 ? C.WHITE : C.GOLD), 1);
      }
      b.disk(hd[0], hd[1], 2.0, C.K); b.px(hd[0], hd[1], far ? C.CYAN : C.GOLD);
    }
    for (const leg of rig.legs) if (leg.far) limb(leg, true);

    /* mane — chunky red / orange flame locks */
    const maneCols = [C.RED, C.ORANGE, C.DRED, C.RED, C.ORANGE];
    for (let j = 0; j < rig.mane.length; j++) {
      const P = rig.mane[j].pts.map(p => [p[0] * inv, p[1] * inv]);
      b.polyline(P, C.K, 5);
      b.polyline(P.slice(0, 8), maneCols[j % maneCols.length], 3);
      b.polyline(P.slice(0, 6), j % 2 ? C.GOLD : C.ORANGE, 1);
    }

    /* body — layered pixel stamps give three-tone shading */
    for (const f of F) b.disk(f.x, f.y, f.r + 1.15, C.K);
    for (const f of F) {
      const r = f.r;
      b.disk(f.x, f.y, r, C.GREEN);
      // golden belly band shifted along the belly normal
      const bx = f.x + f.dx * r * 0.52, by = f.y + f.dy * r * 0.52;
      b.disk(bx, by, Math.max(1.1, r * 0.62), C.GOLD);
      // mint dorsal highlight
      const hx2 = f.x - f.dx * r * 0.42, hy2 = f.y - f.dy * r * 0.42;
      b.disk(hx2, hy2, Math.max(0.8, r * 0.42), C.MINT);
      // belly segment ticks
      b.px(bx + f.fx * r * 0.35, by + f.fy * r * 0.35, C.ORANGE);
    }
    // scale speckles down the flank
    for (let i = 3; i < F.length - 2; i += 2) {
      const f = F[i], r = f.r * 0.55;
      b.px(f.x + f.dx * r - f.fx * r * 0.4, f.y + f.dy * r - f.fy * r * 0.4, C.K);
      b.px(f.x + f.dx * r * 0.2, f.y + f.dy * r * 0.2, C.K);
    }
    // red dorsal crest spikes
    for (let k = 0; k < rig.ridge.length; k += 2) {
      const rd = rig.ridge[k];
      const bx = rd.x * inv, by = rd.y * inv, ox = rd.ox * inv, oy = rd.oy * inv, tx = rd.tx * inv, ty = rd.ty * inv;
      const hgt = (rd.h * 1.55) * inv;
      b.poly([[bx - tx * 2, by - ty * 2], [bx + ox * hgt + tx * 1.2, by + oy * hgt + ty * 1.2], [bx + tx * 2.6, by + ty * 2.6]], C.RED);
      b.px(bx + ox * hgt * 0.6, by + oy * hgt * 0.6, C.ORANGE);
    }

    /* near limbs */
    for (const leg of rig.legs) if (!leg.far) limb(leg, false);

    /* long whiskers are drawn BEFORE the skull so their loops frame the face instead of covering it */
    for (let w = 0; w < rig.whiskers.length; w++) {
      const P = rig.whiskers[w].pts.map(p => [p[0] * inv, p[1] * inv]);
      b.polyline(P, C.K, 3);
      b.polyline(P, w === 0 ? C.GOLD : C.ORANGE, 1);
      for (const idx of [4, 8]) { if (idx < P.length) { b.px(Math.round(P[idx][0]), Math.round(P[idx][1]), C.WHITE); b.px(Math.round(P[idx][0]), Math.round(P[idx][1]) + 1, C.K); } }
      const tp = P[P.length - 1]; b.disk(Math.round(tp[0]), Math.round(tp[1]), 1.6, C.GOLD); b.px(Math.round(tp[0]), Math.round(tp[1]), C.WHITE);
    }
    // beard spikes behind jaw
    for (let k = 0; k < rig.beard.length; k++) {
      const P = rig.beard[k].pts.map(p => [p[0] * inv, p[1] * inv]);
      b.polyline(P, C.K, 3); b.polyline(P, k % 2 ? C.ORANGE : C.RED, 1);
    }

    /* head & antlers */
    // antlers (behind skull) — bold gold branches
    for (const a of rig.antlers) {
      const near = !a.far;
      const main = catmull(a.main, 3).map(p => hp(p[0], p[1]));
      b.polyline(main, C.K, 5); b.polyline(main, near ? C.ORANGE : C.DRED, 3);
      b.polyline(main.slice(1), near ? C.GOLD : C.BROWN, 1);
      for (const tn of a.tines) {
        const cp = catmull(tn, 3).map(p => hp(p[0], p[1]));
        b.polyline(cp, C.K, 4); b.polyline(cp, near ? C.GOLD : C.BROWN, 2);
        const tp = cp[cp.length - 1]; b.px(Math.round(tp[0]), Math.round(tp[1]), C.WHITE);
      }
    }
    // mouth cavity
    b.poly(MOUTH_PTS.map(p => hp(p[0], p[1])), C.K);
    // lower jaw (gold), rotated by jaw
    const jawPoly = JAW_PTS.map(p => jawPt(p));
    b.poly(jawPoly, C.GOLD);
    // outline the jaw polygon
    b.polyline(jawPoly.concat([jawPoly[0]]), C.K, 1);
    for (const tt of HEAD.teethLower) b.poly(tt.map(p => jawPt(p)), C.WHITE);
    b.px(Math.round(lerp(jawPt([22, 22])[0], jawPt([30, 23])[0], 0.5)), Math.round(jawPt([26, 23])[1]), C.ORANGE);
    // upper skull
    const upPoly = UP_PTS.map(p => hp(p[0], p[1]));
    b.poly(upPoly, C.GREEN);
    // shading: golden cheek / jawline
    b.poly([[22, 9], [42, 5], [58, 2], [56, 9], [34, 14], [14, 16]].map(p => hp(p[0], p[1])), C.GOLD);
    b.poly([[-24, -10], [-12, -24], [0, -30], [10, -28], [-2, -18], [-14, -6], [-22, 2]].map(p => hp(p[0], p[1])), C.MINT);
    // outline
    b.polyline(upPoly.concat([upPoly[0]]), C.K, 2);
    // brow, cheek and snout seams
    b.polyline(catmull(HEAD.brow, 3).map(p => hp(p[0], p[1])), C.K, 1);
    b.polyline(catmull(HEAD.cheek, 3).map(p => hp(p[0], p[1])), C.K, 1);
    b.polyline([[62, -19], [70, -18], [76, -13]].map(p => hp(p[0], p[1])), C.K, 1);
    // nostril
    const np = hp(70, -11); b.rect(Math.round(np[0]), Math.round(np[1]), 2, 1, C.K);
    // upper teeth
    for (const tt of HEAD.teethUpper) b.poly(tt.map(p => hp(p[0], p[1])), C.WHITE);
    // eye — big round white eye in a dark socket with cyan glint
    const ep = hp(HEAD.eye[0], HEAD.eye[1]);
    const ex = Math.round(ep[0]), ey = Math.round(ep[1]);
    b.disk(ex, ey, 3.8, C.K); b.disk(ex, ey, 2.8, C.WHITE);
    b.rect(ex, ey - 1, 2, 2, C.K); b.px(ex - 1, ey - 1, C.CYAN);
    // eyebrow flash
    const bwp = hp(23, -28); b.rect(Math.round(bwp[0]) - 2, Math.round(bwp[1]), 6, 2, C.ORANGE);
  }

  /* ---------------------------------------------------------- HUD & popups */
  function drawHud(b, lt, score, coins, gotPearl) {
    // hearts (one extra after 1UP)
    const hearts = gotPearl ? 4 : 3;
    for (let i = 0; i < Math.min(hearts, 3); i++) b.heart(8 + i * 6, 9);
    b.text('x' + hearts, 28, 8, hearts > 3 ? C.GOLD : C.WHITE);
    // score
    const scStr = 'SCORE ' + String(score).padStart(6, '0');
    const flashScore = gotPearl && (lt - PC_T) < 0.5 && Math.floor((lt - PC_T) * 14) % 2 === 0;
    b.text(scStr, 46, 8, flashScore ? C.GOLD : C.WHITE);
    // world
    b.text('WORLD 6-6', 133, 8, C.GOLD);
    // time
    const time = Math.max(0, 100 - Math.floor(lt * 1.25));
    b.text('TIME ' + String(time).padStart(3, '0'), 250, 8, time < 94 ? C.CYAN : C.WHITE);
  }

  function drawPopups(b, lt) {
    // coin pickups
    for (let i = 0; i < COIN_T.length; i++) {
      const dt = lt - COIN_T[i];
      if (dt >= 0 && dt < 0.65) {
        const p = COIN_POS[i], rise = Math.floor(dt * 26);
        if (dt < 0.4 || Math.floor(dt * 20) % 2 === 0) b.textOutline('+50', p.x - 8, p.y - 13 - rise, dt < 0.3 ? C.WHITE : C.GOLD, C.K, 1);
        // tiny burst pixels
        for (let k = 0; k < 6; k++) {
          const a = k * TAU / 6 + i, rr = 4 + dt * 26;
          b.px(Math.round(p.x + Math.cos(a) * rr), Math.round(p.y + Math.sin(a) * rr), k % 2 ? C.GOLD : C.WHITE);
        }
      }
    }
    const dp = lt - PC_T;
    if (dp >= 0) {
      const p = PEARL_POS;
      // radiant burst
      if (dp < 0.7) {
        for (let k = 0; k < 16; k++) {
          const a = k * TAU / 16 + 0.2, rr = 6 + dp * 62;
          const px = Math.round(p.x + Math.cos(a) * rr), py = Math.round(p.y + Math.sin(a) * rr * 0.85);
          b.rect(px, py, 2, 2, k % 3 === 0 ? C.WHITE : (k % 3 === 1 ? C.GOLD : C.CYAN));
          if (k % 2 === 0) { const r2 = rr - 6; b.px(Math.round(p.x + Math.cos(a) * r2), Math.round(p.y + Math.sin(a) * r2 * 0.85), C.WHITE); }
        }
      }
      // 1UP! big popup
      if (dp < 1.65) {
        const rise = Math.min(14, Math.floor(dp * 22));
        const blink = dp > 1.15 && Math.floor(dp * 14) % 2 === 1;
        if (!blink) {
          const bx = p.x - 26, by = Math.max(24, p.y - 42 - rise);
          b.textOutline('1UP!', bx, by, (Math.floor(dp * 12) % 2 === 0) ? C.GOLD : C.WHITE, C.K, 2);
          b.textOutline('1UP!', bx + 1, by + 1, (Math.floor(dp * 12) % 2 === 0) ? C.WHITE : C.GOLD, C.CYAN, 2);
        }
      }
    }
  }

  function draw(ctx, lt, rig) {
    const b = buf;
    b.d.set(bgBuf.d);
    drawSkyLive(b, lt);
    // coins (spinning)
    for (let i = 0; i < COIN_T.length; i++) {
      if (lt < COIN_T[i]) {
        const p = COIN_POS[i], frame = Math.floor(lt * 9 + i) % 4;
        // little dark halo + coin
        b.disk(p.x, p.y, 4.6, C.NAVY); drawCoin(b, p.x, p.y, frame);
      }
    }
    const gotPearl = lt >= PC_T;
    drawPearl(b, PEARL_POS.x, PEARL_POS.y + Math.round(Math.sin(lt * 4.2) * 1.4), lt, gotPearl);
    // the dragon
    drawPixelDragon(b, rig, lt);
    // popups & HUD
    let score = 0, coins = 0;
    for (const tc of COIN_T) if (lt >= tc) { score += COIN_VAL; coins++; }
    if (gotPearl) score += PEARL_VAL;
    drawPopups(b, lt);
    // HUD bar re-fill (keeps popups/rain out of the status strip)
    b.rect(4, 4, 312, 18, C.NAVY); b.rect(4, 4, 312, 1, C.INDIGO); b.rect(4, 21, 312, 1, C.GOLD);
    drawHud(b, lt, score, coins, gotPearl);
    // 1UP flash frame
    if (gotPearl && lt - PC_T < 0.12) { b.rect(0, 0, LW, 1, C.WHITE); b.rect(0, LH - 1, LW, 1, C.WHITE); b.rect(0, 0, 1, LH, C.WHITE); b.rect(LW - 1, 0, 1, LH, C.WHITE); }

    // palette buffer → RGBA → scaled blit
    const d = b.d;
    for (let i = 0, n = LW * LH; i < n; i++) pix32[i] = PAL32[d[i]];
    pixCtx.putImageData(pixImg, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(pixCanvas, 0, 0, W, H);
    ctx.restore();
  }

  return { id: 'pixel', init, draw, label: '八位游龙 · 像素' };
})();
WORLDS.push(PixelWorld);

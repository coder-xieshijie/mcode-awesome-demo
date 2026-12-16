/* =====================================================================
   ㊅ 8-bit 像素 — 320×180, sixteen colours, integer pixels, custom 5×7
   bitmap font, a pearl to collect and a 1UP moment. Every mark in this
   world is a fillRect; no anti-aliased path and no gradient is allowed.
   ===================================================================== */
const PIX = {
  LW: 320, LH: 180, SCALE: 5,
  bg: null, low: null, lctx: null,
  collectTime: 0, pearl: null,
  COL: {
    ink: '#0a0a10',
    night: '#141428',
    navy: '#1e2552',
    blue: '#33479c',
    cyan: '#2d94c7',
    ltcyan: '#73dde5',
    white: '#fbf7e4',
    cream: '#f1d9a2',
    gold: '#ffca3a',
    orange: '#ff8b2a',
    red: '#e63b45',
    crimson: '#a92560',
    purple: '#6b2f9e',
    green: '#2b9a4c',
    dgreen: '#155d31',
    stone: '#cfac68'
  }
};
const PIXCOL = PIX.COL;

/* ---------- integer-only primitives ----------------------------------- */
function pxRect(g, x, y, w, h, color) {
  w = Math.round(w); h = Math.round(h);
  if (w <= 0 || h <= 0) return;
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), w, h);
}
function pxDisc(g, cx, cy, r, color) {
  if (r <= 0) return;
  cx = Math.round(cx); cy = Math.round(cy);
  const rr = r * r;
  g.fillStyle = color;
  for (let dy = -Math.floor(r); dy <= Math.floor(r); dy++) {
    const half = Math.floor(Math.sqrt(Math.max(0, rr - dy * dy)));
    g.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}
function pxLine(g, x0, y0, x1, y1, color, thick = 1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
  const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  const t = Math.max(1, Math.round(thick));
  const off = Math.floor((t - 1) / 2);
  g.fillStyle = color;
  while (true) {
    g.fillRect(x0 - off, y0 - off, t, t);
    if (x0 === x1 && y0 === y1) break;
    const e2 = err * 2;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}
function pxPoly(g, pts, color) {
  if (pts.length < 3) return;
  let minY = Infinity, maxY = -Infinity;
  for (const p of pts) { if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y; }
  g.fillStyle = color;
  const y0 = Math.floor(minY), y1 = Math.ceil(maxY);
  for (let y = y0; y < y1; y++) {
    const sy = y + .5;
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a.y <= sy && b.y > sy) || (b.y <= sy && a.y > sy)) {
        xs.push(a.x + (sy - a.y) / (b.y - a.y) * (b.x - a.x));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xa = Math.floor(xs[k]), xb = Math.ceil(xs[k + 1]);
      if (xb > xa) g.fillRect(xa, y, xb - xa, 1);
    }
  }
}
function pxStroke(g, pts, color, w0, w1) {
  if (pts.length < 2) return;
  for (let i = 0; i < pts.length - 1; i++) {
    const u = i / (pts.length - 1);
    const w = Math.max(1, Math.round(lerp(w0, w1, u)));
    pxLine(g, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, color, w);
  }
}
function pxText(g, text, x, y, color, scale = 1, shadow = null) {
  text = String(text).toUpperCase();
  if (shadow) pxText(g, text, x + scale, y + scale, shadow, scale, null);
  g.fillStyle = color;
  let cx = Math.round(x);
  for (const ch of text) {
    const pat = PIX_FONT[ch] || PIX_FONT[' '];
    for (let r = 0; r < 7; r++) {
      const row = pat[r];
      for (let c = 0; c < 5; c++) {
        if (row[c] === '1') g.fillRect(cx + c * scale, Math.round(y) + r * scale, scale, scale);
      }
    }
    cx += 6 * scale;
  }
}
function pxTextW(text, scale = 1) { return String(text).length * 6 * scale - scale; }
function pxHeart(g, x, y) {
  const pat = ['01010', '11111', '11111', '01110', '00100'];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    if (pat[r][c] === '1') pxRect(g, x + c, y + r, 1, 1, r < 2 && c === 1 ? PIXCOL.white : PIXCOL.red);
  }
}
function pxDitherBand(g, y, colorA, colorB) {
  for (let row = 0; row < 2; row++) {
    for (let x = 0; x < PIX.LW; x += 2) {
      pxRect(g, x, y + row, 1, 1, colorA);
      pxRect(g, x + 1, y + row, 1, 1, colorB);
    }
  }
}

const PIX_FONT = {
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  'A': ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  'C': ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  'D': ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  'E': ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  'G': ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  'I': ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  'L': ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  'M': ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  'N': ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  'O': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  'P': ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  'S': ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  'T': ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  'U': ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  'V': ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  'W': ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
  'Y': ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100']
};

/* ---------- low-res rig helpers --------------------------------------- */
function low(p) { return { x: p.x / 5, y: p.y / 5 }; }
function lowHead(rig, lx, ly) { return low(headPt(rig, lx, ly)); }
function lowLegPts(leg) {
  return {
    s: low(leg.shoulder), e: low(leg.elbow), w: low(leg.wrist), p: low(leg.palm),
    claws: leg.claws.map(c => c.map(low))
  };
}

/* ---------- static little game stage ---------------------------------- */
function preparePixel() {
  const G = PIXCOL;
  const bg = document.createElement('canvas');
  bg.width = PIX.LW; bg.height = PIX.LH;
  const g = bg.getContext('2d');
  const r = rnd(802);

  // night sky in crisp bands with two rows of ordered dither between them
  pxRect(g, 0, 0, 320, 180, G.night);
  pxRect(g, 0, 68, 320, 40, G.navy);
  pxDitherBand(g, 66, G.night, G.navy);
  pxRect(g, 0, 108, 320, 47, G.blue);
  pxDitherBand(g, 106, G.navy, G.blue);
  // stars
  for (let i = 0; i < 72; i++) {
    const x = (r() * 320) | 0, y = 26 + (r() * 84) | 0;
    pxRect(g, x, y, r() > .82 ? 2 : 1, r() > .92 ? 2 : 1, r() > .6 ? G.white : G.cream);
  }
  // moon: cream with a lighter inner disc and stone-coloured craters
  pxDisc(g, 258, 47, 21, G.stone);
  pxDisc(g, 258, 47, 19, G.cream);
  pxDisc(g, 256, 45, 15, G.white);
  pxRect(g, 248, 40, 5, 4, G.cream);
  pxRect(g, 263, 54, 4, 3, G.stone);
  pxRect(g, 252, 55, 3, 3, G.cream);
  pxRect(g, 266, 43, 3, 2, G.stone);
  // a few little cloud banks
  const cloud = (x, y, w, color) => {
    pxRect(g, x, y, w, 4, color);
    pxRect(g, x + Math.round(w * .15), y - 2, Math.round(w * .38), 3, color);
    pxRect(g, x + Math.round(w * .48), y - 3, Math.round(w * .30), 4, color);
    pxRect(g, x + 2, y + 4, w - 4, 2, G.navy);
  };
  cloud(18, 46, 30, G.white);
  cloud(286, 45, 28, G.cream);
  cloud(184, 55, 24, G.white);

  // far mountains: violet silhouettes with a few icy highlights
  pxPoly(g, [
    { x: 0, y: 148 }, { x: 0, y: 134 }, { x: 18, y: 118 }, { x: 34, y: 128 },
    { x: 58, y: 102 }, { x: 76, y: 119 }, { x: 96, y: 108 }, { x: 118, y: 129 },
    { x: 148, y: 112 }, { x: 169, y: 126 }, { x: 198, y: 97 }, { x: 219, y: 116 },
    { x: 246, y: 105 }, { x: 274, y: 125 }, { x: 300, y: 112 }, { x: 320, y: 131 },
    { x: 320, y: 148 }
  ], G.purple);
  pxPoly(g, [{ x: 58, y: 102 }, { x: 53, y: 109 }, { x: 60, y: 106 }, { x: 63, y: 109 }], G.ltcyan);
  pxPoly(g, [{ x: 198, y: 97 }, { x: 193, y: 104 }, { x: 200, y: 101 }, { x: 204, y: 104 }], G.cyan);
  pxPoly(g, [{ x: 246, y: 105 }, { x: 241, y: 112 }, { x: 247, y: 109 }, { x: 251, y: 112 }], G.ltcyan);
  // mid hills
  pxPoly(g, [
    { x: 0, y: 150 }, { x: 0, y: 141 }, { x: 27, y: 133 }, { x: 52, y: 143 },
    { x: 83, y: 129 }, { x: 106, y: 139 }, { x: 136, y: 132 }, { x: 160, y: 141 },
    { x: 192, y: 136 }, { x: 218, y: 143 }, { x: 251, y: 133 }, { x: 277, y: 142 },
    { x: 304, y: 135 }, { x: 320, y: 141 }, { x: 320, y: 150 }
  ], G.dgreen);
  // a few bright grass pixels
  for (let i = 0; i < 28; i++) {
    const x = 12 + (r() * 300) | 0, y = 135 + (r() * 11) | 0;
    pxRect(g, x, y, 2, 1, G.green);
  }

  // pagoda on the left hill
  const pcx = 79, pby = 145;
  // platform
  pxRect(g, pcx - 20, pby - 3, 40, 3, G.ink);
  pxRect(g, pcx - 18, pby - 4, 36, 3, G.stone);
  const tiers = [
    { bw: 27, bh: 11, rw: 38, rh: 4, y: pby - 15, lit: true },
    { bw: 22, bh: 10, rw: 31, rh: 4, y: pby - 29, lit: false },
    { bw: 17, bh: 9, rw: 25, rh: 4, y: pby - 42, lit: true },
    { bw: 12, bh: 8, rw: 19, rh: 3, y: pby - 54, lit: false }
  ];
  for (const t of tiers) {
    // body
    pxRect(g, pcx - t.bw / 2 - 1, t.y - 1, t.bw + 2, t.bh + 2, G.ink);
    pxRect(g, pcx - t.bw / 2, t.y, t.bw, t.bh, G.crimson);
    pxRect(g, pcx - t.bw / 2, t.y, 3, t.bh, G.red);
    // roof trapezoid
    const ry = t.y - t.rh;
    pxPoly(g, [
      { x: pcx - t.rw / 2 - 1, y: ry + t.rh + 1 }, { x: pcx - t.rw / 2 + 2, y: ry - 1 },
      { x: pcx + t.rw / 2 - 2, y: ry - 1 }, { x: pcx + t.rw / 2 + 1, y: ry + t.rh + 1 }
    ], G.ink);
    pxPoly(g, [
      { x: pcx - t.rw / 2, y: ry + t.rh }, { x: pcx - t.rw / 2 + 4, y: ry },
      { x: pcx + t.rw / 2 - 4, y: ry }, { x: pcx + t.rw / 2, y: ry + t.rh }
    ], G.gold);
    pxRect(g, pcx - t.rw / 2 - 2, ry + t.rh, 4, 2, G.gold);
    pxRect(g, pcx + t.rw / 2 - 2, ry + t.rh, 4, 2, G.gold);
    pxRect(g, pcx - t.rw / 2 + 3, ry, t.rw - 6, 1, G.cream);
    if (t.lit) {
      pxRect(g, pcx - 2, t.y + 4, 2, 3, G.white);
      pxRect(g, pcx + 5, t.y + 4, 1, 2, G.gold);
      pxRect(g, pcx - 8, t.y + 4, 1, 2, G.gold);
    }
  }
  // spire
  pxLine(g, pcx, pby - 61, pcx, pby - 74, G.ink, 3);
  pxLine(g, pcx, pby - 61, pcx, pby - 73, G.gold, 1);
  pxRect(g, pcx - 2, pby - 63, 5, 2, G.stone);
  pxRect(g, pcx - 1, pby - 69, 3, 2, G.cream);
  pxRect(g, pcx, pby - 77, 1, 2, G.white);

  // shore and lake
  pxRect(g, 0, 148, 320, 5, G.ink);
  pxRect(g, 0, 148, 320, 3, G.dgreen);
  for (let i = 0; i < 46; i++) {
    const x = (r() * 320) | 0;
    pxRect(g, x, 147 - (r() > .5 ? 1 : 0), 1 + (r() > .72 ? 1 : 0), 2, r() > .5 ? G.green : G.dgreen);
  }
  pxRect(g, 0, 152, 320, 28, G.navy);
  pxRect(g, 0, 163, 320, 17, G.ink);
  pxRect(g, 0, 163, 320, 3, G.navy);
  // moon reflection
  for (let y = 153; y < 176; y += 3) {
    pxRect(g, 252 + ((y / 3) | 0) % 2 * 3, y, 10 - ((y / 3) | 0) % 3, 1, y < 162 ? G.cream : G.stone);
  }
  // pagoda light reflection
  for (let i = 0; i < 9; i++) {
    pxRect(g, pcx - 8 + (i * 5) % 16, 155 + i * 2, 2 + (i % 2), 1, i % 2 ? G.red : G.gold);
  }
  // a tiny boat on the lake
  pxRect(g, 218, 156, 15, 3, G.ink);
  pxRect(g, 219, 155, 13, 2, G.stone);
  pxRect(g, 225, 151, 1, 4, G.ink);
  pxRect(g, 226, 152, 4, 3, G.cream);
  pxRect(g, 224, 158, 11, 1, G.white);

  // reeds at the lower corners
  for (let i = 0; i < 20; i++) {
    const x = 5 + i * 3 + (r() > .5 ? 1 : 0), h = 8 + (r() * 19) | 0;
    pxLine(g, x, 178, x + (r() - .5) * 7, 178 - h, r() > .5 ? G.dgreen : G.green, 1);
  }
  for (let i = 0; i < 18; i++) {
    const x = 252 + i * 3 + (r() > .5 ? 1 : 0), h = 8 + (r() * 17) | 0;
    pxLine(g, x, 178, x + (r() - .5) * 7, 178 - h, r() > .5 ? G.dgreen : G.green, 1);
  }
  // border
  pxRect(g, 0, 0, 320, 1, G.ink);
  pxRect(g, 0, 179, 320, 1, G.ink);
  pxRect(g, 0, 0, 1, 180, G.ink);
  pxRect(g, 319, 0, 1, 180, G.ink);
  PIX.bg = bg;

  // low-res working canvas
  PIX.low = document.createElement('canvas');
  PIX.low.width = PIX.LW; PIX.low.height = PIX.LH;
  PIX.lctx = PIX.low.getContext('2d');
  PIX.lctx.imageSmoothingEnabled = false;

  // pearl sits where the shared head will be at the 1UP moment
  PIX.collectTime = worldStart(5) + 2.00;
  const pr = buildRig(PIX.collectTime);
  PIX.pearl = { x: pr.head.x, y: pr.head.y };
}

/* ---------- tiny bitmap cloud and water animation --------------------- */
function pxCloud(g, x, y, w, color, phase) {
  const q = Math.round(x), yy = Math.round(y);
  pxRect(g, q, yy + 4, w, 4, color);
  pxRect(g, q + Math.round(w * .18), yy, Math.round(w * .38), 4, color);
  pxRect(g, q + Math.round(w * .50), yy + 1, Math.round(w * .30), 4, color);
  pxRect(g, q + 2, yy + 8, w - 4, 2, PIXCOL.blue);
  pxRect(g, q + 3, yy + 4, Math.round(w * .55), 1, PIXCOL.navy);
}

function drawPixelScene(g, rig, t, lt, collected, dt) {
  const C = PIXCOL;
  g.drawImage(PIX.bg, 0, 0);
  const tq = Math.floor(t * 8) / 8;

  // drifting clouds
  const clouds = [
    { x: 36, y: 31, w: 28, c: C.white, sp: 5 },
    { x: 180, y: 49, w: 24, c: C.cream, sp: 3.5 },
    { x: 282, y: 33, w: 22, c: C.white, sp: 4.5 }
  ];
  for (let i = 0; i < clouds.length; i++) {
    const c = clouds[i];
    const x = mod(c.x + tq * c.sp + i * 97, 360) - 40;
    pxCloud(g, x, c.y, c.w, c.c, i);
  }
  // a little skein of birds
  for (let i = 0; i < 3; i++) {
    const bx = 152 + i * 9, by = 59 + (i % 2) * 3;
    pxRect(g, bx, by, 1, 1, C.ink); pxRect(g, bx + 1, by + 1, 1, 1, C.ink); pxRect(g, bx + 2, by, 1, 1, C.ink);
  }

  // water waves
  const waveRows = [157, 164, 170, 176];
  for (let wi = 0; wi < waveRows.length; wi++) {
    const y = waveRows[wi];
    for (let k = 0; k < 5; k++) {
      const x = mod(k * 67 + wi * 23 + tq * (8 + wi * 2), 340) - 20;
      pxRect(g, x, y, 14 + wi * 3, 1, wi % 2 ? C.cyan : C.ltcyan);
      pxRect(g, x + 6, y + 1, 5, 1, C.blue);
    }
  }

  // the pearl, floating on the route ahead of the head
  if (!collected) {
    const pp = low(PIX.pearl);
    const bob = Math.round(Math.sin(t * 4.2) * 1.6);
    const px = Math.round(pp.x), py = Math.round(pp.y) + bob;
    // sparkle ring
    const tw = Math.floor(t * 8) % 4;
    const sp = [[-10, 0, 1], [10, 0, 1], [0, -11, 1], [0, 11, 1], [-7, -8, 0], [8, 7, 0], [8, -9, 0], [-8, 9, 0]];
    for (let i = 0; i < sp.length; i++) {
      if ((i + tw) % 3 === 0) {
        const sx = px + sp[i][0], sy = py + sp[i][1];
        pxRect(g, sx, sy, 1, 1, C.gold);
        if (sp[i][2]) { pxRect(g, sx - 1, sy, 3, 1, C.white); pxRect(g, sx, sy - 1, 1, 3, C.white); }
      }
    }
    // pearl orb, outlined like a small sprite
    pxDisc(g, px, py, 6, C.ink);
    pxDisc(g, px, py, 5, C.cyan);
    pxDisc(g, px, py, 4, C.ltcyan);
    pxDisc(g, px, py - 1, 3, C.white);
    pxDisc(g, px - 1, py - 2, 1, C.gold);
    pxRect(g, px + 2, py + 2, 2, 2, C.cream);
  }

  drawPixelDragon(g, rig, t);

  // collection burst
  if (collected && dt >= 0 && dt < 0.85) {
    const pp = low(PIX.pearl);
    const u = dt / 0.85;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU + .2;
      const r0 = 4 + u * 12, r1 = 8 + u * 22;
      pxLine(g, pp.x + Math.cos(a) * r0, pp.y + Math.sin(a) * r0,
        pp.x + Math.cos(a) * r1, pp.y + Math.sin(a) * r1,
        i % 3 === 0 ? C.white : i % 3 === 1 ? C.gold : C.ltcyan, u > .55 ? 1 : 2);
    }
  }
  // foreground water shimmer
  for (let i = 0; i < 8; i++) {
    const y = 177 - (i % 3) * 3;
    const x = mod(i * 83 + tq * (5 + i), 340) - 16;
    pxRect(g, x, y, 2, 1, i % 2 ? C.cyan : C.cream);
  }
  // game bezel
  pxRect(g, 0, 0, 320, 1, C.ink);
  pxRect(g, 0, 179, 320, 1, C.ink);
  pxRect(g, 0, 0, 1, 180, C.ink);
  pxRect(g, 319, 0, 1, 180, C.ink);
}

/* ---------- the pixel dragon itself ----------------------------------- */
function pxLeg(g, leg, far) {
  const C = PIXCOL;
  const pts = lowLegPts(leg);
  const outline = C.ink;
  const main = far ? C.dgreen : C.green;
  const w = leg.width.map(x => x / 5);
  // outlined limb segments
  pxStroke(g, [pts.s, pts.e], outline, w[0] + 2, w[1] + 2);
  pxStroke(g, [pts.e, pts.w], outline, w[1] + 2, w[2] + 2);
  pxStroke(g, [pts.w, pts.p], outline, w[2] + 2, w[3] + 2);
  pxStroke(g, [pts.s, pts.e], main, w[0], w[1]);
  pxStroke(g, [pts.e, pts.w], main, w[1], w[2]);
  pxStroke(g, [pts.w, pts.p], main, w[2], w[3]);
  // elbow scale pixel and claws
  pxRect(g, pts.e.x - 1, pts.e.y - 1, 2, 2, far ? C.navy : C.ltcyan);
  for (const c of pts.claws) {
    pxStroke(g, c, C.ink, 3, 2);
    pxStroke(g, c, far ? C.stone : C.cream, 2, 1);
    pxRect(g, Math.round(c[2].x), Math.round(c[2].y), 1, 1, C.white);
  }
}

function pxHead(g, rig, t) {
  const C = PIXCOL;
  const hp = (x, y) => lowHead(rig, x, y);
  // far antler
  for (const b of rig.antlersFar) {
    const pts = b.pts.map(q => hp(q.x, q.y));
    pxStroke(g, pts, C.ink, b.w / 5 + 1.6, b.w / 5 * .6 + 1.2);
    pxStroke(g, pts, C.cream, b.w / 5, b.w / 5 * .45);
  }
  // beard
  for (const b of rig.beard) {
    const pts = b.map(q => hp(q.x, q.y));
    pxStroke(g, pts, C.ink, 3, 2);
    pxStroke(g, pts, C.orange, 2, 1);
  }
  // oxblood mouth interior
  const mouthPts = HEAD_GEOM.mouth.map(([x, y]) => hp(x, y));
  pxPoly(g, mouthPts, C.ink);
  // lower jaw
  const lowerPts = HEAD_GEOM.lower.map(([x, y]) => hp(x, y));
  pxStroke(g, lowerPts.concat([lowerPts[0]]), C.ink, 3, 3);
  pxPoly(g, lowerPts, C.cream);
  // lower jaw shading
  pxPoly(g, [hp(92, 16), hp(124, 25), hp(160, 31), hp(130, 30), hp(96, 25)], C.stone);
  // upper head
  const upperPts = HEAD_GEOM.upper.map(([x, y]) => hp(x, y));
  pxStroke(g, upperPts.concat([upperPts[0]]), C.ink, 3.5, 3.5);
  pxPoly(g, upperPts, C.green);
  // darker back of skull
  pxPoly(g, [
    hp(-24, -33), hp(4, -45), hp(31, -57), hp(55, -63), hp(75, -58), hp(58, -44),
    hp(28, -39), hp(4, -29)
  ], C.dgreen);
  // ear
  const earPts = HEAD_GEOM.ear.map(e => hp(e.x, e.y));
  pxPoly(g, earPts, C.dgreen);
  pxStroke(g, earPts.concat([earPts[0]]), C.ink, 2, 2);
  // upper fangs
  for (const f of HEAD_GEOM.fangsUpper) {
    pxPoly(g, [
      hp(f.x - f.w / 2, f.y), hp(f.x + f.w / 2, f.y - 1), hp(f.x + .5, f.y + f.h)
    ], C.white);
  }
  for (const f of HEAD_GEOM.fangsLower) {
    pxPoly(g, [
      hp(f.x - f.w / 2, f.y), hp(f.x + f.w / 2, f.y - 2), hp(f.x + .5, f.y - f.h)
    ], C.white);
  }
  // eye
  const eye = hp(HEAD_GEOM.eye.x, HEAD_GEOM.eye.y);
  pxRect(g, eye.x - 3, eye.y - 2, 6, 4, C.ink);
  pxRect(g, eye.x - 2, eye.y - 2, 4, 3, C.white);
  pxRect(g, eye.x + 1, eye.y - 1, 2, 2, C.ink);
  pxRect(g, eye.x - 2, eye.y - 2, 1, 1, C.gold);
  // brow and cheek
  pxLine(g, hp(31, -45).x, hp(31, -45).y, hp(58, -53).x, hp(58, -53).y, C.gold, 2);
  pxLine(g, hp(36, -13).x, hp(36, -13).y, hp(79, -18).x, hp(79, -18).y, C.cream, 1);
  // nose
  const nose = hp(HEAD_GEOM.nose.x, HEAD_GEOM.nose.y);
  pxDisc(g, nose.x, nose.y, 2.2, C.cream);
  pxRect(g, nose.x - 1, nose.y - 1, 2, 1, C.ink);
  // forehead crest
  pxPoly(g, [
    hp(27, -58), hp(18, -82), hp(35, -72), hp(39, -92), hp(52, -69), hp(66, -80), hp(62, -62)
  ], C.orange);
  // near antlers
  for (const b of rig.antlers) {
    const pts = b.pts.map(q => hp(q.x, q.y));
    pxStroke(g, pts, C.ink, b.w / 5 + 1.8, b.w / 5 * .65 + 1.4);
    pxStroke(g, pts, C.cream, b.w / 5, b.w / 5 * .5);
    pxStroke(g, pts, C.white, Math.max(1, b.w / 5 * .38), Math.max(1, b.w / 5 * .25));
  }
  // long barbels: cream with a dark one-pixel border, a gold spark at the tip
  for (let wi = 0; wi < rig.whiskers.length; wi++) {
    const w = rig.whiskers[wi];
    const pts = w.pts.map(q => hp(q.x, q.y));
    pxStroke(g, pts, C.ink, wi === 0 ? 3.4 : 3.0, 2.2);
    pxStroke(g, pts, wi === 0 ? C.cream : C.white, wi === 0 ? 2.0 : 1.8, 1);
    const tip = pts[pts.length - 1];
    pxRect(g, Math.round(tip.x) - 1, Math.round(tip.y) - 1, 2, 2, C.gold);
  }
}

function drawPixelDragon(g, rig, t) {
  const C = PIXCOL;
  // far legs
  for (const leg of rig.legs) if (leg.back) pxLeg(g, leg, true);
  // tail
  for (const tuft of rig.tail) {
    const pts = tuft.pts.map(low);
    pxStroke(g, pts, C.ink, 3, 2);
    pxStroke(g, pts, tuft.k % 2 ? C.gold : C.orange, 2, 1);
    const tip = pts[pts.length - 1];
    pxRect(g, Math.round(tip.x), Math.round(tip.y), 1, 1, C.white);
  }
  // dorsal spines
  for (const s of rig.spines) {
    const a = low(s.a), b = low(s.b), tip = low(s.tip);
    pxPoly(g, [a, tip, b], C.ink);
    pxPoly(g, [
      { x: a.x + 1, y: a.y - 1 }, { x: tip.x, y: tip.y + 1 }, { x: b.x - 1, y: b.y - 1 }
    ], C.orange);
  }
  // flowing mane
  for (const tuft of rig.mane) {
    const rootA = low(tuft.rootA), rootB = low(tuft.rootB), tip = low(tuft.tip);
    const c1 = low(tuft.ctrl1), c2 = low(tuft.ctrl2);
    const mid = { x: (rootA.x + rootB.x) / 2, y: (rootA.y + rootB.y) / 2 };
    pxStroke(g, [rootA, c1, tip], C.ink, 4, 3);
    pxStroke(g, [rootA, c1, tip], C.orange, 3, 1);
    pxStroke(g, [rootB, c2, tip], C.ink, 3, 2);
    pxStroke(g, [rootB, c2, tip], C.red, 2, 1);
    // gold wisp at the tip
    pxRect(g, Math.round(tip.x), Math.round(tip.y), 2, 1, C.gold);
  }
  // body silhouette: outline discs first, then green discs
  for (let j = 1; j < NSP; j++) {
    const n = rig.nodes[j];
    pxDisc(g, n.x / 5, n.y / 5, n.r / 5 + 1.25, C.ink);
  }
  for (let j = 1; j < NSP; j++) {
    const n = rig.nodes[j];
    pxDisc(g, n.x / 5, n.y / 5, n.r / 5, C.green);
  }
  // darker dorsal patches and bright scale pixels
  for (let j = 4; j < NSP - 3; j += 3) {
    const n = rig.nodes[j];
    const dn = { x: n.ux / 5, y: n.uy / 5 };
    pxDisc(g, n.x / 5 + dn.x * n.r / 5 * .45, n.y / 5 + dn.y * n.r / 5 * .45, n.r / 5 * .34, C.dgreen);
    if (j % 2 === 0) {
      pxRect(g, Math.round(n.x / 5 - dn.x * n.r / 5 * .55), Math.round(n.y / 5 - dn.y * n.r / 5 * .55), 2, 1, C.ltcyan);
    }
  }
  // cream belly stripe
  const belly = [];
  for (let j = 2; j < NSP - 1; j++) {
    const n = rig.nodes[j];
    belly.push({ x: n.x / 5 - n.ux / 5 * n.r / 5 * .72, y: n.y / 5 - n.uy / 5 * n.r / 5 * .72 });
  }
  pxStroke(g, belly, C.ink, 5, 3);
  pxStroke(g, belly, C.cream, 3, 2);
  // belly plates
  for (let j = 5; j < NSP - 4; j += 4) {
    const n = rig.nodes[j];
    const bx = n.x / 5 - n.ux / 5 * n.r / 5 * .85;
    const by = n.y / 5 - n.uy / 5 * n.r / 5 * .85;
    pxLine(g, bx - n.tx / 5 * 2, by - n.ty / 5 * 2, bx + n.tx / 5 * 2, by + n.ty / 5 * 2, C.stone, 1);
  }
  // near legs
  for (const leg of rig.legs) if (!leg.back) pxLeg(g, leg, false);
  // head
  pxHead(g, rig, t);
}

/* ---------- game HUD and 1UP ------------------------------------------ */
function drawPixelHUD(g, t, lt, collected, dt) {
  const C = PIXCOL;
  // top status bar
  pxRect(g, 0, 0, 320, 24, C.ink);
  pxRect(g, 0, 23, 320, 1, C.blue);
  pxRect(g, 0, 22, 320, 1, C.navy);
  // score
  pxText(g, 'SCORE', 6, 3, C.ltcyan, 1);
  pxText(g, collected ? '001000' : '000000', 42, 3, dt >= 0 && dt < .3 ? C.gold : C.white, 1);
  // game title
  pxText(g, 'LOONG', 140, 3, C.gold, 1);
  // world
  pxText(g, 'WORLD', 250, 3, C.ltcyan, 1);
  pxText(g, '6-6', 286, 3, C.white, 1);
  // pearl count
  pxText(g, 'PEARL', 6, 13, C.ltcyan, 1);
  pxText(g, collected ? '1/1' : '0/1', 42, 13, collected ? C.gold : C.white, 1);
  // lives
  pxText(g, 'LIVES', 78, 13, C.ltcyan, 1);
  const lives = collected ? 4 : 3;
  for (let i = 0; i < lives; i++) pxHeart(g, 112 + i * 6, 13);
  // time
  pxText(g, 'TIME', 250, 13, C.ltcyan, 1);
  const sec = 300 - clamp(Math.floor(lt), 0, 300);
  pxText(g, String(sec).padStart(3, '0'), 280, 13, C.white, 1);
  // one-up flash
  if (collected && dt >= 0 && dt < 1.25) {
    const blink = Math.floor(dt * 12) % 2 === 0;
    const cx = 160 - Math.round(pxTextW('1UP!', 2) / 2);
    pxText(g, '1UP!', cx, 36, C.ink, 2, null);
    pxText(g, '1UP!', cx - 1, 35, blink ? C.gold : C.white, 2, null);
    // underline stars
    for (let i = 0; i < 5; i++) pxRect(g, cx - 6 + i * 12, 51, 3, 1, blink ? C.cream : C.gold);
  }
}

function drawPixel(g, rig, t, lt) {
  if (!PIX.bg) preparePixel();
  const lowCtx = PIX.lctx;
  const collected = t >= PIX.collectTime - 0.0001;
  const dt = t - PIX.collectTime;
  lowCtx.setTransform(1, 0, 0, 1, 0, 0);
  lowCtx.globalCompositeOperation = 'source-over';
  lowCtx.imageSmoothingEnabled = false;
  lowCtx.clearRect(0, 0, PIX.LW, PIX.LH);
  drawPixelScene(lowCtx, rig, t, lt, collected, dt);
  drawPixelHUD(lowCtx, t, lt, collected, dt);
  // finish with a one-pixel black frame so the 8-bit screen feels boxed
  pxRect(lowCtx, 0, 0, 1, 180, PIXCOL.ink);
  pxRect(lowCtx, 319, 0, 1, 180, PIXCOL.ink);
  pxRect(lowCtx, 0, 179, 320, 1, PIXCOL.ink);
  g.save();
  g.imageSmoothingEnabled = false;
  g.drawImage(PIX.low, 0, 0, W, H);
  g.restore();
}

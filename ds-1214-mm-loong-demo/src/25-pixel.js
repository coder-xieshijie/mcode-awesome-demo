/* ==========================================================================
   陆 · 8-bit 像素游戏 — 320×180 integer pixels, limited palette, HUD,
   pearl collect + 1UP moment
   ========================================================================== */
const PXW = 320, PXH = 180, PXS = 4; /* 1 game pixel = 4 logical px */
const PX = {
  night: '#090b1c', indigo: '#141b45', royal: '#24347e', blue: '#3f5fd6',
  far: '#3b2c7e', mid: '#241c5e', near: '#131238',
  purple: '#6d43b8', plum: '#93449b', haze: '#c75588', coral: '#ee6a6a',
  orange: '#ffb14a', gold: '#ffd24a', amber: '#ff8a3a', red: '#e8453c',
  pink: '#ff5d9e', teal: '#1fc8b0', green: '#2f9e5b', lime: '#7fe26a',
  white: '#fff3d6', grey: '#9aa7c7'
};
let PX_CANVAS = null, PX_CTX = null;

/* ---------- 5×7 bitmap font (hand-written, only the glyphs the film uses) ---------- */
const PX_FONT = {
  '0': ['01110','10001','10011','10101','11001','10001','01110'],
  '1': ['00100','01100','00100','00100','00100','00100','01110'],
  '2': ['01110','10001','00001','00010','00100','01000','11111'],
  '3': ['11110','00001','00001','01110','00001','00001','11110'],
  '4': ['00010','00110','01010','10010','11111','00010','00010'],
  '5': ['11111','10000','11110','00001','00001','10001','01110'],
  '6': ['00110','01000','10000','11110','10001','10001','01110'],
  '7': ['11111','00001','00010','00100','01000','01000','01000'],
  '8': ['01110','10001','10001','01110','10001','10001','01110'],
  '9': ['01110','10001','10001','01111','00001','00010','01100'],
  'A': ['01110','10001','10001','11111','10001','10001','10001'],
  'B': ['11110','10001','10001','11110','10001','10001','11110'],
  'C': ['01110','10001','10000','10000','10000','10001','01110'],
  'D': ['11110','10001','10001','10001','10001','10001','11110'],
  'E': ['11111','10000','10000','11110','10000','10000','11111'],
  'F': ['11111','10000','10000','11110','10000','10000','10000'],
  'G': ['01110','10001','10000','10111','10001','10001','01111'],
  'H': ['10001','10001','10001','11111','10001','10001','10001'],
  'I': ['01110','00100','00100','00100','00100','00100','01110'],
  'J': ['00111','00010','00010','00010','00010','10010','01100'],
  'K': ['10001','10010','10100','11000','10100','10010','10001'],
  'L': ['10000','10000','10000','10000','10000','10000','11111'],
  'M': ['10001','11011','10101','10101','10001','10001','10001'],
  'N': ['10001','11001','10101','10011','10001','10001','10001'],
  'O': ['01110','10001','10001','10001','10001','10001','01110'],
  'P': ['11110','10001','10001','11110','10000','10000','10000'],
  'Q': ['01110','10001','10001','10001','10101','10010','01101'],
  'R': ['11110','10001','10001','11110','10100','10010','10001'],
  'S': ['01111','10000','10000','01110','00001','00001','11110'],
  'T': ['11111','00100','00100','00100','00100','00100','00100'],
  'U': ['10001','10001','10001','10001','10001','10001','01110'],
  'V': ['10001','10001','10001','10001','10001','01010','00100'],
  'W': ['10001','10001','10001','10101','10101','11011','10001'],
  'X': ['10001','10001','01010','00100','01010','10001','10001'],
  'Y': ['10001','10001','01010','00100','00100','00100','00100'],
  'Z': ['11111','00001','00010','00100','01000','10000','11111'],
  ':': ['00000','00100','00100','00000','00100','00100','00000'],
  '-': ['00000','00000','00000','11111','00000','00000','00000'],
  '.': ['00000','00000','00000','00000','00000','00110','00110'],
  '!': ['00100','00100','00100','00100','00100','00000','00100'],
  '/': ['00001','00010','00010','00100','01000','01000','10000'],
  '+': ['00000','00100','00100','11111','00100','00100','00000'],
  '×': ['00000','10001','01010','00100','01010','10001','00000']
};
function pxTextW(text, scale) { scale = scale || 1; return Array.from(text).length * 6 * scale - scale; }
function pxText(c, text, x, y, col, scale, shadowCol) {
  scale = scale || 1; x = Math.round(x); y = Math.round(y);
  const s = String(text).toUpperCase();
  if (shadowCol) pxText(c, s, x + scale, y + scale, shadowCol, scale);
  c.fillStyle = col;
  let cx = x;
  for (const ch of Array.from(s)) {
    const g = PX_FONT[ch];
    if (g) for (let r = 0; r < 7; r++) { const row = g[r]; for (let k = 0; k < 5; k++) if (row.charAt(k) === '1') c.fillRect(cx + k * scale, y + r * scale, scale, scale); }
    cx += 6 * scale;
  }
}
const PX_CN_CACHE = {};
function pxCN(c, text, x, y, size, col, shadowCol) {
  const key = text + '|' + size;
  let bmp = PX_CN_CACHE[key];
  if (!bmp) {
    const tc = document.createElement('canvas'); tc.width = 120; tc.height = size + 6;
    const tg = tc.getContext('2d');
    tg.font = '700 ' + size + 'px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';
    tg.textBaseline = 'top'; tg.fillStyle = '#fff';
    let cx = 0;
    for (const ch of Array.from(text)) { tg.fillText(ch, cx, 1); cx += size + 1; }
    const im = tg.getImageData(0, 0, tc.width, tc.height).data, pts = [];
    let maxX = 0;
    for (let yy = 0; yy < tc.height; yy++) for (let xx = 0; xx < tc.width; xx++) {
      if (im[(yy * tc.width + xx) * 4 + 3] > 110) { pts.push([xx, yy]); if (xx > maxX) maxX = xx; }
    }
    bmp = { pts, w: maxX + 1, h: tc.height }; PX_CN_CACHE[key] = bmp;
  }
  if (shadowCol) { c.fillStyle = shadowCol; for (const p of bmp.pts) c.fillRect(Math.round(x) + p[0] + 1, Math.round(y) + p[1] + 1, 1, 1); }
  c.fillStyle = col; for (const p of bmp.pts) c.fillRect(Math.round(x) + p[0], Math.round(y) + p[1], 1, 1);
  return bmp.w;
}

/* ---------- integer pixel primitives ---------- */
function pxDisc(c, x, y, r, col) {
  x = Math.round(x); y = Math.round(y); r = Math.round(r);
  if (r < 0) return;
  c.fillStyle = col;
  if (r === 0) { c.fillRect(x, y, 1, 1); return; }
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy) + .35);
    c.fillRect(x - dx, y + dy, dx * 2 + 1, 1);
  }
}
function pxLine(c, x0, y0, x1, y1, col, thick) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); thick = thick || 1;
  c.fillStyle = col;
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy, off = Math.floor((thick - 1) / 2);
  for (let guard = 0; guard < 2000; guard++) {
    c.fillRect(x0 - off, y0 - off, thick, thick);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 < dx) { err += dx; y0 += sy; }
  }
}
function pxPoly(c, pts, fill, outline) {
  if (!pts || pts.length < 3) return;
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  for (const p of pts) { if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0]; if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
  const pad = outline ? 1 : 0;
  const bx0 = clamp(Math.floor(minX) - pad, 0, PXW - 1), bx1 = clamp(Math.ceil(maxX) + pad, 0, PXW - 1);
  const by0 = clamp(Math.floor(minY) - pad, 0, PXH - 1), by1 = clamp(Math.ceil(maxY) + pad, 0, PXH - 1);
  const bw = bx1 - bx0 + 1, bh = by1 - by0 + 1;
  if (bw <= 0 || bh <= 0) return;
  const mask = new Uint8Array(bw * bh);
  const n = pts.length;
  for (let py = by0; py <= by1; py++) {
    const yc = py + .5, xs = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort((u, v) => u - v);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      let xa = Math.ceil(xs[k] - .5), xb = Math.floor(xs[k + 1] - .5);
      if (xb < bx0 || xa > bx1) continue;
      xa = Math.max(bx0, xa); xb = Math.min(bx1, xb);
      if (xa <= xb) { const row = (py - by0) * bw; for (let x = xa; x <= xb; x++) mask[row + x - bx0] = 1; }
    }
  }
  if (outline) {
    c.fillStyle = outline;
    for (let yy = 0; yy < bh; yy++) for (let xx = 0; xx < bw; xx++) {
      if (mask[yy * bw + xx]) continue;
      let hit = false;
      for (let ddy = -1; ddy <= 1 && !hit; ddy++) for (let ddx = -1; ddx <= 1; ddx++) {
        const nx = xx + ddx, ny = yy + ddy;
        if (nx >= 0 && nx < bw && ny >= 0 && ny < bh && mask[ny * bw + nx]) { hit = true; break; }
      }
      if (hit) c.fillRect(bx0 + xx, by0 + yy, 1, 1);
    }
  }
  c.fillStyle = fill;
  for (let yy = 0; yy < bh; yy++) {
    const row = yy * bw; let run = -1;
    for (let xx = 0; xx <= bw; xx++) {
      const on = xx < bw && mask[row + xx];
      if (on && run < 0) run = xx;
      else if (!on && run >= 0) { c.fillRect(bx0 + run, by0 + yy, xx - run, 1); run = -1; }
    }
  }
}
function pxPolyline(c, pts, col, thick) { for (let i = 1; i < pts.length; i++) pxLine(c, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, thick || 1); }
function toPx(p) { return [p.x / PXS, p.y / PXS]; }
function pxRibbon(c, pts, widths, fill, outline, extra) {
  if (!pts || pts.length < 2) return;
  const poly = ribbonPoly(pts, widths, extra || 0).map(toPx);
  pxPoly(c, poly, fill, outline);
}

/* ---------- init ---------- */
let PX_PEARL = { x: 60, y: 80 };
function initPixel() {
  PX_CANVAS = document.createElement('canvas'); PX_CANVAS.width = PXW; PX_CANVAS.height = PXH;
  PX_CTX = PX_CANVAS.getContext('2d'); PX_CTX.imageSmoothingEnabled = false;
  /* the pearl is placed exactly where the dragon's head will be at COLLECT_T */
  const p = PATH.at(COLLECT_T * SPEED + PHASE0 + 16);
  PX_PEARL = { x: Math.round(p.x / PXS), y: Math.round(p.y / PXS) };
}

/* ---------- background ---------- */
function pxBands(c) {
  const cols = [PX.night, PX.indigo, PX.purple, PX.plum, PX.haze, PX.coral, PX.orange];
  const bounds = [26, 44, 60, 74, 86, 96, 104];
  c.fillStyle = PX.night; c.fillRect(0, 0, PXW, PXH);
  /* solid core bands + 6px dithered transitions */
  let top = 0;
  for (let i = 0; i < bounds.length; i++) {
    const b = bounds[i];
    if (i > 0) {
      c.fillStyle = cols[i - 1]; c.fillRect(0, top, PXW, 6);
      c.fillStyle = cols[i];
      for (let yy = top; yy < top + 6; yy++) {
        const thr = (yy - top + 1) / 7;
        for (let xx = (yy & 1); xx < PXW; xx += 2) {
          /* ordered dither: more new-colour pixels toward the bottom */
          const pat = ((xx >> 1) + ((yy - top) % 3)) % 3;
          if ((yy - top) / 6 > pat / 3 || thr > .8) c.fillRect(xx, yy, 1, 1);
        }
      }
      c.fillStyle = cols[i]; c.fillRect(0, top + 6, PXW, b - top - 6);
    } else {
      c.fillStyle = cols[0]; c.fillRect(0, top, PXW, b);
    }
    top = b;
  }
  c.fillStyle = PX.orange; c.fillRect(0, top, PXW, 110 - top);
}
function pxCloud(c, x, y, w, body, hi) {
  c.fillStyle = body;
  c.fillRect(x + 8, y, w - 16, 3); c.fillRect(x + 3, y + 3, w - 6, 3); c.fillRect(x, y + 6, w, 2);
  c.fillStyle = hi; c.fillRect(x + 10, y, Math.floor(w * .35), 1); c.fillRect(x + 5, y + 3, 6, 1);
}
function pxMountain(c, t, speed, baseY, amp, col, seed, litCol) {
  c.fillStyle = col;
  for (let x = 0; x < PXW; x++) {
    const wx = x + t * speed + seed * 91;
    const a = Math.sin(wx * .034 + seed) * .55 + Math.cos(wx * .071 + seed * 2.3) * .3 + Math.sin(wx * .015 + seed * .7) * .55;
    const pk = Math.pow(Math.abs(Math.sin(wx * .021 + seed * 1.7)), 1.6);
    let yy = baseY - Math.round((pk * .85 + (a + 1.4) / 2.8 * .65) * amp / 3) * 3;
    c.fillRect(x, yy, 1, 150 - yy);
    if (litCol && yy < baseY - amp * .62) { c.fillStyle = litCol; c.fillRect(x, yy, 1, 1); c.fillStyle = col; }
  }
}
function pxPagoda(c, cx, baseY, tiers, col, lit) {
  for (let i = 0; i < tiers; i++) {
    const y = baseY - i * 9, w = 15 - i * 2;
    c.fillStyle = col; c.fillRect(cx - Math.floor(w / 2), y - 6, w, 7);
    c.fillStyle = col;
    c.fillRect(cx - Math.floor(w / 2) - 3, y - 7, w + 6, 2); c.fillRect(cx - Math.floor(w / 2) - 1, y - 9, w + 2, 2);
    c.fillStyle = lit; if (i % 2 === 0) c.fillRect(cx - 1, y - 4, 2, 3); else { c.fillRect(cx - 3, y - 4, 2, 2); c.fillRect(cx + 2, y - 4, 2, 2); }
  }
  c.fillStyle = col; c.fillRect(cx, baseY - tiers * 9 - 14, 1, 8);
}
function pxGround(c, t) {
  c.fillStyle = PX.near; c.fillRect(0, 132, PXW, 18);
  /* lit temple roofs & village strip along the shore */
  const rnd = mulberry32(333);
  for (let x = -8; x < PXW + 8; x += 25 + Math.floor(rnd() * 15)) {
    const w = 14 + Math.floor(rnd() * 8), h = 7 + Math.floor(rnd() * 7), y = 132 - h;
    c.fillStyle = PX.near; c.fillRect(x, y, w, h + 8);
    c.fillRect(x - 2, y - 1, w + 4, 2); c.fillRect(x + 2, y - 3, w - 4, 2); c.fillRect(x + Math.floor(w / 2) - 2, y - 4, 4, 1);
    /* roof tile highlight */
    c.fillStyle = PX.mid; c.fillRect(x - 1, y - 1, w + 2, 1);
    const lit = rnd();
    if (lit > .2) { c.fillStyle = lit > .65 ? PX.gold : PX.teal; c.fillRect(x + 3, y + 3, 2, 2); }
    if (lit > .5) { c.fillStyle = rnd() > .5 ? PX.orange : PX.pink; c.fillRect(x + w - 6, y + 4, 2, 2); }
    if (lit > .82) { c.fillStyle = PX.gold; c.fillRect(x + Math.floor(w / 2) - 1, y + 1, 1, 2); }
  }
  /* pine silhouettes on the ridge */
  for (let i = 0; i < 9; i++) {
    const x = 20 + Math.floor(hash1(i * 5.1 + 4) * (PXW - 40)), base = 132, h = 8 + Math.floor(hash1(i * 2.3) * 6);
    c.fillStyle = PX.night; c.fillRect(x, base - 2, 1, 3);
    for (let k = 0; k < 3; k++) { const w = (5 - k * 1.4) | 0, yy = base - 3 - k * Math.floor(h / 3); c.fillRect(x - w, yy, w * 2 + 1, 2); }
    c.fillStyle = PX.green; c.fillRect(x - 1, base - 3 - Math.floor(h * .55), 2, 1);
  }
  pxPagoda(c, 58, 132, 4, PX.near, PX.gold);
  pxPagoda(c, 286, 132, 3, PX.near, PX.teal);

  /* shore kerb */
  c.fillStyle = PX.night; c.fillRect(0, 149, PXW, 3);
  c.fillStyle = PX.teal; c.fillRect(0, 149, PXW, 1);
  for (let x = 3; x < PXW; x += 13) { c.fillStyle = (x / 13 | 0) % 3 === 0 ? PX.gold : PX.indigo; c.fillRect(x, 150, 2, 1); }
  /* pixel lake: layered dark bands + drifting glints */
  c.fillStyle = PX.night; c.fillRect(0, 152, PXW, 28);
  c.fillStyle = PX.indigo; c.fillRect(0, 152, PXW, 4);
  c.fillStyle = PX.near; c.fillRect(0, 156, PXW, 4);
  c.fillStyle = PX.indigo; c.fillRect(0, 160, PXW, 3);
  c.fillStyle = PX.near; c.fillRect(0, 163, PXW, 4);
  c.fillStyle = PX.indigo; c.fillRect(0, 168, PXW, 2);
  /* sunset streak reflections in the middle of the lake */
  for (let i = 0; i < 32; i++) {
    const h1 = hash1(i * 3.9 + 1), h2 = hash1(i * 6.7 + 4), h3 = hash1(i * 2.3 + 7);
    const y = 153 + Math.floor(h2 * 22);
    const w = 4 + Math.floor(h3 * 16), x = mod(Math.floor(h1 * (PXW + 40) + t * (3 + (i % 4) * 1.6)), PXW + 40) - 20;
    const pal = y < 158 ? [PX.royal, PX.purple, PX.blue] : y < 165 ? [PX.purple, PX.haze, PX.teal] : [PX.haze, PX.coral, PX.grey];
    c.fillStyle = pal[i % 3]; c.fillRect(x, y, w, 1);
    if (h3 > .72) c.fillRect(x + 2, y + 1, Math.max(2, w - 5), 1);
  }
  /* a few bright glints + ripples */
  for (let i = 0; i < 7; i++) {
    const x = mod(Math.floor(hash1(i * 5.3 + 2) * PXW + t * (6 + i)), PXW + 12) - 6, y = 155 + i * 3;
    c.fillStyle = i % 2 ? PX.gold : PX.white; c.fillRect(x, y, 3, 1);
  }
  /* foreground reeds at the two lower corners */
  c.fillStyle = PX.night;
  for (let i = 0; i < 16; i++) {
    const left = i < 8, x = left ? 5 + i * 4 : PXW - 8 - (i - 8) * 4, h = 8 + Math.floor(hash1(i * 2.2 + 9) * 13);
    c.fillRect(x, 176 - h, 1, h);
    c.fillStyle = i % 3 === 0 ? PX.teal : PX.green; c.fillRect(x, 176 - h, 1, 2); c.fillStyle = PX.night;
  }
  /* tiny fireflies over the water */
  for (let i = 0; i < 6; i++) {
    const x = Math.floor(mod(hash1(i * 4.1 + 3) * PXW + t * (4 + i), PXW + 10)) - 5, y = 140 + Math.floor(hash1(i * 1.7) * 9 + Math.sin(t * 1.8 + i) * 2);
    c.fillStyle = i % 2 ? PX.lime : PX.gold; c.fillRect(x, y, 1, 1);
  }
}

/* ---------- pixel dragon pieces ---------- */
function pxBeam(c, beam, gap) {
  pxRibbon(c, beam.map(p => ({ x: p.x, y: p.y })), beam.map(p => p.w), PX.white, PX.night, 1.2);
  for (let i = 1; i < beam.length - 1; i++) {
    const px = Math.round(beam[i].x / PXS), py = Math.round(beam[i].y / PXS);
    c.fillStyle = PX.gold; c.fillRect(px - 1, py, 2, 2);
  }
}
function pxLeg(c, leg) {
  const sc = leg.sc;
  pxRibbon(c, leg.upper, leg.upperW.map(w => w * .92), leg.near ? PX.green : PX.teal, PX.night, 2.2);
  pxRibbon(c, leg.lower, leg.lowerW.map(w => w * .92), leg.near ? PX.green : PX.teal, PX.night, 2.2);
  /* elbow & wrist joints */
  const ex = Math.round(leg.elbow.x / PXS), ey = Math.round(leg.elbow.y / PXS), wx = Math.round(leg.wrist.x / PXS), wy = Math.round(leg.wrist.y / PXS);
  pxDisc(c, ex, ey, 3, PX.night); pxDisc(c, ex, ey, 2, PX.gold);
  pxDisc(c, wx, wy, 2, PX.night); pxDisc(c, wx, wy, 1, PX.white);
  /* spurs */
  leg.spur.forEach(sp => pxRibbon(c, sp.pts, sp.widths.map(w => w * .9), PX.amber, PX.night, 1.2));
  /* claws: white blades with dark outline */
  leg.claws.forEach((cl, i) => pxRibbon(c, cl, [6.8 * sc, 5.4 * sc, 3.1 * sc, 1.0], i % 2 ? PX.white : PX.gold, PX.night, 1.6));
}
function pxDragon(c, rig, t) {
  const nodes = rig.nodes;
  /* far limbs */
  rig.legs.filter(l => !l.near).forEach(l => pxLeg(c, l));
  /* far antlers */
  rig.antlerFar.forEach(b => pxBeam(c, b));
  /* tail flame locks */
  rig.tail.forEach((tl, k) => {
    const cols = [PX.amber, PX.red, PX.gold, PX.amber, PX.red];
    pxRibbon(c, tl.pts, tl.widths.map(w => w * 1.06 + 3), cols[k % 5], PX.night, 2.4);
    pxRibbon(c, tl.pts.slice(1, -1), tl.widths.slice(1, -1).map(w => w * .35), PX.gold, null, 0);
  });
  /* dorsal fins */
  rig.fins.forEach((f, i) => {
    const tri = [toPx(f.a), toPx(f.tip), toPx(f.b)];
    pxPoly(c, tri, i % 2 ? PX.amber : PX.gold, PX.night);
  });
  /* spine: dark outline discs, then green body, lime highlight, gold belly bands */
  for (let j = 0; j < NSP; j++) pxDisc(c, nodes[j].x / PXS, nodes[j].y / PXS, Math.round(nodes[j].r / PXS) + 1, PX.night);
  for (let j = 0; j < NSP - 1; j++) if (j >= 33) { const a = nodes[j], b = nodes[j + 1]; pxDisc(c, (a.x + b.x) / 2 / PXS, (a.y + b.y) / 2 / PXS, Math.round((a.r + b.r) / 2 / PXS) + 1, PX.night); }
  for (let j = 0; j < NSP; j++) { const r = Math.round(nodes[j].r / PXS); if (r >= 1) pxDisc(c, nodes[j].x / PXS, nodes[j].y / PXS, r, PX.green); }
  for (let j = 33; j < NSP - 1; j++) { const a = nodes[j], b = nodes[j + 1], r = Math.round((a.r + b.r) / 2 / PXS); if (r >= 1) pxDisc(c, (a.x + b.x) / 2 / PXS, (a.y + b.y) / 2 / PXS, r, PX.green); }
  /* highlights along the dorsal (+n) side */
  for (let j = 1; j < 44; j++) {
    const n = nodes[j], r = n.r / PXS; if (r < 2.6) continue;
    const hx = (n.x + n.nx * n.r * .44) / PXS, hy = (n.y + n.ny * n.r * .44) / PXS;
    pxDisc(c, hx, hy, Math.max(1, Math.floor(r * .42)), PX.lime);
  }
  /* belly plates: gold dashes on the -n side */
  for (let j = 4; j <= 42; j += 2) {
    const n = nodes[j], r = n.r;
    const bx = Math.round((n.x - n.nx * r * .58) / PXS), by = Math.round((n.y - n.ny * r * .58) / PXS);
    c.fillStyle = PX.gold; c.fillRect(bx - 1, by, 3, 1);
    if (r > 22) c.fillRect(bx, by + 1, 1, 1);
    /* scale notch */
    c.fillStyle = PX.teal; const sx = Math.round((n.x + n.tx * 4) / PXS), sy = Math.round((n.y + n.ty * 4) / PXS); c.fillRect(sx, sy, 1, 1);
  }
  /* mane locks */
  const maneCols = [PX.gold, PX.amber, PX.red, PX.gold, PX.amber, PX.red, PX.gold];
  rig.mane.forEach((lk, k) => {
    pxRibbon(c, lk.pts, lk.widths.map(w => w * 1.08 + 3), maneCols[k % 7], PX.night, 2.2);
    pxRibbon(c, lk.pts.slice(1, -2), lk.widths.slice(1, -2).map(w => w * .34), PX.white, null, 0);
  });
  /* near limbs */
  rig.legs.filter(l => l.near).forEach(l => pxLeg(c, l));
  /* beard + near antler */
  rig.beard.forEach((lk, k) => pxRibbon(c, lk.pts, lk.widths.map(w => w * 1.12 + 2.4), k === 1 ? PX.white : PX.gold, PX.night, 1.6));
  rig.antlerNear.forEach(b => pxBeam(c, b));

  /* head */
  const jaw = rig.head.jaw;
  const hp = (lx, ly) => { const q = headToWorld(rig, lx, ly); return [q.x / PXS, q.y / PXS]; };
  const jp = (lx, ly) => { const q = jawPt(lx, ly, jaw); return hp(q[0], q[1]); };
  /* dark mouth interior */
  const mouthPts = [[-4, 9], [20, 7], [46, 7], [70, 8.5], [93, 11]].map(p => hp(p[0], p[1]))
    .concat([[90, 14], [55, 20], [18, 18], [-8, 11]].map(p => jp(p[0], p[1])));
  pxPoly(c, mouthPts, PX.indigo, null);
  /* jaw */
  pxPoly(c, JAW_POLY.map(p => jp(p[0], p[1])), PX.green, PX.night);
  /* lower teeth */
  LOWER_TEETH.forEach(tt => {
    const a = jp(tt[0] - 3.8, tt[1] + 1.8), b = jp(tt[0] + .4, tt[1] - tt[2]), d = jp(tt[0] + 4.0, tt[1] + 1.8);
    pxPoly(c, [a, b, d], PX.white, null);
  });
  /* upper skull */
  const upPts = HEAD_UPPER_POLY.map(p => hp(p[0], p[1]));
  pxPoly(c, upPts, PX.green, PX.night);
  /* snout highlight ridge + cheek scales */
  pxPolyline(c, [[-24, -30], [-10, -38], [4, -40], [20, -39], [34, -34], [46, -28], [62, -27], [80, -24], [96, -20], [104, -11]].map(p => hp(p[0], p[1])), PX.lime, 1);
  [[-12, -4], [-2, -9], [8, -5], [1, -1], [-22, -10]].forEach(p => { const q = hp(p[0], p[1]); c.fillStyle = PX.teal; c.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1); });
  /* upper fangs */
  UPPER_TEETH.forEach(tt => {
    const a = hp(tt[0] - 3.9, tt[1] - 1), b = hp(tt[0] + .3, tt[1] + tt[2]), d = hp(tt[0] + 4.1, tt[1] - .6);
    pxPoly(c, [a, b, d], PX.white, PX.night);
  });
  /* eye: dark socket, white, red iris */
  const ep = hp(20.5, -23.3);
  pxDisc(c, ep[0], ep[1], 3, PX.night); pxDisc(c, ep[0], ep[1], 2, PX.white); pxDisc(c, ep[0] + .6, ep[1], 1, PX.red);
  /* brow line */
  pxPolyline(c, [hp(-4, -31), hp(8, -40), hp(26, -37), hp(44, -30)].map(p => p), PX.night, 1);
  /* nostril */
  const np = hp(91, -9); c.fillStyle = PX.night; c.fillRect(Math.round(np[0]), Math.round(np[1]), 2, 1);
  /* jaw gold seam */
  pxPolyline(c, [jp(12, 23), jp(36, 26), jp(62, 24), jp(80, 20)], PX.gold, 1);

  /* long whiskers: white with a dark offset and gold beads */
  rig.whiskers.forEach((wk, wi) => {
    const pxp = wk.pts.map(p => [Math.round(p.x / PXS), Math.round(p.y / PXS)]);
    pxPolyline(c, pxp.map(p => [p[0] + 1, p[1] + 1]), PX.night, 1);
    pxPolyline(c, pxp, wi ? PX.teal : PX.white, 1);
    for (let i = 4; i < pxp.length - 1; i += 6) { c.fillStyle = PX.gold; c.fillRect(pxp[i][0], pxp[i][1], 1, 1); }
  });
}

/* ---------- pearl, burst, HUD, whole scene ---------- */
function pxPearlIcon(c, x, y, big) {
  const r = big ? 4 : 2;
  pxDisc(c, x, y, r + 1, PX.night); pxDisc(c, x, y, r, PX.gold); pxDisc(c, x - 1, y - 1, Math.max(1, r - 1), PX.white);
  if (big) { pxDisc(c, x + 1, y + 1, 1, PX.amber); }
}
function drawPixelScene(c, tAbs, lt) {
  const t = tAbs, rig = buildRig(tAbs);
  const collected = t >= COLLECT_T, dt = t - COLLECT_T;
  /* backdrop */
  pxBands(c);
  /* twinkling stars */
  for (let i = 0; i < 36; i++) {
    const x = Math.floor(hash1(i * 3.1 + 2) * 316) + 2, y = 22 + Math.floor(hash1(i * 7.3 + 5) * 56);
    const tw = Math.floor(t * 3 + i) % 4;
    if (tw === 0) continue;
    c.fillStyle = i % 5 === 0 ? PX.gold : (tw === 1 ? PX.grey : PX.white);
    c.fillRect(x, y, tw === 2 ? 2 : 1, 1);
    if (i % 9 === 0 && tw !== 3) { c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); c.fillStyle = PX.white; c.fillRect(x, y, 1, 1); }
  }
  /* moon */
  pxDisc(c, 264, 46, 12, PX.indigo); pxDisc(c, 264, 46, 11, PX.white); pxDisc(c, 260, 43, 2, PX.grey); pxDisc(c, 267, 49, 2, PX.grey); pxDisc(c, 265, 40, 1, PX.grey); pxDisc(c, 259, 51, 1, PX.grey);
  c.fillStyle = PX.gold; c.fillRect(248, 34, 1, 1); c.fillRect(279, 54, 1, 1); c.fillRect(252, 57, 1, 1);
  /* drifting clouds */
  const clouds = [[30, 66, 46, PX.plum, PX.pink], [148, 52, 54, PX.purple, PX.haze], [238, 78, 40, PX.haze, PX.orange], [86, 88, 38, PX.plum, PX.gold]];
  clouds.forEach((cl, i) => { const span = PXW + 90; const x = mod(cl[0] + t * (4 + i * 1.5), span) - 60; pxCloud(c, Math.round(x), cl[1] + Math.round(Math.sin(t * .6 + i) * 1.5), cl[2], cl[3], cl[4]); });
  /* parallax mountains */
  pxMountain(c, t, 2.2, 112, 28, PX.far, 1.7, PX.haze);
  pxMountain(c, t, 5.5, 120, 22, PX.mid, 4.1, PX.pink);
  pxMountain(c, t, 10.0, 128, 15, PX.near, 7.9, null);
  /* distant birds (pixel V) */
  for (let i = 0; i < 2; i++) {
    const bx = Math.round(mod(t * (13 + i * 5) + 100 + i * 90, PXW + 30) - 15), by = 58 + i * 9 + Math.round(Math.sin(t * 2 + i) * 2);
    c.fillStyle = PX.white; c.fillRect(bx, by, 1, 1); c.fillRect(bx + 2, by, 1, 1); c.fillRect(bx + 1, by + 1, 1, 1); c.fillRect(bx - 1, by + 1, 1, 1); c.fillRect(bx + 3, by + 1, 1, 1);
  }
  /* village + ground */
  pxGround(c, t);

  /* pearl before collection, burst after */
  const pxp = PX_PEARL;
  if (!collected) {
    const bob = Math.round(Math.sin(t * 5.2) * 2);
    const py = pxp.y + bob;
    /* twinkle cross */
    const ph = Math.floor(t * 8) % 4;
    c.fillStyle = PX.gold; c.fillRect(pxp.x - 7, py, 2, 1); c.fillRect(pxp.x + 6, py, 2, 1); c.fillRect(pxp.x - 1, py - 7, 1, 2); c.fillRect(pxp.x, py + 6, 1, 2);
    if (ph === 0) { c.fillStyle = PX.white; c.fillRect(pxp.x - 9, py - 1, 1, 1); c.fillRect(pxp.x + 9, py + 1, 1, 1); }
    pxPearlIcon(c, pxp.x, py, true);
    c.fillStyle = PX.white; c.fillRect(pxp.x - 2, py - 2, 2, 2);
    /* tiny spinning stars around the pearl */
    for (let k = 0; k < 4; k++) {
      const a = t * 2.4 + k * TAU / 4, sx = Math.round(pxp.x + Math.cos(a) * 10), sy = Math.round(py + Math.sin(a) * 7);
      c.fillStyle = k % 2 ? PX.teal : PX.pink; c.fillRect(sx, sy, 1, 1);
    }
  }
  /* dragon! */
  pxDragon(c, rig, t);
  /* burst particles + popup on collection */
  if (dt >= 0 && dt < 2.0) {
    if (dt < 1.25) {
      const cols = [PX.gold, PX.white, PX.amber, PX.pink, PX.teal, PX.lime];
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * TAU + hash1(i * 3.7) * .6, sp = 34 + hash1(i * 5.1) * 46;
        const x = Math.round(pxp.x + Math.cos(a) * sp * dt), y = Math.round(pxp.y - 2 + Math.sin(a) * sp * dt + 78 * dt * dt);
        if (x < 3 || x > PXW - 4 || y < 21 || y > 174) continue;
        c.fillStyle = cols[i % 6]; const sz = dt < .55 ? 2 : 1; c.fillRect(x, y, sz, sz);
      }
    }
    c.save();
    c.font = '700 10px sans-serif';
    c.restore();
  }
  return { collected, dt, pxp };
}

function drawPixelHud(c, tAbs, info, lt) {
  const C = PX;
  /* HUD bar */
  c.fillStyle = C.night; c.fillRect(0, 0, PXW, 20);
  c.fillStyle = C.gold; c.fillRect(0, 19, PXW, 1);
  c.fillStyle = C.indigo; c.fillRect(0, 18, PXW, 1);
  for (let x = 0; x < PXW; x += 4) { c.fillStyle = x % 8 === 0 ? C.gold : C.teal; c.fillRect(x + 1, 17, x % 8 === 0 ? 2 : 1, 1); }
  const score = info.collected ? '0001000' : '0000000';
  const flash = info.collected && info.dt >= 0 && info.dt < .55 && Math.floor(info.dt * 12) % 2 === 0;
  pxText(c, 'SCORE', 8, 6, C.grey, 1);
  pxText(c, score, 43, 6, flash ? C.white : C.gold, 1);
  /* pearl counter */
  pxPearlIcon(c, 96, 10, false);
  pxText(c, info.collected ? '1/1' : '0/1', 103, 6, info.collected ? C.gold : C.white, 1);
  /* stage title, centre */
  pxText(c, 'STAGE 6-6', 133, 6, C.teal, 1);
  /* extra life indicator, right */
  /* tiny life pip (little dragon crest 7x7) */
  c.fillStyle = C.gold; c.fillRect(268, 9, 8, 5); c.fillRect(270, 7, 4, 2); c.fillRect(267, 8, 1, 2); c.fillRect(276, 8, 1, 2); c.fillStyle = C.orange; c.fillRect(273, 11, 3, 1); c.fillStyle = C.night; c.fillRect(270, 10, 1, 2); c.fillRect(273, 10, 1, 2); c.fillStyle = C.red; c.fillRect(277, 6, 2, 2); c.fillStyle = C.white; c.fillRect(270, 10, 1, 1);
  pxText(c, info.collected ? '×04' : '×03', 281, 6, info.collected ? C.gold : C.white, 1);
  /* caption dialogue box */
  if (lt > .06 && lt < 2.6) {
    const bx = 6, by = 23, bw = 112, bh = 29;
    c.fillStyle = C.night; c.fillRect(bx, by, bw, bh);
    c.fillStyle = C.gold; c.fillRect(bx, by, bw, 1); c.fillRect(bx, by + bh - 1, bw, 1); c.fillRect(bx, by, 1, bh); c.fillRect(bx + bw - 1, by, 1, bh);
    c.fillStyle = C.night; c.fillRect(bx, by, 2, 2); c.fillRect(bx + bw - 2, by, 2, 2); c.fillRect(bx, by + bh - 2, 2, 2); c.fillRect(bx + bw - 2, by + bh - 2, 2, 2);
    c.fillStyle = C.teal; c.fillRect(bx + 4, by + 4, 2, 2); c.fillRect(bx + 8, by + 6, 2, 2); c.fillRect(bx + 12, by + 4, 2, 2);
    pxCN(c, '陆·像素龙珠', bx + 17, by + 1, 14, C.gold, C.indigo);
    pxText(c, 'COLLECT THE PEARL', bx + 5, by + 19, C.white, 1);
  }
  /* 1UP popup */
  if (info.collected && info.dt >= 0 && info.dt < 1.8) {
    const tx = clamp(info.pxp.x - 24, 8, PXW - 60), ty = clamp(info.pxp.y - 26, 26, 140);
    if (info.dt < 1.5) {
      const bl = Math.floor(info.dt * 11) % 2 === 0;
      pxText(c, '1UP!', tx, ty, bl ? C.gold : C.white, 2, C.night);
      pxText(c, '+1000', tx + 8, ty + 17, C.teal, 1, C.night);
    }
  }
  /* frame border */
  c.fillStyle = C.night;
  c.fillRect(0, 0, 2, PXH); c.fillRect(PXW - 2, 0, 2, PXH); c.fillRect(0, PXH - 2, PXW, 2);
  c.fillStyle = C.gold;
  c.fillRect(2, 20, 1, PXH - 23); c.fillRect(PXW - 3, 20, 1, PXH - 23); c.fillRect(2, PXH - 4, PXW - 4, 1);
  /* corner studs */
  [[3, 21], [PXW - 7, 21], [3, PXH - 8], [PXW - 7, PXH - 8]].forEach(p => { c.fillStyle = C.gold; c.fillRect(p[0], p[1], 4, 4); c.fillStyle = C.teal; c.fillRect(p[0] + 1, p[1] + 1, 2, 2); });
  /* side notches */
  for (let y = 32; y < PXH - 14; y += 18) { c.fillStyle = C.teal; c.fillRect(2, y, 1, 3); c.fillRect(PXW - 3, y, 1, 3); }
}

function drawPixel(ctx, tAbs, lt) {
  const c = PX_CTX;
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, PXW, PXH);
  const info = drawPixelScene(c, tAbs, lt);
  drawPixelHud(c, tAbs, info, lt);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(PX_CANVAS, 0, 0, W, H);
  ctx.restore();
}

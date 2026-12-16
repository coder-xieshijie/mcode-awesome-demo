/* ==========================================================================
   龙行六界 · Loong Through Six Worlds
   00-core.js — constants, math, deterministic RNG, cached background helpers
   ========================================================================== */
'use strict';

const W = 1280, H = 720, TAU = Math.PI * 2;
const TITLE_D = 1.0;
const WORLD_D = 7.5;
const N_WORLDS = 6;
const WORLDS_T0 = 1.0;
const GALLERY_T0 = WORLDS_T0 + N_WORLDS * WORLD_D;   // 46.0
const GALLERY_D = 5.5;
const TOTAL = GALLERY_T0 + GALLERY_D;                 // 51.5
const TRANS = 0.85;                                   // frame-border wipe duration
const BAR = 24;                                       // width of the moving frame bar
const BGS = 1.5;                                      // static background cache supersampling
const WORLDS = [];                                    // filled by the six world renderers
function worldStart(i) { return WORLDS_T0 + i * WORLD_D; }
const THUMB_T = [3.25, 4.6, 3.7, 3.15, 3.85, 5.55];   // hero moment per world for the gallery

const FONT_SERIF = '"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif';
const FONT_SANS  = '"PingFang SC","Hiragino Sans GB","STHeiti","Microsoft YaHei",sans-serif';
const FONT_KAI   = '"Kaiti SC","STKaiti","KaiTi","Songti SC","STSong",serif';
const FONT_MONO  = '"SFMono-Regular",Menlo,Consolas,monospace';
const FONT_LATIN = 'Georgia,"Times New Roman","Songti SC",serif';

function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(t) { t = clamp(t); return t * t * (3 - 2 * t); }
function smoother(t) { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); }
function easeInOutCubic(t) { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function easeOutCubic(t) { t = 1 - clamp(t); return 1 - t * t * t; }
function easeOutQuint(t) { t = 1 - clamp(t); return 1 - t * t * t * t * t; }
function easeInQuad(t) { t = clamp(t); return t * t; }
function easeOutBack(t, s = 1.5) { t = clamp(t); const u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; }
function fract(v) { return v - Math.floor(v); }
function wrap(v, m) { return ((v % m) + m) % m; }
function mixAngle(a, b, t) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
  return a + d * t;
}

/* deterministic pseudo random ------------------------------------------------ */
function hash1(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}
function hash2(n, m) {
  const x = Math.sin(n * 127.1 + m * 311.7 + 74.7) * 43758.5453123;
  return x - Math.floor(x);
}
function rng(seed) {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function noise1(x) {
  const i = Math.floor(x), f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash1(i), hash1(i + 1), u);
}
function fbm1(x, oct = 4) {
  let a = 0.5, f = 1, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * noise1(x * f + i * 17.3); n += a; a *= 0.5; f *= 2.03; }
  return s / n;
}

/* small color helpers -------------------------------------------------------- */
function rgba(hex, a) {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const n = parseInt(v, 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}
function mixHex(a, b, t) {
  const pa = parseInt(a.replace('#', ''), 16), pb = parseInt(b.replace('#', ''), 16);
  const ar = (pa >> 16) & 255, ag = (pa >> 8) & 255, ab = pa & 255;
  const br = (pb >> 16) & 255, bg = (pb >> 8) & 255, bb = pb & 255;
  return 'rgb(' + Math.round(lerp(ar, br, t)) + ',' + Math.round(lerp(ag, bg, t)) + ',' + Math.round(lerp(ab, bb, t)) + ')';
}

/* canvas helpers ------------------------------------------------------------- */
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function makeBgCache(drawFn) {
  // Returns a 1920x1080 canvas; drawFn receives a context in 1280x720 logical space.
  const c = makeCanvas(W * BGS, H * BGS);
  const x = c.getContext('2d');
  x.scale(BGS, BGS);
  drawFn(x);
  return c;
}
function roundRectPath(ctx, x, y, w, h, r) {
  r = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
function polyPath(ctx, pts, close = true) {
  if (!pts.length) return;
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
}
/* closed smooth path through points (Catmull-Rom → cubic Bézier) */
function smoothClosedPath(ctx, pts, tension = 0.5) {
  const n = pts.length;
  if (n < 3) return polyPath(ctx, pts, true);
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) * tension / 3;
    const c1y = p1[1] + (p2[1] - p0[1]) * tension / 3;
    const c2x = p2[0] - (p3[0] - p1[0]) * tension / 3;
    const c2y = p2[1] - (p3[1] - p1[1]) * tension / 3;
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p2[0], p2[1]);
  }
  ctx.closePath();
}
/* open smooth polyline through points; optionally leaves current point untouched */
function smoothOpenPath(ctx, pts, move = true, tension = 0.5) {
  const n = pts.length;
  if (!n) return;
  if (move) ctx.moveTo(pts[0][0], pts[0][1]);
  if (n === 2) { ctx.lineTo(pts[1][0], pts[1][1]); return; }
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || pts[i + 1];
    const c1x = p1[0] + (p2[0] - p0[0]) * tension / 3;
    const c1y = p1[1] + (p2[1] - p0[1]) * tension / 3;
    const c2x = p2[0] - (p3[0] - p1[0]) * tension / 3;
    const c2y = p2[1] - (p3[1] - p1[1]) * tension / 3;
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p2[0], p2[1]);
  }
}
/* trace a tapered ribbon (polygon) along a polyline; fill target path is begun by caller? 
   Here it builds a path on ctx (beginPath → polygon) and returns nothing. */
function ribbonPath(ctx, pts, w0, w1, taperPow = 1) {
  const n = pts.length;
  if (n < 2) return;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const u = i / (n - 1);
    const w = lerp(w0, w1, Math.pow(u, taperPow)) * 0.5;
    L.push([p[0] - dy * w, p[1] + dx * w]);
    R.push([p[0] + dy * w, p[1] - dx * w]);
  }
  ctx.beginPath();
  ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
  // rounded-ish pointed tip: just line to center tip if w1 small
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath();
}
/* point at fractional index along polyline */
function polyAt(pts, u) {
  const n = pts.length;
  const f = clamp(u) * (n - 1), i = Math.floor(f), k = f - i;
  const a = pts[i], b = pts[Math.min(n - 1, i + 1)];
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
}
function catmull(pts, samples = 8) {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || pts[i + 1];
    for (let s = 0; s < samples; s++) {
      const t = s / samples, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([x, y]);
    }
  }
  out.push(pts[n - 1].slice(0, 2));
  return out;
}
/* stamps a tiny inscription-style label on a dark plate (used by several worlds) */
function drawSeal(ctx, x, y, size, text, bg = '#a52a22', fg = '#f4e7cc') {
  ctx.save();
  ctx.fillStyle = bg;
  roundRectPath(ctx, x, y, size, size, size * 0.10);
  ctx.fill();
  ctx.strokeStyle = rgba(fg, 0.35); ctx.lineWidth = 1;
  roundRectPath(ctx, x + 2.5, y + 2.5, size - 5, size - 5, size * 0.06); ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = '700 ' + Math.round(size * 0.56) + 'px ' + FONT_SERIF;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + size / 2, y + size / 2 + 1);
  ctx.restore();
}

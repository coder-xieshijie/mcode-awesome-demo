'use strict';
/* ==========================================================================
   龙行六界 · core — constants, timeline, textures, flight path, shared rig
   ========================================================================== */
const W = 1280, H = 720, CX = W / 2, CY = H / 2;
const TW = 1600, TH = 900, RES = TW / W;
const TAU = Math.PI * 2;

const TITLE = 1.0, DUR = 7.2, NW = 6, HALF_WIPE = 0.32;
const WORLD_START = [1.0, 8.2, 15.4, 22.6, 29.8, 37.0];
const WORLDS_END = 44.2, GALLERY_DUR = 5.8, TOTAL = 50.0;
const COLLECT_LT = 4.8, COLLECT_T = WORLD_START[5] + COLLECT_LT;

const WORLD_META = [
  { num: '壹', name: '汉画像石拓片', sub: 'HAN STONE RELIEF · RUBBING', short: '拓片', css: '#c9b38c' },
  { num: '贰', name: '宋代水墨', sub: 'SONG INK LANDSCAPE', short: '水墨', css: '#e9e2d2' },
  { num: '叁', name: '北方剪纸窗花', sub: 'NORTHERN PAPER-CUT', short: '剪纸', css: '#c92522' },
  { num: '肆', name: '机关机械龙', sub: 'CLOCKWORK LOONG', short: '机械', css: '#d99a45' },
  { num: '伍', name: '赛博霓虹夜', sub: 'NEON NIGHT MARKET', short: '赛博', css: '#45e0ff' },
  { num: '陆', name: '像素龙珠', sub: '8-BIT DRAGON QUEST', short: '像素', css: '#ffd24a' }
];

const FONT_SERIF = '"Songti SC","STSong","Noto Serif SC","SimSun",serif';
const FONT_KAI = '"Kaiti SC","STKaiti","KaiTi","Songti SC",serif';
const FONT_SANS = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';

/* ---------- math ---------- */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const smoothstep = (a, b, x) => smooth(clamp01((x - a) / (b - a)));
const mod = (a, n) => ((a % n) + n) % n;
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - clamp01(t), 3);
const easeIn = t => Math.pow(clamp01(t), 3);

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hash1(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function rot2(x, y, a) { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; }
function norm2(x, y) { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; }
function rgba(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}
function mixHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(lerp((pa >> 16) & 255, (pb >> 16) & 255, t));
  const g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, t));
  const bl = Math.round(lerp(pa & 255, pb & 255, t));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
}

/* ---------- offscreen layers ---------- */
function makeLayer(scale) {
  scale = scale || RES;
  const c = document.createElement('canvas');
  c.width = Math.round(W * scale); c.height = Math.round(H * scale);
  const g = c.getContext('2d');
  g.scale(scale, scale);
  return { c, g, scale };
}
function blitLayer(ctx, layer, x, y, w, h) {
  ctx.drawImage(layer.c, x === undefined ? 0 : x, y === undefined ? 0 : y, w === undefined ? W : w, h === undefined ? H : h);
}

/* ---------- grain / paper tiles ---------- */
function grainTile(size, seed, o) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); const rnd = mulberry32(seed);
  for (let i = 0; i < o.count; i++) {
    const x = rnd() * size, y = rnd() * size;
    const r = (o.rmin || .4) + rnd() * ((o.rmax || 1.6) - (o.rmin || .4));
    g.fillStyle = 'rgba(' + o.rgb + ',' + (o.amin + rnd() * (o.amax - o.amin)).toFixed(3) + ')';
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  if (o.fibers) {
    g.lineCap = 'round';
    for (let i = 0; i < o.fibers; i++) {
      const x = rnd() * size, y = rnd() * size, a = rnd() * TAU, l = 3 + rnd() * 18;
      g.strokeStyle = 'rgba(' + o.rgb + ',' + (o.amin * (o.fiberK || 1.4)).toFixed(3) + ')';
      g.lineWidth = .5 + rnd() * .9;
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * l * .5 + (rnd() - .5) * 4, y + Math.sin(a) * l * .5 + (rnd() - .5) * 4, x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
  }
  return c;
}
function makeBlot(seed, inner, edge, rough) {
  const S = 128;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'); const rnd = mulberry32(seed);
  g.translate(S / 2, S / 2);
  const n = 28; const pts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU;
    const rr = 44 * (1 - (rough || .18) * .5 + (rough || .18) * rnd());
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    if (i === 0) g.moveTo(mx, my); else g.quadraticCurveTo(p[0], p[1], mx, my);
  }
  g.quadraticCurveTo(pts[0][0], pts[0][1], (pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2);
  g.closePath();
  const gr = g.createRadialGradient(0, 0, 4, 0, 0, 46);
  gr.addColorStop(0, inner); gr.addColorStop(.62, inner); gr.addColorStop(.86, edge); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fill();
  for (let i = 0; i < 24; i++) {
    const a = rnd() * TAU, rr = 28 + rnd() * 20;
    g.fillStyle = edge;
    g.globalAlpha = .16 + rnd() * .22;
    g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1 + rnd() * 3.2, 0, TAU); g.fill();
  }
  return c;
}

/* ==========================================================================
   Shared flight path — one closed Catmull-Rom curve, arc-length resampled
   ========================================================================== */
const PATH = (() => {
  const CP = [
    [230, 470], [290, 300], [520, 205], [800, 215], [1040, 280], [1105, 430],
    [1010, 530], [810, 485], [610, 535], [430, 552], [305, 555]
  ];
  const dense = []; const n = CP.length;
  for (let i = 0; i < n; i++) {
    const p0 = CP[(i - 1 + n) % n], p1 = CP[i], p2 = CP[(i + 1) % n], p3 = CP[(i + 2) % n];
    for (let k = 0; k < 120; k++) {
      const t = k / 120, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      dense.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  const M = dense.length, cum = [0];
  for (let i = 1; i <= M; i++) {
    const a = dense[i - 1], b = dense[i % M];
    cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const len = cum[M], N = 3200, step = len / N;
  const xs = new Float32Array(N), ys = new Float32Array(N);
  let j = 0;
  for (let i = 0; i < N; i++) {
    const s = i * step;
    while (j < M - 1 && cum[j + 1] < s) j++;
    const a = dense[j], b = dense[(j + 1) % M];
    const seg = cum[j + 1] - cum[j] || 1, f = (s - cum[j]) / seg;
    xs[i] = a[0] + (b[0] - a[0]) * f; ys[i] = a[1] + (b[1] - a[1]) * f;
  }
  return {
    len, N, xs, ys, step,
    at(s) {
      const u = mod(s, len) / len * N, i0 = Math.floor(u) % N, i1 = (i0 + 1) % N, f = u - Math.floor(u);
      const x = xs[i0] + (xs[i1] - xs[i0]) * f, y = ys[i0] + (ys[i1] - ys[i0]) * f;
      const ia = (i0 - 2 + N) % N, ib = (i0 + 3) % N;
      let tx = xs[ib] - xs[ia], ty = ys[ib] - ys[ia];
      const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
      return { x, y, tx, ty, nx: ty, ny: -tx };
    }
  };
})();
const LOOP_SECS = 8.4, SPEED = PATH.len / LOOP_SECS, PHASE0 = 260;

/* ==========================================================================
   Shared skeletal rig — one dragon, 48 spine nodes, antlers, whiskers, mane,
   four clawed limbs, dorsal fins, flame tail. Every world renders this.
   ========================================================================== */
const NSP = 48, SEG = 15;
const WAVE_AMP = 13.5, WAVE_LEN = 350, WAVE_SPEED = 3.35;
const BODY_R = Array.from({ length: NSP }, (_, j) => {
  if (j <= 9) return 20 + 7 * smooth(j / 9);
  if (j <= 16) return 27 + 4 * smooth((j - 9) / 7);
  const u = (j - 16) / (NSP - 1 - 16);
  return 3.2 + 27.8 * Math.pow(1 - u, 0.70);
});

const ANTLER_BEAMS = [
  { pts: [[-5, -33], [-11, -51], [-24, -66], [-43, -76], [-62, -80], [-78, -75]], ws: [11, 9.6, 8.2, 6.2, 4.2, 2.2] },
  { pts: [[-14, -55], [-10, -73], [-2, -88], [9, -96]], ws: [6.8, 5.4, 3.4, 1.6] },
  { pts: [[-27, -68], [-34, -85], [-30, -99], [-22, -108]], ws: [6.2, 4.8, 3.0, 1.5] },
  { pts: [[-45, -77], [-56, -90], [-69, -95], [-80, -93]], ws: [5.4, 4.0, 2.6, 1.3] }
];

/* head contour commands (+x forward, +y down, origin at skull centre) */
const HEAD_UPPER_CMDS = [
  ['M', -30, -18],
  ['C', -28, -34, -14, -43, 2, -39],
  ['C', 16, -43, 32, -35, 44, -28],
  ['C', 58, -30, 72, -27, 84, -24],
  ['C', 95, -25, 106, -18, 106, -8],
  ['C', 107, 1, 100, 8, 90, 11],
  ['C', 84, 13, 76, 11, 68, 9],
  ['C', 52, 4, 26, 4, -2, 10],
  ['C', -16, 5, -29, -3, -30, -18],
  ['Z']
];
const JAW_CMDS = [
  ['M', -12, 7],
  ['C', 6, 12, 28, 16, 48, 16],
  ['C', 64, 16, 78, 14, 88, 11],
  ['C', 94, 15, 93, 22, 84, 26],
  ['C', 64, 33, 34, 32, 8, 27],
  ['C', -6, 24, -16, 17, -12, 7],
  ['Z']
];
const JAW_HINGE = [-12, 8];
const UPPER_TEETH = [[82, 9, 12], [64, 9.5, 10], [46, 10, 9], [30, 10, 7.5]];
const LOWER_TEETH = [[72, 14.5, 9], [54, 16, 8], [36, 16, 7]];

function traceCmds(c, cmds, steps) {
  steps = steps || 12;
  c.beginPath();
  let px = 0, py = 0;
  for (const cmd of cmds) {
    if (cmd[0] === 'M') { px = cmd[1]; py = cmd[2]; c.moveTo(px, py); }
    else if (cmd[0] === 'C') {
      const x1 = cmd[1], y1 = cmd[2], x2 = cmd[3], y2 = cmd[4], x3 = cmd[5], y3 = cmd[6];
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, u = 1 - t;
        const x = u * u * u * px + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3;
        const y = u * u * u * py + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3;
        c.lineTo(x, y);
      }
      px = x3; py = y3;
    } else if (cmd[0] === 'Z') c.closePath();
  }
}
function sampleCmds(cmds, steps) {
  steps = steps || 10;
  const out = []; let px = 0, py = 0;
  for (const cmd of cmds) {
    if (cmd[0] === 'M') { px = cmd[1]; py = cmd[2]; out.push([px, py]); }
    else if (cmd[0] === 'C') {
      const x1 = cmd[1], y1 = cmd[2], x2 = cmd[3], y2 = cmd[4], x3 = cmd[5], y3 = cmd[6];
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, u = 1 - t;
        out.push([
          u * u * u * px + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
          u * u * u * py + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3
        ]);
      }
      px = x3; py = y3;
    }
  }
  return out;
}
const HEAD_UPPER_POLY = sampleCmds(HEAD_UPPER_CMDS, 9);
const JAW_POLY = sampleCmds(JAW_CMDS, 9);

function jawPt(x, y, a) {
  const c = Math.cos(a), s = Math.sin(a), dx = x - JAW_HINGE[0], dy = y - JAW_HINGE[1];
  return [JAW_HINGE[0] + dx * c - dy * s, JAW_HINGE[1] + dx * s + dy * c];
}
function mouthPt(x, y, jaw) {
  const c = Math.cos(jaw), s = Math.sin(jaw), dx = x - JAW_HINGE[0], dy = y - JAW_HINGE[1];
  return [JAW_HINGE[0] + dx * c - dy * s, JAW_HINGE[1] + dx * s + dy * c];
}
function traceMouth(c, jaw) {
  const p1 = jawPt(90, 14, jaw), p2 = jawPt(55, 20, jaw), p3 = jawPt(18, 18, jaw), p4 = jawPt(-8, 11, jaw);
  c.beginPath();
  c.moveTo(-4, 9);
  c.quadraticCurveTo(42, 4, 68, 8);
  c.quadraticCurveTo(82, 9, 93, 11);
  c.lineTo(p1[0], p1[1]);
  c.quadraticCurveTo(p2[0], p2[1], p3[0], p3[1]);
  c.quadraticCurveTo(p4[0], p4[1], -10, 10);
  c.closePath();
}
function traceEye(c) {
  c.beginPath();
  c.moveTo(3, -23);
  c.quadraticCurveTo(17, -34, 36, -25);
  c.quadraticCurveTo(21, -13, 3, -23);
  c.closePath();
}
function traceBrow(c) {
  c.beginPath();
  c.moveTo(-4, -31);
  c.quadraticCurveTo(6, -44, 30, -37);
  c.quadraticCurveTo(44, -36, 52, -27);
  c.quadraticCurveTo(36, -31, 22, -33);
  c.quadraticCurveTo(8, -34, -4, -31);
  c.closePath();
}
function headToWorld(rig, lx, ly) {
  const h = rig.head, c = Math.cos(h.a), s = Math.sin(h.a), k = h.s;
  return { x: h.x + (lx * c - ly * s) * k, y: h.y + (lx * s + ly * c) * k };
}
function headDir(rig, a) { const h = rig.head; return [Math.cos(h.a + a), Math.sin(h.a + a)]; }
function withHead(ctx, rig, fn) {
  ctx.save(); ctx.translate(rig.head.x, rig.head.y); ctx.rotate(rig.head.a); ctx.scale(rig.head.s, rig.head.s);
  fn(); ctx.restore();
}
function withJaw(ctx, rig, fn) {
  ctx.save(); ctx.translate(JAW_HINGE[0], JAW_HINGE[1]); ctx.rotate(rig.head.jaw); ctx.translate(-JAW_HINGE[0], -JAW_HINGE[1]);
  fn(); ctx.restore();
}

/* ---------- ribbon helpers ---------- */
function ribbonWidths(n, w0, w1, shape) {
  const arr = [];
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : i / (n - 1);
    if (shape === 'flame') arr.push(Math.max(.45, w0 * Math.pow(Math.sin(Math.PI * clamp(.10 + u * .90, .02, .995)), .62)));
    else arr.push(Math.max(.35, lerp(w0, w1, u)));
  }
  return arr;
}
function ribbonSides(pts, widths, extra) {
  extra = extra || 0;
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b.x - a.x, ty = b.y - a.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const w = Math.max(.2, widths[i] * .5 + extra);
    L.push({ x: p.x + ty * w, y: p.y - tx * w });
    R.push({ x: p.x - ty * w, y: p.y + tx * w });
  }
  return { L, R };
}
function fillRibbon(ctx, pts, widths, style, extra) {
  if (!pts || pts.length < 2) return;
  const { L, R } = ribbonSides(pts, widths, extra);
  ctx.beginPath(); ctx.moveTo(L[0].x, L[0].y);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i].x, L[i].y);
  for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i].x, R[i].y);
  ctx.closePath(); ctx.fillStyle = style; ctx.fill();
}
function strokeRibbon(ctx, pts, widths, style, extra) {
  if (!pts || pts.length < 2) return;
  const { L, R } = ribbonSides(pts, widths, extra);
  ctx.beginPath(); ctx.moveTo(L[0].x, L[0].y);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i].x, L[i].y);
  for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i].x, R[i].y);
  ctx.closePath(); ctx.strokeStyle = style; ctx.lineWidth = 1; ctx.stroke();
}
function ribbonPoly(pts, widths, extra) {
  const { L, R } = ribbonSides(pts, widths || pts.map(() => 1), extra);
  return L.concat(R.reverse());
}
function fillTaper(ctx, pts, w0, w1, style) { fillRibbon(ctx, pts, ribbonWidths(pts.length, w0, w1, 'taper'), style); }
function fillDisc(ctx, x, y, r, style) { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.fillStyle = style; ctx.fill(); }

function samplePathPoints(cx, cy, r, a0, a1, n) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); out.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }); }
  return out;
}

/* ---------- rig builder ---------- */
function integrateLock(ox, oy, startAngle, len, wave, n) {
  const pts = []; let x = ox, y = oy; const ds = len / n;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    if (i > 0) { const a = startAngle + wave(u - ds / len); x += Math.cos(a) * ds; y += Math.sin(a) * ds; }
    pts.push({ x, y });
  }
  const uEnd = 1, a = startAngle + wave(1);
  pts.push({ x: x + Math.cos(a) * ds, y: y + Math.sin(a) * ds });
  return pts;
}


/* ---------- text helpers ---------- */
function drawSpaced(ctx, text, x, y, spacing, align) {
  const chars = Array.from(text);
  let total = 0; const ws = chars.map(ch => { const w = ctx.measureText(ch).width; total += w; return w; });
  total += spacing * Math.max(0, chars.length - 1);
  let cx = x;
  if (align === 'center') cx = x - total / 2; else if (align === 'right') cx = x - total;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) { ctx.fillText(chars[i], cx, y); cx += ws[i] + spacing; }
  return total;
}
function textWidthSpaced(ctx, text, spacing) {
  const chars = Array.from(text); let total = spacing * Math.max(0, chars.length - 1);
  for (const ch of chars) total += ctx.measureText(ch).width;
  return total;
}
function roundRectPath(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
}

function buildRig(t) {
  const rig = { t, nodes: [], legs: [], mane: [], tail: [], fins: [], beard: [], whiskers: [] };
  const sHead = t * SPEED + PHASE0;
  rig.sHead = sHead;
  for (let j = 0; j < NSP; j++) {
    const b = PATH.at(sHead - j * SEG);
    const env = (.40 + .60 * Math.min(1, j / 5)) * (1 - .45 * smoothstep(40, 47, j));
    const lat = WAVE_AMP * env * Math.sin(j * SEG / WAVE_LEN * TAU - t * WAVE_SPEED);
    rig.nodes.push({
      x: b.x + b.nx * lat, y: b.y + b.ny * lat,
      nx: b.nx, ny: b.ny, tx: b.tx, ty: b.ty, a: Math.atan2(b.ty, b.tx), r: BODY_R[j], j
    });
  }
  const n0 = rig.nodes[0], n1 = rig.nodes[1];
  const [hx, hy] = norm2(n0.x - n1.x, n0.y - n1.y);
  rig.head = {
    x: n0.x + hx * 16, y: n0.y + hy * 16,
    a: Math.atan2(hy, hx) - 0.07 + 0.035 * Math.sin(t * 1.6),
    s: 1.0,
    jaw: 0.095 + 0.075 * (.5 + .5 * Math.sin(t * 2.1 + 0.3))
  };

  /* antlers: far pair first, then near pair */
  const mapBeams = (beams, ox, oy, k) => beams.map(b => b.pts.map((p, i) => {
    const q = headToWorld(rig, ox + p[0] * k, oy + p[1] * k);
    return { x: q.x, y: q.y, w: b.ws[i] * k };
  }));
  rig.antlerFar = mapBeams(ANTLER_BEAMS, 15, 7, .84);
  rig.antlerNear = mapBeams(ANTLER_BEAMS, 0, 0, 1);

  /* long whiskers — integrated in head-local coords, then fluttered in world */
  const buildWhisker = (side, len, phase) => {
    const n = 26, pts = []; let lx = 86, ly = side < 0 ? -5 : 3;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const ang = side * (0.26 + 1.62 * u) + side * 0.16 * Math.sin(u * 7.2 - t * 3.0 + phase) * (.25 + .75 * u);
      if (i > 0) { lx += Math.cos(ang) * len / n; ly += Math.sin(ang) * len / n; }
      const p = headToWorld(rig, lx, ly);
      const fl = Math.sin(u * 5.0 - t * 2.9 + phase) * 8.5 * u;
      pts.push({ x: p.x + Math.sin(rig.head.a) * fl, y: p.y - Math.cos(rig.head.a) * fl });
    }
    return { pts, widths: ribbonWidths(pts.length, 5.4, 0.9, 'taper'), side };
  };
  rig.whiskers.push(buildWhisker(-1, 166, 0.4), buildWhisker(1, 146, 2.2));

  /* chin beard */
  for (let k = 0; k < 3; k++) {
    const local = jawPt(62 - k * 19, 30 - k * .4, rig.head.jaw);
    const p = headToWorld(rig, local[0], local[1]);
    const len = [86, 72, 58][k], d0 = -0.26 + k * 0.27;
    const pts = integrateLock(p.x, p.y, rig.head.a + Math.PI + d0, len,
      u => d0 * .35 + .30 * Math.sin(u * 3.6 - t * 3.1 + k * 1.7) * (.25 + .75 * u) + (k - 1) * .1 * u, 10);
    rig.beard.push({ pts, widths: ribbonWidths(pts.length, [5.6, 4.8, 4.0][k], 0.7, 'taper') });
  }

  /* flowing mane — 7 flame-shaped locks streaming off the back of the skull */
  const MANE = [
    { o: [-18, -32], d: -0.98, len: 108, w: 9.2 },
    { o: [-26, -24], d: -0.70, len: 140, w: 11.2 },
    { o: [-30, -13], d: -0.42, len: 158, w: 12.0 },
    { o: [-31, -1], d: -0.13, len: 164, w: 12.0 },
    { o: [-29, 10], d: 0.20, len: 148, w: 10.8 },
    { o: [-23, 20], d: 0.56, len: 124, w: 9.6 },
    { o: [-13, 27], d: 0.93, len: 94, w: 8.0 }
  ];
  MANE.forEach((m, k) => {
    const p = headToWorld(rig, m.o[0], m.o[1]);
    const start = rig.head.a + Math.PI + m.d;
    const pts = integrateLock(p.x, p.y, start, m.len,
      u => m.d * .28 + .42 * Math.sin(u * 3.25 - t * 3.2 + k * .92) * (.28 + .72 * u), 12);
    rig.mane.push({ pts, widths: ribbonWidths(pts.length, m.w, 0, 'flame'), k });
  });

  /* dorsal fins riding the upper side of the body */
  for (let j = 4; j <= 36; j += 2) {
    const p = rig.nodes[j];
    const fs = 1;
    const h = (11 + 7.5 * Math.sin(j * 0.86 + 0.7)) * (1 - .28 * smoothstep(30, 36, j));
    const a = { x: p.x + p.tx * 7 + p.nx * fs * p.r * .80, y: p.y + p.ty * 7 + p.ny * fs * p.r * .80 };
    const b = { x: p.x - p.tx * 7 + p.nx * fs * p.r * .80, y: p.y - p.ty * 7 + p.ny * fs * p.r * .80 };
    const tip = { x: p.x - p.tx * h * .95 + p.nx * fs * (p.r + h), y: p.y - p.ty * h * .95 + p.ny * fs * (p.r + h) };
    const mid = { x: p.x - p.tx * h * .2 + p.nx * fs * (p.r + h * .5), y: p.y - p.ty * h * .2 + p.ny * fs * (p.r + h * .5) };
    rig.fins.push({ a, b, tip, mid, j, h, fs, p });
  }

  /* flame tail locks */
  const tailN = rig.nodes[NSP - 1], backA = Math.atan2(-tailN.ty, -tailN.tx);
  const TAIL = [
    { d: -0.80, len: 122, w: 10.2, off: .42 }, { d: -0.40, len: 106, w: 11.2, off: .24 },
    { d: 0.00, len: 138, w: 12.4, off: 0 }, { d: 0.40, len: 108, w: 11.2, off: -.24 }, { d: 0.80, len: 88, w: 10.0, off: -.42 }
  ];
  TAIL.forEach((tl, k) => {
    const ox = tailN.x - tailN.tx * 2 + tailN.nx * tl.off * tailN.r;
    const oy = tailN.y - tailN.ty * 2 + tailN.ny * tl.off * tailN.r;
    const pts = integrateLock(ox, oy, backA + tl.d * .48, tl.len,
      u => tl.d * .48 + .42 * Math.sin(u * 3.6 - t * 3.5 + k * 1.15) * (.3 + .7 * u), 12);
    rig.tail.push({ pts, widths: ribbonWidths(pts.length, tl.w, 0, 'flame'), k });
  });

  /* four clawed limbs — two far (behind body) and two near (in front) */
  const LEG_DEFS = [
    { j: 14, side: -1, front: true, near: false, phase: 0.7 },
    { j: 32, side: -1, front: false, near: false, phase: 2.9 },
    { j: 9, side: 1, front: true, near: true, phase: 0.0 },
    { j: 27, side: 1, front: false, near: true, phase: 2.2 }
  ];
  LEG_DEFS.forEach((d, idx) => {
    const p = rig.nodes[d.j], s = d.side, fr = d.front, near = d.near;
    const sc = near ? 1 : 0.92;
    const lv = (ax, ay) => ({ x: p.tx * ax + p.nx * ay, y: p.ty * ax + p.ny * ay });
    const shoulder = { x: p.x + p.nx * s * p.r * .66, y: p.y + p.ny * s * p.r * .66 };
    const sway = Math.sin(t * 2.75 + d.phase) * .22 + Math.sin(t * 1.15 + d.phase * .7) * .08;
    let [d1x, d1y] = norm2(fr ? .58 : -.52, s * .98);
    [d1x, d1y] = rot2(d1x, d1y, sway * .95);
    const w1 = lv(d1x, d1y);
    const Lu = (fr ? 46 : 50) * sc;
    const elbow = { x: shoulder.x + w1.x * Lu, y: shoulder.y + w1.y * Lu };
    let [d2x, d2y] = norm2((fr ? .84 : -.74) + d1x * .24, s * .44 + d1y * .16);
    [d2x, d2y] = rot2(d2x, d2y, Math.sin(t * 2.75 + d.phase + 1.1) * .26 - sway * .45);
    const w2 = lv(d2x, d2y);
    const Ll = (fr ? 38 : 42) * sc;
    const wrist = { x: elbow.x + w2.x * Ll, y: elbow.y + w2.y * Ll };
    let [pdx, pdy] = norm2(fr ? .92 : -.92, s * .30);
    const spread = [-0.64, -0.22, 0.2, 0.62], lens = [22, 29, 30, 23];
    const claws = [];
    for (let c = 0; c < 4; c++) {
      const off = spread[c] + Math.sin(t * 3.0 + d.phase + c * .8) * .07;
      const [dx0, dy0] = rot2(pdx, pdy, off);
      const len = lens[c] * sc;
      const startL = lv(pdx * 5 + dx0 * 3, pdy * 5 + dy0 * 3);
      const a0 = { x: wrist.x + startL.x, y: wrist.y + startL.y };
      const step1 = lv(dx0, dy0);
      const s2 = rot2(dx0, dy0, s * .40);
      const step2 = lv(s2[0], s2[1]);
      const s3 = rot2(dx0, dy0, s * .86);
      const step3 = lv(s3[0], s3[1]);
      const a1 = { x: a0.x + step1.x * len * .56, y: a0.y + step1.y * len * .56 };
      const a2 = { x: a1.x + step2.x * len * .28, y: a1.y + step2.y * len * .28 };
      const a3 = { x: a2.x + step3.x * len * .22, y: a2.y + step3.y * len * .22 };
      claws.push([a0, a1, a2, a3]);
    }
    /* elbow flame wisps */
    const spur = [];
    for (let k = 0; k < 2; k++) {
      const ang = Math.atan2(-p.ty, -p.tx) + (k ? .35 : -.15) * -s;
      const pts = integrateLock(elbow.x, elbow.y, ang, 34 - k * 7,
        u => (k ? .3 : -.25) + .35 * Math.sin(u * 3.2 - t * 3.4 + idx + k), 7);
      spur.push({ pts, widths: ribbonWidths(pts.length, 6.5 - k, 0, 'flame') });
    }
    rig.legs.push({
      near, front: fr, side: s, idx, shoulder, elbow, wrist, claws, spur,
      upper: [shoulder, elbow], upperW: [22 * sc, 15.5 * sc],
      lower: [elbow, wrist], lowerW: [15.5 * sc, 11 * sc], pawR: 11 * sc, sc
    });
  });

  return rig;
}

/* world-local helpers shared by several renderers */
function captionPlate(ctx, alpha, opts) {
  /* opts: x,y,w,h,title,sub, ... world-specific; renderers draw their own */
}
function drawWorldTagHan(ctx, lt) { /* implemented in 20-han.js */ }

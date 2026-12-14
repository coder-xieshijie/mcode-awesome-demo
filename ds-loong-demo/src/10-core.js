
'use strict';
/* ===================== 龙行六界 —— core ===================== */
const W = 1600, H = 900, CX = W / 2, CY = H / 2;
const TAU = Math.PI * 2;
const TITLE = 1.0, DUR = 7.5, NW = 6;
const WORLDS_END = TITLE + DUR * NW;
const TOTAL = WORLDS_END + 6.8;
const WIPE = 0.62;

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const smoothstep = (a, b, x) => smooth(clamp((x - a) / (b - a), 0, 1));
const mod = (a, n) => ((a % n) + n) % n;

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* ===================== 纸与噪点纹理 ===================== */
function noiseTile(size, seed, opts) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const rnd = mulberry32(seed);
  const n = opts.count || 5000;
  for (let i = 0; i < n; i++) {
    const x = rnd() * size, y = rnd() * size;
    const r = (opts.rmin || .4) + rnd() * ((opts.rmax || 1.6) - (opts.rmin || .4));
    g.fillStyle = 'rgba(' + opts.rgb + ',' + (opts.amin + rnd() * (opts.amax - opts.amin)).toFixed(3) + ')';
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  if (opts.fibers) {
    g.lineWidth = 1;
    for (let i = 0; i < opts.fibers; i++) {
      const x = rnd() * size, y = rnd() * size, a = rnd() * TAU, l = 3 + rnd() * 16;
      g.strokeStyle = 'rgba(' + opts.rgb + ',' + (opts.amin * 1.1).toFixed(3) + ')';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
  }
  return c;
}

const TEX = {};
const PAT = {};
const WORLDS = [];
function buildTextures() {
  TEX.stonePaper = noiseTile(512, 11, { count: 9000, rgb: '90,74,50', amin: .035, amax: .13, rmin: .5, rmax: 1.8, fibers: 900 });
  TEX.inkPaper = noiseTile(512, 23, { count: 4200, rgb: '110,90,62', amin: .02, amax: .07, rmin: .4, rmax: 1.4, fibers: 500 });
  TEX.grain = noiseTile(512, 37, { count: 5200, rgb: '0,0,0', amin: .02, amax: .09, rmin: .4, rmax: 1.5 });
  TEX.stoneBlock = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d'), rnd = mulberry32(91);
    g.fillStyle = '#d5c8ab'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 170) {
      for (let x = -60; x < 512; x += 240) {
        g.fillStyle = 'rgba(120,104,78,' + (0.02 + rnd() * .05) + ')';
        g.fillRect(x + 2, y + 2, 232, 164);
      }
      g.strokeStyle = 'rgba(96,82,60,.10)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    }
    g.strokeStyle = 'rgba(96,82,60,.08)';
    g.beginPath(); g.moveTo(170, 0); g.lineTo(170, 512); g.stroke();
    return c;
  })();
}

/* ===================== 航迹 ===================== */
const PATH = (() => {
  const CP = [
    [196, 572], [286, 378], [520, 296], [800, 366], [1032, 312],
    [1272, 380], [1344, 580], [1190, 700], [912, 656], [700, 706], [430, 686]
  ];
  const dense = [];
  const n = CP.length;
  for (let i = 0; i < n; i++) {
    const p0 = CP[(i - 1 + n) % n], p1 = CP[i], p2 = CP[(i + 1) % n], p3 = CP[(i + 2) % n];
    for (let k = 0; k < 90; k++) {
      const t = k / 90, t2 = t * t, t3 = t2 * t;
      const x = .5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      dense.push([x, y]);
    }
  }
  const M = dense.length;
  const cum = [0];
  for (let i = 1; i <= M; i++) {
    const a = dense[i - 1], b = dense[i % M];
    cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const len = cum[M];
  const N = 2400, step = len / N;
  const xs = new Float32Array(N), ys = new Float32Array(N);
  let j = 0;
  for (let i = 0; i < N; i++) {
    const s = i * step;
    while (j < M - 1 && cum[j + 1] < s) j++;
    const a = dense[j], b = dense[(j + 1) % M];
    const seg = cum[j + 1] - cum[j] || 1;
    const f = (s - cum[j]) / seg;
    xs[i] = a[0] + (b[0] - a[0]) * f;
    ys[i] = a[1] + (b[1] - a[1]) * f;
  }
  return {
    len, N, xs, ys,
    at(s) {
      const u = mod(s, len) / len * N;
      const i0 = Math.floor(u) % N, i1 = (i0 + 1) % N, f = u - Math.floor(u);
      const x = xs[i0] + (xs[i1] - xs[i0]) * f;
      const y = ys[i0] + (ys[i1] - ys[i0]) * f;
      const i2 = (i1 + 1) % N, i3 = (i0 - 1 + N) % N;
      let tx = xs[i2] - xs[i3], ty = ys[i2] - ys[i3];
      const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
      return { x, y, tx, ty, nx: ty, ny: -tx };
    }
  };
})();
const SPEED = PATH.len / 9.4;

const NSP = 44, SPACING = 20;
const RADII = [
  34, 37, 40, 43, 45, 47, 48, 48, 47, 46, 45, 43, 41, 39, 37, 35, 33, 31, 29, 27,
  25, 23, 21.5, 20, 18.5, 17, 16, 15, 14, 13, 12.2, 11.4, 10.6, 9.8, 9, 8.3, 7.6, 7,
  6.4, 5.9, 5.4, 4.9, 4.4, 4
];
const LAM = 560, WAMP = 38, WSPD = 2.1;

function headToWorld(rig, lx, ly) {
  const c = Math.cos(rig.head.a), s = Math.sin(rig.head.a), k = rig.head.s;
  return { x: rig.head.x + (lx * c - ly * s) * k, y: rig.head.y + (lx * s + ly * c) * k };
}
function headToLocal(rig, p) {
  const dx = p.x - rig.head.x, dy = p.y - rig.head.y;
  const c = Math.cos(-rig.head.a), s = Math.sin(-rig.head.a);
  return { x: (dx * c - dy * s) / rig.head.s, y: (dx * s + dy * c) / rig.head.s, w: p.w };
}
function nodeAt(nodes, jf) {
  const i0 = clamp(Math.floor(jf), 0, NSP - 2), f = clamp(jf - i0, 0, 1);
  const a = nodes[i0], b = nodes[i0 + 1];
  return {
    x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f),
    nx: lerp(a.nx, b.nx, f), ny: lerp(a.ny, b.ny, f),
    tx: lerp(a.tx, b.tx, f), ty: lerp(a.ty, b.ty, f),
    r: lerp(a.r, b.r, f)
  };
}

function buildRig(t, wi, lt, stArg) {
  const st = (stArg === undefined ? t : stArg);
  const nodes = [];
  const sHead = t * SPEED;
  for (let j = 0; j < NSP; j++) {
    const p = PATH.at(sHead - j * SPACING);
    const env = Math.min(1, j / 3) * (1 - .5 * smoothstep(33, 43, j));
    const lat = WAMP * env * Math.sin((j * SPACING / LAM) * TAU - t * WSPD);
    // 昂首：颈部抬起
    const lift = j < 6 ? 16 * Math.sin(Math.PI * j / 6) : 0;
    nodes.push({
      x: p.x + p.nx * (lat + lift), y: p.y + p.ny * (lat + lift),
      nx: p.nx, ny: p.ny, tx: p.tx, ty: p.ty,
      a: Math.atan2(p.ty, p.tx),
      r: RADII[j], j
    });
  }
  const n0 = nodes[0];
  const head = {
    x: n0.x + n0.tx * 26 + n0.nx * 30,
    y: n0.y + n0.ty * 26 + n0.ny * 30,
    a: n0.a + .04 * Math.sin(st * 1.2) - .10,
    s: 1.04
  };
  const rig = { t, wi, lt, nodes, head, antlers: [], antlersFar: [], whiskers: [], beard: [], mane: [], wisps: [], spines: [], tail: [] };

  /* 鹿角：两枝主干 + 四支分叉 */
  const antler = (ox, oy, k) => {
    const beams = [
      [[-6, -30], [-20, -50], [-40, -64], [-62, -72], [-80, -70]],
      [[-20, -50], [-19, -70], [-14, -86], [-6, -98]],
      [[-40, -64], [-44, -82], [-42, -98]],
      [[-62, -72], [-72, -86], [-77, -100]]
    ];
    const widths = [[12, 10, 8, 5.6, 3], [9, 7, 4.6, 2.4], [7.4, 5.2, 2.8], [5.4, 3.8, 2]];
    return beams.map((b, bi) => b.map((p, i) => {
      const q = headToWorld(rig, ox + p[0] * k, oy + p[1] * k);
      return { x: q.x, y: q.y, w: widths[bi][i] * k };
    }));
  };
  rig.antlers = antler(0, 0, 1);
  rig.antlersFar = antler(11, 8, .88);

  /* 龙须 */
  const whisk = (k) => {
    const pts = [];
    const n = 30;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const lx = 92 + (245 - 26 * k) * u - 34 * u * u;
      const ly = (2 + 15 * k) + (38 - 12 * k) * u * u + 19 * Math.sin(u * 5 + 1.5 * k + t * 1.5);
      pts.push(headToWorld(rig, lx, ly));
    }
    return pts;
  };
  rig.whiskers = [whisk(0), whisk(1)];

  /* 颔须 */
  for (let k = 0; k < 3; k++) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      pts.push(headToWorld(rig, 16 - 78 * u + 9 * Math.sin(u * 3 + k), 36 + 40 * u + k * 8 + 8 * Math.sin(u * 4 + t * 1.8 + k)));
    }
    rig.beard.push(pts);
  }

  /* 鬃毛：整片毛领 + 长飘带 */
  const inner = [], outer = [];
  for (let i = 0; i <= 12; i++) {
    const jf = .6 + i * .78;
    const a = nodeAt(nodes, jf);
    const lobe = 26 + 11 * Math.sin(i / 12 * Math.PI * 5.2 + .4) + 6 * Math.sin(st * 1.6 + i * .6);
    inner.push({ x: a.x + a.nx * a.r * .55, y: a.y + a.ny * a.r * .55 });
    outer.push({
      x: a.x + a.nx * (a.r * .55 + lobe) + a.tx * (-22 - 14 * Math.sin(i / 12 * Math.PI)),
      y: a.y + a.ny * (a.r * .55 + lobe) + a.ty * (-22 - 14 * Math.sin(i / 12 * Math.PI))
    });
  }
  rig.mane = { inner, outer };

  for (let k = 0; k < 5; k++) {
    const jf = .7 + k * 1.25;
    const a = nodeAt(nodes, jf);
    const len = 118 + 48 * Math.sin(k * 1.3 + .8);
    const rise = 54 + 20 * Math.sin(k * 1.1);
    const bx = a.x + a.nx * a.r * .6, by = a.y + a.ny * a.r * .6;
    const tipx = bx + a.nx * rise + a.tx * -len, tipy = by + a.ny * rise + a.ty * -len;
    const cx = bx + a.nx * (rise * 1.35) + a.tx * -len * .20 + a.nx * 12 * Math.sin(st * 1.6 + k);
    const cy = by + a.ny * (rise * 1.35) + a.ty * -len * .20 + a.ny * 12 * Math.sin(st * 1.6 + k);
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16, iu = 1 - u;
      pts.push({
        x: iu * iu * bx + 2 * iu * u * cx + u * u * tipx,
        y: iu * iu * by + 2 * iu * u * cy + u * u * tipy
      });
    }
    rig.wisps.push({ pts, w: 40 - k * 2 });
  }

  /* 背鳍 */
  for (let j = 6; j < 36; j += 2) {
    const p = nodes[j];
    const h = 6 + p.r * .3 + 3 * Math.sin(j * .7);
    rig.spines.push({
      bx: p.x + p.tx * (8 + p.r * .1), by: p.y + p.ty * (8 + p.r * .1),
      ax: p.x + p.nx * (p.r + h) + p.tx * -20,
      ay: p.y + p.ny * (p.r + h) + p.ty * -20,
      cx: p.x + p.tx * (-15 - p.r * .12), cy: p.y + p.ty * (-15 - p.r * .12)
    });
  }

  /* 火焰尾 */
  const last = nodes[NSP - 1];
  rig.tailTip = last;
  for (let k = 0; k < 3; k++) {
    const kk = k - 1;
    const len = 120 + 30 * (1 - Math.abs(kk));
    const bx = last.x, by = last.y;
    const tipx = bx + last.tx * -len + last.nx * (kk * 64 + 6 * Math.sin(st * 2 + k));
    const tipy = by + last.ty * -len + last.ny * (kk * 64 + 6 * Math.sin(st * 2 + k));
    const cx = bx + last.tx * (-len * .25) + last.nx * (kk * 26);
    const cy = by + last.ty * (-len * .25) + last.ny * (kk * 26);
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, iu = 1 - u;
      pts.push({
        x: iu * iu * bx + 2 * iu * u * cx + u * u * tipx,
        y: iu * iu * by + 2 * iu * u * cy + u * u * tipy
      });
    }
    rig.tail.push({ pts, w: 52 - Math.abs(kk) * 10 });
  }

  /* 四肢 */
  const legAt = (j, phase, far, front) => {
    const n = nodes[j];
    const off = far ? -16 : 6;
    const bx = n.x + n.nx * off, by = n.y + n.ny * off;
    const bvx = -n.nx * .40, bvy = -n.ny * .40 + .64;
    const belly = Math.atan2(bvy, bvx);
    const sway = Math.sin(st * 1.05 + phase);
    const a1 = belly + (front ? -.78 : .72) + sway * .14;
    const L1 = 96, L2 = 80;
    const ex = bx + Math.cos(a1) * L1, ey = by + Math.sin(a1) * L1;
    const a2 = a1 + (front ? 1.5 : -1.36) + Math.sin(st * 1.05 + phase + 1.1) * .16;
    const wx = ex + Math.cos(a2) * L2, wy = ey + Math.sin(a2) * L2;
    const toes = [];
    for (let k = -1; k <= 1; k++) {
      const ta = a2 + (front ? -.5 : .5) + k * .52 + Math.sin(st * 1.5 + phase + k) * .05;
      const tl = 32 - Math.abs(k) * 5;
      const tipx = wx + Math.cos(ta) * tl, tipy = wy + Math.sin(ta) * tl;
      toes.push([
        { x: wx, y: wy },
        { x: tipx, y: tipy },
        { x: tipx + Math.cos(ta + 1.0) * 18, y: tipy + Math.sin(ta + 1.0) * 18 }
      ]);
    }
    return { pts: [{ x: bx, y: by }, { x: ex, y: ey }, { x: wx, y: wy }], toes, far, w: 46 };
  };
  rig.legs = [legAt(8, .4, true, true), legAt(27, 2.1, true, false), legAt(8, .75, false, true), legAt(27, 2.55, false, false)];
  return rig;
}

function ribbonPath(ctx, nodes, rk = 1, from = 0, to = NSP - 1) {
  ctx.beginPath();
  for (let j = from; j <= to; j++) {
    const p = nodes[j], r = p.r * rk;
    const x = p.x + p.nx * r, y = p.y + p.ny * r;
    j === from ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  for (let j = to; j >= from; j--) {
    const p = nodes[j], r = p.r * rk;
    ctx.lineTo(p.x - p.nx * r, p.y - p.ny * r);
  }
  ctx.closePath();
}

/* 头部：颅骨 + 长吻 + 鼻球的合成剪影 */
function headPath(ctx) {
  ctx.beginPath();
  ctx.ellipse(-10, -4, 35, 29, -.12, 0, TAU);
  ctx.moveTo(14, -22);
  ctx.bezierCurveTo(46, -26, 72, -22, 88, -12);
  ctx.bezierCurveTo(99, -6, 99, 6, 86, 10);
  ctx.bezierCurveTo(62, 17, 30, 15, 12, 8);
  ctx.closePath();
  ctx.moveTo(96, -2);
  ctx.arc(84, -2, 13, 0, TAU);
}
function jawPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(6, 20);
  ctx.bezierCurveTo(36, 28, 66, 30, 92, 26);
  ctx.bezierCurveTo(94, 38, 70, 46, 38, 44);
  ctx.bezierCurveTo(18, 43, 4, 32, 6, 20);
  ctx.closePath();
}
function mouthPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(10, 18);
  ctx.lineTo(94, 8);
  ctx.lineTo(92, 27);
  ctx.lineTo(30, 33);
  ctx.closePath();
}

function withHead(ctx, rig, fn) {
  ctx.save();
  ctx.translate(rig.head.x, rig.head.y);
  ctx.rotate(rig.head.a);
  ctx.scale(rig.head.s, rig.head.s);
  fn();
  ctx.restore();
}

function polyline(ctx, pts, w, color, cap) {
  if (w <= .2) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = cap || 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
}

function taper(ctx, pts, w0, w1, color, segTaper) {
  if (!pts || pts.length < 2) return;
  const L = [], R = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const u = i / (n - 1);
    let w = lerp(w0, w1, u) / 2;
    if (segTaper) w *= segTaper(u);
    L.push({ x: pts[i].x - dy * w, y: pts[i].y + dx * w });
    R.push({ x: pts[i].x + dy * w, y: pts[i].y - dx * w });
  }
  ctx.beginPath();
  ctx.moveTo(L[0].x, L[0].y);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i].x, L[i].y);
  for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i].x, R[i].y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/* 时间轴工具 */
function worldIndexAt(t) { return clamp(Math.floor((t - TITLE) / DUR), 0, NW - 1); }
function localTime(t, i) { return t - (TITLE + i * DUR); }
function sceneAt(t) {
  for (let i = 1; i < NW; i++) {
    const c = TITLE + i * DUR;
    if (t > c - WIPE / 2 && t < c + WIPE / 2) {
      const u = (t - (c - WIPE / 2)) / WIPE;
      return { from: i - 1, to: i, u, wipe: lerp(-50, W + 50, smooth(u)) };
    }
  }
  return null;
}

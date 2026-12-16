/* =====================================================================
   龙行六界 — core
   One spine, one path, six renderers. Everything below is hand-drawn
   with Canvas 2D; nothing is loaded from the network.
   ===================================================================== */
'use strict';

const TAU = Math.PI * 2;
const W = 1600;
const H = 900;
const CX = W / 2;
const CY = H / 2;
const TITLE_LEN = 1.0;
const WORLD_LEN = 7.0;
const NWORLDS = 6;
const WORLDS_START = TITLE_LEN;
const WORLDS_END = TITLE_LEN + WORLD_LEN * NWORLDS;
const GALLERY_LEN = 7.0;
const DURATION = WORLDS_END + GALLERY_LEN;
const CUT_LEN = 0.56;
const BOUNDS = [1, 8, 15, 22, 29, 36, 43];

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const smoother = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
const mod = (v, m) => ((v % m) + m) % m;
const rnd = (seed) => {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const rgba = (r, g, b, a = 1) => `rgba(${r|0},${g|0},${b|0},${a})`;
const norm = (x, y) => { const l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l }; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const rot = (x, y, a) => ({ x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) });
const pick = (arr, u) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(u * arr.length)))];

function pathFromPoints(points, close = true) {
  const p = new Path2D();
  if (!points.length) return p;
  p.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) p.lineTo(points[i].x, points[i].y);
  if (close) p.closePath();
  return p;
}

/* A smooth polyline through a list of points. */
function smoothPath(points, closed = false) {
  const p = new Path2D();
  const n = points.length;
  if (!n) return p;
  p.moveTo(points[0].x, points[0].y);
  const P = (i) => points[closed ? mod(i, n) : clamp(i, 0, n - 1)];
  const count = closed ? n : n - 1;
  for (let i = 0; i < count; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    p.bezierCurveTo(c1x, c1y, c2x, c2y, p2.x, p2.y);
  }
  if (closed) p.closePath();
  return p;
}

/* =====================================================================
   航迹 — a closed, gently irregular loop inside the 16:9 frame
   ===================================================================== */
const PATH = (() => {
  const raw = [
    [0.500, 0.292], [0.712, 0.224], [0.878, 0.300],
    [0.905, 0.486], [0.758, 0.635], [0.530, 0.684],
    [0.298, 0.731], [0.118, 0.602], [0.110, 0.400],
    [0.286, 0.264]
  ];
  const cp = raw.map(([x, y]) => ({ x: x * W, y: y * H }));
  const dense = [];
  const n = cp.length;
  const SUB = 150;
  for (let i = 0; i < n; i++) {
    const p0 = cp[(i - 1 + n) % n], p1 = cp[i], p2 = cp[(i + 1) % n], p3 = cp[(i + 2) % n];
    for (let k = 0; k < SUB; k++) {
      const t = k / SUB, t2 = t * t, t3 = t2 * t;
      dense.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)
      });
    }
  }
  const M = dense.length;
  const cum = new Float64Array(M + 1);
  for (let i = 1; i <= M; i++) {
    const a = dense[i - 1], b = dense[i % M];
    cum[i] = cum[i - 1] + Math.hypot(b.x - a.x, b.y - a.y);
  }
  const len = cum[M];
  const N = 4000;
  const xs = new Float32Array(N), ys = new Float32Array(N);
  let j = 0;
  for (let i = 0; i < N; i++) {
    const s = (i / N) * len;
    while (j < M - 1 && cum[j + 1] < s) j++;
    const a = dense[j], b = dense[(j + 1) % M];
    const seg = cum[j + 1] - cum[j] || 1;
    const f = (s - cum[j]) / seg;
    xs[i] = a.x + (b.x - a.x) * f;
    ys[i] = a.y + (b.y - a.y) * f;
  }
  function at(s) {
    const u = mod(s, len) / len * N;
    const i0 = Math.floor(u) % N, i1 = (i0 + 1) % N, f = u - Math.floor(u);
    const i2 = (i1 + 1) % N, i3 = (i0 - 1 + N) % N;
    let tx = xs[i2] - xs[i3], ty = ys[i2] - ys[i3];
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    return {
      x: xs[i0] + (xs[i1] - xs[i0]) * f,
      y: ys[i0] + (ys[i1] - ys[i0]) * f,
      tx, ty,
      nx: ty, ny: -tx
    };
  }
  return { len, at, xs, ys };
})();

const CYCLE = 15.0;
const PATH_SPEED = PATH.len / CYCLE;
/* The path is phase-shifted so the 8-bit pearl is collected while the
   dragon is in a clear, upright part of its loop. The offset is shared by
   every renderer, so the spine still lines up exactly at every cut. */
const PATH_TIME_OFFSET = 5.0;
/* The whole dragon is framed a little inside the 16:9 window so that
   antlers, whiskers and claws stay inside the frame throughout the loop. */
const RIG_SCALE = 0.82;

/* =====================================================================
   共享骨架 — the one dragon every world agrees on
   NSP spine nodes, from the neck (0) to the tail tip (last).
   ===================================================================== */
const NSP = 58;
const SPACING = 18;
const RADII = (() => {
  const out = [];
  for (let i = 0; i < NSP; i++) {
    let r;
    if (i <= 2) r = 35 + i * 2.5;
    else if (i <= 10) r = 40 + (i - 2) / 8 * 15;
    else if (i <= 18) r = 55 - (i - 10) / 8 * 3;
    else r = 52 - 47 * Math.pow((i - 18) / (NSP - 19), 0.86);
    out.push(r);
  }
  return out;
})();

/* Head, in local +x-forward / +y-down coordinates. */
const HEAD_GEOM = {
  upper: [
    [-24,-33],[-7,-44],[14,-55],[38,-64],[62,-64],[84,-58],[106,-50],
    [128,-41],[149,-32],[167,-25],[182,-20],[191,-11],[188,-2],[176,2],
    [160,-1],[143,-5],[126,-7],[109,-7],[93,-6],[76,-3],[58,-7],[41,-17],
    [21,-24],[1,-26],[-15,-29]
  ],
  lower: [
    [52,-4],[70,1],[91,6],[115,11],[138,15],[158,19],[172,23],[179,31],
    [164,37],[142,38],[118,36],[95,32],[73,26],[53,17],[38,8],[34,0],[41,-5]
  ],
  mouth: [
    [64,-4],[86,-3],[108,-3],[130,0],[152,4],[171,13],[158,16],[136,12],
    [112,8],[88,4],[70,1]
  ],
  eye: { x: 58, y: -33, rx: 10.5, ry: 6.2 },
  eyebrow: [
    { x: 33, y: -43 }, { x: 48, y: -53 }, { x: 68, y: -52 }, { x: 84, y: -45 }
  ],
  nose: { x: 178, y: -14, rx: 13, ry: 9 },
  fangsUpper: [
    { x: 126, y: -5, w: 7, h: 15 }, { x: 147, y: -1, w: 6, h: 12 },
    { x: 164, y: 0, w: 5, h: 9 }, { x: 106, y: -7, w: 5, h: 10 }
  ],
  fangsLower: [
    { x: 121, y: 14, w: 6, h: 12 }, { x: 144, y: 18, w: 5, h: 10 },
    { x: 160, y: 22, w: 4, h: 8 }
  ],
  ear: [
    { x: 17, y: -43 }, { x: 4, y: -67 }, { x: -6, y: -53 }, { x: -2, y: -42 }
  ]
};

const HEAD_LEN = 196;

function antlerBranches(side) {
  const flip = side === 'far';
  const ox = flip ? 19 : 0, oy = flip ? 4 : 0, k = flip ? 0.91 : 1;
  const B = (x, y) => ({ x: 40 + ox + x * k, y: -55 + oy + y * k });
  return [
    { w: 9.5, pts: [B(0, 0), B(-14, -27), B(-34, -50), B(-63, -60), B(-86, -61)] },
    { w: 6.8, pts: [B(-14, -27), B(-9, -51), B(-4, -74), B(-4, -92)] },
    { w: 6.2, pts: [B(-34, -50), B(-37, -76), B(-35, -99), B(-30, -112)] },
    { w: 5.4, pts: [B(-63, -60), B(-78, -82), B(-84, -100)] },
    { w: 4.5, pts: [B(-7, -55), B(3, -67), B(12, -75)] }
  ];
}

function makeWhiskers(t) {
  const out = [];
  const paths = [
    { base: [180, -8], start: -0.56, bend: -2.15, len: 250, phase: 0.0, up: true },
    { base: [177, 14], start: 0.32, bend: 2.05, len: 232, phase: 1.6, up: false }
  ];
  for (const p of paths) {
    const pts = [];
    const N = 23;
    let x = p.base[0], y = p.base[1];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const a = p.start + p.bend * Math.pow(u, 1.22)
        + 0.20 * Math.sin(t * 1.65 + u * 5.6 + p.phase) * (0.25 + u)
        + 0.05 * Math.sin(t * 0.9 + p.phase);
      pts.push({ x, y });
      x += Math.cos(a) * (p.len / N);
      y += Math.sin(a) * (p.len / N);
    }
    out.push({ pts, upper: p.up });
  }
  return out;
}

function makeBeard(t) {
  const out = [];
  const roots = [[82, 28], [99, 32], [116, 35], [133, 34], [148, 29]];
  roots.forEach((r, i) => {
    const pts = [];
    const N = 7;
    let x = r[0], y = r[1];
    const len = 58 + i * 5 + (i % 2) * 14;
    for (let k = 0; k <= N; k++) {
      const u = k / N;
      const a = 1.12 + 0.18 * i + 1.0 * u + 0.16 * Math.sin(t * 1.7 + i * 1.2 + u * 4);
      pts.push({ x, y });
      x += Math.cos(a) * (len / N);
      y += Math.sin(a) * (len / N);
    }
    out.push(pts);
  });
  return out;
}

function buildMane(rig) {
  const tufts = [];
  const defs = [
    [1, 122, 30, 0.0], [3, 106, 27, 0.7], [5, 116, 29, 1.3],
    [7, 102, 26, 2.0], [9, 96, 24, 2.6], [11, 86, 22, 3.2],
    [13, 78, 20, 3.8], [15, 68, 18, 4.4], [17, 58, 16, 5.0]
  ];
  for (const [j, baseLen, width, phase] of defs) {
    const n = rig.nodes[j];
    const f = { x: n.tx, y: n.ty };
    const up = { x: n.ux, y: n.uy };
    const back = { x: -f.x, y: -f.y };
    const len = baseLen * (1 + 0.07 * Math.sin(rig.t * 1.9 + phase));
    const wave = Math.sin(rig.t * 2.1 + phase) * len * 0.17;
    const root = { x: n.x + up.x * (n.r * 0.80) - f.x * 7, y: n.y + up.y * (n.r * 0.80) - f.y * 7 };
    const ctrl1 = {
      x: root.x + back.x * len * 0.44 + up.x * (len * 0.34 + wave * 0.4),
      y: root.y + back.y * len * 0.44 + up.y * (len * 0.34 + wave * 0.4)
    };
    const tip = {
      x: root.x + back.x * len + up.x * (len * 0.52 + wave),
      y: root.y + back.y * len + up.y * (len * 0.52 + wave)
    };
    const ctrl2 = {
      x: root.x + back.x * len * 0.62 + up.x * (len * 0.16 - wave * 0.15),
      y: root.y + back.y * len * 0.62 + up.y * (len * 0.16 - wave * 0.15)
    };
    const rootA = { x: root.x + f.x * width * 0.55, y: root.y + f.y * width * 0.55 };
    const rootB = { x: root.x - f.x * width * 0.55, y: root.y - f.y * width * 0.55 };
    tufts.push({ j, rootA, rootB, ctrl1, ctrl2, tip, width, up, back, phase });
  }
  return tufts;
}

function buildSpines(rig) {
  const out = [];
  for (let j = 3; j < NSP - 4; j += 2) {
    const n = rig.nodes[j];
    const len = (j < 18 ? 19 : 14) + 6 * Math.sin(j * 0.7);
    const sway = Math.sin(rig.t * 2.0 - j * 0.35) * 5;
    out.push({
      base: { x: n.x + n.ux * (n.r * 0.82), y: n.y + n.uy * (n.r * 0.82) },
      a: { x: n.x - n.tx * 10 + n.ux * n.r * 0.82, y: n.y - n.ty * 10 + n.uy * n.r * 0.82 },
      b: { x: n.x + n.tx * 10 + n.ux * n.r * 0.82, y: n.y + n.ty * 10 + n.uy * n.r * 0.82 },
      tip: {
        x: n.x - n.tx * 7 + n.ux * (n.r + len) + n.ty * sway,
        y: n.y - n.ty * 7 + n.uy * (n.r + len) - n.tx * sway
      }
    });
  }
  return out;
}

const LEG_DEFS = [
  { node: 8,  back: true,  scale: 0.86, phase: 0.4, upper: -0.24, fore: 0.66, hand: 0.34, off: -5, far: true  },
  { node: 11, back: false, scale: 1.00, phase: 1.5, upper: -0.47, fore: 0.50, hand: 0.05, off:  3, far: false },
  { node: 29, back: true,  scale: 0.94, phase: 2.2, upper:  0.34, fore: -0.28, hand: -0.20, off: -3, far: true  },
  { node: 33, back: false, scale: 1.06, phase: 3.0, upper:  0.12, fore: -0.58, hand: -0.12, off:  5, far: false }
];

function buildLegs(rig) {
  const legs = [];
  for (const def of LEG_DEFS) {
    const n = rig.nodes[def.node];
    const f = { x: n.tx, y: n.ty };
    const d = { x: -n.ux, y: -n.uy };           // belly-side normal
    const swing = Math.sin(rig.t * 2.2 + def.phase);
    const swing2 = Math.sin(rig.t * 2.2 + def.phase + 1.15);
    const shoulder = {
      x: n.x + d.x * n.r * 0.56 + f.x * def.off,
      y: n.y + d.y * n.r * 0.56 + f.y * def.off
    };
    const local = (ang) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return norm(f.x * s + d.x * c, f.y * s + d.y * c);
    };
    const upA = def.upper + swing * 0.15;
    const foA = def.fore + swing2 * 0.18;
    const haA = def.hand + swing * 0.09;
    const upperLen = 61 * def.scale, foreLen = 48 * def.scale, palmLen = 17 * def.scale;
    const u = local(upA), fo = local(foA), ha = local(haA);
    const elbow = { x: shoulder.x + u.x * upperLen, y: shoulder.y + u.y * upperLen };
    const wrist = { x: elbow.x + fo.x * foreLen, y: elbow.y + fo.y * foreLen };
    const palm = { x: wrist.x + ha.x * palmLen, y: wrist.y + ha.y * palmLen };
    const clawBase = local(haA + 0.12);
    const claws = [];
    const spreads = [-0.58, -0.08, 0.46];
    const lens = [27, 32, 26];
    for (let c = 0; c < 3; c++) {
      const ca = haA + spreads[c] + swing * 0.08;
      const cd = local(ca);
      const cmid = local(ca + 0.22 + (c - 1) * 0.06);
      const L = lens[c] * def.scale;
      const b = { x: palm.x + clawBase.x * 5, y: palm.y + clawBase.y * 5 };
      claws.push([
        b,
        { x: b.x + cd.x * L * 0.62, y: b.y + cd.y * L * 0.62 },
        { x: b.x + cdir(cd, cmid, L), y: b.y + cdirY(cd, cmid, L) }
      ]);
    }
    function cdir(cd, cmid, L) { return (cd.x * 0.35 + cmid.x * 0.65) * L; }
    function cdirY(cd, cmid, L) { return (cd.y * 0.35 + cmid.y * 0.65) * L; }
    legs.push({
      def, shoulder, elbow, wrist, palm, claws,
      u, fo, ha, scale: def.scale, back: def.back, far: def.far,
      width: [29 * def.scale, 20 * def.scale, 13 * def.scale, 12 * def.scale],
      d, f
    });
  }
  return legs;
}

function buildTail(rig) {
  const n = rig.nodes[NSP - 1];
  const back = { x: -n.tx, y: -n.ty };
  const up = { x: n.ux, y: n.uy };
  const tufts = [];
  for (let k = -4; k <= 4; k++) {
    const spread = k * 0.15 + 0.04 * Math.sin(rig.t * 1.3 + k);
    const len = 96 + 38 * Math.cos(k * 0.43) - 9 * Math.abs(k);
    const pts = [];
    let x = n.x, y = n.y;
    const N = 8;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const a = spread + 0.5 * u * u * (k < 0 ? -1 : 1)
        + 0.18 * Math.sin(rig.t * 2.0 + k * 0.7 + u * 4.5) * u;
      pts.push({ x, y });
      x += (back.x * Math.cos(a) - back.y * Math.sin(a)) * (len / N);
      y += (back.y * Math.cos(a) + back.x * Math.sin(a)) * (len / N);
    }
    tufts.push({ pts, w: 6.4 - Math.abs(k) * 0.5, k });
  }
  return tufts;
}

function buildRig(t) {
  const sHead = (t + PATH_TIME_OFFSET) * PATH_SPEED;
  const nodes = [];
  for (let j = 0; j < NSP; j++) {
    const p = PATH.at(sHead - j * SPACING);
    const env = Math.min(1, j / 4) * (1 - 0.28 * smooth((j - 39) / 18));
    const lat = (27 * Math.sin(j * 0.56 - t * 2.28) + 9 * Math.sin(j * 0.19 + t * 1.1)) * env;
    const lift = 15 * Math.exp(-j / 3.1) * Math.sin(0.6 + j * 0.12);
    const x = p.x + p.nx * lat + p.nx * lift;
    const y = p.y + p.ny * lat + p.ny * lift;
    nodes.push({
      x, y, j, r: RADII[j] * (1 + 0.028 * Math.sin(t * 1.5 - j * 0.31)),
      tx: p.tx, ty: p.ty, ux: p.nx, uy: p.ny
    });
  }
  // Smooth tangents from neighbouring node positions.
  for (let j = 0; j < NSP; j++) {
    const a = nodes[Math.max(0, j - 1)], b = nodes[Math.min(NSP - 1, j + 1)];
    let tx = a.x - b.x, ty = a.y - b.y;
    if (j === 0) { tx = nodes[0].x - nodes[1].x; ty = nodes[0].y - nodes[1].y; }
    if (j === NSP - 1) { tx = nodes[NSP - 2].x - nodes[NSP - 1].x; ty = nodes[NSP - 2].y - nodes[NSP - 1].y; }
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    nodes[j].tx = tx; nodes[j].ty = ty;
    nodes[j].ux = ty; nodes[j].uy = -tx;
  }
  const n0 = nodes[0];
  const head = {
    x: n0.x + n0.tx * 10,
    y: n0.y + n0.ty * 10,
    a: Math.atan2(n0.ty, n0.tx) + 0.035 * Math.sin(t * 1.35),
    s: 1.0
  };
  const rig = {
    t, nodes, head,
    antlers: antlerBranches('near'), antlersFar: antlerBranches('far'),
    whiskers: makeWhiskers(t), beard: makeBeard(t),
    tail: [],
    sx: n0.x, sy: n0.y
  };
  rig.legs = buildLegs(rig);
  rig.mane = buildMane(rig);
  rig.spines = buildSpines(rig);
  rig.tail = buildTail(rig);
  // Frame the complete rig (spine, limbs, mane, tail, head) inside the screen.
  const sc = RIG_SCALE;
  const toFrame = (p) => {
    p.x = CX + (p.x - CX) * sc;
    p.y = CY + (p.y - CY) * sc;
    return p;
  };
  for (const n of nodes) { n.x = CX + (n.x - CX) * sc; n.y = CY + (n.y - CY) * sc; n.r *= sc; }
  rig.head.x = CX + (rig.head.x - CX) * sc;
  rig.head.y = CY + (rig.head.y - CY) * sc;
  rig.head.s *= sc;
  for (const leg of rig.legs) {
    toFrame(leg.shoulder); toFrame(leg.elbow); toFrame(leg.wrist); toFrame(leg.palm);
    for (const claw of leg.claws) for (const p of claw) toFrame(p);
    leg.width = leg.width.map(v => v * sc);
    leg.scale *= sc;
  }
  for (const tuft of rig.mane) {
    toFrame(tuft.rootA); toFrame(tuft.rootB); toFrame(tuft.ctrl1); toFrame(tuft.ctrl2); toFrame(tuft.tip);
    tuft.width *= sc;
  }
  for (const s of rig.spines) {
    toFrame(s.base); toFrame(s.a); toFrame(s.b); toFrame(s.tip);
  }
  for (const tuft of rig.tail) {
    for (const p of tuft.pts) toFrame(p);
    tuft.w *= sc;
  }
  rig.sx = CX + (rig.sx - CX) * sc;
  rig.sy = CY + (rig.sy - CY) * sc;
  return rig;
}

/* Transform a local head point to film coordinates. */
function headPt(rig, lx, ly) {
  const c = Math.cos(rig.head.a), s = Math.sin(rig.head.a), k = rig.head.s;
  return { x: rig.head.x + (lx * c - ly * s) * k, y: rig.head.y + (lx * s + ly * c) * k };
}

/* =====================================================================
   Frame / transition timing
   ===================================================================== */
function worldStart(i) { return WORLDS_START + i * WORLD_LEN; }
function worldLocal(t, i) { return t - worldStart(i); }

function transitionAt(t) {
  // Title card stays untouched for its full 1.0 s. Its frame border then
  // sweeps away to introduce world 1.
  if (t >= 1.0 && t < 1.0 + CUT_LEN) {
    const u = (t - 1.0) / CUT_LEN;
    return { from: 'title', to: 0, x: W * smoother(u), k: u };
  }
  for (let j = 1; j < BOUNDS.length - 1; j++) {
    const b = BOUNDS[j];
    if (t >= b - CUT_LEN / 2 && t < b + CUT_LEN / 2) {
      const u = (t - (b - CUT_LEN / 2)) / CUT_LEN;
      return { from: j - 1, to: j, x: W * smoother(u), k: u };
    }
  }
  if (t >= WORLDS_END && t < WORLDS_END + CUT_LEN) {
    const u = (t - WORLDS_END) / CUT_LEN;
    return { from: 5, to: 'gallery', x: W * smoother(u), k: u };
  }
  return null;
}

function worldAt(t) {
  return clamp(Math.floor((t - WORLDS_START) / WORLD_LEN), 0, NWORLDS - 1);
}

/* =====================================================================
   Small drawing helpers shared by renderers
   ===================================================================== */
function fillPoly(ctx, pts, color) {
  if (!pts.length) return;
  const X = (p) => Array.isArray(p) ? p[0] : p.x;
  const Y = (p) => Array.isArray(p) ? p[1] : p.y;
  ctx.beginPath();
  ctx.moveTo(X(pts[0]), Y(pts[0]));
  for (let i = 1; i < pts.length; i++) ctx.lineTo(X(pts[i]), Y(pts[i]));
  ctx.closePath();
  if (color) { ctx.fillStyle = color; ctx.fill(); }
}

/* Union of spine discs and connecting quads: a smooth, tapering body. */
function fillBody(ctx, rig, color, extra = 0, from = 0, to = NSP - 1) {
  ctx.beginPath();
  for (let j = from; j < to; j++) {
    const a = rig.nodes[j], b = rig.nodes[j + 1];
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
    const px = -dy / l, py = dx / l;
    const ra = a.r + extra, rb = b.r + extra;
    ctx.moveTo(a.x + px * ra, a.y + py * ra);
    ctx.lineTo(b.x + px * rb, b.y + py * rb);
    ctx.lineTo(b.x - px * rb, b.y - py * rb);
    ctx.lineTo(a.x - px * ra, a.y - py * ra);
    ctx.closePath();
  }
  for (let j = from; j <= to; j++) {
    const n = rig.nodes[j], r = n.r + extra;
    ctx.moveTo(n.x + r, n.y);
    ctx.arc(n.x, n.y, r, 0, TAU);
    ctx.closePath();
  }
  ctx.fillStyle = color;
  ctx.fill();
}

function strokePoly(ctx, pts, color, width, close = false) {
  if (!pts.length) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  if (close) ctx.closePath();
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.stroke();
}

/* Tapered brush-like stroke: several round-capped pieces. */
function taperStroke(ctx, pts, color, w0, w1, mode = 'stroke') {
  if (pts.length < 2) return;
  if (mode === 'capsule') {
    ctx.fillStyle = color;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const u = i / (pts.length - 1), w = lerp(w0, w1, u) * 0.5 + 0.4;
      const nx = -(b.y - a.y), ny = b.x - a.x, l = Math.hypot(nx, ny) || 1;
      const ox = nx / l * w, oy = ny / l * w;
      ctx.beginPath();
      ctx.moveTo(a.x + ox, a.y + oy); ctx.lineTo(b.x + ox, b.y + oy);
      ctx.lineTo(b.x - ox, b.y - oy); ctx.lineTo(a.x - ox, a.y - oy);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(a.x, a.y, w, 0, TAU); ctx.fill();
    }
    return;
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = color;
  for (let i = 0; i < pts.length - 1; i++) {
    const u = i / (pts.length - 1);
    ctx.lineWidth = lerp(w0, w1, u);
    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
    ctx.stroke();
  }
}

/* Curved claw, filled and strong, used by silhouette renderers. */
function drawClaw(ctx, pts, color, baseW, style = 'fill') {
  const [b, c, t] = pts;
  if (style === 'stroke') {
    ctx.strokeStyle = color; ctx.lineWidth = baseW; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(t.x, t.y); ctx.stroke();
    return;
  }
  // A thin, curved triangle.
  const mx = (b.x + c.x) / 2, my = (b.y + c.y) / 2;
  const dx = c.x - b.x, dy = c.y - b.y, l = Math.hypot(dx, dy) || 1;
  const ox = -dy / l * baseW * 0.5, oy = dx / l * baseW * 0.5;
  const dx2 = t.x - c.x, dy2 = t.y - c.y, l2 = Math.hypot(dx2, dy2) || 1;
  const ox2 = -dy2 / l2 * baseW * 0.3, oy2 = dx2 / l2 * baseW * 0.3;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(b.x + ox, b.y + oy);
  ctx.quadraticCurveTo(mx + ox * 1.25, my + oy * 1.25, t.x, t.y);
  ctx.quadraticCurveTo(mx - ox * 0.35, my - oy * 0.35, b.x - ox, b.y - oy);
  ctx.closePath(); ctx.fill();
  if (ox2 || oy2) {
    ctx.beginPath();
    ctx.moveTo(c.x + ox2, c.y + oy2);
    ctx.quadraticCurveTo(c.x + dx2 * 0.55 + ox2, c.y + dy2 * 0.55 + oy2, t.x, t.y);
    ctx.quadraticCurveTo(c.x + dx2 * 0.55 - ox2, c.y + dy2 * 0.55 - oy2, c.x - ox2, c.y - oy2);
    ctx.closePath(); ctx.fill();
  }
}

/* Flowing mane tuft, and its carved inner vein. */
function manePath(t) {
  const p = new Path2D();
  p.moveTo(t.rootA.x, t.rootA.y);
  p.quadraticCurveTo(t.ctrl1.x, t.ctrl1.y, t.tip.x, t.tip.y);
  p.quadraticCurveTo(t.ctrl2.x, t.ctrl2.y, t.rootB.x, t.rootB.y);
  p.closePath();
  return p;
}

function fillManeTuft(ctx, t, color, veinColor, veinWidth = 2) {
  ctx.fillStyle = color;
  ctx.fill(manePath(t));
  if (veinColor) {
    const a = { x: (t.rootA.x + t.rootB.x) / 2, y: (t.rootA.y + t.rootB.y) / 2 };
    ctx.strokeStyle = veinColor;
    ctx.lineWidth = veinWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(t.ctrl1.x, t.ctrl1.y, t.tip.x, t.tip.y);
    ctx.stroke();
  }
}

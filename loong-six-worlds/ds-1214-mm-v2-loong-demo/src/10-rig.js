/* ==========================================================================
   10-rig.js — ONE shared skeletal rig for the dragon
   Flight path is periodic (7.5 s) so every world cut lands on the same phase.
   Every renderer receives the exact same rig object for a given film time.
   ========================================================================== */

const RIG_PERIOD = 7.5;
const RIG_MAX_R = 31;                    // mid-body radius at scale 1
const HEAD_SCALE = 1.06;

/* Continuous periodic flight path (one lap per world). */
function headPath(t) {
  const a = TAU * t / RIG_PERIOD;
  // smooth closed flight loop, minimum curvature radius ≈ 72 px (no cusps even in the big Song close-up)
  return {
    x: 640 + 356.3 * Math.sin(a + 2.932) + 36.18 * Math.sin(2 * a + 2.920),
    y: 360 + 101.29 * Math.sin(a + 2.993) - 91.80 * Math.sin(2 * a + 2.714)
  };
}

/* shared head geometry, head-local coordinates: +x forward, +y down */
const HEAD = {
  upper: [[-34,-6],[-31,-22],[-18,-34],[-2,-39],[15,-36],[30,-30],[45,-25],[58,-21],[70,-19],[79,-12],[79,-4],[71,1],[61,0],[52,4],[42,8],[28,11],[12,15],[-5,18],[-20,18],[-31,10],[-36,1]],
  mouth: [[-2,12],[14,12],[30,10],[44,7],[58,2],[70,2],[66,12],[55,17],[38,18],[20,17],[4,15]],
  jaw: [[-2,14],[12,17],[28,20],[44,20],[56,17],[64,13],[70,17],[64,24],[50,27],[32,27],[14,24],[0,20]],
  hinge: [0,14],
  eye: [24,-15, 9, 5, -0.18],
  brow: [[10,-25],[19,-29.5],[29,-29.5],[39,-23]],
  nostril: [[70,-13],[74,-10],[71,-7],[67,-9.5]],
  cheek: [[5,-7],[11,1],[7,9],[-1,11]],
  teethUpper: [[[50,4],[57,2],[53,13]],[[37,8],[43,7],[40,15]],[[63,0],[68,0],[65,7]]],
  teethLower: [[[50,19],[56,18],[53,10]],[[36,20],[41,19],[38,13]],[[61,16],[65,15],[63,10]]],
  antlers: [
    { far: false, main: [[0,-33],[4,-52],[-1,-72],[-12,-92],[-30,-108],[-46,-112]],
      tines: [ [[4,-52],[19,-66],[26,-82],[24,-92]], [[-1,-72],[8,-90],[9,-106]], [[-12,-92],[-10,-112],[-18,-126]], [[-30,-108],[-48,-118],[-58,-114]] ] },
    { far: true, main: [[-12,-29],[-11,-48],[-19,-68],[-31,-85],[-48,-98],[-62,-100]],
      tines: [ [[-11,-48],[-27,-61],[-35,-77]], [[-19,-68],[-13,-86],[-11,-100]], [[-31,-85],[-35,-103],[-43,-113]] ] }
  ]
};

/* whiskers & beard in head-local coords */
const WHISKER_BASE = [
  [[64,-8],[82,-17],[96,-28],[103,-40],[98,-51],[85,-53],[75,-43],[66,-27],[50,-20],[28,-22],[4,-34],[-22,-48],[-48,-50]],
  [[60,5],[78,13],[94,24],[102,36],[96,47],[83,47],[72,36],[61,23],[42,24],[20,36],[-4,46],[-28,50],[-52,44]]
];
const WHISKER_WAVE = [
  [0,0.4,0.9,1.4,1.9,2.3,2.7,3.1,3.5,4.0,4.4,4.8,5.2],
  [0,0.8,1.3,1.8,2.2,2.6,3.0,3.4,3.8,4.2,4.7,5.1,5.5]
];
const BEARD_BASE = [
  [[13,27],[3,34],[-11,40],[-27,41],[-40,33]],
  [[7,25],[-4,36],[-18,46],[-34,50],[-48,46]],
  [[16,26],[10,37],[0,46],[-12,52],[-24,54]]
];

const R_KEYS = [[0,0.72],[0.05,0.88],[0.17,1.0],[0.34,0.97],[0.52,0.86],[0.70,0.68],[0.84,0.47],[0.94,0.27],[1,0.07]];
const WAVE_KEYS = [[0,0],[0.05,0.35],[0.16,0.85],[0.40,1.0],[0.65,0.9],[0.82,0.62],[0.95,0.3],[1,0]];
function keyLerp(keys, u) {
  if (u <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (u <= keys[i][0]) {
      const a = keys[i - 1], b = keys[i];
      return lerp(a[1], b[1], smooth((u - a[0]) / (b[0] - a[0])));
    }
  }
  return keys[keys.length - 1][1];
}
function bodyRadius(u, scale) { return keyLerp(R_KEYS, u) * RIG_MAX_R * scale; }

function rigFrameAt(rig, s) {
  const f = clamp(s / rig.L) * rig.N;
  const i = Math.min(rig.N - 1, Math.floor(f)), k = f - i;
  const a = rig.frames[i], b = rig.frames[i + 1];
  const fwdX = lerp(a.fwdX, b.fwdX, k), fwdY = lerp(a.fwdY, b.fwdY, k);
  const fl = Math.hypot(fwdX, fwdY) || 1;
  return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), r: lerp(a.r, b.r, k), u: s / rig.L,
           fwdX: fwdX / fl, fwdY: fwdY / fl, downX: -fwdY / fl, downY: fwdX / fl };
}

/* rotate a local point about another local point */
function rotPt(p, c, ang) {
  const cs = Math.cos(ang), sn = Math.sin(ang);
  const dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * cs - dy * sn, c[1] + dx * sn + dy * cs];
}

function buildRig(rigT, scale = 1) {
  const L = 600 * scale;
  const N = 56;

  /* 1. walk backwards in time along the flight path, collecting arc length */
  const dt = 0.012;
  const raw = [];
  let prev = headPath(rigT), acc = 0;
  raw.push({ x: prev.x, y: prev.y, s: 0 });
  for (let k = 1; k < 720; k++) {
    const pt = headPath(rigT - k * dt);
    acc += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    raw.push({ x: pt.x, y: pt.y, s: acc });
    prev = pt;
    if (acc > L + 130) break;
  }

  /* 2. sample spine frames at equal arc lengths */
  const bx = new Array(N + 1), by = new Array(N + 1), bu = new Array(N + 1);
  let hi = 0;
  for (let i = 0; i <= N; i++) {
    const s = L * i / N;
    while (hi < raw.length - 2 && raw[hi + 1].s < s) hi++;
    const a = raw[hi], b = raw[Math.min(raw.length - 1, hi + 1)];
    const k = b.s > a.s ? clamp((s - a.s) / (b.s - a.s)) : 0;
    bx[i] = lerp(a.x, b.x, k); by[i] = lerp(a.y, b.y, k); bu[i] = s / L;
  }

  /* 3. base forward tangents, then lateral serpentine undulation travelling tailward */
  const fwd0 = [];
  for (let i = 0; i <= N; i++) {
    let fx, fy;
    if (i === 0) {
      const h = headPath(rigT + 0.015), g = headPath(rigT - 0.015);
      fx = h.x - g.x; fy = h.y - g.y;
    } else {
      const ai = Math.max(0, i - 1), bi = Math.min(N, i + 1);
      fx = bx[ai] - bx[bi]; fy = by[ai] - by[bi];
    }
    const len = Math.hypot(fx, fy) || 1;
    fwd0.push([fx / len, fy / len]);
  }
  const px = new Array(N + 1), py = new Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const u = bu[i];
    const amp = keyLerp(WAVE_KEYS, u) * 15 * scale;
    const wave = amp * Math.sin(TAU * (L * u) / (168 * scale) - rigT * 4.0 + 0.35);
    const dnx = -fwd0[i][1], dny = fwd0[i][0];   // down / belly side
    px[i] = bx[i] + dnx * wave;
    py[i] = by[i] + dny * wave;
  }

  /* 4. build final frames */
  const frames = [];
  for (let i = 0; i <= N; i++) {
    let fx, fy;
    if (i === 0) {
      fx = px[0] - px[1]; fy = py[0] - py[1];
    } else if (i === N) {
      fx = px[N - 1] - px[N]; fy = py[N - 1] - py[N];
    } else {
      fx = px[i - 1] - px[i + 1]; fy = py[i - 1] - py[i + 1];
    }
    const len = Math.hypot(fx, fy) || 1; fx /= len; fy /= len;
    const u = bu[i];
    frames.push({ x: px[i], y: py[i], u, s: L * u, r: bodyRadius(u, scale),
                  fwdX: fx, fwdY: fy, downX: -fy, downY: fx });
  }

  /* 5. head frame */
  const hp = headPath(rigT), hn = headPath(rigT + 0.02), hb = headPath(rigT - 0.02);
  const headAngle = Math.atan2(hn.y - hb.y, hn.x - hb.x) + 0.055 * Math.sin(rigT * 1.7) + 0.02 * Math.sin(rigT * 4.1);
  const hs = HEAD_SCALE * scale;
  const head = { x: hp.x, y: hp.y, angle: headAngle, scale: hs,
                 jaw: 0.15 + 0.085 * Math.sin(rigT * 2.15) + 0.04 * Math.sin(rigT * 5.1 + 0.6) };
  const h2s = (lx, ly) => {
    const cs = Math.cos(head.angle), sn = Math.sin(head.angle);
    return [head.x + (lx * cs - ly * sn) * hs, head.y + (lx * sn + ly * cs) * hs];
  };

  const rig = { t: rigT, scale, L, N, frames, head, h2s };
  rig.frameAt = (s) => rigFrameAt(rig, s);

  /* 6. mane — nine flame locks streaming back from the skull and neck */
  const mane = [];
  const maneU = [0.018, 0.048, 0.08, 0.112, 0.15, 0.188, 0.226, 0.264, 0.302, 0.338];
  const maneLen = [90, 112, 98, 122, 104, 126, 108, 118, 100, 86];
  const maneFlare = [30, 43, 35, 47, 38, 48, 40, 39, 31, 25];
  for (let j = 0; j < maneU.length; j++) {
    const s0 = maneU[j] * L, lenS = maneLen[j] * scale, fl = maneFlare[j] * scale;
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const q = k / 8;
      const f = rig.frameAt(Math.min(L * 0.99, s0 + lenS * q));
      const wave = Math.sin(q * 3.6 - rigT * 2.2 + j * 0.85) * (2 + 11 * q) * scale;
      const out = f.r * (0.68 - 0.22 * q) + fl * Math.pow(q, 1.05) - wave;
      pts.push([f.x - f.downX * out, f.y - f.downY * out]);
    }
    mane.push({ pts, w: (15.5 + (j % 2) * 2.5) * scale, j });
  }
  rig.mane = mane;

  /* 7. tail tuft — four flowing locks fanning out behind the tail tip */
  const tip = frames[N], base = frames[Math.round(N * 0.94)];
  const backX = -tip.fwdX, backY = -tip.fwdY, sideX = tip.downX, sideY = tip.downY;
  const tailTuft = [];
  const tuftCfg = [
    { len: 90,  fan: -25, w: 12, ph: 0.2 },
    { len: 116, fan: -8,  w: 16, ph: 1.3 },
    { len: 122, fan: 9,   w: 16, ph: 2.4 },
    { len: 96,  fan: 27,  w: 12, ph: 3.3 }
  ];
  for (let j = 0; j < tuftCfg.length; j++) {
    const cfg = tuftCfg[j], pts = [];
    for (let k = 0; k <= 8; k++) {
      const q = k / 8;
      const along = q * cfg.len * scale;
      const fan = (cfg.fan * scale) * Math.pow(q, 1.15);
      const sw = Math.sin(q * 4.4 - rigT * 2.7 + cfg.ph) * (3 + 8 * q) * scale;
      const lateral = fan + sw;
      // blend from the spine at 0.94L into the tip direction
      const ox = lerp(base.x, tip.x, q) + backX * along + sideX * lateral;
      const oy = lerp(base.y, tip.y, q) + backY * along + sideY * lateral;
      pts.push([ox, oy]);
    }
    tailTuft.push({ pts, w: cfg.w * scale, j });
  }
  rig.tailTuft = tailTuft;

  /* 8. whiskers — long curling barbels, animated in head-local space then projected */
  const whiskers = [];
  for (let w = 0; w < 2; w++) {
    const basePts = WHISKER_BASE[w], ph = WHISKER_WAVE[w];
    const pts = [];
    for (let i = 0; i < basePts.length; i++) {
      const q = i / (basePts.length - 1);
      const amp = (q < 0.08 ? 0 : 0.7 + 7.5 * q);
      let lx = basePts[i][0], ly = basePts[i][1];
      if (i > 0) {
        lx += Math.cos(rigT * 2.1 + ph[i] * 1.3 + w) * amp * 0.55;
        ly += Math.sin(rigT * 2.1 + ph[i] + w * 1.7) * amp;
      }
      pts.push(h2s(lx, ly));
    }
    whiskers.push({ pts, w: 6.2 * hs, tip: 1.0 * hs, which: w });
  }
  rig.whiskers = whiskers;

  /* 9. beard — three short strands under the jaw */
  const beard = [];
  for (let b = 0; b < BEARD_BASE.length; b++) {
    const bp = BEARD_BASE[b], pts = [];
    for (let i = 0; i < bp.length; i++) {
      const q = i / (bp.length - 1);
      let lx = bp[i][0], ly = bp[i][1];
      if (i > 0) {
        const amp = 1.0 + 4.5 * q;
        lx += Math.cos(rigT * 2.6 + i * 0.9 + b) * amp * 0.5;
        ly += Math.sin(rigT * 2.6 + i * 0.8 + b * 1.4) * amp;
      }
      pts.push(h2s(lx, ly));
    }
    beard.push({ pts, w: 7.0 * hs, tip: 0.8 * hs });
  }
  rig.beard = beard;

  /* 10. antlers — shared local geometry with a tiny organic sway */
  const sway = 0.024 * Math.sin(rigT * 1.8) + 0.012 * Math.sin(rigT * 3.7 + 0.8);
  rig.antlers = HEAD.antlers.map(a => {
    const c = a.main[0];
    return { far: a.far,
      main: a.main.map(p => rotPt(p, c, sway)),
      tines: a.tines.map(br => br.map(p => rotPt(p, c, sway))) };
  });

  /* 11. dorsal ridge mounts */
  const ridge = [];
  for (let k = 0; k < 30; k++) {
    const u = lerp(0.045, 0.955, k / 29);
    const f = rig.frameAt(u * L);
    const h = (12 + 9 * Math.sin(u * Math.PI) + 3 * Math.sin(k * 1.7)) * scale;
    ridge.push({ x: f.x - f.downX * f.r * 0.92, y: f.y - f.downY * f.r * 0.92,
                 ox: -f.downX, oy: -f.downY, tx: -f.fwdX, ty: -f.fwdY,
                 h, u, k, fwdX: f.fwdX, fwdY: f.fwdY, r: f.r });
  }
  rig.ridge = ridge;

  /* 12. four clawed limbs, sine-linked paddling */
  const legCfg = [
    { u: 0.155, far: false, front: true,  po: 0.0, k: 0.0 },
    { u: 0.225, far: true,  front: true,  po: 2.5, k: 0.0 },
    { u: 0.505, far: true,  front: false, po: 4.4, k: 0.0 },
    { u: 0.595, far: false, front: false, po: 1.8, k: 0.0 }
  ];
  const legs = [];
  for (const c of legCfg) {
    const f = rig.frameAt(c.u * L);
    const sc = scale * (c.far ? 0.94 : 1.0);
    const g = rigT * (TAU / 1.15) + c.po;
    const fwd = [f.fwdX, f.fwdY], down = [f.downX, f.downY];
    const dir = (a) => [fwd[0] * Math.sin(a) + down[0] * Math.cos(a),
                        fwd[1] * Math.sin(a) + down[1] * Math.cos(a)];
    const root = [f.x + f.downX * f.r * (c.far ? 0.32 : 0.48),
                  f.y + f.downY * f.r * (c.far ? 0.32 : 0.48)];
    let a1, a2, a3;
    if (c.front) {
      a1 = 0.50 + 0.46 * Math.sin(g);
      a2 = a1 - (0.96 + 0.34 * Math.sin(g + 0.9));
      a3 = a2 - (0.34 + 0.26 * Math.sin(g + 1.6));
    } else {
      a1 = -0.36 + 0.46 * Math.sin(g);
      a2 = a1 + (0.90 + 0.34 * Math.sin(g + 0.9));
      a3 = a2 + (0.30 + 0.26 * Math.sin(g + 1.6));
    }
    const L1 = 45 * sc, L2 = 40 * sc, L3 = 15 * sc;
    const d1 = dir(a1), d2 = dir(a2), d3 = dir(a3);
    const elbow = [root[0] + d1[0] * L1, root[1] + d1[1] * L1];
    const wrist = [elbow[0] + d2[0] * L2, elbow[1] + d2[1] * L2];
    const hand = [wrist[0] + d3[0] * L3, wrist[1] + d3[1] * L3];
    // four hooked claws fanning out from the palm
    const claws = [];
    const spreads = [-0.78, -0.27, 0.25, 0.76];
    for (let t = 0; t < spreads.length; t++) {
      const sp = spreads[t];
      const len = (19 + (t === 1 || t === 2 ? 6 : 0)) * sc;
      const ca = a3 + sp + 0.10 * Math.sin(g * 0.5 + t);
      const c0 = [hand[0] + fwd[0] * Math.sin(ca) * 3 * sc + down[0] * Math.cos(ca) * 3 * sc,
                  hand[1] + fwd[1] * Math.sin(ca) * 3 * sc + down[1] * Math.cos(ca) * 3 * sc];
      const mid = dir(ca), curl = dir(ca + 0.62);
      const c1 = [c0[0] + mid[0] * len * 0.58, c0[1] + mid[1] * len * 0.58];
      const c2 = [c1[0] + curl[0] * len * 0.50, c1[1] + curl[1] * len * 0.50];
      claws.push([c0, c1, c2]);
    }
    legs.push({ cfg: c, far: c.far, front: c.front, root, elbow, wrist, hand, claws,
                l1: L1, l2: L2, l3: L3, sc, a1, a2, a3,
                w1: 13.0 * sc, w2: 9.5 * sc, w3: 7.0 * sc, fwd, down });
  }
  rig.legs = legs;

  return rig;
}

/* helper: smooth body silhouette path (top edge head→tail, bottom edge tail→head) */
function bodyPath(ctx, rig, inset = 0) {
  const fr = rig.frames;
  ctx.beginPath();
  ctx.moveTo(fr[0].x - fr[0].downX * (fr[0].r - inset), fr[0].y - fr[0].downY * (fr[0].r - inset));
  for (let i = 1; i <= rig.N; i++) {
    const f = fr[i], r = Math.max(0.5, f.r - inset);
    ctx.lineTo(f.x - f.downX * r, f.y - f.downY * r);
  }
  for (let i = rig.N; i >= 0; i--) {
    const f = fr[i], r = Math.max(0.5, f.r - inset);
    ctx.lineTo(f.x + f.downX * r, f.y + f.downY * r);
  }
  ctx.closePath();
}

/* helper: trace a limb (upper or lower segment) as a soft capsule polygon */
function limbCapsule(ctx, a, b, wa, wb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  ctx.beginPath();
  ctx.moveTo(a[0] + nx * wa, a[1] + ny * wa);
  ctx.lineTo(b[0] + nx * wb, b[1] + ny * wb);
  ctx.lineTo(b[0] - nx * wb, b[1] - ny * wb);
  ctx.lineTo(a[0] - nx * wa, a[1] - ny * wa);
  ctx.closePath();
}

/* helper: draw a tapered ribbon along polyline */
function fillRibbon(ctx, pts, w0, w1, fill, taperPow = 1) {
  ribbonPath(ctx, pts, w0, w1, taperPow);
  ctx.fillStyle = fill; ctx.fill();
}
function strokeRibbon(ctx, pts, w0, w1, stroke, lw, taperPow = 1) {
  ribbonPath(ctx, pts, w0, w1, taperPow);
  ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke();
}

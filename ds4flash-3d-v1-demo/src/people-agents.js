import { L } from './layout.js';
import { HERO_DOORS, HERO_TIMES, heroLocal } from './trains.js';
import { makePath, strollPath, mod, sm, clamp } from './people-path.js';
import { rng } from './tex-core.js';

const SLOPE_BAY = Math.hypot(6.5, 3.34), SLOPE_BANK = Math.hypot(6.1, 3.2);
const GATE_Z = [4.4, 5.2, 6.0, 6.8];
const BAY_Z = [4.51, 5.61, 6.71];
const Y_C = L.CONC_FLOOR, Y_P = L.PLAT_FLOOR, Y_S = .14;

const CLOTHES = [0x1c2a3f, 0x2e3b4e, 0x5b2f2f, 0x7d6a55, 0xc8bfae, 0x3f5b4a, 0x6a3d58, 0x1b1d24, 0x9a4a2d, 0x2c5f73, 0xd9d4c8, 0x4e5a68, 0x8a7a3a, 0x404c3f, 0xa3654b, 0x2f4468, 0x70352b, 0x2b5660, 0xbfa58a, 0x474b7a];
const PANTS = [0x171b22, 0x1f2530, 0x2b3340, 0x3a322b, 0x25303c, 0x14161a, 0x4a4036, 0x2b2e38];
const SKINS = [0xd9a47d, 0xc58e6a, 0xe4b592, 0x9c6a4b, 0xb17b58, 0xe9c2a2, 0x7a5139];
const HAIRS = [0x16110e, 0x2a1d15, 0x3c2a1d, 0x0f0f12, 0x5b4632, 0x8a8a8d, 0x26242a];
const BAGS = [0x2a2f3a, 0x6b3a2a, 0x3e4f4a, 0x9a7b3e, 0x1e2430];

function styleAgent(R, extra = {}) {
  return Object.assign({
    cloth: CLOTHES[Math.floor(R() * CLOTHES.length)], pants: PANTS[Math.floor(R() * PANTS.length)],
    skin: SKINS[Math.floor(R() * SKINS.length)], hair: HAIRS[Math.floor(R() * HAIRS.length)],
    bagColor: BAGS[Math.floor(R() * BAGS.length)], hasBag: R() < .36,
    size: .93 + R() * .13, phone: R() < .38, omega: [41, 43, 45][Math.floor(R() * 3)], phase0: R() * 6.283,
    sleeve: null,
  }, extra);
}

function entryAgent(idx, R) {
  const C = idx < 12 ? 0 : 24; const d = idx % 6, j = Math.floor(idx / 6) % 2;
  const B = C + 8.05 + d * .43 + j * .36 + R() * .15;
  const g = [0, 1, 2][(idx + (idx > 11 ? 1 : 0)) % 3];
  const bayStairs = idx % 4 === 0, bankStairs = idx % 5 === 0;
  const zBay = bayStairs ? BAY_Z[0] : BAY_Z[1], zBank = bankStairs ? BAY_Z[0] : BAY_Z[1], zg = GATE_Z[g];
  const doorX = HERO_DOORS[d];
  const xq = doorX + (j === 0 ? -.56 : .56), zq = 10.8 + j * .26;
  const xs = 11.2 + R() * 1.1, zs = 2.5 + R() * .45;
  const waitExtra = d >= 4 ? .35 + R() * .55 : .55 + R() * 1.5;
  const pts = [
    { x: xs, y: Y_S, z: zs },
    { x: 13.92, y: Y_S, z: 3.2, speed: 1.38 },
    { x: 14.06, y: Y_S, z: zBay, speed: 1.28 },
    { x: 13.44, y: Y_S, z: zBay, speed: .95 },
    { x: 6.9, y: Y_C, z: zBay, dur: SLOPE_BAY / (bayStairs ? .86 : .8), mode: bayStairs ? 'walk' : 'esc' },
    { x: 6.35, y: Y_C, z: zBay, speed: 1.35 },
    { x: 5.0, y: Y_C, z: zg, speed: 1.3 },
    { x: 3.72, y: Y_C, z: zg, speed: 1.12 },
    { hold: .62, label: 'gate', yaw: -Math.PI / 2 },
    { x: 2.28, y: Y_C, z: zg, speed: 1.32, label: 'gatePass' },
    { x: 1.05, y: Y_C, z: zBank, speed: 1.4 },
    { x: -0.5, y: Y_C, z: zBank, speed: 1.28 },
    { x: -6.66, y: Y_P, z: zBank, dur: SLOPE_BANK / (bankStairs ? .86 : .8), mode: bankStairs ? 'walk' : 'esc' },
    { x: -7.22, y: Y_P, z: zBank, speed: 1.2 },
    { x: -7.26, y: Y_P, z: 10.12, speed: 1.35 },
    { x: xq, y: Y_P, z: zq, speed: 1.42 },
    { hold: waitExtra },
    { x: doorX, y: Y_P, z: 9.68, dur: 1.25 },
  ];
  const path = makePath(pts), total = path.duration, s0 = mod(B - total, 48);
  const st = styleAgent(R, { gateLane: g, gateA: path.marks.gate.t0 - .22, gateB: path.marks.gatePass.t1 + .14, boarder: true });
  st.kind = 'entry'; st.debug = { s0, total, gateAbs: mod(s0 + path.marks.gate.t0, 48), boardAbs: B % 48, door: d, j };
  st.eval = (t) => {
    const u = mod(t - s0, 48);
    if (u >= total - 1e-4) return { visible: false, u };
    const sp = path.sample(u);
    const pres = Math.min(sm(clamp(u / .28, 0, 1)), sm(clamp((total - u) / .24, 0, 1)));
    let pose = sp.mode === 'esc' ? 'ride' : sp.moving ? 'walk' : (st.phone ? 'phone' : 'idle');
    return { ...sp, pose, visible: true, presence: pres, u };
  };
  return st;
}

function exitAgent(idx, R) {
  const C = idx < 12 ? 0 : 24; const d = idx % 6, j = Math.floor(idx / 6) % 2;
  const A = C + HERO_TIMES.ALIGHT_START + d * .33 + j * .28 + R() * .14;
  const doorX = HERO_DOORS[d];
  const outx = doorX + (j === 0 ? -.12 : .12);
  const xsEnd = 17.2 + R() * 2.6, zsEnd = 2.45 + R() * .55;
  const mkPts = (mul) => ([
    { x: doorX, y: Y_P, z: 9.68 },
    { x: outx, y: Y_P, z: 10.18, speed: 1.45 * mul },
    { x: -7.26, y: Y_P, z: 10.03, speed: 1.68 * mul },
    { x: -7.26, y: Y_P, z: 6.88, speed: 1.6 * mul },
    { x: -6.7, y: Y_P, z: 6.72, speed: 1.15 * mul },
    { x: -0.55, y: Y_C, z: 6.72, dur: SLOPE_BANK / (.86 * Math.min(1.08, mul)), mode: 'esc' },
    { x: 0.15, y: Y_C, z: 6.76, speed: 1.45 * mul },
    { x: 2.28, y: Y_C, z: 6.8, speed: 1.42 * mul },
    { hold: .55, label: 'gate', yaw: Math.PI / 2 },
    { x: 3.85, y: Y_C, z: 6.8, speed: 1.35 * mul, label: 'gatePass' },
    { x: 5.85, y: Y_C, z: 6.72, speed: 1.45 * mul },
    { x: 6.93, y: Y_C, z: 6.72, speed: 1.05 * mul },
    { x: 13.4, y: Y_S, z: 6.72, dur: SLOPE_BAY / (.86 * Math.min(1.08, mul)), mode: 'esc' },
    { x: 14.05, y: Y_S, z: 6.72, speed: 1.35 * mul },
    { x: 14.02, y: Y_S, z: 3.3, speed: 1.4 * mul },
    { x: 15.4 + R() * 1.2, y: Y_S, z: 2.55 + R() * .35, speed: 1.35 * mul },
    { x: xsEnd, y: Y_S, z: zsEnd, speed: 1.45 * mul },
  ]);
  let path = makePath(mkPts(1));
  if (path.duration > 45.2) path = makePath(mkPts(clamp(path.duration / 44.6, 1.04, 1.42)));
  const total = path.duration;
  const st = styleAgent(R, { gateLane: 3, gateA: path.marks.gate.t0 - .22, gateB: path.marks.gatePass.t1 + .14 });
  st.phone = false; st.kind = 'exit'; st.debug = { A: A % 48, total, gateAbs: mod(A + path.marks.gate.t0, 48), door: d, j, mul: +(total / path.duration).toFixed(2) };
  st.eval = (t) => {
    const u = mod(t - A, 48);
    if (u >= total - 1e-4) return { visible: false, u };
    const sp = path.sample(u);
    const pres = Math.min(sm(clamp(u / .22, 0, 1)), sm(clamp((total - u) / .3, 0, 1)));
    let pose = sp.mode === 'esc' ? 'ride' : sp.moving ? 'walk' : (st.phone ? 'phone' : 'idle');
    return { ...sp, pose, visible: true, presence: pres, u };
  };
  return st;
}

function idleAgent(R, x, z, yaw, y, opts = {}) {
  const ph = R() * 6.283, st = styleAgent(R, { x, z, y, yaw, kind: 'idle' });
  st.phone = opts.phone !== undefined ? opts.phone : R() < .45;
  const W = Math.PI * 2 / 48;
  st.eval = (t) => {
    const sway = opts.sway !== undefined ? opts.sway : .06;
    const x2 = x + Math.sin(t * W + ph) * sway * .07, z2 = z + Math.cos(t * W * 2 + ph * 1.3) * sway * .05;
    return { x: x2, y, z: z2, yaw: yaw + Math.sin(t * W + ph) * .07, pose: st.phone ? 'phone' : 'idle', moving: false, mode: 'hold', visible: true, presence: 1, u: 0 };
  };
  return st;
}

function crosserAgent(cx, off, nearStart, stagger, R, dirSign) {
  const zStart = nearStart ? 3.06 : -5.92, zOther = nearStart ? -5.92 : 3.06;
  const pts = [{ x: cx + off, y: Y_S, z: zStart }];
  const addCross = (fromNear) => {
    if (fromNear) {
      pts.push({ x: cx + off, y: .02, z: 2.72, speed: 1.5 });
      pts.push({ x: cx + off, y: .02, z: -5.2, speed: 1.62 });
      pts.push({ x: cx + off, y: Y_S, z: zOther, speed: 1.32 });
    } else {
      pts.push({ x: cx + off, y: .02, z: -5.2, speed: 1.5 });
      pts.push({ x: cx + off, y: .02, z: 2.72, speed: 1.62 });
      pts.push({ x: cx + off, y: Y_S, z: zOther, speed: 1.32 });
    }
  };
  pts.push({ hold: 6.45 + stagger, yaw: Math.PI / 2 });
  addCross(nearStart);
  const zOtherWalk = nearStart ? -6.45 : 2.88;
  const zStartWalk = nearStart ? 2.88 : -6.45;
  const winX = cx + off + dirSign * (nearStart ? 1.7 + R() * .5 : 1.5 + R() * .5);
  pts.push({ x: winX, y: Y_S, z: zOtherWalk, speed: 1.12 });
  pts.push({ hold: 5.6 + R() * 1.1, yaw: nearStart ? Math.PI : Math.PI / 2 * (dirSign > 0 ? 1 : -1) });
  pts.push({ x: cx + off + dirSign * .12, y: Y_S, z: nearStart ? -5.92 : 3.06, speed: 1.12 });
  let t1 = makePath(pts).duration;
  const target2 = 30.42 + stagger;
  pts.push({ hold: Math.max(.7, target2 - t1) });
  addCross(!nearStart);
  let t2 = makePath(pts).duration;
  const backX = cx + off - dirSign * (1.5 + R() * .4);
  pts.push({ x: backX, y: Y_S, z: zStartWalk, speed: 1.12 });
  const preDur = makePath(pts).duration;
  const rem = 47.4 - preDur - 1.5;
  pts.push({ hold: Math.max(.5, rem), yaw: nearStart ? (dirSign > 0 ? Math.PI / 2 : -Math.PI / 2) : -Math.PI / 2 });
  pts.push({ x: cx + off, y: Y_S, z: zStart, speed: 1.1 });
  pts.push({ hold: 0.001, yaw: Math.PI / 2 });
  const path = makePath(pts);
  // Normalise to exactly 48 s by padding the last hold
  const pad = 48 - path.duration;
  if (pad > 0.01) { pts.push({ hold: pad }); }
  const finalPath = makePath(pts);
  const st = styleAgent(R, { kind: 'crosser' });
  st.eval = (t) => {
    const u = mod(t, 48);
    const sp = finalPath.sample(Math.min(u, finalPath.duration));
    const pose = sp.moving ? 'walk' : (st.phone && u < 6.3 ? 'phone' : 'idle');
    return { ...sp, pose, moving: sp.moving, visible: true, presence: 1, u };
  };
  return st;
}

function strollAgent(R, { x0, x1, z, y = Y_S, speed = 1.42, holdA = 3, holdB = 5, phone = false, yawA, yawB }) {
  const path = strollPath({ x0, x1, z, y, speed, holdA, holdB, yawA, yawB });
  const st = styleAgent(R, { kind: 'stroll' }); st.phone = phone;
  st.eval = (t) => {
    const u = mod(t, 48);
    const sp = path.sample(Math.min(u, path.duration));
    const pose = sp.moving ? 'walk' : (st.phone ? 'phone' : 'idle');
    return { ...sp, pose, moving: sp.moving, visible: true, presence: 1, u };
  };
  return st;
}

export function buildAgents() {
  const R = rng(20261217);
  const agents = [];
  for (let i = 0; i < 24; i++) agents.push(entryAgent(i, R));
  for (let i = 0; i < 24; i++) agents.push(exitAgent(i, R));
  // platform idlers near the cut edge
  const pIdleX = [-19.25, -14.5, -12.55, -6.95, -3.95, 3.85, 6.35, 10.25];
  for (let i = 0; i < pIdleX.length; i++) agents.push(idleAgent(R, pIdleX[i], 11.45 + (i % 3) * .19, Math.PI + (i % 2 ? .12 : -.1), Y_P, { phone: i % 2 === 0, sway: .9 }));
  // concourse idlers: ticket machines, map board, gate watcher
  for (let i = 0; i < 4; i++) agents.push(idleAgent(R, 15.55 + i * .96 + (i % 2 ? .08 : -.06), 4.99 + (i % 2) * .08, Math.PI, Y_C, { phone: false, sway: .7 }));
  agents.push(idleAgent(R, 10.9, 4.78, Math.PI, Y_C, { phone: false, sway: .5 }));
  agents.push(idleAgent(R, 4.45, 6.72, -Math.PI / 2, Y_C, { phone: true, sway: .8 }));
  // Line 2 platform waiters
  for (const [x, z, ph] of [[-4.35, 10.55, 1], [-3.35, 11.15, 0], [-4.6, 11.75, 1]]) agents.push(idleAgent(R, x, z, Math.PI / 2 + .1, L.L2_FLOOR, { phone: !!ph, sway: .7 }));
  // far sidewalk idlers (window shopping, bus stop, shelter)
  agents.push(idleAgent(R, -21.0, -6.32, Math.PI, Y_S, { phone: false, sway: .6 }));
  agents.push(idleAgent(R, -7.15, -6.55, Math.PI, Y_S, { phone: false, sway: .7 }));
  agents.push(idleAgent(R, 7.25, -6.38, Math.PI, Y_S, { phone: true, sway: .7 }));
  agents.push(idleAgent(R, 13.9, -6.3, Math.PI + .1, Y_S, { phone: false, sway: .6 }));
  agents.push(idleAgent(R, -13.65, -6.4, 0, Y_S, { phone: true, sway: .9 }));
  // plaza idlers (right + left columns, 360 orbit life)
  agents.push(idleAgent(R, 23.95, 11.25, -Math.PI * .75, Y_S, { phone: true, sway: .8 }));
  agents.push(idleAgent(R, 22.1, 9.25, -Math.PI / 2, Y_S, { phone: false, sway: .7 }));
  agents.push(idleAgent(R, -23.4, 9.6, Math.PI * .8, Y_S, { phone: true, sway: .8 }));
  // crossers at both crosswalks
  const offs = [-.72, .7, .05, -.35, .42, .85, -.55, .15, -.82, .5];
  for (let cw = 0; cw < 2; cw++) {
    const cx = cw === 0 ? L.CROSS_E : L.CROSS_W;
    for (let k = 0; k < 5; k++) {
      const nearStart = k % 2 === 0;
      const dirSign = cx > 0 ? (k % 2 ? 1 : -1) : 1;
      agents.push(crosserAgent(cx, offs[cw * 5 + k], nearStart, k * .11 + cw * .07, R, dirSign));
    }
  }
  // sidewalk strollers (near)
  for (const s of [
    { x0: -23.2, x1: -2.4, z: 2.46, speed: 1.36 }, { x0: -17.4, x1: 1.8, z: 2.82, speed: 1.4 },
    { x0: 1.2, x1: 12.6, z: 2.55, speed: 1.28 }, { x0: 4.6, x1: 24.2, z: 2.78, speed: 1.44 },
    { x0: -8.6, x1: 9.2, z: 2.34, speed: 1.5 },
  ]) agents.push(strollAgent(R, s));
  // sidewalk strollers (far, avoiding the bus shelter footprint x[-19,-14.3])
  for (const s of [
    { x0: -13.6, x1: 12.2, z: -6.88, speed: 1.42 }, { x0: 10.1, x1: 24.1, z: -6.24, speed: 1.36 },
    { x0: -13.2, x1: -2.2, z: -6.92, speed: 1.15, holdA: 4, holdB: 6 },
    { x0: -1.8, x1: 10.6, z: -6.84, speed: 1.38 }, { x0: -13.8, x1: 2.6, z: -6.18, speed: 1.34, holdA: 3, holdB: 4 },
  ]) agents.push(strollAgent(R, s));
  return agents;
}

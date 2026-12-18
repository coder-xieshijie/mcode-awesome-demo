import * as THREE from 'three';
import { L } from './layout.js';
import { clamp, lerp, rng, pick } from './util.js';

const TAU = Math.PI * 2;
const mod = (x, p) => ((x % p) + p) % p;

class PathBuilder {
  constructor(x, y, z, yaw = 0) { this.x = x; this.y = y; this.z = z; this.yaw = yaw; this.t = 0; this.legs = []; }
  wait(dur, yaw = this.yaw) {
    if (dur <= 0) return this;
    this.legs.push({ t0: this.t, t1: this.t + dur, kind: 'wait', x0: this.x, y0: this.y, z0: this.z, x1: this.x, y1: this.y, z1: this.z, yaw, stride: 0 });
    this.t += dur; this.yaw = yaw; return this;
  }
  move(x, y, z, { speed = 1.25, mode = 'walk' } = {}) {
    const dx = x - this.x, dy = y - this.y, dz = z - this.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 1e-4) return this;
    const dur = dist / speed;
    const h = Math.hypot(dx, dz);
    const yaw = h > 1e-4 ? Math.atan2(dx, dz) : this.yaw;
    this.legs.push({ t0: this.t, t1: this.t + dur, kind: mode, x0: this.x, y0: this.y, z0: this.z, x1: x, y1: y, z1: z, yaw, stride: mode === 'esc' ? 0 : mode === 'stairs' ? .72 : 1 });
    this.t += dur; this.x = x; this.y = y; this.z = z; this.yaw = yaw; return this;
  }
  finish() { return { legs: this.legs, duration: this.t }; }
}

function evalLeg(legs, u) {
  // small number of legs; linear scan is fine
  for (let i = 0; i < legs.length; i++) {
    const l = legs[i];
    if (u >= l.t0 && u < l.t1) {
      const f = (u - l.t0) / Math.max(1e-6, l.t1 - l.t0);
      return { leg: l, x: lerp(l.x0, l.x1, f), y: lerp(l.y0, l.y1, f), z: lerp(l.z0, l.z1, f) };
    }
  }
  const l = legs[legs.length - 1];
  return { leg: l, x: l.x1, y: l.y1, z: l.z1 };
}

const COATS = [0x2c3542, 0x413a35, 0x1f2a2e, 0x5a2f2f, 0x3b4a3a, 0x6a5745, 0x22242a, 0x66434f, 0x34465f, 0x75654f, 0x283039, 0x553e2e, 0x8a7c67, 0x2a3d4a, 0x7b3c35, 0x3e4653];
const PANTS = [0x1a1c21, 0x252b34, 0x2b2925, 0x111216, 0x36363a, 0x182230, 0x302d2a];
const SKINS = [0xe2b28b, 0xc68b60, 0x935c3e, 0x6d482f, 0xf0c6a0, 0xa6714f, 0x7e5338];
const HAIRS = [0x14100d, 0x2a1c14, 0x4b3322, 0x0e0e0f, 0x5a432f, 0x888888, 0x8a5a32];
const BAGS = [0x18181b, 0x3a2a1e, 0x4b1f1f, 0x1c3340, 0x2d3d2e];

function makePerson(index, r) {
  return {
    coat: new THREE.Color(pick(r, COATS)), pants: new THREE.Color(pick(r, PANTS)), skin: new THREE.Color(pick(r, SKINS)),
    hair: new THREE.Color(pick(r, HAIRS)), bag: new THREE.Color(pick(r, BAGS)), hasBag: r() < .33,
    scale: .93 + r() * .095, phase0: r() * TAU, shoe: new THREE.Color(pick(r, [0x0b0c0e, 0x16171a, 0x2c2621])),
  };
}

function doorXs() {
  const centers = [-4.29, 0, 4.29], out = [];
  for (const c of centers) for (const d of L.DOOR_LOCAL) out.push(L.TRAIN_STOP_X + c + d);
  return out;
}

function buildBoarderPath(r, cfg) {
  const { sx, eLane, pLane, gateLane, doorX, gateWait, boardWait } = cfg;
  const zE = L.ENTRY_LANES_Z[eLane], zG = L.GATE_LANES_Z[gateLane], xP = L.PESC_LANES_X[pLane];
  const pb = new PathBuilder(sx, L.STREET_Y, 1.32);
  pb.move(17.45, L.STREET_Y, 2.78, { speed: 1.3 });
  pb.move(17.45, L.STREET_Y, zE, { speed: 1.25 });
  pb.move(L.ENTRY_TOP_X, L.ENTRY_TOP_Y, zE, { speed: 1.15 });
  pb.move(L.ENTRY_BOT_X, L.CONC_FLOOR, zE, { mode: eLane === 0 ? 'stairs' : 'esc', speed: eLane === 0 ? .98 : .72 });
  pb.move(9.25, L.CONC_FLOOR, zE, { speed: 1.3 });
  pb.move(9.25, L.CONC_FLOOR, zG, { speed: 1.3 });
  pb.move(L.GATE_X + .4, L.CONC_FLOOR, zG, { speed: 1.05 });
  pb.wait(gateWait, -Math.PI / 2);
  const gt0 = pb.t + .05;
  pb.move(L.GATE_X - .42, L.CONC_FLOOR, zG, { speed: 1.0 });
  const gt1 = pb.t;
  pb.move(7.0, L.CONC_FLOOR, zG, { speed: 1.25 });
  pb.move(5.65, L.CONC_FLOOR, zG, { speed: 1.25 });
  pb.move(xP, L.CONC_FLOOR, zG + .15, { speed: 1.25 });
  pb.move(xP, L.CONC_FLOOR, 5.52, { speed: 1.2 });
  pb.move(xP, L.CONC_FLOOR, L.PESC_TOP_Z, { speed: 1.0 });
  pb.move(xP, L.PLAT_FLOOR, L.PESC_BOT_Z, { mode: pLane === 0 ? 'stairs' : 'esc', speed: pLane === 0 ? .95 : .72 });
  pb.move(xP, L.PLAT_FLOOR, 11.88, { speed: 1.2 });
  pb.move(doorX, L.PLAT_FLOOR, 10.76, { speed: 1.25 });
  pb.wait(boardWait, Math.PI);
  pb.move(doorX, L.PLAT_FLOOR, 9.84, { speed: 1.0 });
  return { path: pb.finish(), gateEvent: { lane: gateLane, t0: gt0, t1: gt1 } };
}

function buildAlighterPath(r, cfg) {
  const { doorX, gateLane, pLane, eLane, gateWait } = cfg;
  const xP = L.PESC_LANES_X[pLane], zG = L.GATE_LANES_Z[gateLane], zE = L.ENTRY_LANES_Z[eLane];
  const pb = new PathBuilder(doorX, L.PLAT_FLOOR, 9.84, 0);
  pb.move(doorX, L.PLAT_FLOOR, 10.45, { speed: 1.1 });
  pb.move(xP, L.PLAT_FLOOR, 10.72, { speed: 1.25 });
  pb.move(xP, L.PLAT_FLOOR, 11.82, { speed: 1.25 });
  pb.move(xP, L.CONC_FLOOR, L.PESC_TOP_Z, { mode: pLane === 0 ? 'stairs' : 'esc', speed: pLane === 0 ? 1.0 : .72 });
  pb.move(xP, L.CONC_FLOOR, 5.52, { speed: 1.2 });
  pb.move(5.65, L.CONC_FLOOR, zG, { speed: 1.25 });
  pb.move(L.GATE_X + .4, L.CONC_FLOOR, zG, { speed: 1.05 });
  pb.wait(gateWait, -Math.PI / 2);
  const gt0 = pb.t + .05;
  pb.move(L.GATE_X - .42, L.CONC_FLOOR, zG, { speed: 1.0 });
  const gt1 = pb.t;
  pb.move(9.25, L.CONC_FLOOR, zG, { speed: 1.25 });
  pb.move(9.25, L.CONC_FLOOR, zE, { speed: 1.25 });
  pb.move(L.ENTRY_BOT_X, L.CONC_FLOOR, zE, { speed: 1.15 });
  pb.move(L.ENTRY_TOP_X, L.ENTRY_TOP_Y, zE, { mode: eLane === 0 ? 'stairs' : 'esc', speed: eLane === 0 ? .98 : .72 });
  pb.move(17.45, L.ENTRY_TOP_Y, zE, { speed: 1.2 });
  pb.move(17.45, L.ENTRY_TOP_Y, 2.78, { speed: 1.25 });
  pb.move(17.45, L.STREET_Y, 1.5, { speed: 1.25 });
  pb.move(21.5, L.STREET_Y, 1.5, { speed: 1.25 });
  pb.move(26.2, L.STREET_Y, 1.5, { speed: 1.2 });
  return { path: pb.finish(), gateEvent: { lane: gateLane, t0: gt0, t1: gt1 } };
}

function buildStrollerPath(r, dir, near) {
  const z = near ? 1.22 + r() * .28 : -6.2 + r() * .22;
  const startX = dir > 0 ? -26.1 : 26.1, endX = -startX;
  const y = L.STREET_Y;
  const pb = new PathBuilder(startX, y, z);
  const speed = 1.24 + r() * .25;
  const split = .42 + r() * .16;
  const pause = r() < .5 ? 1.0 + r() * 1.8 : 0;
  pb.move(lerp(startX, endX, split), y, z, { speed });
  if (pause) pb.wait(pause, dir > 0 ? Math.PI / 2 : -Math.PI / 2);
  pb.move(endX, y, z, { speed });
  return pb.finish();
}

function buildCrosserPath(r, idx, fromNear, jitter) {
  const cx = L.CROSS_X[idx], dx1 = (r() - .5) * 1.5, dx2 = (r() - .5) * 1.5;
  const edgeX = cx < 0 ? -26.15 : 26.15;
  const waitW = 2.6 + r() * 1.8;
  const startZ = fromNear ? 1.3 : -5.85, endZ = fromNear ? -5.85 : 1.3;
  const sideZ = fromNear ? -6.18 : 1.32;
  const pb = new PathBuilder(cx + dx1, L.STREET_Y, startZ, fromNear ? Math.PI : 0);
  pb.wait(waitW, fromNear ? Math.PI : 0);
  pb.move(cx + dx2, L.STREET_Y, endZ, { speed: 1.28 });
  pb.move(cx + dx2, L.STREET_Y, sideZ, { speed: 1.18 });
  pb.move(edgeX, L.STREET_Y, sideZ, { speed: 1.22 });
  return { path: pb.finish(), waitW, jitter };
}

function buildBusWaiterPath(r) {
  const x = 3.35 + r() * 1.7, z = 2.32;
  const pb = new PathBuilder(x, L.STREET_Y, z, Math.PI);
  const waitW = 6 + r() * 4;
  pb.wait(waitW, Math.PI);
  const dir = r() < .5 ? -1 : 1;
  pb.move(x + dir * 2.4, L.STREET_Y, 1.4, { speed: 1.2 });
  pb.move(x + dir * 8.5, L.STREET_Y, 1.35, { speed: 1.25 });
  return pb.finish();
}

function buildLowerIdlePath(r, x, z) {
  const y = L.L2_PLATFORM;
  const pb = new PathBuilder(x, y, z, Math.PI / 2);
  pb.wait(1.2 + r() * 1.2, Math.PI / 2);
  const z2 = Math.min(11.6, z + 1.1 + r() * 1.2);
  pb.move(x + (r() - .5) * .5, y, z2, { speed: .65 });
  pb.wait(5.5 + r() * 2, Math.PI / 2);
  const x2 = clamp(x + (r() - .5) * 1.1, -7.4, -5.25);
  pb.move(x2, y, z2 + (r() - .5) * .4, { speed: .6 });
  pb.wait(3 + r() * 2, Math.PI / 2);
  pb.move(x, y, z, { speed: .65 });
  // pad with waiting so the 24 s loop closes exactly
  const remaining = 24 - pb.t;
  if (remaining > 0) pb.wait(remaining, Math.PI / 2);
  return pb.finish();
}

function buildConcourseIdlePath(r, variant) {
  const y = L.CONC_FLOOR;
  let pb, spot;
  if (variant === 0) {
    const start = [-14.6, 5.1];
    pb = new PathBuilder(start[0], y, start[1], Math.PI);
    pb.wait(1.4, Math.PI);
    pb.move(-14.6, y, 4.28, { speed: .75 }); pb.wait(4.2 + r() * 2.2, Math.PI);
    pb.move(-12.2, y, 4.9, { speed: .8 }); pb.wait(3.0 + r() * 1.8, 0);
    pb.move(-11.75, y, 5.9, { speed: .75 }); pb.wait(3.2 + r() * 1.5, 0);
    pb.move(start[0], y, start[1], { speed: .78 });
  } else if (variant === 1) {
    const start = [-7.1, 5.35];
    pb = new PathBuilder(start[0], y, start[1], Math.PI);
    pb.wait(1.0, Math.PI);
    pb.move(-6.1, y, 4.85, { speed: .7 }); pb.wait(4.0 + r() * 2.0, Math.PI);
    pb.move(-8.1, y, 6.12, { speed: .75 }); pb.wait(3.4 + r() * 1.5, 0);
    pb.move(-10.6, y, 5.4, { speed: .8 }); pb.wait(2.4, 0);
    pb.move(start[0], y, start[1], { speed: .78 });
  } else if (variant === 2) {
    const start = [-18.0, 5.9];
    pb = new PathBuilder(start[0], y, start[1], Math.PI);
    pb.wait(1.2, Math.PI);
    pb.move(-18.2, y, 4.32, { speed: .7 }); pb.wait(5.0 + r() * 2.4, Math.PI);
    pb.move(-16.0, y, 5.0, { speed: .8 }); pb.wait(3.5 + r() * 1.4, 0);
    pb.move(start[0], y, start[1], { speed: .78 });
  } else {
    const start = [-2.1, 6.25];
    pb = new PathBuilder(start[0], y, start[1], Math.PI);
    pb.wait(1.3, Math.PI);
    pb.move(-3.25, y, 5.85, { speed: .7 }); pb.wait(4.8 + r() * 2.0, Math.PI);
    pb.move(-1.4, y, 5.1, { speed: .8 }); pb.wait(2.8 + r() * 1.5, 0);
    pb.move(start[0], y, start[1], { speed: .78 });
  }
  const remaining = 48 - pb.t;
  if (remaining > 0) pb.wait(remaining, Math.PI);
  return pb.finish();
}

export const _debug = { buildBoarderPath, buildAlighterPath, buildStrollerPath, buildCrosserPath, buildLowerIdlePath };

export function buildPeople(scene) {
  const r = rng(20261218);
  const agents = [];
  const dos = doorXs();

  // ---------- commuters entering the station ----------
  for (let i = 0; i < 26; i++) {
    const eLane = r() < .58 ? 0 : 1, pLane = r() < .58 ? 0 : 2;
    const gateLane = Math.floor(r() * 4);
    const { path, gateEvent } = buildBoarderPath(r, {
      sx: 19.6 + r() * 5.2, eLane, pLane, gateLane, doorX: dos[Math.floor(r() * dos.length)],
      gateWait: .28 + r() * .45, boardWait: 1.0 + r() * 3.0,
    });
    const D = path.duration;
    const cyc = r() < .5 ? 0 : 1;
    const B = cyc * 24 + lerp(6.36, 11.52, r());
    if (D > 47.0) console.warn('boarder path too long', D);
    const start = mod(B - D, 48);
    agents.push({ type: 'boarder', path, start, period: 48, gateEvent, ...makePerson(agents.length, r) });
  }
  // ---------- commuters leaving the train ----------
  for (let i = 0; i < 26; i++) {
    const pLane = r() < .58 ? 0 : 1, eLane = r() < .58 ? 0 : 2;
    const gateLane = Math.floor(r() * 4);
    const { path, gateEvent } = buildAlighterPath(r, {
      doorX: dos[Math.floor(r() * dos.length)], gateLane, pLane, eLane, gateWait: .28 + r() * .45,
    });
    const cyc = r() < .5 ? 0 : 1;
    const A = cyc * 24 + lerp(6.28, 11.0, r());
    agents.push({ type: 'alighter', path, start: A, period: 48, gateEvent, ...makePerson(agents.length, r) });
  }
  // ---------- people strolling the two pavements ----------
  for (let i = 0; i < 7; i++) {
    const path = buildStrollerPath(r, i % 2 ? -1 : 1, true);
    agents.push({ type: 'stroller', path, start: r() * 48, period: 48, ...makePerson(agents.length, r) });
  }
  for (let i = 0; i < 6; i++) {
    const path = buildStrollerPath(r, i % 2 ? -1 : 1, false);
    agents.push({ type: 'stroller', path, start: r() * 48, period: 48, ...makePerson(agents.length, r) });
  }
  // ---------- waiting at the bus shelter ----------
  for (let i = 0; i < 2; i++) {
    const path = buildBusWaiterPath(r);
    agents.push({ type: 'busWaiter', path, start: r() * 48, period: 48, ...makePerson(agents.length, r) });
  }
  // ---------- pedestrians crossing when the walk sign is on ----------
  for (let idx = 0; idx < 2; idx++) {
    for (const fromNear of [true, false]) {
      for (let k = 0; k < 3; k++) {
        const jitter = r() * 1.1;
        const { path, waitW } = buildCrosserPath(r, idx, fromNear, jitter);
        const C = mod(L.WALK_START - L.SIGNAL_OFFSET[idx] + jitter - (path.legs[0].t1 - path.legs[0].t0), 24);
        const start = mod(C, 24);
        agents.push({ type: 'crosser', path, start, period: 24, ...makePerson(agents.length, r) });
      }
    }
  }
  // ---------- people waiting on the deep Line 2 platform ----------
  for (let i = 0; i < 3; i++) {
    const path = buildLowerIdlePath(r, [-6.9, -6.15, -5.45][i], [8.6, 9.8, 10.7][i]);
    agents.push({ type: 'lower', path, start: 0, period: 24, ...makePerson(agents.length, r) });
  }

  // ---------- people lingering in the ticket hall ----------
  for (let i = 0; i < 4; i++) {
    const path = buildConcourseIdlePath(r, i);
    agents.push({ type: 'concourse', path, start: 0, period: 48, ...makePerson(agents.length, r) });
  }

  // ============================================================ instancing
  const N = agents.length;
  const group = new THREE.Group(); group.name = 'people'; scene.add(group);
  const mat = (rough = .85) => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: rough, metalness: .03, envMapIntensity: .65 });
  const torsoGeo = new THREE.CapsuleGeometry(.155, .42, 4, 9);
  const headGeo = new THREE.SphereGeometry(.112, 12, 8);
  const hairGeo = new THREE.SphereGeometry(.122, 12, 6, 0, TAU, 0, Math.PI * .56);
  const legGeo = new THREE.BoxGeometry(.105, .74, .13); legGeo.translate(0, -.37, 0);
  const armGeo = new THREE.BoxGeometry(.075, .54, .085); armGeo.translate(0, -.27, 0);
  const bagGeo = new THREE.BoxGeometry(.26, .34, .15);
  const torso = new THREE.InstancedMesh(torsoGeo, mat(.82), N);
  const head = new THREE.InstancedMesh(headGeo, mat(.7), N);
  const hair = new THREE.InstancedMesh(hairGeo, mat(.82), N);
  const legs = new THREE.InstancedMesh(legGeo, mat(.9), N * 2);
  const arms = new THREE.InstancedMesh(armGeo, mat(.84), N * 2);
  const bags = new THREE.InstancedMesh(bagGeo, mat(.75), N);
  for (const m of [torso, head, hair, legs, arms, bags]) { m.frustumCulled = false; group.add(m); }
  torso.castShadow = true; legs.castShadow = true;
  torso.instanceMatrix.setUsage(THREE.DynamicDrawUsage); head.instanceMatrix.setUsage(THREE.DynamicDrawUsage); hair.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  legs.instanceMatrix.setUsage(THREE.DynamicDrawUsage); arms.instanceMatrix.setUsage(THREE.DynamicDrawUsage); bags.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  agents.forEach((a, i) => {
    torso.setColorAt(i, a.coat); arms.setColorAt(2 * i, a.coat); arms.setColorAt(2 * i + 1, a.coat);
    head.setColorAt(i, a.skin); hair.setColorAt(i, a.hair);
    legs.setColorAt(2 * i, a.pants); legs.setColorAt(2 * i + 1, a.pants);
    bags.setColorAt(i, a.bag);
  });
  for (const m of [torso, head, hair, legs, arms, bags]) if (m.instanceColor) m.instanceColor.needsUpdate = true;

  const dummy = new THREE.Object3D();
  const rootM = new THREE.Matrix4(), localM = new THREE.Matrix4(), finalM = new THREE.Matrix4();
  const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0).setPosition(0, -50, 0);
  const gateTargets = [false, false, false, false];
  let lastStats = null;
  const counts = { boarder: 0, alighter: 0, stroller: 0, crosser: 0, busWaiter: 0, lower: 0, concourse: 0 };

  function update(t) {
    for (const k in counts) counts[k] = 0;
    for (let i = 0; i < 4; i++) gateTargets[i] = false;
    let activeTotal = 0;
    for (let i = 0; i < N; i++) {
      const a = agents[i];
      const u = mod(t - a.start, a.period);
      const active = u < a.path.duration;
      if (!active) {
        for (let k = 0; k < 2; k++) {
          legs.setMatrixAt(2 * i + k, HIDDEN); arms.setMatrixAt(2 * i + k, HIDDEN);
        }
        torso.setMatrixAt(i, HIDDEN); head.setMatrixAt(i, HIDDEN); hair.setMatrixAt(i, HIDDEN); bags.setMatrixAt(i, HIDDEN);
        continue;
      }
      activeTotal++; counts[a.type]++;
      if (a.gateEvent) {
        const g = a.gateEvent;
        if (u >= g.t0 - .2 && u <= g.t1 + .2) gateTargets[g.lane] = true;
      }
      const ev = evalLeg(a.path.legs, u), leg = ev.leg;
      const stride = leg.stride;
      const walking = stride > .05;
      const phase = u * 6.283 * 1.62 + a.phase0;
      const swing = walking ? Math.sin(phase) * .5 * stride : 0;
      // idle sway & walking bounce
      let bob = 0, torsoRz = 0;
      if (walking) bob = Math.abs(Math.sin(phase)) * .022 * stride;
      else if (leg.kind === 'wait') { torsoRz = Math.sin(u * 1.35 + a.phase0) * .018; bob = Math.sin(u * 1.35 + a.phase0) * .004; }
      // extra little knee lift during stair descent
      if (leg.kind === 'stairs') bob += Math.abs(Math.sin(phase * 1.0 + .7)) * .01;
      dummy.position.set(ev.x, ev.y + bob, ev.z);
      dummy.rotation.set(0, leg.yaw, 0);
      dummy.scale.setScalar(a.scale);
      dummy.updateMatrix();
      rootM.copy(dummy.matrix);
      // torso
      dummy.position.set(0, 1.135, 0); dummy.rotation.set(0, 0, torsoRz); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); finalM.multiplyMatrices(rootM, dummy.matrix); torso.setMatrixAt(i, finalM);
      // head & hair
      dummy.position.set(0, 1.63, 0); dummy.rotation.set(0, 0, torsoRz * .7); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); finalM.multiplyMatrices(rootM, dummy.matrix); head.setMatrixAt(i, finalM);
      dummy.position.set(0, 1.635, -.006); dummy.updateMatrix(); finalM.multiplyMatrices(rootM, dummy.matrix); hair.setMatrixAt(i, finalM);
      // legs (two instances)
      for (let k = 0; k < 2; k++) {
        const side = k === 0 ? -1 : 1;
        const ang = walking ? (k === 0 ? swing : -swing) : 0;
        dummy.position.set(side * .085, .79, 0); dummy.rotation.set(ang, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); finalM.multiplyMatrices(rootM, dummy.matrix); legs.setMatrixAt(2 * i + k, finalM);
      }
      // arms
      for (let k = 0; k < 2; k++) {
        const side = k === 0 ? -1 : 1;
        let ang = walking ? (k === 0 ? -swing * .72 : swing * .72) : (leg.kind === 'esc' ? .22 : 0);
        dummy.position.set(side * .215, 1.38, 0); dummy.rotation.set(ang, 0, side * .045); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); finalM.multiplyMatrices(rootM, dummy.matrix); arms.setMatrixAt(2 * i + k, finalM);
      }
      // bag
      if (a.hasBag) {
        dummy.position.set(0, 1.16, -.2); dummy.rotation.set(0, 0, torsoRz); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); finalM.multiplyMatrices(rootM, dummy.matrix); bags.setMatrixAt(i, finalM);
      } else bags.setMatrixAt(i, HIDDEN);
    }
    for (const m of [torso, head, hair, legs, arms, bags]) m.instanceMatrix.needsUpdate = true;
    lastStats = { total: N, active: activeTotal, ...counts, gateTargets: gateTargets.slice(), agents };
    return lastStats;
  }
  update(0);
  function sampleAt(t) {
    return agents.map(a => {
      const u = mod(t - a.start, a.period);
      if (u >= a.path.duration) return { active: false };
      const ev = evalLeg(a.path.legs, u);
      return { active: true, type: a.type, x: +ev.x.toFixed(4), y: +ev.y.toFixed(4), z: +ev.z.toFixed(4), yaw: +ev.leg.yaw.toFixed(4), kind: ev.leg.kind };
    });
  }
  return { group, update, getStats: () => lastStats, agents, sampleAt, parts: { torso, head, hair, legs, arms, bags } };
}

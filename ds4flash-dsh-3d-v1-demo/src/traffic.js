import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { L } from './layout.js';
import { box, plane, cyl, clamp, rng } from './util.js';
import { signalState } from './signals.js';
import { makeSign } from './textures.js';

const HEAD = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.35, 2.1), toneMapped: false });
const TAIL = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, .09, .05), toneMapped: false });
const DARK = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: .62, metalness: .35 });
const TYRE = new THREE.MeshStandardMaterial({ color: 0x0a0b0c, roughness: .92, metalness: 0.02 });
const RIM = new THREE.MeshStandardMaterial({ color: 0x6d747b, roughness: .35, metalness: .8 });
const GLASS = new THREE.MeshPhysicalMaterial({ color: 0x07131c, roughness: .06, metalness: .55, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.4 });
const busSign = makeSign({ text: 'N12', sub: 'NIGHT BUS · CITY LOOP', color: '#ffb55c', bg: '#080704', font: '"Arial Black", Arial, sans-serif' });
const busSignMat = new THREE.MeshStandardMaterial({ map: busSign, emissiveMap: busSign, emissive: 0xffffff, emissiveIntensity: 1.5, roughness: .4 });

function wheel(parent, x, z, y, r, w) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const tyre = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 18), TYRE); tyre.rotation.x = Math.PI / 2; tyre.castShadow = true; g.add(tyre);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * .58, r * .58, w + .015, 12), RIM); rim.rotation.x = Math.PI / 2; g.add(rim);
  for (let i = 0; i < 3; i++) { const spoke = new THREE.Mesh(new THREE.BoxGeometry(r * 1.0, .035, w + .02), DARK); spoke.rotation.z = i * Math.PI / 3; g.add(spoke); }
  return g;
}
function lampPair(parent, x, y, z, mat, w = .34, h = .15, d = .1) {
  for (const s of [-1, 1]) box(parent, d, h, w, mat, x, y, z * s, { cast: false });
}

function buildCar(T, spec, r) {
  const g = new THREE.Group();
  const type = spec.type;
  const color = spec.color || 0x8f9aa2;
  const bodyMat = new THREE.MeshPhysicalMaterial({ color, roughness: .3, metalness: .55, clearcoat: .85, clearcoatRoughness: .22, envMapIntensity: 1.15 });
  const wheels = [];
  let len, wid;
  if (type === 'bus') {
    len = 8.7; wid = 2.45;
    const body = new THREE.Mesh(new RoundedBoxGeometry(len, 2.72, wid, 4, .24), bodyMat); body.position.y = 1.55; body.castShadow = true; body.receiveShadow = true; g.add(body);
    // cream mid band
    box(g, len + .01, .34, wid + .025, new THREE.MeshStandardMaterial({ color: spec.stripe || 0xe8dcc0, roughness: .4, metalness: .3 }), 0, 1.02, 0, { cast: false });
    // side glazing
    for (const s of [-1, 1]) {
      box(g, 7.25, .82, .035, new THREE.MeshStandardMaterial({ color: 0x09151e, roughness: .08, metalness: .45, envMapIntensity: 1.3 }), 0, 1.95, s * (wid / 2 + .008), { cast: false });
      const glow = new THREE.MeshStandardMaterial({ color: 0x1a140b, emissive: 0xffe7b8, emissiveIntensity: 1.2, roughness: .5 });
      for (let i = 0; i < 5; i++) box(g, 1.16, .58, .022, glow, -3.0 + i * 1.5, 1.95, s * (wid / 2 + .03), { cast: false });
      for (let i = 0; i < 6; i++) box(g, .08, .88, .045, bodyMat, -3.75 + i * 1.5, 1.95, s * (wid / 2 + .028), { cast: false });
      box(g, .045, .036, wid + .04, new THREE.MeshStandardMaterial({ color: 0x030505, emissive: spec.stripeColor || 0x53e0e8, emissiveIntensity: 2.3, roughness: .4 }), 0, .16, 0, { cast: false });
      // black skirt
      box(g, len, .28, wid + .03, DARK, 0, .38, 0, { cast: false });
      // doors
      box(g, 1.05, 2.15, .032, DARK, 3.18, 1.5, s * (wid / 2 + .022), { cast: false });
      box(g, .05, 2.2, .05, RIM, 2.66, 1.5, s * (wid / 2 + .04), { cast: false });
      box(g, .05, 2.2, .05, RIM, 3.7, 1.5, s * (wid / 2 + .04), { cast: false });
    }
    // front/rear windshields and signs
    box(g, .04, .92, wid - .34, new THREE.MeshStandardMaterial({ color: 0x07121b, roughness: .06, metalness: .55 }), len / 2 + .025, 1.96, 0, { cast: false });
    box(g, .04, .92, wid - .34, new THREE.MeshStandardMaterial({ color: 0x07121b, roughness: .06, metalness: .55 }), -len / 2 - .025, 1.96, 0, { cast: false });
    box(g, .05, .4, 1.9, busSignMat, len / 2 + .05, 2.52, 0, { cast: false });
    box(g, .05, .4, 1.9, busSignMat, -len / 2 - .05, 2.52, 0, { cast: false });
    lampPair(g, len / 2 + .035, .82, .82, HEAD, .36, .2, .12);
    lampPair(g, -len / 2 - .035, .82, .82, TAIL, .4, .2, .12);
    box(g, .22, .3, wid, DARK, len / 2 + .04, .52, 0, { cast: false });
    box(g, .22, .3, wid, DARK, -len / 2 - .04, .52, 0, { cast: false });
    // roof gear
    box(g, 3.0, .22, 1.5, new THREE.MeshStandardMaterial({ color: 0x5a6066, roughness: .6, metalness: .3 }), -1.4, 3.02, 0, { cast: true });
    box(g, 1.6, .22, 1.3, new THREE.MeshStandardMaterial({ color: 0x4a5056, roughness: .6, metalness: .3 }), 2.25, 3.02, 0, { cast: true });
    for (const sx of [-2.75, 2.4]) for (const sz of [-1.08, 1.08]) wheels.push(wheel(g, sx, sz, .52, .51, .32));
    // interior glow strips
    box(g, .035, .06, wid - .3, new THREE.MeshStandardMaterial({ color: 0x050505, emissive: 0xffedc4, emissiveIntensity: 1.7, roughness: .4 }), len / 2 + .03, 2.8, 0, { cast: false });
  } else {
    let cabinLen, cabinW, cabX, bodyY, cabinY, height, cabinTop;
    if (type === 'van') { len = 4.8; wid = 1.95; bodyY = .98; cabinLen = 3.1; cabinY = 1.52; cabX = -.28; cabinW = 1.8; height = 1.85; }
    else if (type === 'suv') { len = 4.65; wid = 1.97; bodyY = .7; cabinLen = 2.75; cabinY = 1.26; cabX = -.22; cabinW = 1.8; height = 1.62; }
    else if (type === 'hatch') { len = 3.95; wid = 1.8; bodyY = .63; cabinLen = 2.25; cabinY = 1.1; cabX = -.25; cabinW = 1.63; height = 1.42; }
    else { len = 4.5; wid = 1.87; bodyY = .64; cabinLen = 2.35; cabinY = 1.13; cabX = -.2; cabinW = 1.68; height = 1.46; }
    if (type === 'van') {
      const body = new THREE.Mesh(new RoundedBoxGeometry(len, height, wid, 3, .2), bodyMat); body.position.y = .3 + height / 2; body.castShadow = true; g.add(body);
      box(g, 1.85, .72, wid + .02, GLASS, 1.05, 1.55, 0, { cast: false });
      box(g, 1.15, .72, wid + .02, GLASS, -.78, 1.55, 0, { cast: false });
      box(g, .035, .78, wid - .25, GLASS, len / 2 + .01, 1.5, 0, { cast: false });
      box(g, len + .01, .2, wid + .02, DARK, 0, .36, 0, { cast: false });
      for (const s of [-1, 1]) box(g, len * .8, .32, .02, new THREE.MeshStandardMaterial({ color: 0x030505, emissive: spec.stripeColor || 0x43c9d4, emissiveIntensity: 1.2, roughness: .5 }), 0, .56, s * (wid / 2 + .015), { cast: false });
    } else {
      const lower = new THREE.Mesh(new RoundedBoxGeometry(len, .62, wid, 3, .19), bodyMat); lower.position.y = bodyY; lower.castShadow = true; lower.receiveShadow = true; g.add(lower);
      const cabin = new THREE.Mesh(new RoundedBoxGeometry(cabinLen, .6, cabinW, 3, .2), bodyMat); cabin.position.set(cabX, cabinY, 0); cabin.castShadow = true; g.add(cabin);
      const roof = new THREE.Mesh(new RoundedBoxGeometry(cabinLen * .72, .08, cabinW - .16, 2, .08), bodyMat); roof.position.set(cabX - .08, cabinY + .32, 0); g.add(roof);
      // glazing
      for (const s of [-1, 1]) {
        box(g, cabinLen * .72, .34, .024, GLASS, cabX - .05, cabinY + .06, s * (cabinW / 2 + .006), { cast: false });
        box(g, .028, .32, cabinW * .74, GLASS, cabX + cabinLen / 2 - .02, cabinY + .06, 0, { cast: false });
        box(g, .028, .32, cabinW * .70, GLASS, cabX - cabinLen / 2 - .015, cabinY + .06, 0, { cast: false });
      }
      // hood/trunk seams
      for (const sx of [-len * .33, len * .3]) box(g, .02, .02, wid * .82, DARK, sx, bodyY + .33, 0, { cast: false });
      // bumpers, grille, wheel arches
      box(g, .18, .24, wid, DARK, len / 2 + .03, .42, 0, { cast: false });
      box(g, .18, .24, wid, DARK, -len / 2 - .03, .42, 0, { cast: false });
      box(g, .03, .16, wid * .52, DARK, len / 2 + .12, .66, 0, { cast: false });
      for (const sx of [-len * .3, len * .32]) for (const s of [-1, 1]) box(g, .95, .24, .06, DARK, sx, .42, s * (wid / 2 + .005), { cast: false });
      // lights
      lampPair(g, len / 2 + .125, .72, .6, HEAD, .26, .12, .08);
      lampPair(g, -len / 2 - .125, .74, .64, TAIL, .28, .11, .08);
      // taxi extras
      if (type === 'taxi') {
        box(g, .62, .22, .24, new THREE.MeshStandardMaterial({ color: 0xf1c231, roughness: .35, metalness: .3 }), cabX, cabinY + .47, 0, { cast: true });
        box(g, .5, .12, .25, new THREE.MeshStandardMaterial({ color: 0x080806, emissive: 0xffe6a8, emissiveIntensity: 1.8, roughness: .4 }), cabX, cabinY + .47, 0, { cast: false });
        box(g, 1.4, .12, wid + .02, new THREE.MeshStandardMaterial({ color: 0x0d0d0d, roughness: .55, metalness: .2 }), 0, .5, 0, { cast: false });
      }
      // rear roof antennas
      box(g, .03, .28, .03, DARK, cabX - cabinLen * .25, cabinY + .47, -.35, { cast: false });
    }
    for (const sx of [-len * .31, len * .31]) for (const sz of [-1, 1]) wheels.push(wheel(g, sx, sz * (wid / 2 - .02), .35, .33, .23));
  }
  // small contact shadow
  const sh = plane(g, len + .5, wid + .5, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .25, depthWrite: false }), 0, .015, 0, { rx: -Math.PI / 2, receive: false }); sh.renderOrder = 0;
  return { group: g, wheels, len, wid };
}

// ---------------------------------------------------------------- lane simulation
function simulateLane(lane, specs) {
  const dt = 1 / 30, T = L.CYCLE, steps = Math.round(T / dt), Ldomain = 90, xmin = -45, xmax = 45, dir = lane.dir;
  const n = specs.length;
  const cars = specs.map((sp, i) => ({
    ...sp, idx: i, len: sp.type === 'bus' ? 8.7 : sp.type === 'van' ? 4.8 : sp.type === 'suv' ? 4.65 : sp.type === 'hatch' ? 3.95 : 4.5,
    q: ((i + .5) / n) * Ldomain + (i % 2 ? .7 : -.4), v: sp.v0 * .55, xprev: 0,
  }));
  const qOfX = (x) => dir > 0 ? x - xmin : xmax - x;
  const xOfQ = (q) => dir > 0 ? xmin + q : xmax - q;
  // signal stop positions in q space
  const signals = L.CROSS_X.map((cx, idx) => ({ idx, sx: cx + (dir > 0 ? -2.35 : 2.35) }));
  signals.forEach(s => { s.q = qOfX(s.sx); });
  // warm up for many cycles; IDM + periodic signals settles into a periodic pattern
  const cycles = 42;
  for (let cycle = 0; cycle < cycles; cycle++) {
    for (let step = 0; step < steps; step++) {
      const t = cycle * T + step * dt;
      const sorted = [...cars].sort((a, b) => a.q - b.q);
      for (let i = 0; i < n; i++) {
        const c = sorted[i], lead = sorted[(i + 1) % n];
        const gCar = ((lead.q - c.q + Ldomain) % Ldomain + Ldomain) % Ldomain - (c.len + lead.len) / 2;
        const g = Math.max(.25, gCar);
        // signal obstacle (cars stop before a red light at either crossing)
        let signalGap = Infinity;
        for (const s of signals) {
          if (signalState(t, s.idx).state !== 'red') continue;
          const d = ((s.q - c.q + Ldomain) % Ldomain + Ldomain) % Ldomain - c.len / 2;
          if (d > -.2 && d < signalGap) signalGap = d;
        }
        let gap = g, vLead = lead.v;
        if (signalGap < gap) { gap = Math.max(.15, signalGap); vLead = 0; }
        const a = 1.55, b = 2.1, Tgap = c.type === 'bus' ? 1.8 : 1.25, s0 = 2.1;
        const dv = c.v - vLead;
        const sStar = s0 + Math.max(0, c.v * Tgap + (c.v * dv) / (2 * Math.sqrt(a * b)));
        let acc = a * (1 - Math.pow(c.v / c.v0, 4) - Math.pow(sStar / gap, 2));
        // red-light proximity: brake smoothly, never creep through the line
        if (signalGap < 1.0 && c.v < .8) acc = Math.min(acc, -2.5);
        acc = clamp(acc, -6.5, 2.4);
        c.v = Math.max(0, c.v + acc * dt);
        c.q += c.v * dt;
        if (c.q >= Ldomain) c.q -= Ldomain;
      }
    }
  }
  // record one period
  const samples = new Float32Array(n * (steps + 1));
  for (let step = 0; step <= steps; step++) {
    const t = step * dt;
    // store before advancing for this step, so sample 0 corresponds to position at cycle boundary
    for (const c of cars) samples[c.idx * (steps + 1) + step] = xOfQ(c.q);
    if (step === steps) break;
    const sorted = [...cars].sort((a, b) => a.q - b.q);
    for (let i = 0; i < n; i++) {
      const c = sorted[i], lead = sorted[(i + 1) % n];
      const gCar = ((lead.q - c.q + Ldomain) % Ldomain + Ldomain) % Ldomain - (c.len + lead.len) / 2;
      let gap = Math.max(.25, gCar), vLead = lead.v;
      let signalGap = Infinity;
      for (const s of signals) {
        if (signalState(t, s.idx).state !== 'red') continue;
        const d = ((s.q - c.q + Ldomain) % Ldomain + Ldomain) % Ldomain - c.len / 2;
        if (d > -.2 && d < signalGap) signalGap = d;
      }
      if (signalGap < gap) { gap = Math.max(.15, signalGap); vLead = 0; }
      const a = 1.55, b = 2.1, Tgap = c.type === 'bus' ? 1.8 : 1.25, s0 = 2.1;
      const dv = c.v - vLead;
      const sStar = s0 + Math.max(0, c.v * Tgap + (c.v * dv) / (2 * Math.sqrt(a * b)));
      let acc = a * (1 - Math.pow(c.v / c.v0, 4) - Math.pow(sStar / gap, 2));
      if (signalGap < 1.0 && c.v < .8) acc = Math.min(acc, -2.5);
      acc = clamp(acc, -6.5, 2.4);
      c.v = Math.max(0, c.v + acc * dt);
      c.q += c.v * dt;
      if (c.q >= Ldomain) c.q -= Ldomain;
    }
  }
  // sample closure
  function sample(tau) {
    const tt = ((tau % T) + T) % T, f = tt / dt, i0 = Math.floor(f), i1 = Math.min(steps, i0 + 1), u = f - i0;
    return specs.map((_, idx) => {
      const a = samples[idx * (steps + 1) + i0], b = samples[idx * (steps + 1) + i1];
      const x = Math.abs(a - b) > 25 ? a : a + (b - a) * u;
      return x;
    });
  }
  // diagnostics
  let maxV = 0, sumV = 0, count = 0;
  for (const c of cars) { maxV = Math.max(maxV, c.v); sumV += c.v; count++; }
  return { sample, dir, avgSpeed: sumV / count, maxSpeed: maxV, cars };
}

export function buildTraffic(scene, T, M) {
  const g = new THREE.Group(); g.name = 'traffic'; scene.add(g);
  const r = rng(404);
  const palettes = [
    [0x20334f, 0xd8dde2, 0x921f1f, 0x1a1d21], [0xb8bfc5, 0x6d2227, 0x1c2b45, 0x131416],
    [0xc9cdd2, 0x233a2e, 0x4b4f58, 0xe6b52c], [0x1b75a3, 0x22262b, 0xd4d7da, 0xe8b62f],
  ];
  const laneSpecs = [
    [
      { type: 'bus', color: 0x8c2b23, stripe: 0xe5d6b5, v0: 5.2, stripeColor: 0xffa159 },
      { type: 'sedan', color: 0x263b5a, v0: 6.6 }, { type: 'taxi', color: 0xe8b62f, v0: 6.1 }, { type: 'suv', color: 0x1c1f24, v0: 6.4 },
    ],
    [
      { type: 'suv', color: 0xb8bfc5, v0: 7.4 }, { type: 'sedan', color: 0x76222a, v0: 7.9 }, { type: 'taxi', color: 0xe6b52c, v0: 7.2 }, { type: 'van', color: 0x263e33, v0: 6.6 },
    ],
    [
      { type: 'hatch', color: 0xc9cdd2, v0: 7.0 }, { type: 'sedan', color: 0x1f4e6e, v0: 7.6 }, { type: 'van', color: 0x4c5058, v0: 6.4 }, { type: 'taxi', color: 0xe9b62f, v0: 7.1 },
    ],
    [
      { type: 'suv', color: 0x244a37, v0: 6.5 }, { type: 'sedan', color: 0xd2d6d9, v0: 6.8 }, { type: 'bus', color: 0x1c6f76, stripe: 0xdde4d8, v0: 5.0, stripeColor: 0x63e5e8 }, { type: 'taxi', color: 0xe7b52c, v0: 6.3 },
    ],
  ];
  const vehicles = [];
  for (let li = 0; li < 4; li++) {
    const lane = { z: L.LANE_Z[li], dir: L.LANE_DIR[li] };
    const sim = simulateLane(lane, laneSpecs[li]);
    for (let vi = 0; vi < laneSpecs[li].length; vi++) {
      const spec = laneSpecs[li][vi];
      const built = buildCar(T, spec, r);
      g.add(built.group);
      built.group.position.set(0, 0, lane.z);
      built.group.rotation.y = lane.dir > 0 ? 0 : Math.PI;
      vehicles.push({ ...built, spec, lane, vi, sim, lastX: null });
    }
  }
  // keep vehicles inside the block footprint with local clipping planes
  const clipL = new THREE.Plane(new THREE.Vector3(1, 0, 0), 26.0);
  const clipR = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 26.0);
  g.traverse(o => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (m && !m.userData.clip) { m.clippingPlanes = [clipL, clipR]; m.clipShadows = true; m.userData.clip = true; }
    }
  });
  // number of visible vehicles and per-wheel spin
  let lastTau = 0;
  function update(t) {
    const tau = ((t % L.CYCLE) + L.CYCLE) % L.CYCLE;
    for (const v of vehicles) {
      const xs = v.sim.sample(tau);
      const x = xs[v.vi];
      v.group.visible = Math.abs(x) < 30.5;
      v.group.position.x = x;
      if (v.lastX !== null && v.lastX !== undefined) {
        const dx = x - v.lastX;
        if (Math.abs(dx) < 2.5) {
          const spin = (v.lane.dir * dx) / .36;
          for (const w of v.wheels) w.rotation.z -= spin;
        }
      }
      v.lastX = x;
    }
  }
  update(0);
  const stats = { lanes: 4, vehicles: vehicles.length };
  return { group: g, update, vehicles, stats };
}

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { L } from './layout.js';
import { addBox, addCyl, addGlow, blobTexture, glowTexture, clamp, lerp } from './util3d.js';
import { signalState } from './signals.js';
import { rng, cv, ctexture, font } from './tex-core.js';
import { makeRouteSign } from './tex-props.js';

const DT = 1 / 60, STEPS = Math.round(L.T * 60);
const TYPES = {
  car: { len: 4.3, width: 1.82, height: 1.46 },
  taxi: { len: 4.4, width: 1.84, height: 1.5 },
  van: { len: 5.1, width: 1.98, height: 2.25 },
  bus: { len: 10.3, width: 2.46, height: 3.0 },
};
const lanes = [
  { dir: 1, z: L.LANE_INNER_N, speed: 8.2, stop: L.STOP_E, seed: 101, pref: ['car', 'car', 'taxi', 'car', 'van', 'car', 'car', 'taxi'] },
  { dir: 1, z: L.LANE_CURB_N, speed: 6.5, stop: L.STOP_E, seed: 202, pref: ['bus', 'car', 'car', 'taxi', 'van', 'car', 'taxi', 'bus'] },
  { dir: -1, z: L.LANE_INNER_S, speed: 8.4, stop: L.STOP_W, seed: 303, pref: ['car', 'taxi', 'car', 'van', 'car', 'car', 'taxi', 'van'] },
  { dir: -1, z: L.LANE_CURB_S, speed: 6.7, stop: L.STOP_W, seed: 404, pref: ['bus', 'car', 'taxi', 'van', 'car', 'car', 'taxi', 'bus'] },
];
const COLORS = [0x1d365c, 0xa7afb8, 0x15181d, 0x862a29, 0xd4d4cd, 0x234a3a, 0x3a414a, 0x99896f, 0x2d5c7a, 0x6c2f52, 0xbfc5cb];

function simulateLane(lane, candidates) {
  let accepted = [], trajectories = [], rejected = [];
  for (const cand of candidates) {
    if (accepted.length >= 10) break;
    const fleet = accepted.concat([cand]);
    const n = fleet.length, rec = fleet.map(() => new Float32Array(STEPS + 1).fill(NaN));
    const x = new Array(n).fill(0), v = new Array(n).fill(0), spawned = new Array(n).fill(false), done = new Array(n).fill(false);
    const lens = fleet.map(f => TYPES[f.type].len);
    let endTime = 0;
    for (let s = 0; s <= STEPS; s++) {
      const time = s * DT;
      for (let i = 0; i < n; i++) {
        if (!spawned[i] && time >= fleet[i].t0 - 1e-9) {
          spawned[i] = true; x[i] = -lane.dir * 25.85; v[i] = fleet[i].speed * .9;
        }
      }
      const order = fleet.map((f, i) => i).filter(i => spawned[i] && !done[i]).sort((a, b) => lane.dir > 0 ? x[b] - x[a] : x[a] - x[b]);
      const acc = new Array(n).fill(0);
      const st = signalState(time);
      for (let k = 0; k < order.length; k++) {
        const i = order[k]; const curV = v[i]; const v0 = fleet[i].speed;
        const A = 3.25, B = 3.4;
        let a = A * (1 - Math.pow(curV / v0, 4));
        if (k > 0) {
          const j = order[k - 1]; const gap = (x[j] - x[i]) * lane.dir - (lens[j] + lens[i]) / 2;
          const dv = curV - v[j];
          const sStar = .9 + Math.max(0, curV * .58 + curV * dv / (2 * Math.sqrt(A * B)));
          if (gap < 26) a -= A * Math.pow(sStar / Math.max(.25, gap), 2);
        }
        const front = x[i] + lane.dir * lens[i] / 2;
        const dLine = (lane.stop - front) * lane.dir;
        if (dLine > -0.25) {
          let mustStop = st.phase === 'red';
          if (st.phase === 'amber') mustStop = dLine > (curV * curV) / (2 * 5.2) + 0.25;
          if (mustStop) {
            const gap = Math.max(.2, dLine - .1);
            const sStar = .8 + Math.max(0, curV * .8 + curV * curV / (2 * Math.sqrt(A * 4.6)));
            a -= A * Math.pow(sStar / gap, 2);
          }
        }
        acc[i] = clamp(a, -7.5, 2.1);
      }
      for (let i = 0; i < n; i++) {
        if (!spawned[i] || done[i]) continue;
        v[i] = Math.max(0, v[i] + acc[i] * DT); x[i] += lane.dir * v[i] * DT;
        if ((x[i] + lane.dir * 25.85) * lane.dir > 0) rec[i][s] = x[i];
        if (x[i] * lane.dir > 25.72) { done[i] = true; if (i === n - 1) endTime = time; }
      }

      // mark last-recorded position for done vehicles not needed (inactive by NaN)
      if (s === STEPS) for (let i = 0; i < n; i++) if (spawned[i] && !done[i] && i === n - 1) endTime = 1e9;
    }
    if (endTime < L.T - 0.06) {
      accepted.push(cand);
      trajectories = rec.slice(0, accepted.length).map((r, i) => r);
    } else rejected.push({ t0: +cand.t0.toFixed(2), type: cand.type, endTime: endTime > 1e8 ? 'unfinished' : +endTime.toFixed(2) });
  }
  return { trips: accepted, trajectories, rejected };
}

function poolTexture() {
  const c = cv(256, 128), x = c.getContext('2d');
  const g = x.createRadialGradient(60, 64, 4, 128, 64, 128);
  g.addColorStop(0, 'rgba(255,240,208,.9)'); g.addColorStop(.3, 'rgba(255,225,175,.42)'); g.addColorStop(.7, 'rgba(255,210,150,.12)'); g.addColorStop(1, 'rgba(255,210,150,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  return ctexture(c, { repeat: false });
}
function checkerTexture() {
  const c = cv(256, 32), x = c.getContext('2d');
  for (let j = 0; j < 2; j++) for (let i = 0; i < 16; i++) { x.fillStyle = (i + j) % 2 === 0 ? '#111418' : '#f3efe2'; x.fillRect(i * 16, j * 16, 16, 16); }
  return ctexture(c, { repeat: false });
}
function taxiSignTexture() {
  const c = cv(128, 48), x = c.getContext('2d');
  x.fillStyle = '#ffd36b'; x.fillRect(0, 0, 128, 48); x.fillStyle = '#1a140a'; x.font = '800 28px "Avenir Next", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TAXI', 64, 25);
  return ctexture(c, { repeat: false });
}
function busSignTexture(text, sub) {
  const c = cv(256, 64), x = c.getContext('2d');
  x.fillStyle = '#0a0806'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#ffb53d'; x.shadowColor = '#ffb53d'; x.shadowBlur = 8; x.font = '700 26px "SF Mono", Menlo, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 26); x.shadowBlur = 0; x.fillStyle = '#ffd591'; x.font = '600 13px "Avenir Next", sans-serif'; x.fillText(sub, 128, 50);
  return ctexture(c, { repeat: false });
}

export function buildTraffic(scene, T, M) {
  const root = new THREE.Group(); root.name = 'traffic'; scene.add(root);
  const R = rng(9001);
  const poolTex = poolTexture();
  // shared materials
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0b0c0f, roughness: .88 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x7f8892, roughness: .32, metalness: .85 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0a141d, roughness: .05, metalness: .75, envMapIntensity: 1.8 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x12151a, roughness: .5, metalness: .5 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xc7ccd2, roughness: .22, metalness: .95 });
  const headMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff2d8).multiplyScalar(4.2), toneMapped: true });
  const haloMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe6bd).multiplyScalar(2.2), toneMapped: true });
  const taxiTex = taxiSignTexture(), checkerTex = checkerTexture();
  const blobTex = blobTexture();
  const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: .72, depthWrite: false, color: 0x000000 });

  function addWheel(g, x, z, r = .32, w = .22) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 14), wheelMat); t.rotation.x = Math.PI / 2; t.position.set(x, r, z); g.add(t);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r * .55, r * .55, w + .02, 10), rimMat); c.rotation.x = Math.PI / 2; c.position.set(x, r, z); g.add(c);
  }
  function addLights(g, L2, W, y, z, tailMat, headScale = 1) {
    for (const sz of [-1, 1]) {
      const hm = new THREE.Mesh(new THREE.CylinderGeometry(.1 * headScale, .1 * headScale, .05, 12), headMat); hm.rotation.z = Math.PI / 2; hm.position.set(L2 + .015, y, sz * z); g.add(hm);
      addBox(g, .05, .15, .3, tailMat, -L2 - .012, y + .04, sz * z, { cast: false, receive: false });
      addGlow(g, 0xfff0d2, .52 * headScale, L2 + .12, y, sz * z, .48);
      addGlow(g, 0xff4030, .34 * headScale, -L2 - .1, y + .04, sz * z, .38);
    }
  }
  function addPool(g, x, z, sx, sz, op = .42) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: op * .72, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: true, color: new THREE.Color(0xffe2b6).multiplyScalar(1.2) }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, .04, z); g.add(m);
  }
  function addBlob(g, sx, sz) { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), blobMat); m.rotation.x = -Math.PI / 2; m.position.set(0, .032, 0); g.add(m); }

  function buildCarModel(type, colorHex) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: .22, metalness: .72, envMapIntensity: 1.35 });
    const tailMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2c1e).multiplyScalar(2.0), toneMapped: true });
    const RBox = (w, h, d, r) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), bodyMat);
    if (type === 'bus') {
      const Lb = 10.2, W = 2.44;
      const lower = new THREE.Mesh(new RoundedBoxGeometry(Lb, 2.35, W, 3, .3), bodyMat); lower.position.y = 1.86; lower.castShadow = true; g.add(lower);
      addBox(g, Lb - .15, .34, W + .02, trimMat, 0, .62, 0, { cast: false });
      // cream roof band
      const band = new THREE.Mesh(new RoundedBoxGeometry(Lb - .1, .42, W + .03, 3, .2), new THREE.MeshStandardMaterial({ color: 0xe9dfc9, roughness: .35, metalness: .4 })); band.position.y = 3.02; g.add(band);
      addBox(g, 8.4, .22, 1.8, trimMat, -.4, 3.3, 0, { cast: false });
      // window bands with warm interior
      const winMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffdda6).multiplyScalar(1.85), toneMapped: true });
      for (const sz of [-1, 1]) {
        addBox(g, 9.1, 1.12, .04, trimMat, -.25, 2.28, sz * (W / 2 + .005), { cast: false });
        for (let i = 0; i < 7; i++) addBox(g, 1.12, .9, .035, winMat, -4.05 + i * 1.28, 2.28, sz * (W / 2 + .025), { cast: false, receive: false });
        addBox(g, 9.0, .04, .04, chromeMat, -.25, 1.68, sz * (W / 2 + .03), { cast: false });
      }
      // front windshield & destination
      addBox(g, .05, 1.16, 2.1, glassMat, Lb / 2 + .015, 2.3, 0, { cast: false });
      addBox(g, .06, .38, 1.55, trimMat, Lb / 2 + .035, 3.02, 0, { cast: false });
      const bs = new THREE.Mesh(new THREE.PlaneGeometry(1.46, .34), new THREE.MeshBasicMaterial({ map: busSignTexture('N7  CENTRAL', 'NIGHT SERVICE · 24H'), color: new THREE.Color(0xffffff).multiplyScalar(1.8), toneMapped: true }));
      bs.position.set(Lb / 2 + .07, 3.02, 0); bs.rotation.y = Math.PI / 2; g.add(bs);
      addBox(g, .05, .45, 1.3, glassMat, -Lb / 2 - .015, 2.45, 0, { cast: false });
      // doors seams on +Z side
      for (const dx of [3.55, .9]) { addBox(g, .06, 1.95, .03, trimMat, dx, 1.72, W / 2 + .02, { cast: false }); addBox(g, 1.05, .04, .035, trimMat, dx - .5, 2.72, W / 2 + .02, { cast: false }); }
      // wheels
      for (const wx of [-3.2, 3.25]) for (const wz of [-W / 2 + .12, W / 2 - .12]) addWheel(g, wx, wz, .46, .3);
      for (const wx of [-2.0]) for (const wz of [-W / 2 + .12, W / 2 - .12]) addWheel(g, wx, wz, .46, .3);
      addBox(g, Lb - .3, .16, W - .1, trimMat, 0, 1.0, 0, { cast: false });
      addLights(g, Lb / 2 - .02, W, .92, .82, tailMat, 1.3);
      addBlob(g, Lb + 2.2, W + 1.8);
      addPool(g, Lb / 2 + 2.8, 0, 6.5, 3.2, .38);
      // side marker glows
      addGlow(g, 0xffb35c, 2.2, 1.2, 1.3, W / 2 + .5, .22);
    } else if (type === 'van') {
      const Lv = 5.0, W = 1.96;
      const body = new THREE.Mesh(new RoundedBoxGeometry(Lv, 1.62, W, 3, .22), bodyMat); body.position.y = 1.28; body.castShadow = true; g.add(body);
      const nose = new THREE.Mesh(new RoundedBoxGeometry(.85, .95, W * .94, 2, .16), bodyMat); nose.position.set(Lv / 2 - .28, .94, 0); g.add(nose);
      addBox(g, Lv - .2, .22, W + .02, trimMat, 0, .52, 0, { cast: false });
      addBox(g, .04, .66, W * .82, glassMat, Lv / 2 - .1, 1.58, 0, { rx: 0, rz: -.42, cast: false });
      for (const sz of [-1, 1]) {
        addBox(g, 1.0, .54, .03, glassMat, Lv / 2 - .62, 1.62, sz * (W / 2 + .012), { cast: false });
        addBox(g, 2.1, .05, .035, trimMat, -1.0, 1.22, sz * (W / 2 + .02), { cast: false });
        addBox(g, .05, .7, .035, trimMat, .1, 1.38, sz * (W / 2 + .02), { cast: false });
      }
      addBox(g, 1.7, .06, 1.2, trimMat, -.7, 2.13, 0, { cast: false });
      for (const wx of [-1.6, 1.62]) for (const wz of [-W / 2 + .1, W / 2 - .1]) addWheel(g, wx, wz, .35, .24);
      addLights(g, Lv / 2 + .09, W, .92, .64, tailMat, 1);
      addBox(g, .05, .2, 1.2, trimMat, Lv / 2 + .09, .72, 0, { cast: false });
      addBlob(g, Lv + 1.3, W + 1.2); addPool(g, Lv / 2 + 2.7, 0, 5.4, 2.5, .38);
    } else {
      const isTaxi = type === 'taxi', Ls = isTaxi ? 4.35 : 4.25, W = isTaxi ? 1.84 : 1.82;
      const lower = new THREE.Mesh(new RoundedBoxGeometry(Ls, .58, W, 3, .18), bodyMat); lower.position.y = .67; lower.castShadow = true; g.add(lower);
      const cabin = new THREE.Mesh(new RoundedBoxGeometry(Ls * .54, .52, W * .86, 3, .2), bodyMat); cabin.position.set(-.1, 1.15, 0); cabin.castShadow = true; g.add(cabin);
      addBox(g, Ls * .24, .12, W * .9, bodyMat, Ls * .28, .94, 0, { cast: false });
      addBox(g, Ls * .16, .11, W * .9, bodyMat, -Ls * .33, .93, 0, { cast: false });
      // windows
      for (const sz of [-1, 1]) {
        addBox(g, .95, .29, .03, glassMat, .16, 1.19, sz * (W * .43 + .01), { cast: false });
        addBox(g, .78, .29, .03, glassMat, -.76, 1.19, sz * (W * .43 + .01), { cast: false });
        addBox(g, .08, .32, .04, trimMat, -.32, 1.19, sz * (W * .43 + .012), { cast: false });
        addBox(g, .2, .09, .16, bodyMat, .62, 1.04, sz * (W / 2 + .06), { cast: false });
      }
      addBox(g, .035, .34, W * .76, glassMat, .58, 1.17, 0, { rz: -.48, cast: false });
      addBox(g, .035, .34, W * .76, glassMat, -.78, 1.17, 0, { rz: .48, cast: false });
      // bumpers, trim, plates
      addBox(g, .14, .2, W * .94, trimMat, Ls / 2 - .035, .42, 0, { cast: false });
      addBox(g, .14, .2, W * .94, trimMat, -Ls / 2 + .035, .42, 0, { cast: false });
      addBox(g, .03, .19, 1.05, trimMat, Ls / 2 + .03, .62, 0, { cast: false });
      addBox(g, .025, .1, .42, new THREE.MeshBasicMaterial({ color: 0xd7dbd9, toneMapped: true }), Ls / 2 + .045, .48, 0, { cast: false });
      // wheels
      for (const wx of [-1.3, 1.34]) for (const wz of [-W / 2 + .08, W / 2 - .08]) addWheel(g, wx, wz, .32, .22);
      addLights(g, Ls / 2 + .015, W, .72, .62, tailMat, .95);
      if (isTaxi) {
        const ckMat = new THREE.MeshBasicMaterial({ map: checkerTex, toneMapped: true });
        for (const sz of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.9, .13), ckMat); p.position.set(0, .86, sz * (W / 2 + .014)); p.rotation.y = sz > 0 ? 0 : Math.PI; g.add(p); }
        addBox(g, .68, .19, .28, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffcf6a).multiplyScalar(2.1), toneMapped: true }), -.08, 1.51, 0, { cast: false, receive: false });
        addBox(g, .74, .05, .32, trimMat, -.08, 1.4, 0, { cast: false });
        addGlow(g, 0xffcf6a, .9, -.08, 1.58, 0, .45);
      }
      addBlob(g, Ls + 1.1, W + 1.0); addPool(g, Ls / 2 + 2.45, 0, 4.9, 2.2, .36);
    }
    g.userData.tailMat = tailMat;
    return g;
  }

  // ---------- plan traffic ----------
  const vehicles = []; const debugLanes = [];
  lanes.forEach((lane, li) => {
    const r = rng(lane.seed);
    let tcur = 0.2 + li * 0.52, ci = 0;
    const cand = [];
    let busCount = 0;
    while (tcur < 42.8 && cand.length < 28) {
      let type = lane.pref[(ci + Math.floor(r() * 2)) % lane.pref.length];
      if (type === 'bus' && busCount >= 2) type = 'car';
      if (busCount >= 2) type = ['car', 'taxi', 'car', 'van', 'taxi'][Math.floor(r() * 5)];
      if (type === 'bus') busCount++;
      const base = lane.speed * (type === 'bus' ? .86 : type === 'van' ? .93 : .98) * (.94 + r() * .1);
      cand.push({ t0: tcur, type, speed: base, carIdx: ci++ });
      tcur += (type === 'bus' ? 3.7 : 2.2) + r() * 1.3;
    }
    const { trips, trajectories, rejected } = simulateLane(lane, cand);
    debugLanes.push({ lane: li, cand: cand.map(c => +c.t0.toFixed(2)), accepted: trips.map(c => +c.t0.toFixed(2)), rejected });
    trips.forEach((tr, idx) => {
      const color = tr.type === 'taxi' ? 0xd49422 : tr.type === 'bus' ? 0x9a2a22 : COLORS[Math.floor(r() * COLORS.length)];
      const model = buildCarModel(tr.type, color);
      model.visible = false; root.add(model);
      vehicles.push({ lane, dir: lane.dir, z: lane.z, type: tr.type, t0: tr.t0, speed: tr.speed, traj: trajectories[idx], model, tailMat: model.userData.tailMat, color });
    });
  });
  let lastIdx = -1;
  function speedAt(vh, idx) {
    const a = vh.traj[Math.max(0, idx - 2)], b = vh.traj[Math.min(STEPS, idx + 2)];
    if (isNaN(a) || isNaN(b)) return 0;
    return Math.abs(b - a) / (4 * DT);
  }
  function update(t) {
    const tt = ((t % L.T) + L.T) % L.T;
    const idx = clamp(Math.floor(tt / DT), 0, STEPS - 1), f = tt / DT - idx;
    for (const vh of vehicles) {
      const a = vh.traj[idx], b = vh.traj[idx + 1];
      if (isNaN(a) && isNaN(b)) { vh.model.visible = false; continue; }
      const x = isNaN(a) ? b : isNaN(b) ? a : lerp(a, b, f);
      vh.model.position.set(x, 0, vh.z);
      vh.model.rotation.y = vh.dir > 0 ? 0 : Math.PI;
      vh.model.visible = Math.abs(x) < 25.76;
      const sp = speedAt(vh, idx);
      const braking = sp < .8 ? 1.0 : sp < 2.6 ? .75 : .3;
      vh.tailMat.color.setRGB(1.0, 0.17, 0.12).multiplyScalar(1.4 + braking * 2.4);
    }
  }
  update(0);
  return { group: root, update, vehicles, lanes, debugLanes, stats: { total: vehicles.length } };
}

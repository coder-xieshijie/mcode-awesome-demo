import * as THREE from 'three';
import { L } from './layout.js';
import { box, plane, cyl, sphere, clamp, lerp, smooth, cloneTex } from './util.js';
import { makeBoardCanvas, cv, ctex } from './textures.js';

// ---------------------------------------------------------------- helpers
function glassRail(parent, M, x0, x1, z, baseY, h = 1.05) {
  const len = x1 - x0, cx = (x0 + x1) / 2;
  if (len <= .02) return;
  box(parent, len, h - .14, .025, M.glass, cx, baseY + (h - .14) / 2, z, { cast: false, receive: false });
  box(parent, len, .055, .075, M.steel, cx, baseY + h, z, { cast: false });
  box(parent, len, .055, .055, M.steelDark, cx, baseY + .03, z, { cast: false });
  const n = Math.max(1, Math.round(len / 2.0));
  for (let i = 0; i <= n; i++) box(parent, .06, h, .06, M.steel, x0 + (len * i) / n, baseY + h / 2, z, { cast: false });
}
function glassRailZ(parent, M, z0, z1, x, baseY, h = 1.05) {
  const len = z1 - z0, cz = (z0 + z1) / 2;
  box(parent, .025, h - .14, len, M.glass, x, baseY + (h - .14) / 2, cz, { cast: false, receive: false });
  box(parent, .075, .055, len, M.steel, x, baseY + h, cz, { cast: false });
  box(parent, .055, .055, len, M.steelDark, x, baseY + .03, cz, { cast: false });
  const n = Math.max(1, Math.round(len / 2.0));
  for (let i = 0; i <= n; i++) box(parent, .06, h, .06, M.steel, x, baseY + h / 2, z0 + (len * i) / n, { cast: false });
}
function slopeGroup(parent, x, y, z, heading) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = heading; parent.add(g); return g;
}

// ---------------------------------------------------------------- stairs
function buildStairs(parent, M, { x, y, z, heading, run, drop, width, steps = 18 }) {
  const g = slopeGroup(parent, x, y, z, heading);
  const rise = drop / steps, depth = run / steps;
  const stepMat = new THREE.MeshStandardMaterial({ color: 0x5b6168, roughness: .72, metalness: .22, envMapIntensity: .6 });
  const geo = new THREE.BoxGeometry(width * .82, .14, depth * .98);
  const inst = new THREE.InstancedMesh(geo, stepMat, steps); inst.receiveShadow = true; inst.castShadow = false;
  const dummy = new THREE.Object3D();
  const noseGeo = new THREE.BoxGeometry(width * .82, .018, .035);
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x8a7a4d, roughness: .6, metalness: .2 });
  const noses = new THREE.InstancedMesh(noseGeo, noseMat, steps);
  for (let i = 0; i < steps; i++) {
    const yy = -rise * (i + 1), zz = depth * (i + .5);
    dummy.position.set(0, yy - .07, zz); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(0, yy + .012, zz + depth * .45); dummy.updateMatrix(); noses.setMatrixAt(i, dummy.matrix);
  }
  g.add(inst, noses);
  // stringers and handrails
  const slopeLen = Math.hypot(run, drop), ang = Math.atan2(drop, run);
  for (const s of [-1, 1]) {
    const stringer = new THREE.Mesh(new THREE.BoxGeometry(.08, .34, slopeLen), M.steelDark); stringer.position.set(s * (width / 2 + .02), -drop / 2 - .15, run / 2); stringer.rotation.x = ang; stringer.castShadow = true; g.add(stringer);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(.055, .06, slopeLen), M.steel); rail.position.set(s * (width / 2 + .02), -drop / 2 + .93, run / 2); rail.rotation.x = ang; g.add(rail);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(.02, .8, slopeLen), M.glass); glass.position.set(s * (width / 2 + .02), -drop / 2 + .53, run / 2); glass.rotation.x = ang; g.add(glass);
    for (const t of [0, .5, 1]) { box(g, .06, 1.0, .06, M.steel, s * (width / 2 + .02), -drop * t + .5, run * t, { cast: false }); }
  }
  // landing combs
  box(g, width + .12, .035, .36, M.steelDark, 0, .0, -.16, { cast: false });
  box(g, width + .12, .035, .36, M.steelDark, 0, -drop, run + .16, { cast: false });
  return g;
}

// ---------------------------------------------------------------- escalator
function buildEscalator(parent, M, { x, y, z, heading, run, drop, width, direction, speed = .72, stepGap = .32, glow = 0x8fe6f5 }) {
  const g = slopeGroup(parent, x, y, z, heading);
  const slopeLen = Math.hypot(run, drop), ang = Math.atan2(drop, run);
  // moving steps
  const n = Math.max(8, Math.ceil(run / stepGap));
  // choose a speed that advances exactly a whole number of step pitches over the 48 s loop
  const loopSteps = Math.max(1, Math.round(L.T * n * speed / slopeLen));
  const loopSpeed = loopSteps * slopeLen / (L.T * n);
  const stepGeo = new THREE.BoxGeometry(width * .78, .12, run / n * .93);
  const stepMat = new THREE.MeshStandardMaterial({ color: 0x464c53, roughness: .62, metalness: .45, envMapIntensity: .7 });
  const steps = new THREE.InstancedMesh(stepGeo, stepMat, n); steps.frustumCulled = false;
  const edgeGeo = new THREE.BoxGeometry(width * .78, .02, .035);
  const edges = new THREE.InstancedMesh(edgeGeo, new THREE.MeshStandardMaterial({ color: 0x9b8347, roughness: .55, metalness: .25 }), n); edges.frustumCulled = false;
  g.add(steps, edges);
  // truss body, side panels, handrails
  const truss = new THREE.Mesh(new THREE.BoxGeometry(width + .16, .4, slopeLen), M.steelDark); truss.position.set(0, -drop / 2 - .24, run / 2); truss.rotation.x = ang; truss.castShadow = true; g.add(truss);
  for (const s of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(.035, 1.05, slopeLen), M.glass); panel.position.set(s * (width / 2 + .06), -drop / 2 + .55, run / 2); panel.rotation.x = ang; g.add(panel);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(.075, .065, slopeLen), M.rubber); hand.position.set(s * (width / 2 + .06), -drop / 2 + 1.11, run / 2); hand.rotation.x = ang; g.add(hand);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(.07, .12, slopeLen), M.steel); trim.position.set(s * (width / 2 + .06), -drop / 2 + .08, run / 2); trim.rotation.x = ang; g.add(trim);
    // glow strip under the balustrade
    const led = new THREE.Mesh(new THREE.BoxGeometry(.025, .025, slopeLen * .93), new THREE.MeshStandardMaterial({ color: 0x020304, emissive: glow, emissiveIntensity: 1.8, roughness: .4 })); led.position.set(s * (width / 2 + .1), -drop / 2 - .1, run / 2); led.rotation.x = ang; g.add(led);
    // posts at both landings
    box(g, .075, 1.15, .075, M.steel, s * (width / 2 + .06), .52, -.12, { cast: true });
    box(g, .075, 1.15, .075, M.steel, s * (width / 2 + .06), -drop + .52, run + .12, { cast: true });
  }
  // comb plates & floor transitions
  box(g, width + .16, .045, .48, M.steel, 0, -.025, -.25, { cast: false });
  box(g, width + .16, .045, .48, M.steel, 0, -drop - .025, run + .25, { cast: false });
  const dummy = new THREE.Object3D();
  function update(t) {
    // Move the flights by whole step pitches; loopSteps is an integer, so the permutation of the
    // identical steps is exactly periodic over the 48 s loop (no duplicate or missing step at the seam).
    const pitches = direction * (t / L.T) * loopSteps;
    for (let i = 0; i < n; i++) {
      let idx = ((i + pitches) % n + n) % n;
      if (Math.abs(idx - Math.round(idx)) < 1e-7) idx = Math.round(idx) % n;
      const p = idx / n;
      const zz = run * p, yy = -drop * p;
      dummy.position.set(0, yy - .06, zz); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); steps.setMatrixAt(i, dummy.matrix);
      dummy.position.set(0, yy + .003, zz - (run / n) * .4); dummy.updateMatrix(); edges.setMatrixAt(i, dummy.matrix);
    }
    steps.instanceMatrix.needsUpdate = true; edges.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { group: g, update, steps, edges, run, drop, direction, speed: loopSpeed, slopeLen };
}

// ---------------------------------------------------------------- fare gates
function buildGates(parent, T, M) {
  const g = new THREE.Group(); parent.add(g);
  const x = L.GATE_X;
  const zs = L.GATE_Z;
  // cabinets
  for (let i = 0; i < zs.length; i++) {
    const z = zs[i];
    box(g, 1.0, .16, .2, M.steelDark, x, L.CONC_FLOOR + .08, z, { cast: true });
    box(g, .96, .86, .16, M.steel, x, L.CONC_FLOOR + .58, z, { cast: true });
    box(g, .9, .1, .18, M.steelBlack, x, L.CONC_FLOOR + 1.03, z, { cast: false });
    // card reader pad on top
    box(g, .24, .035, .15, M.steelDark, x - .26, L.CONC_FLOOR + 1.085, z, { cast: false });
    box(g, .16, .02, .1, M.cyanGlow, x - .26, L.CONC_FLOOR + 1.105, z, { cast: false });
    // side windows
    box(g, .6, .3, .012, M.steelBlack, x + .05, L.CONC_FLOOR + .62, z + .086, { cast: false });
    box(g, .6, .3, .012, M.steelBlack, x + .05, L.CONC_FLOOR + .62, z - .086, { cast: false });
    // little blue light strip
    box(g, .045, .42, .02, M.cyanGlow, x + .44, L.CONC_FLOOR + .55, z + .092, { cast: false });
  }
  // lane status panels
  for (const lz of L.GATE_LANES_Z) {
    box(g, .22, .48, .03, M.steelBlack, x - .2, L.CONC_FLOOR + 1.35, lz, { cast: false });
    box(g, .04, .34, .02, M.steelBlack, x + .32, L.CONC_FLOOR + 1.35, lz, { cast: false });
  }
  // paddles
  const lanes = [];
  for (let i = 0; i < L.GATE_LANES_Z.length; i++) {
    const lz = L.GATE_LANES_Z[i];
    const leaves = [];
    for (const s of [-1, 1]) {
      const pivot = new THREE.Group(); pivot.position.set(x, L.CONC_FLOOR + .02, lz + s * .36); g.add(pivot);
      const leafGeo = new THREE.BoxGeometry(.03, .78, .36);
      const leaf = new THREE.Mesh(leafGeo, M.glass); leaf.position.set(0, .57, -s * .18); leaf.castShadow = false; pivot.add(leaf);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(.035, .8, .04), M.steel); edge.position.set(0, .57, -s * .36); pivot.add(edge);
      const edge2 = new THREE.Mesh(new THREE.BoxGeometry(.031, .04, .37), M.steel); edge2.position.set(0, .18, -s * .18); pivot.add(edge2);
      pivot.userData.s = s; pivot.userData.open = 0; pivot.userData.target = 0;
      leaves.push(pivot);
    }
    // indicator
    const ind = new THREE.MeshStandardMaterial({ color: 0x020303, emissive: 0xff453a, emissiveIntensity: 2.0, roughness: .45 });
    box(g, .06, .24, .025, ind, x + .37, L.CONC_FLOOR + 1.35, lz, { cast: false });
    lanes.push({ leaves, z: lz, open: 0, target: 0, indicator: ind, openMat: ind });
  }
  function update(dt, targets) {
    for (let i = 0; i < lanes.length; i++) {
      const lane = lanes[i];
      lane.target = targets && targets[i] ? 1 : 0;
      lane.open += (lane.target - lane.open) * Math.min(1, dt * 7);
      const o = lane.open;
      for (const leaf of lane.leaves) {
        const s = leaf.userData.s;
        leaf.rotation.y = s * o * 1.42; // swing toward -X when opening
      }
      if (lane.indicator) {
        lane.indicator.emissive.setRGB(lerp(1, .05, o), lerp(.1, 1, o), lerp(.06, .5, o));
        lane.indicator.emissiveIntensity = 2.1;
      }
    }
  }
  return { group: g, lanes, update };
}

// ---------------------------------------------------------------- main assembly
export function buildProps(scene, T, M) {
  const g = new THREE.Group(); g.name = 'props'; scene.add(g);
  const updaters = [];
  const escalators = [];

  // ---------------- ticket hall glazing & railings ----------------
  glassRail(g, M, -20, 1.82, 7.225, L.CONC_FLOOR);
  glassRail(g, M, 5.18, 22, 7.225, L.CONC_FLOOR);
  glassRailZ(g, M, 6.02, 7.2, 1.82, L.CONC_FLOOR);
  glassRailZ(g, M, 6.02, 7.2, 5.18, L.CONC_FLOOR);
  // entrance landing guards
  glassRailZ(g, M, 3.24, 7.2, 18.73, L.ENTRY_TOP_Y);
  glassRail(g, M, 16.25, 18.73, 7.22, L.ENTRY_TOP_Y);
  // landing canopy frame (glass roof, slim steel)
  const landing = new THREE.Group(); g.add(landing);
  for (const [x, z] of [[16.55, 3.6], [16.55, 6.95], [18.5, 3.6], [18.5, 6.95]]) box(landing, .08, 2.75, .08, M.steelDark, x, L.ENTRY_TOP_Y + 1.37, z, { cast: true });
  box(landing, 2.2, .08, 3.7, M.steelDark, 17.5, L.ENTRY_TOP_Y + 2.74, 5.2, { cast: true });
  box(landing, 2.0, .025, 3.45, M.glass, 17.5, L.ENTRY_TOP_Y + 2.69, 5.2, { cast: false, receive: false });
  box(landing, 1.7, .03, .08, M.coolWhite, 17.5, L.ENTRY_TOP_Y + 2.65, 5.2, { cast: false });
  // station totem sign at street entrance
  box(g, .22, 2.55, .22, M.steelBlack, 18.58, L.ENTRY_TOP_Y + 1.275, 7.02, { cast: true });
  const totemMat = new THREE.MeshStandardMaterial({ map: T.stationSign, emissiveMap: T.stationSign, emissive: 0xffffff, emissiveIntensity: .74, roughness: .4, metalness: .1 });
  box(g, 1.75, .55, .1, M.steelBlack, 17.72, L.ENTRY_TOP_Y + 2.23, 7.1, { cast: false });
  plane(g, 1.64, .44, totemMat, 17.72, L.ENTRY_TOP_Y + 2.23, 7.16, { receive: false });
  plane(g, 1.64, .44, totemMat, 17.72, L.ENTRY_TOP_Y + 2.23, 7.04, { ry: Math.PI, receive: false });
  // small round line badge
  const iconMat = new THREE.MeshStandardMaterial({ map: T.line1Icon, emissiveMap: T.line1Icon, emissive: 0xffffff, emissiveIntensity: .95, roughness: .4 });
  plane(g, .6, .6, iconMat, 18.58, L.ENTRY_TOP_Y + 1.6, 7.13, { receive: false });
  plane(g, .6, .6, iconMat, 18.58, L.ENTRY_TOP_Y + 1.6, 6.91, { ry: Math.PI, receive: false });

  // ---------------- entry bank ----------------
  const entryHeading = -Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    const laneZ = L.ENTRY_LANES_Z[i];
    if (i === 0) {
      buildStairs(g, M, { x: L.ENTRY_TOP_X, y: L.ENTRY_TOP_Y, z: laneZ, heading: entryHeading, run: L.ENTRY_TOP_X - L.ENTRY_BOT_X, drop: L.ENTRY_TOP_Y - L.CONC_FLOOR, width: L.ENTRY_LANE_W });
    } else {
      const esc = buildEscalator(g, M, { x: L.ENTRY_TOP_X, y: L.ENTRY_TOP_Y, z: laneZ, heading: entryHeading, run: L.ENTRY_TOP_X - L.ENTRY_BOT_X, drop: L.ENTRY_TOP_Y - L.CONC_FLOOR, width: L.ENTRY_LANE_W, direction: i === 1 ? 1 : -1, glow: 0x8fe7f4 });
      updaters.push(esc.update); escalators.push(esc);
    }
  }
  // cross-beam / underside at the bottom
  box(g, .18, .18, 3.0, M.steelDark, L.ENTRY_BOT_X - .05, L.CONC_FLOOR + 1.72, 5.5, { cast: false });

  // ---------------- platform escalator bank ----------------
  for (let i = 0; i < 3; i++) {
    const laneX = L.PESC_LANES_X[i];
    if (i === 0) buildStairs(g, M, { x: laneX, y: L.CONC_FLOOR, z: L.PESC_TOP_Z, heading: 0, run: L.PESC_BOT_Z - L.PESC_TOP_Z, drop: L.CONC_FLOOR - L.PLAT_FLOOR, width: L.PESC_LANE_W });
    else {
      const esc = buildEscalator(g, M, { x: laneX, y: L.CONC_FLOOR, z: L.PESC_TOP_Z, heading: 0, run: L.PESC_BOT_Z - L.PESC_TOP_Z, drop: L.CONC_FLOOR - L.PLAT_FLOOR, width: L.PESC_LANE_W, direction: i === 1 ? -1 : 1, glow: 0x9be9f8 });
      updaters.push(esc.update); escalators.push(esc);
    }
  }
  box(g, 3.0, .18, .18, M.steelDark, 3.5, L.CONC_FLOOR - .16, L.PESC_TOP_Z + .02, { cast: false });

  // ---------------- fare gates ----------------
  const gates = buildGates(g, T, M);

  // ---------------- ticket machines & concourse dressing ----------------
  for (let i = 0; i < 4; i++) {
    const x = -18.2 + i * 1.8, z = 3.55;
    box(g, 1.05, 1.96, .6, M.steelDark, x, L.CONC_FLOOR + .98, z, { cast: true });
    box(g, .98, .25, .62, M.steel, x, L.CONC_FLOOR + 1.85, z, { cast: false });
    const sm = new THREE.MeshStandardMaterial({ map: T.kiosk, emissiveMap: T.kiosk, emissive: 0xffffff, emissiveIntensity: .9, roughness: .35, metalness: .1 });
    plane(g, .72, 1.08, sm, x, L.CONC_FLOOR + 1.16, z + .31, { receive: false });
    box(g, .7, .1, .36, M.steelBlack, x, L.CONC_FLOOR + .55, z + .22, { cast: false });
    box(g, .18, .22, .1, M.cyanGlow, x + .36, L.CONC_FLOOR + .82, z + .34, { cast: false });
  }
  // free-standing ad lightboxes in the open part of the hall
  const adStand = (x, z, tex) => {
    box(g, 1.5, 2.06, .26, M.steelBlack, x, L.CONC_FLOOR + 1.13, z, { cast: true });
    const m = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .85, roughness: .32, metalness: .12 });
    plane(g, 1.27, 1.86, m, x, L.CONC_FLOOR + 1.14, z + .14, { receive: false });
    plane(g, 1.27, 1.86, m, x, L.CONC_FLOOR + 1.14, z - .14, { ry: Math.PI, receive: false });
    box(g, .36, .12, .4, M.steelDark, x, L.CONC_FLOOR + .09, z, { cast: false });
  };
  adStand(-8.35, 6.83, T.posterB);
  adStand(-11.75, 6.83, T.posterD);
  // inlaid ticket-hall medallion
  const decalC = cv(512, 512), dx = decalC.getContext('2d');
  dx.clearRect(0, 0, 512, 512);
  const gg = dx.createRadialGradient(256, 256, 20, 256, 256, 248); gg.addColorStop(0, 'rgba(20,34,42,.94)'); gg.addColorStop(.7, 'rgba(15,28,36,.94)'); gg.addColorStop(1, 'rgba(8,18,24,.9)');
  dx.fillStyle = gg; dx.beginPath(); dx.arc(256, 256, 242, 0, 6.3); dx.fill();
  dx.strokeStyle = '#c8a56a'; dx.lineWidth = 8; dx.beginPath(); dx.arc(256, 256, 226, 0, 6.3); dx.stroke();
  dx.strokeStyle = '#5adce5'; dx.lineWidth = 3; dx.beginPath(); dx.arc(256, 256, 200, 0, 6.3); dx.stroke();
  dx.fillStyle = '#e7c689'; dx.textAlign = 'center'; dx.textBaseline = 'middle'; dx.font = '600 164px Georgia, "Times New Roman", serif'; dx.fillText('M', 256, 246);
  dx.font = '700 27px "Helvetica Neue", Arial, sans-serif'; dx.fillStyle = '#76dfe7'; dx.fillText('MIDNIGHT LINE', 256, 372);
  dx.font = '600 19px Menlo, monospace'; dx.fillStyle = '#c9d6dd'; dx.fillText('TICKET HALL  ·  PLATFORM 1', 256, 112);
  dx.strokeStyle = 'rgba(255,255,255,.18)'; dx.lineWidth = 2; dx.beginPath(); dx.arc(256, 256, 176, 0, 6.3); dx.stroke();
  const decalTex = ctex(decalC, { clamp: true });
  const decalMat = new THREE.MeshStandardMaterial({ map: decalTex, transparent: true, roughness: .32, metalness: .22, envMapIntensity: 1.0, depthWrite: false });
  plane(g, 3.7, 3.7, decalMat, -12.0, L.CONC_FLOOR + .008, 5.25, { rx: -Math.PI / 2, receive: true });
  // floor guidance dashes leading from the entry to the gates and the escalators
  const guideMat = new THREE.MeshStandardMaterial({ color: 0x0b2428, emissive: 0x4fdbe3, emissiveIntensity: 1.35, roughness: .4, metalness: .1 });
  for (let x = 5.1; x <= 9.8; x += .62) box(g, .36, .012, .07, guideMat, x, L.CONC_FLOOR + .015, 5.55, { cast: false });
  for (let x = 2.0; x <= 4.8; x += .55) box(g, .3, .012, .07, guideMat, x, L.CONC_FLOOR + .015, 5.55, { cast: false });
  const arrowMat = new THREE.MeshStandardMaterial({ color: 0x322407, emissive: 0xffc25e, emissiveIntensity: 1.2, roughness: .45 });
  box(g, .26, .012, .42, arrowMat, 4.95, L.CONC_FLOOR + .016, 5.55, { cast: false });
  const aShape = new THREE.Shape(); aShape.moveTo(-.24, 0); aShape.lineTo(0, .32); aShape.lineTo(.24, 0); aShape.closePath();
  const aHead = new THREE.Mesh(new THREE.ShapeGeometry(aShape), arrowMat); aHead.rotation.x = -Math.PI / 2; aHead.rotation.z = -Math.PI / 2; aHead.position.set(4.48, L.CONC_FLOOR + .017, 5.55); g.add(aHead);
  // poster lightboxes on the far wall under the street
  const ad = (x, y, z, tex, w, h) => {
    const m = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .92, roughness: .32, metalness: .12 });
    box(g, w + .14, h + .14, .1, M.steelBlack, x, y, z - .025, { cast: false });
    return plane(g, w, h, m, x, y, z + .035, { receive: false });
  };
  ad(-9.3, L.CONC_FLOOR + 1.62, L.CONC_Z0 + .08, T.posterA, 1.35, 1.95);
  ad(-7.5, L.CONC_FLOOR + 1.62, L.CONC_Z0 + .08, T.posterB, 1.35, 1.95);
  ad(-4.2, L.CONC_FLOOR + 1.62, L.CONC_Z0 + .08, T.posterD, 1.35, 1.95);
  ad(-2.4, L.CONC_FLOOR + 1.62, L.CONC_Z0 + .08, T.posterC, 1.35, 1.95);
  // benches in the hall
  const stationBench = (x, z, ry = 0) => {
    const b = new THREE.Group(); b.position.set(x, L.CONC_FLOOR, z); b.rotation.y = ry; g.add(b);
    box(b, 2.2, .08, .5, M.steelDark, 0, .46, 0, { cast: true });
    box(b, 2.2, .46, .07, M.steelDark, 0, .72, .23, { cast: true });
    for (const dx of [-.85, .85]) box(b, .07, .46, .48, M.steelBlack, dx, .23, 0, { cast: false });
  };
  stationBench(-15.6, 6.35);
  stationBench(-6.1, 4.75);
  stationBench(-19.2, 4.5, Math.PI / 2);
  // waste bins
  for (const [x, z] of [[-5.2, 3.2], [-14.6, 5.2], [10.2, 2.4]]) { cyl(g, .25, .23, .8, M.steelDark, x, L.CONC_FLOOR + .4, z, { seg: 14, cast: true }); }
  // concourse columns with cool light strips
  for (const [x, z] of [[-14.8, 3.5], [-5.5, 4.6], [13.8, 6.4]]) {
    box(g, .42, L.CONC_FLOOR - L.CONC_FLOOR + 2.65, .42, M.steel, x, L.CONC_FLOOR + 1.32, z, { cast: true });
    box(g, .45, 2.4, .04, M.coolGlow, x, L.CONC_FLOOR + 1.32, z + .23, { cast: false });
  }
  // wall-side concourse signage and departure board
  const concSign = new THREE.MeshStandardMaterial({ map: T.concourseSign, emissiveMap: T.concourseSign, emissive: 0xffffff, emissiveIntensity: .82, roughness: .38, metalness: .1 });
  plane(g, 3.5, .93, concSign, 15.0, L.CONC_FLOOR + 2.35, L.CONC_Z0 + .07, { receive: false });
  box(g, 3.7, .06, .12, M.steelDark, 15.0, L.CONC_FLOOR + 2.85, L.CONC_Z0 + .05, { cast: false });
  const gantry = new THREE.Group(); g.add(gantry);
  // departure board totem
  const board = makeBoardCanvas();
  const bm = new THREE.MeshStandardMaterial({ map: board.texture, emissiveMap: board.texture, emissive: 0xffffff, emissiveIntensity: 1.05, roughness: .35, metalness: .15 });
  box(gantry, .22, 2.05, .22, M.steelBlack, -3.5, L.CONC_FLOOR + 1.025, 6.62, { cast: true });
  box(gantry, 2.15, .72, .16, M.steelBlack, -3.25, L.CONC_FLOOR + 1.82, 6.64, { cast: true });
  plane(gantry, 2.02, .58, bm, -3.25, L.CONC_FLOOR + 1.82, 6.73, { receive: false });
  plane(gantry, 2.02, .58, bm, -3.25, L.CONC_FLOOR + 1.82, 6.55, { ry: Math.PI, receive: false });
  // warm exit lights along the front edge and hole rims
  box(g, 36.0, .03, .05, M.coolGlow, -2.0, L.CONC_FLOOR - .42, 7.31, { cast: false });
  box(g, 1.35, .03, .05, M.magentaGlow, 1.82, L.CONC_FLOOR - .42, 6.6, { cast: false });
  box(g, 1.35, .03, .05, M.magentaGlow, 5.18, L.CONC_FLOOR - .42, 6.6, { cast: false });

  // ---------------- platform dressing ----------------
  const pAds = [
    [-6.7, T.posterA], [-3.9, T.posterC], [7.4, T.posterB]
  ];
  for (const [x, tex] of pAds) ad(x, -5.32, L.PLAT_Z0 + .08, tex, 1.35, 1.95);
  const pSign = new THREE.MeshStandardMaterial({ map: T.stationSign, emissiveMap: T.stationSign, emissive: 0xffffff, emissiveIntensity: .78, roughness: .38, metalness: .1 });
  box(g, 5.5, 1.55, .1, M.steelBlack, -11.1, -4.55, L.PLAT_Z0 + .08, { cast: false });
  plane(g, 5.2, 1.38, pSign, -11.1, -4.55, L.PLAT_Z0 + .15, { receive: false });
  const pSign2 = new THREE.MeshStandardMaterial({ map: T.line2Sign, emissiveMap: T.line2Sign, emissive: 0xffffff, emissiveIntensity: .74, roughness: .4, metalness: .1 });
  box(g, 3.4, 1.15, .1, M.steelBlack, -1.1, -5.0, L.PLAT_Z0 + .08, { cast: false });
  plane(g, 3.2, .87, pSign2, -1.1, -5.0, L.PLAT_Z0 + .15, { receive: false });
  // clock on platform wall
  const clockMat = new THREE.MeshStandardMaterial({ map: T.clockFace, emissiveMap: T.clockFace, emissive: 0xffffff, emissiveIntensity: .7, roughness: .35, metalness: .2 });
  plane(g, .72, .72, clockMat, .55, -4.1, L.PLAT_Z0 + .15, { receive: false });
  cyl(g, .1, .1, .15, M.steelBlack, .55, -4.1, L.PLAT_Z0 + .08, { rx: Math.PI / 2, seg: 16 });
  // platform wall LED line
  box(g, 16.8, .035, .05, M.coolGlow, -6.6, -3.82, L.PLAT_Z0 + .14, { cast: false });
  box(g, 4.8, .035, .05, M.coolGlow, 7.6, -3.82, L.PLAT_Z0 + .14, { cast: false });
  // platform benches at the front
  const pBench = (x, z) => {
    const b = new THREE.Group(); b.position.set(x, L.PLAT_FLOOR, z); g.add(b);
    box(b, 2.2, .08, .48, M.steelDark, 0, .46, 0, { cast: true });
    box(b, 2.2, .46, .07, M.steelDark, 0, .72, .23, { cast: true });
    for (const dx of [-.85, .85]) box(b, .07, .46, .46, M.steelBlack, dx, .23, 0, { cast: false });
  };
  pBench(-12.6, 12.15);
  pBench(8.6, 12.15);
  for (const [x, z] of [[-4.0, 12.1], [7.4, 11.95], [-14.4, 12.2]]) cyl(g, .24, .22, .78, M.steelDark, x, L.PLAT_FLOOR + .39, z, { seg: 14, cast: true });
  // platform edge warning lip lanterns
  for (let x = -14; x <= 9; x += 3.8) {
    box(g, .6, .035, .05, M.cyanGlow, x, L.PLAT_FLOOR - .06, L.PLAT_EDGE_Z + .06, { cast: false });
  }
  // small platform info totem
  box(g, .18, 2.15, .18, M.steelDark, 8.9, L.PLAT_FLOOR + 1.075, 11.25, { cast: true });
  box(g, .78, .78, .12, M.steelBlack, 8.9, L.PLAT_FLOOR + 1.92, 11.25, { cast: true });
  plane(g, .68, .68, new THREE.MeshStandardMaterial({ map: T.line1Icon, emissiveMap: T.line1Icon, emissive: 0xffffff, emissiveIntensity: .95, roughness: .4 }), 8.9, L.PLAT_FLOOR + 1.92, 11.32, { receive: false });
  // platform and concourse horizontal route lines (thin, projected just above floors)
  // ---------------- line 2 dressing ----------------
  const l2x0 = L.L2_X0, l2x1 = L.L2_X1, l2z0 = L.L2_Z0, l2z1 = L.L2_Z1, l2y = L.L2_PLATFORM, l2c = L.L2_CEIL;
  // purple ceiling strips
  for (const z of [l2z0 + 1.0, l2z0 + 2.9, l2z0 + 4.9]) box(g, l2x1 - l2x0 - .6, .03, .06, M.purpleGlow, (l2x0 + l2x1) / 2, l2c - .045, z, { cast: false });
  // platform edge tactile strip and line
  box(g, .36, .025, 4.8, M.purpleGlow, L.L2_PLATFORM_X1 - .28, l2y + .04, (l2z0 + l2z1) / 2 + .1, { cast: false });
  // far left wall poster boxes
  for (const [z, tex] of [[l2z0 + 1.4, T.posterD], [l2z0 + 3.4, T.posterB]]) {
    const m = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .86, roughness: .35, metalness: .1 });
    box(g, .1, 1.9, 1.3, M.steelBlack, l2x0 + .04, l2y + 1.25, z, { cast: false });
    plane(g, 1.15, 1.72, m, l2x0 + .11, l2y + 1.25, z, { ry: Math.PI / 2, receive: false });
  }
  // line-2 sign on the right wall facing the platform
  const l2Sign = new THREE.MeshStandardMaterial({ map: T.line2Sign, emissiveMap: T.line2Sign, emissive: 0xffffff, emissiveIntensity: .8, roughness: .35, metalness: .1 });
  box(g, .1, 1.05, 2.9, M.steelBlack, l2x1 - .06, l2y + 1.95, l2z0 + 2.6, { cast: false });
  plane(g, 2.7, .74, l2Sign, l2x1 - .12, l2y + 1.95, l2z0 + 2.6, { ry: -Math.PI / 2, receive: false });
  // small purple overhead wayfinding at the chamber mouth
  box(g, l2x1 - l2x0, .12, .22, M.steelBlack, (l2x0 + l2x1) / 2, l2c - .12, l2z1 - .1, { cast: false });
  box(g, (l2x1 - l2x0) * .84, .03, .06, M.purpleGlow, (l2x0 + l2x1) / 2, l2c - .19, l2z1 - .2, { cast: false });
  // line-2 platform benches / bins
  const l2bench = (z) => { const b = new THREE.Group(); b.position.set(l2x0 + .5, l2y, z); g.add(b); box(b, .42, .08, 1.8, M.steelDark, 0, .45, 0, { cast: true }); box(b, .06, .45, 1.8, M.steelDark, .19, .67, 0, { cast: true }); for (const dz of [-.65, .65]) box(b, .38, .45, .06, M.steelBlack, 0, .225, dz, { cast: false }); };
  l2bench(l2z0 + 1.8); l2bench(l2z0 + 4.2);
  // ---------------- dynamic departure board ----------------
  const boardState = { text: '' };
  function updateBoard(train) {
    const tau = ((train.t) % L.CYCLE + L.CYCLE) % L.CYCLE;
    let status = 'NEXT TRAIN', time = Math.max(0, L.T_ARRIVE_END + L.CYCLE - tau);
    if (tau >= L.T_ARRIVE_END - .6 && tau < L.T_OPEN_START) { status = 'ARRIVING'; time = 0; }
    else if (tau >= L.T_OPEN_START && tau < L.T_CLOSE_START) { status = 'NOW BOARDING'; time = 0; }
    else if (tau >= L.T_CLOSE_START && tau < L.T_DEPART_START) { status = 'DOORS CLOSING'; time = 0; }
    else if (tau >= L.T_DEPART_START && tau < L.T_DEPART_END) { status = 'DEPARTING'; time = 0; }
    if (tau >= L.T_DEPART_END) time = L.CYCLE - tau + L.T_ARRIVE_END;
    const key = status + '|' + Math.ceil(time);
    if (key === boardState.text) return;
    boardState.text = key;
    const x = board.ctx, W = 512, H = 160;
    x.fillStyle = '#04080b'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#0e1e26'; x.fillRect(0, 0, W, 34);
    x.fillStyle = '#7fe9f2'; x.fillRect(14, 55, 64, 64);
    x.fillStyle = '#041014'; x.font = '800 50px "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('1', 46, 89);
    x.textAlign = 'left'; x.fillStyle = '#e6f7fb'; x.font = '700 28px "Helvetica Neue", Arial, sans-serif'; x.fillText('CITY CENTRE', 92, 69);
    x.fillStyle = '#7d98a3'; x.font = '600 16px Menlo, monospace'; x.fillText('PLATFORM 1  ·  LINE 1', 94, 99);
    x.textAlign = 'right'; x.fillStyle = status === 'NOW BOARDING' ? '#8dffca' : status === 'DEPARTING' || status === 'ARRIVING' ? '#ffd071' : '#ffb36b'; x.font = '700 22px Menlo, monospace'; x.fillText(status, 498, 61);
    x.fillStyle = '#f2f7fa'; x.font = '600 28px Menlo, monospace'; x.fillText(time > 0 ? '00:' + String(Math.ceil(time)).padStart(2, '0') : '--:--', 498, 101);
    x.fillStyle = '#123441'; x.fillRect(14, 132, 484, 2);
    x.fillStyle = '#6b8793'; x.font = '600 15px Menlo, monospace'; x.textAlign = 'left'; x.fillText('NIGHT SERVICE  ·  EVERY 12 MINUTES', 14, 150);
    board.texture.needsUpdate = true;
  }

  // ---------------- per-frame update ----------------
  let clock = 0;
  function update(dt, t, trainState, gateTargets) {
    clock = t;
    for (const u of updaters) u(t);
    gates.update(dt, gateTargets);
    updateBoard({ t });
  }
  return { group: g, update, gates, board, updaters, escalators };
}

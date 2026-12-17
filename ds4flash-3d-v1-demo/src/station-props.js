import * as THREE from 'three';
import { L } from './layout.js';
import { addBox, addCyl, addPlane, addSphere, addGlow, emissivePanel } from './util3d.js';
import { makeNeonSign, makeSignBoard, makePoster } from './tex-city.js';
import { clamp, easeInOut, lerp } from './util3d.js';

function cloneTex(tex, rx, ry, ox = 0, oy = 0) {
  const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.offset.set(ox, oy); t.needsUpdate = true; return t;
}

function railLocal(parent, T, M, len, sideZ, glow = true) {
  const glassTex = cloneTex(T.escGlass, len / 1.2, 1);
  const glassMat = new THREE.MeshBasicMaterial({ map: glassTex, transparent: true, opacity: .88, depthWrite: false, side: THREE.DoubleSide, toneMapped: true, color: new THREE.Color(0xcfe8ff).multiplyScalar(1.15) });
  addBox(parent, len, .92, .03, glassMat, 0, .54, sideZ, { cast: false, receive: false });
  addBox(parent, len, .075, .11, M.handrail, 0, 1.035, sideZ, { cast: false });
  addBox(parent, len, .16, .055, M.steelDark, 0, .09, sideZ, { cast: false });
  if (glow) addBox(parent, len * .96, .025, .025, M.coolGlow, 0, .86, sideZ - Math.sign(sideZ) * .035, { cast: false, receive: false });
}

function buildEscalator(parent, T, M, { xTop, yTop, xBot, yBot, z, width = .82, dir = -1, speed = L.ESC_SPEED, accent = 'cool' }) {
  const dx = xTop - xBot, dy = yTop - yBot, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
  const g = new THREE.Group(); g.position.set((xTop + xBot) / 2, (yTop + yBot) / 2, z); g.rotation.z = ang; parent.add(g);
  // body
  addBox(g, len + .5, .18, width + .28, M.metalDark, 0, -.1, 0, { cast: false });
  const stepTex = cloneTex(T.step, len / 6.4, 1);
  const stepMat = new THREE.MeshStandardMaterial({ map: stepTex, roughness: .42, metalness: .62, color: 0xe6ebf0 });
  addPlane(g, len, width * .94, stepMat, 0, .006, 0, { rx: -Math.PI / 2, receive: true });
  // side skirts
  addBox(g, len, .14, .08, M.steelDark, 0, .055, width / 2 + .05);
  addBox(g, len, .14, .08, M.steelDark, 0, .055, -width / 2 - .05);
  // balustrades & rails
  railLocal(g, T, M, len, width / 2 + .1);
  railLocal(g, T, M, len, -width / 2 - .1);
  // extended glass down to body edge
  addBox(g, len, .3, .05, M.steelDark, 0, -.2, width / 2 + .1, { cast: false });
  addBox(g, len, .3, .05, M.steelDark, 0, -.2, -width / 2 - .1, { cast: false });
  // moving handrail sleeves (top strips)
  const hr1 = cloneTex(T.handrail, len / 1.3, 1), hr2 = hr1.clone();
  const hrMat = (t) => new THREE.MeshStandardMaterial({ map: t, color: 0xb8c0c8, roughness: .42, metalness: .25, emissive: 0x1a1d22, emissiveIntensity: .6 });
  const hrTop = new THREE.Mesh(new THREE.BoxGeometry(len - .25, .035, .17), hrMat(hr1)); hrTop.position.set(0, 1.09, width / 2 + .1); g.add(hrTop);
  const hrTop2 = new THREE.Mesh(new THREE.BoxGeometry(len - .25, .035, .17), hrMat(hr2)); hrTop2.position.set(0, 1.09, -width / 2 - .1); g.add(hrTop2);
  // newel ends
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addCyl(g, .12, .12, .98, M.rubber, sx * (len / 2 - .02), .57, sz * (width / 2 + .1), { rx: Math.PI / 2, seg: 10, cast: false });
    addCyl(g, .1, .1, .06, M.steel, sx * (len / 2 - .02), .22, sz * (width / 2 + .1), { rx: Math.PI / 2, seg: 10, cast: false });
  }
  // truss beams underneath
  addBox(g, len, .26, .12, M.steelDark, 0, -.3, width / 2 + .02);
  addBox(g, len, .26, .12, M.steelDark, 0, -.3, -width / 2 - .02);
  return { g, stepTex, handrails: [hr1, hr2], dir, speed, len };
}

function buildStairs(parent, T, M, { xTop, yTop, xBot, yBot, z, width = .82, steps = 18 }) {
  const dx = xTop - xBot, dy = yTop - yBot, run = dx / steps, rise = dy / steps;
  const g = new THREE.Group(); parent.add(g);
  const body = new THREE.Group(); body.position.set((xTop + xBot) / 2, (yTop + yBot) / 2, z); body.rotation.z = Math.atan2(dy, dx); g.add(body);
  const len = Math.hypot(dx, dy);
  // stringers / central spine
  addBox(g, len + .2, .24, width + .16, M.metalDark, 0, 0, 0, { cast: false, rz: 0 });
  // The above helper puts it at origin; remove and re-add properly below.
  g.remove(g.children[g.children.length - 1]);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(len + .25, .22, width + .2), M.metalDark); spine.position.set((xTop + xBot) / 2, (yTop + yBot) / 2 - .2, z); spine.rotation.z = Math.atan2(dy, dx); g.add(spine);
  const treadMat = new THREE.MeshStandardMaterial({ color: 0x8b9198, roughness: .5, metalness: .55 });
  for (let i = 0; i < steps; i++) {
    const topY = yTop - (i + 1) * rise;
    const xc = xTop - (i + .5) * run;
    addBox(g, run + .03, .055, width * .94, treadMat, xc, topY - .027, z, { cast: false });
    addBox(g, .045, .016, width * .9, M.yellow, xc - run / 2 + .022, topY + .004, z, { cast: false });
    if (i < steps - 1 || true) addBox(g, .03, rise + .01, width * .93, new THREE.MeshStandardMaterial({ color: 0x4c525a, roughness: .7, metalness: .3 }), xTop - i * run - .015, topY + rise / 2, z, { cast: false });
  }
  // bottom plate
  addBox(g, .5, .05, width + .1, M.steelDark, xBot - .15, yBot - .02, z, { cast: false });
  railLocal(body, T, M, len, width / 2 + .1);
  railLocal(body, T, M, len, -width / 2 - .1);
  addBox(body, len, .26, .1, M.steelDark, 0, -.34, width / 2 + .02);
  addBox(body, len, .26, .1, M.steelDark, 0, -.34, -width / 2 - .02);
  return g;
}

function buildGates(parent, T, M) {
  const gate = new THREE.Group(); gate.name = 'gates'; parent.add(gate);
  const yBase = L.CONC_FLOOR;
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xb9c2cb, roughness: .28, metalness: .86 });
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x2a3542, roughness: .36, metalness: .55 });
  const lanes = [];
  for (let i = 0; i < L.GATE_Z.length; i++) {
    const zc = L.GATE_Z[i];
    addBox(gate, 1.42, 1.02, .2, bodyMat, L.GATE_X, yBase + .51, zc);
    addBox(gate, 1.38, .13, .225, panelMat, L.GATE_X, yBase + 1.06, zc, { cast: false });
    addBox(gate, .62, .015, .14, new THREE.MeshStandardMaterial({ color: 0x121a24, roughness: .2, metalness: .2 }), L.GATE_X + .36, yBase + 1.135, zc, { cast: false, rx: -0.18 });
    // card reader pad
    addCyl(gate, .055, .055, .015, M.coolGlow, L.GATE_X + .38, yBase + 1.15, zc, { seg: 14, cast: false });
    addBox(gate, 1.34, .09, .222, M.metalDark, L.GATE_X, yBase + .08, zc, { cast: false });
    // side light strips
    addBox(gate, 1.16, .025, .015, M.coolGlow, L.GATE_X, yBase + .92, zc + .105, { cast: false, receive: false });
    addBox(gate, 1.16, .025, .015, M.coolGlow, L.GATE_X, yBase + .92, zc - .105, { cast: false, receive: false });
  }
  const laneCenters = [];
  for (let i = 0; i < L.GATE_Z.length - 1; i++) laneCenters.push((L.GATE_Z[i] + L.GATE_Z[i + 1]) / 2);
  // lane hardware
  for (let i = 0; i < laneCenters.length; i++) {
    const zc = laneCenters[i];
    const entryMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x6dffb0).multiplyScalar(2.4), toneMapped: true });
    const exitMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff5a4a).multiplyScalar(2.2), toneMapped: true });
    addBox(gate, .035, .2, .2, entryMat, L.GATE_X + .735, yBase + .82, zc, { cast: false, receive: false });
    addBox(gate, .035, .2, .2, exitMat, L.GATE_X - .735, yBase + .82, zc, { cast: false, receive: false });
    addBox(gate, .16, .05, .035, entryMat, L.GATE_X + .745, yBase + .55, zc, { cast: false, receive: false });
    // flaps
    const flapMat = new THREE.MeshPhysicalMaterial({ color: 0xbfe7ff, roughness: .06, metalness: .05, transparent: true, opacity: .42, depthWrite: false, envMapIntensity: 1.5, side: THREE.DoubleSide });
    const edgeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9fe4ff).multiplyScalar(1.5), toneMapped: true });
    function makeFlap(sign) {
      const pivot = new THREE.Group(); pivot.position.set(L.GATE_X, yBase + .52, zc + sign * .31); gate.add(pivot);
      const fw = .3;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(.032, .52, fw), flapMat); mesh.position.set(0, .22, -sign * fw / 2); pivot.add(mesh);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(.04, .53, .022), edgeMat); edge.position.set(0, .22, -sign * (fw - .012)); pivot.add(edge);
      return pivot;
    }
    lanes.push({ z: zc, flaps: [makeFlap(-1), makeFlap(1)], entryMat, exitMat, open: 0, target: 0 });
  }
  return { group: gate, lanes, laneCenters };
}

function buildPlatformBank(parent, T, M) {
  const bank = new THREE.Group(); parent.add(bank);
  const xTop = L.PB_TOP_X1 - .35; // slope begins just before top landing edge -> use edge of floor hole
  const xTopEdge = -0.55, xBotEdge = -6.65;
  const yTop = L.CONC_FLOOR, yBot = L.PLAT_FLOOR;
  const lanesZ = L.BAY_LANES;
  const escs = [];
  // stairs (z = 4.51)
  buildStairs(bank, T, M, { xTop: xTopEdge, yTop, xBot: xBotEdge, yBot, z: lanesZ[0], width: .82, steps: 18 });
  // down escalator (z = 5.61)
  escs.push(buildEscalator(bank, T, M, { xTop: xTopEdge, yTop, xBot: xBotEdge, yBot, z: lanesZ[1], width: .82, dir: -1 }));
  // up escalator (z = 6.71)
  escs.push(buildEscalator(bank, T, M, { xTop: xTopEdge, yTop, xBot: xBotEdge, yBot, z: lanesZ[2], width: .82, dir: +1 }));
  // comb plates at top and bottom
  addBox(bank, .5, .035, 2.95, M.steelDark, xTopEdge + .25, yTop + .015, 5.61, { cast: false });
  addBox(bank, .5, .035, 2.95, M.steelDark, xBotEdge - .25, yBot + .015, 5.61, { cast: false });
  // top landing slab piece + threshold (concourse floor continues, add threshold bar)
  addBox(bank, .08, .035, 3.2, M.steel, xTopEdge + .04, yTop + .018, 5.61, { cast: false });
  // support posts & bracing (between floor and escalator underside)
  const xS = -3.6;
  const ySlope = yTop + (xS - xBotEdge) / (xTopEdge - xBotEdge) * (yBot - yTop);
  const yUnder = ySlope - .43;
  for (const zz of [3.98, 5.25, 6.03, 7.25]) {
    const h = yUnder - L.PLAT_FLOOR;
    addBox(bank, .16, h, .16, M.steelDark, xS, L.PLAT_FLOOR + h / 2, zz, { cast: true });
    addBox(bank, .3, .12, .3, M.concreteDark, xS, L.PLAT_FLOOR + .06, zz, { cast: false });
  }
  addBox(bank, .14, .16, 3.35, M.steelDark, xS, yUnder + .06, 5.61, { cast: false });
  // truss region near bottom
  const xS2 = -5.4, ySlope2 = yTop + (xS2 - xBotEdge) / (xTopEdge - xBotEdge) * (yBot - yTop), yUnder2 = ySlope2 - .43;
  for (const zz of [3.98, 7.25]) {
    const h = yUnder2 - L.PLAT_FLOOR;
    addBox(bank, .14, h, .14, M.steelDark, xS2, L.PLAT_FLOOR + h / 2, zz, { cast: false });
  }
  addBox(bank, .12, .14, 3.35, M.steelDark, xS2, yUnder2 + .05, 5.61, { cast: false });
  // glass guard around floor hole edges on the concourse floor (entry side & sides)
  // side edges z=4.02 and z=7.2
  const hx0 = L.PB_HOLE_X0, hx1 = L.PB_HOLE_X1;
  // along front edge z=7.2 (except lanes are open on top of bank; whole width is escalator lanes, so glass continues as balustrades of lanes)
  addBox(bank, .06, 1.05, 3.18, M.glass, hx0 - .04, yTop + .525, 5.61, { cast: false, receive: false });
  // NOTE: this end glass would block the bank bottom exit; do not add. Removed below.
  bank.remove(bank.children[bank.children.length - 1]);
  // overhead portal sign at top of bank, facing +X (toward concourse / camera)
  const signMat = emissivePanel(16, 4, T.boards.escDown, 1.25);
  addBox(bank, .09, .68, 2.45, M.metalDark, xTopEdge + .1, yTop + 2.42, 5.61, { cast: false });
  addPlane(bank, 2.35, .62, signMat, xTopEdge + .152, yTop + 2.42, 5.61, { ry: Math.PI / 2 });
  for (const zz of [4.5, 6.72]) addBox(bank, .07, .7, .07, M.steelDark, xTopEdge + .1, yTop + 1.78, zz, { cast: false });
  return { bank, escs };
}

function buildEntryBay(parent, T, M) {
  const bay = new THREE.Group(); bay.name = 'entryBay'; parent.add(bay);
  const xTopEdge = L.BAY_TOP_X0, xBotEdge = L.BAY_BOT_X1; // 13.4 -> 6.9
  const yTop = .14, yBot = L.CONC_FLOOR;
  const lanesZ = L.BAY_LANES;
  const escs = [];
  // top landing slab (already concrete; add paver overlay & supports)
  addBox(bay, 1.25, .2, 3.35, M.concreteCut, (L.BAY_TOP_X0 + L.BAY_TOP_X1) / 2, .04, 5.575);
  const pavMat = new THREE.MeshStandardMaterial({ map: cloneTex(T.sidewalk, 1.1, 2.9), roughness: .74, color: 0xc4c8cc });
  addPlane(bay, 1.25, 3.35, pavMat, (L.BAY_TOP_X0 + L.BAY_TOP_X1) / 2, .144, 5.575, { rx: -Math.PI / 2, receive: true });
  // top landing glass rails
  addBox(bay, 1.25, .028, .9, M.glass, 0, 0, 0, { cast: false }); bay.remove(bay.children[bay.children.length - 1]);
  // +Z edge
  addBox(bay, 1.23, .96, .028, M.glass, 14.025, .66, 7.24, { cast: false, receive: false });
  addBox(bay, 1.27, .06, .07, M.steel, 14.025, 1.18, 7.24, { cast: false });
  addBox(bay, .06, 1.06, .06, M.steel, 13.42, .67, 7.24, { cast: false }); addBox(bay, .06, 1.06, .06, M.steel, 14.63, .67, 7.24, { cast: false });
  // +X edge
  addBox(bay, .028, .96, 3.3, M.glass, 14.64, .66, 5.575, { cast: false, receive: false });
  addBox(bay, .07, .06, 3.34, M.steel, 14.64, 1.18, 5.575, { cast: false });
  for (const zz of [4.0, 5.6, 7.2]) addBox(bay, .06, 1.06, .06, M.steel, 14.64, .67, zz, { cast: false });
  // supports under top landing
  for (const zz of [4.08, 7.08]) {
    addBox(bay, .16, 3.26, .16, M.steelDark, 14.5, -1.55, zz, { cast: true });
    addBox(bay, .5, .12, .5, M.concreteDark, 14.5, L.CONC_FLOOR + .06, zz, { cast: false });
  }
  addBox(bay, .14, .16, 3.3, M.steelDark, 14.5, -.12, 5.575, { cast: false });
  // diagonal braces
  const b1 = addBox(bay, .08, 3.9, .08, M.steelDark, 14.25, -1.5, 4.08, { cast: false }); b1.rotation.z = -.26;
  const b2 = addBox(bay, .08, 3.9, .08, M.steelDark, 14.25, -1.5, 7.08, { cast: false }); b2.rotation.z = -.26;

  // stairs + escalators
  buildStairs(bay, T, M, { xTop: xTopEdge, yTop, xBot: xBotEdge, yBot, z: lanesZ[0], width: .82, steps: 18 });
  escs.push(buildEscalator(bay, T, M, { xTop: xTopEdge, yTop, xBot: xBotEdge, yBot, z: lanesZ[1], width: .82, dir: -1 }));
  escs.push(buildEscalator(bay, T, M, { xTop: xTopEdge, yTop, xBot: xBotEdge, yBot, z: lanesZ[2], width: .82, dir: +1 }));
  // comb plates & thresholds
  addBox(bay, .5, .035, 3.15, M.steelDark, xTopEdge + .25 - .01, yTop + .015, 5.61, { cast: false });
  addBox(bay, .5, .035, 3.15, M.steelDark, xBotEdge - .25, yBot + .02, 5.61, { cast: false });
  // support posts under bay mid
  for (const [xS, zz] of [[10.9, 3.93], [10.9, 7.28], [8.9, 3.93], [8.9, 7.28]]) {
    const ys = yTop + (xS - xBotEdge) / (xTopEdge - xBotEdge) * (yBot - yTop) - .42;
    const h = ys - L.CONC_FLOOR;
    addBox(bay, .15, h, .15, M.steelDark, xS, L.CONC_FLOOR + h / 2, zz, { cast: false });
    addBox(bay, .26, .1, .26, M.concreteDark, xS, L.CONC_FLOOR + .05, zz, { cast: false });
  }
  for (const xS of [10.9, 8.9]) { const ys = yTop + (xS - xBotEdge) / (xTopEdge - xBotEdge) * (yBot - yTop) - .42; addBox(bay, .13, .14, 3.48, M.steelDark, xS, ys + .02, 5.61, { cast: false }); }

  // METRO pylon on near sidewalk
  const pylon = new THREE.Group(); pylon.position.set(15.35, .14, 3.58); bay.add(pylon);
  addBox(pylon, .48, 2.18, .2, M.metalDark, 0, 1.09, 0);
  addBox(pylon, .56, .11, .28, M.steel, 0, 2.24, 0);
  addBox(pylon, .56, .09, .28, M.steelDark, 0, .045, 0);
  const mTex = makeNeonSign({ text: 'M', color: '#8fe0ff', bg: '#06131e', border: '#8fe0ff', w: 192, h: 192, size: 128, glow: 18 });
  addPlane(pylon, .4, .4, emissivePanel(16, 4, mTex, 1.35), 0, 1.86, .104);
  addPlane(pylon, .4, .4, emissivePanel(16, 4, mTex, 1.35), 0, 1.86, -.104, { ry: Math.PI });
  const metroTxt = makeSignBoard(['METRO · 中央站', 'ESCALATORS  ↓'], { w: 420, h: 150, accent: '#ffb45e', bg: '#07131f', align: 'left', pad: 20 });
  addPlane(pylon, .42, .3, emissivePanel(16, 4, metroTxt, 1.2), 0, 1.36, .105);
  addPlane(pylon, .42, .3, emissivePanel(16, 4, metroTxt, 1.2), 0, 1.36, -.105, { ry: Math.PI });
  addBox(pylon, .04, .78, .03, M.coolGlow, 0, .68, .11, { cast: false, receive: false });
  return { bay, escs };
}

export function buildStationProps(scene, T, M) {
  const root = new THREE.Group(); root.name = 'stationProps'; scene.add(root);
  const escalators = [];
  const bay = buildEntryBay(root, T, M); escalators.push(...bay.escs);
  const bank = buildPlatformBank(root, T, M); escalators.push(...bank.escs);
  const gates = buildGates(root, T, M);
  const yF = L.CONC_FLOOR, zBack = 3.925;

  // ----- turnstile portal sign -----
  const portalY = yF + 2.02;
  for (const zz of [3.82, 7.36]) { addBox(root, .1, 2.15, .1, M.steelDark, L.GATE_X, yF + 1.08, zz); addBox(root, .32, .1, .32, M.steelDark, L.GATE_X, yF + .05, zz, { cast: false }); }
  addBox(root, .14, .14, 3.8, M.steelDark, L.GATE_X, portalY + .36, 5.6, { cast: false });
  addBox(root, .12, .68, 2.5, M.metalDark, L.GATE_X, portalY, 5.6, { cast: false });
  for (const sx of [-1, 1]) addBox(root, .04, .1, .04, M.steelDark, L.GATE_X + sx * .07, portalY + .28, 4.55, { cast: false }), addBox(root, .04, .1, .04, M.steelDark, L.GATE_X + sx * .07, portalY + .28, 6.65, { cast: false });
  addPlane(root, 2.4, .62, emissivePanel(16, 4, T.boards.gate, 1.2), L.GATE_X + .066, portalY, 5.6, { ry: Math.PI / 2 });
  addPlane(root, 2.4, .62, emissivePanel(16, 4, T.boards.gate, 1.0), L.GATE_X - .066, portalY, 5.6, { ry: -Math.PI / 2 });

  // ----- hanging signs & dynamic departure board -----
  // dynamic departure board over paid corridor, facing +Z
  const dynMat = new THREE.MeshBasicMaterial({ map: T.departure.texture, color: new THREE.Color(0xffffff).multiplyScalar(1.55), toneMapped: true });
  addBox(root, 2.86, .72, .12, M.metalDark, -10.4, yF + 1.78, 4.72, { cast: false });
  addPlane(root, 2.72, .64, dynMat, -10.4, yF + 1.78, 4.785);
  for (const dx of [-1.1, 1.1]) addBox(root, .04, .36, .04, M.steelDark, -10.4 + dx, yF + 2.3, 4.72, { cast: false });
  // platform hanging board at slab front edge facing +Z
  addBox(root, 2.7, .62, .1, M.metalDark, -12.2, -4.12, 7.22, { cast: false });
  addPlane(root, 2.6, .54, emissivePanel(16, 4, T.boards.station, 1.35), -12.2, -4.12, 7.276);
  for (const dx of [-1.05, 1.05]) addBox(root, .035, .34, .035, M.steelDark, -12.2 + dx, -3.82, 7.22, { cast: false });
  addBox(root, 2.9, .62, .1, M.metalDark, 4.3, -4.12, 7.22, { cast: false });
  addPlane(root, 2.8, .54, emissivePanel(16, 4, T.boards.platform, 1.25), 4.3, -4.12, 7.276);
  for (const dx of [-1.1, 1.1]) addBox(root, .035, .34, .035, M.steelDark, 4.3 + dx, -3.82, 7.22, { cast: false });

  // ----- back wall posters & boards -----
  const posterMat = (i, intensity = 1.28) => emissivePanel(16, 4, T.posters[i % T.posters.length], intensity);
  const frames = [
    { x: -2.55, t: 1 }, { x: -13.4, t: 2 }, { x: -16.4, t: 0 }, { x: -19.1, t: 3 },
  ];
  for (const f of frames) {
    addBox(root, 1.28, 1.86, .1, M.metalDark, f.x, -2.02, 3.99, { cast: false });
    addPlane(root, 1.16, 1.66, posterMat(f.t, 1.15), f.x, -2.02, 4.048);
  }
  // unpaid info map/board & ticket sign
  addBox(root, 2.55, .56, .14, M.metalDark, 10.9, -1.28, 3.99, { cast: false });
  addPlane(root, 2.44, .5, emissivePanel(16, 4, T.boards.tickets, 1.25), 10.9, -1.28, 4.068);
  // ticket machines along unpaid back wall
  addBox(root, 2.9, .56, .14, M.metalDark, 17.4, -1.26, 3.99, { cast: false });
  addPlane(root, 2.8, .5, emissivePanel(16, 4, T.boards.tickets, 1.2), 17.4, -1.26, 4.068);
  for (let i = 0; i < 4; i++) {
    const mx = 15.55 + i * .96, mz = 4.28;
    addBox(root, .86, 1.9, .42, new THREE.MeshStandardMaterial({ color: 0x1b2634, roughness: .36, metalness: .55 }), mx, yF + .95, mz);
    addBox(root, .78, .05, .48, M.steel, mx, yF + 1.93, mz, { cast: false });
    addPlane(root, .66, .98, emissivePanel(16, 4, T.ticketMachine, 1.45), mx - .06, yF + 1.35, mz + .214);
    addBox(root, .2, .06, .03, M.coolGlow, mx + .27, yF + 1.46, mz + .22, { cast: false, receive: false });
  }
  // benches (paid concourse)
  for (const bx of [-17.0, -11.4]) {
    addBox(root, 1.8, .09, .44, M.metalWarm, bx, yF + .47, 4.22);
    addBox(root, 1.8, .54, .08, M.metalWarm, bx, yF + .76, 4.0, { rx: -.1 });
    for (const dx of [-.72, .72]) addBox(root, .07, .46, .4, M.metalDark, bx + dx, yF + .23, 4.22, { cast: false });
  }
  // concourse bin & planter
  addCyl(root, .16, .18, .62, M.metalDark, 2.15, yF + .31, 4.25, { seg: 10 });
  addCyl(root, .2, .2, .03, M.steel, 2.15, yF + .635, 4.25, { seg: 10, cast: false });

  // ----- platform furniture & ads -----
  const pf = L.PLAT_FLOOR;
  // left wall big poster lightboxes (facing +X)
  for (let i = 0; i < 4; i++) {
    const zz = 8.72 + i * .98;
    addBox(root, .1, 1.62, .86, M.metalDark, -20.93, -5.15, zz, { cast: false });
    addPlane(root, .78, 1.5, posterMat(i + 1, 1.25), -20.868, -5.15, zz, { ry: Math.PI / 2 });
  }
  // vending machine & bench on left landing
  addBox(root, .62, 1.86, .86, new THREE.MeshStandardMaterial({ color: 0x0e2b24, roughness: .35, metalness: .4 }), -20.52, pf + .93, 7.02, { ry: 0 });
  addPlane(root, .68, 1.1, emissivePanel(16, 4, T.vending, 1.4), -20.195, pf + 1.2, 7.02, { ry: Math.PI / 2 });
  for (const mx of [-16.8, -11.0]) {
    addBox(root, .86, .1, 1.7, M.metalWarm, mx, pf + .45, 10.15);
    addBox(root, .08, .52, 1.7, M.metalWarm, mx - .36, pf + .73, 10.15);
    for (const dz of [-.65, .65]) addBox(root, .78, .44, .07, M.metalDark, mx, pf + .22, 10.15 + dz, { cast: false });
  }
  // help point totem
  addBox(root, .22, 1.9, .22, M.metalDark, 10.5, pf + .95, 11.1);
  addBox(root, .26, .32, .26, M.limeGlow, 10.5, pf + 1.8, 11.1, { cast: false, receive: false });
  // platform edge LED markers
  for (let x = -5.4; x <= 10.5; x += 1.35) addBox(root, .09, .03, .045, M.coolGlow, x, pf + .025, 9.78, { cast: false, receive: false });
  // hanging wayfinding sign near bank bottom / platform
  addBox(root, 2.45, .6, .1, M.metalDark, -11.9, -5.05, 9.62, { cast: false });
  // (low sign sits over platform, held by chains to slab above)
  for (const dx of [-.95, .95]) addBox(root, .035, 1.0, .035, M.steelDark, -11.9 + dx, -4.3, 9.62, { cast: false });
  addPlane(root, 2.32, .52, emissivePanel(16, 4, T.boards.trains, 1.25), -11.9, -5.05, 9.677);
  addPlane(root, 2.32, .52, emissivePanel(16, 4, T.boards.trains, .9), -11.9, -5.05, 9.563, { ry: Math.PI });

  // line2 mini bench extra
  // (already in shell)

  // cloud of dust / light specks is handled in main

  // ----- update -----
  const gateState = { targets: [0, 0, 0, 0] };
  let depStatus = '';
  const depRows = [
    ['#ffb45e', '07', 'CENTRAL LINE', '22:40', '#8fffb9', 'NORTH GATE'],
  ];
  function updateDeparture(status) {
    if (status === depStatus) return; depStatus = status;
    const s = status === 'arriving' ? ['#ffb45e', 'APPROACHING', '#ffb45e'] : status === 'open' ? ['#8fffb9', 'NOW BOARDING', '#8fffb9'] : status === 'closing' ? ['#ffcf7e', 'DOORS CLOSING', '#ffcf7e'] : status === 'departing' ? ['#ff9a7a', 'DEPARTING', '#ff9a7a'] : ['#8a98aa', 'WAITING', '#8a98aa'];
    T.departure.draw('CENTRAL STATION · PLATFORM 1', [
      ['#ffb45e', '07', '22:40', 'CENTRAL LINE', '#8fffb9', 'NORTH GATE'],
      [s[0], '••', '', 'NEXT TRAIN', s[2], s[1]],
    ], '22:40');
  }
  updateDeparture('waiting');

  function update(dt, time) {
    // escalator belts & handrails
    for (const e of escalators) {
      e.stepTex.offset.x += e.dir * (e.speed / 6.4) * dt;
      for (const h of e.handrails) h.offset.x += e.dir * (e.speed / 1.3) * dt;
    }
    // gates
    for (let i = 0; i < gates.lanes.length; i++) {
      const lane = gates.lanes[i];
      const target = clamp(gateState.targets[i] || 0, 0, 1);
      lane.open += (target - lane.open) * Math.min(1, dt * 9);
      const a = easeInOut(lane.open) * 1.32;
      lane.flaps[0].rotation.y = a;
      lane.flaps[1].rotation.y = -a;
      const active = target > .05;
      lane.entryMat.color.setHex(active ? 0x6dffb0 : 0x3c8f68).multiplyScalar(active ? 2.6 : 1.0);
      lane.exitMat.color.setHex(active ? 0x6dffb0 : 0xff5a4a).multiplyScalar(active ? 2.4 : 1.5);
    }
  }
  // initial gate state
  update(0.016, 0);
  return { group: root, escalators, gates, gateState, update, updateDeparture };
}

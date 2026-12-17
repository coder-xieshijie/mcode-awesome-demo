import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { L } from './layout.js';
import { addBox, addCyl, addPlane, addSphere, addGlow, emissivePanel, clamp } from './util3d.js';
import { makeSignBoard, makePoster } from './tex-city.js';
import { signalState } from './signals.js';
import { rng, cv, ctexture } from './tex-core.js';

function pedTexture(kind) {
  const W = 128, H = 160, c = cv(W, H), x = c.getContext('2d');
  x.fillStyle = '#06090d'; x.fillRect(0, 0, W, H);
  const col = kind === 'walk' ? '#8dffc0' : kind === 'flash' ? '#ffc45e' : '#ff5648';
  x.strokeStyle = col; x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 12; x.lineWidth = 9; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.arc(64, 40, 12, 0, 7); x.fill();
  x.beginPath(); x.moveTo(64, 54); x.lineTo(60, 92); x.stroke();
  if (kind === 'walk') {
    x.beginPath(); x.moveTo(62, 64); x.lineTo(42, 82); x.stroke(); x.beginPath(); x.moveTo(62, 64); x.lineTo(88, 78); x.stroke();
    x.beginPath(); x.moveTo(60, 92); x.lineTo(42, 124); x.stroke(); x.beginPath(); x.moveTo(60, 92); x.lineTo(84, 122); x.stroke();
    x.font = '700 20px "Avenir Next", sans-serif'; x.textAlign = 'center'; x.fillText('WALK', 64, 150);
  } else if (kind === 'flash') {
    x.beginPath(); x.moveTo(64, 58); x.lineTo(64, 96); x.stroke(); x.beginPath(); x.moveTo(46, 68); x.lineTo(82, 68); x.stroke();
    x.beginPath(); x.moveTo(64, 96); x.lineTo(50, 126); x.stroke(); x.beginPath(); x.moveTo(64, 96); x.lineTo(78, 126); x.stroke();
    x.font = '700 20px "Avenir Next", sans-serif'; x.textAlign = 'center'; x.fillText('HURRY', 64, 150);
  } else {
    x.beginPath(); x.moveTo(54, 60); x.lineTo(45, 34); x.stroke(); x.beginPath(); x.moveTo(74, 60); x.lineTo(83, 34); x.stroke();
    x.beginPath(); x.moveTo(54, 60); x.lineTo(74, 60); x.lineTo(78, 106); x.lineTo(66, 132); x.moveTo(52, 60); x.lineTo(50, 106); x.lineTo(38, 132); x.stroke();
    x.font = '700 22px "Avenir Next", "PingFang SC", sans-serif'; x.textAlign = 'center'; x.fillText('WAIT', 64, 150);
  }
  x.shadowBlur = 0; x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 4; x.strokeRect(3, 3, W - 6, H - 6);
  return ctexture(c, { repeat: false });
}

function streetLamp(root, M, x, z, side, height = 5.5) {
  const g = new THREE.Group(); g.position.set(x, .14, z); root.add(g);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x18232b, roughness: .5, metalness: .7 });
  addCyl(g, .065, .11, height, poleMat, 0, height / 2, 0, { seg: 9 });
  addCyl(g, .17, .21, .5, poleMat, 0, .25, 0, { seg: 10 });
  addCyl(g, .23, .25, .08, M.steelDark, 0, .04, 0, { seg: 10, cast: false });
  const pts = [new THREE.Vector3(0, height - .35, 0), new THREE.Vector3(0, height + .12, side * .18), new THREE.Vector3(0, height + .18, side * .8), new THREE.Vector3(0, height - .06, side * 1.45), new THREE.Vector3(0, height - .28, side * 1.62)];
  const arm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .045, 7, false), poleMat); g.add(arm);
  addBox(g, .28, .13, .62, poleMat, 0, height - .34, side * 1.68);
  addBox(g, .2, .04, .46, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffbe6a).multiplyScalar(4.4), toneMapped: true }), 0, height - .42, side * 1.68, { cast: false, receive: false });
  addGlow(g, 0xffb35a, 2.8, 0, height - .52, side * 1.68, .5);
  addGlow(g, 0xffb35a, 1.1, 0, height - .43, side * 1.68, .75);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(.14, 2.0, height - .55, 18, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb45c).multiplyScalar(.8), transparent: true, opacity: .035, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: true }));
  cone.position.set(0, (height - .44) / 2, side * 1.68); g.add(cone);
  // banner on pole
  const ban = new THREE.MeshStandardMaterial({ color: 0x1d6b7c, roughness: .7, side: THREE.DoubleSide, emissive: 0x0a2630, emissiveIntensity: .5 });
  addBox(g, .03, .78, .42, ban, 0, 3.7, .31, { cast: false });
  addBox(g, .035, .05, .46, M.metalDark, 0, 4.11, .31, { cast: false });
  addBox(g, .035, .05, .46, M.metalDark, 0, 3.3, .31, { cast: false });
  return g;
}

function makeSignalHead(M, dirX) {
  const g = new THREE.Group();
  const housing = new RoundedBoxGeometry(.34, 1.04, .36, 2, .06); const hm = new THREE.Mesh(housing, M.metalDark); g.add(hm);
  addBox(g, .06, 1.22, .5, M.black, -dirX * .16, 0, 0, { cast: false });
  // visors
  for (const yy of [.31, 0, -.31]) addBox(g, .2, .035, .32, M.black, dirX * .24, yy + .15, 0, { cast: false });
  const defs = [['red', .31, 0xff2e1e], ['amber', 0, 0xffb000], ['green', -.31, 0x2cff8a]];
  const out = {};
  for (const [name, yy, col] of defs) {
    const mat = new THREE.MeshBasicMaterial({ color: col, toneMapped: true });
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.125, 18), mat);
    lens.position.set(dirX * .175, yy, 0); lens.rotation.y = dirX * Math.PI / 2; g.add(lens);
    const glow = addGlow(g, col, 1.25, dirX * .26, yy, 0, 0);
    out[name] = { mat, glow, col: new THREE.Color(col) };
  }
  g.userData.lights = out; g.userData.dirX = dirX;
  return g;
}

function tree(root, M, x, z, s = 1, yBase = .14, seed = 1) {
  const r = rng(seed);
  const g = new THREE.Group(); g.position.set(x, yBase, z); g.scale.setScalar(s); root.add(g);
  const bark = new THREE.MeshStandardMaterial({ color: 0x3a2c22, roughness: .95 });
  addCyl(g, .1, .18, 2.5, bark, 0, 1.25, 0, { seg: 7 });
  addCyl(g, .05, .09, 1.3, bark, .35, 2.55, .1, { rz: -.5, seg: 6, cast: false });
  addCyl(g, .05, .08, 1.2, bark, -.32, 2.6, -.12, { rz: .55, seg: 6, cast: false });
  const leafMats = [new THREE.MeshStandardMaterial({ color: 0x1d3c2a, roughness: .9 }), new THREE.MeshStandardMaterial({ color: 0x2a5338, roughness: .88 }), new THREE.MeshStandardMaterial({ color: 0x355f36, roughness: .88 })];
  const blobs = [[0, 3.45, 0, 1.15], [.8, 3.15, .25, .85], [-.75, 3.2, -.1, .8], [.15, 3.2, .8, .78], [-.15, 3.3, -.8, .75], [.3, 4.15, .1, .8], [-.5, 3.95, .45, .65]];
  for (let i = 0; i < blobs.length; i++) {
    const [bx, by, bz, br] = blobs[i];
    const geo = new THREE.IcosahedronGeometry(br, 1);
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) { const f = 1 + (r() - .5) * .22; pos.setXYZ(k, pos.getX(k) * f, pos.getY(k) * f * .85, pos.getZ(k) * f); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, leafMats[i % 3]); m.position.set(bx, by, bz); m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = true; g.add(m);
  }
  // tree grate / planter
  if (yBase > .1) {
    addBox(g, 1.15, .07, 1.15, M.metalDark, 0, .035, 0, { cast: false });
    addBox(g, 1.3, .1, 1.3, M.concreteCut, 0, .025, 0, { cast: false });
  }
  return g;
}

export function buildStreetProps(root, T, M) {
  const R = rng(777);
  // ----- street lamps -----
  const lampPositions = [
    [-21.2, -5.95, 1], [-9.0, -5.95, 1], [2.6, -5.95, 1], [16.6, -5.95, 1],
    [-21.2, 3.62, -1], [-8.6, 3.62, -1], [4.2, 3.62, -1], [19.2, 3.62, -1],
  ];
  for (const [x, z, side] of lampPositions) streetLamp(root, M, x, z, side);
  // extra lamp in right column plaza with rotated arm
  const plazaLamp = streetLamp(root, M, 24.2, 11.6, -1, 4.6); plazaLamp.rotation.y = Math.PI / 2;

  // ----- traffic signal masts -----
  const signalMasts = [];
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1b252d, roughness: .5, metalness: .7 });
  function mastSignal(px, pz, armZ0, armZ1, headZs, dirX) {
    const g = new THREE.Group(); root.add(g);
    addCyl(g, .08, .12, 5.6, poleMat, px, 2.8 + .14, pz, { seg: 9 });
    addCyl(g, .2, .24, .42, poleMat, px, .35, pz, { seg: 9 });
    const az0 = armZ0, az1 = armZ1, azc = (az0 + az1) / 2, alen = Math.abs(az1 - az0);
    addCyl(g, .06, .075, alen, poleMat, px, 5.24, azc, { rx: Math.PI / 2, seg: 8 });
    addBox(g, .07, .3, .07, poleMat, px, 5.05, pz + Math.sign(azc - pz) * .3, { rz: .6, cast: false });
    const heads = [];
    for (const hz of headZs) {
      const h = makeSignalHead(M, dirX); h.position.set(px - dirX * .05 + dirX * -.0, 4.58, hz); g.add(h); heads.push(h);
      addBox(g, .06, .26, .06, poleMat, px, 5.2, hz, { cast: false });
    }
    // pedestrian secondary pole sign / street name plate
    const plate = makeSignBoard(['CENTRAL AVE', 'CENTRAL LINE · 07'], { w: 420, h: 96, bg: '#0c2431', fg: '#e8f6ff', accent: '#ffb45e', align: 'left', pad: 18 });
    addBox(g, .58, .18, .04, M.metalDark, px + dirX * .0, 5.72, pz + (pz > 0 ? -.08 : .08), { cast: false });
    addPlane(g, .56, .15, emissivePanel(16, 4, plate, 1.3), px + dirX * .0, 5.72, pz + (pz > 0 ? -.055 : .055), { ry: pz > 0 ? 0 : Math.PI });
    signalMasts.push({ g, heads, dirX });
  }
  // eastbound mast on near sidewalk, facing -X
  mastSignal(11.1, 3.6, 3.6, -2.25, [L.LANE_CURB_N, L.LANE_INNER_N], -1);
  // westbound mast on far sidewalk, facing +X
  mastSignal(-11.1, -5.55, -5.55, 0.25, [L.LANE_CURB_S, L.LANE_INNER_S], 1);

  // ----- pedestrian signals -----
  const pedTex = { walk: pedTexture('walk'), flash: pedTexture('flash'), stop: pedTexture('stop') };
  const pedSignals = [];
  function pedSignal(px, pz, faceZ) {
    const g = new THREE.Group(); g.position.set(px, .14, pz); root.add(g);
    addCyl(g, .055, .075, 2.95, poleMat, 0, 1.475, 0, { seg: 8 });
    addBox(g, .4, .52, .26, M.metalDark, 0, 2.82, 0);
    addBox(g, .48, .06, .34, M.black, 0, 3.1, 0, { cast: false });
    const mat = new THREE.MeshBasicMaterial({ map: pedTex.stop, color: new THREE.Color(0xffffff).multiplyScalar(1.5), toneMapped: true });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(.33, .41), mat); face.position.set(0, 2.82, faceZ * .136); face.rotation.y = faceZ > 0 ? 0 : Math.PI; g.add(face);
    const glow = addGlow(g, 0xff5648, .9, 0, 2.82, faceZ * .25, .4);
    pedSignals.push({ mat, glow });
  }
  // crosswalk East corners
  pedSignal(15.6, 3.62, -1); pedSignal(15.6, -5.75, 1);
  // crosswalk West corners
  pedSignal(-10.0, 3.62, -1); pedSignal(-10.0, -5.75, 1);
  // small pylon pedestrians signals can look at across street: far side ones face +Z; near ones face -Z. Good.

  // ----- crosswalk waiting bollards & curb ramp -----
  for (const cx of [L.CROSS_E, L.CROSS_W]) {
    for (const zz of [-5.48, 1.3]) addBox(root, 3.1, .025, .32, new THREE.MeshStandardMaterial({ color: 0xffd36a, roughness: .7 }), cx, .145, zz, { cast: false });
  }
  // bollards near crosswalk corners
  for (const [bx, bz] of [[11.35, 3.72], [14.05, 3.72], [-14.05, 3.72], [-11.35, 3.72], [11.4, -5.75], [14.0, -5.75], [-14.0, -5.75], [-11.4, -5.75]]) {
    addCyl(root, .075, .09, .85, M.metalDark, bx, .56, bz, { seg: 9 });
    addCyl(root, .085, .085, .08, M.steel, bx, .95, bz, { seg: 9, cast: false });
  }

  // ----- bus shelter on far sidewalk -----
  const bus = new THREE.Group(); bus.position.set(-16.6, .14, 0); root.add(bus);
  const fr = new THREE.MeshStandardMaterial({ color: 0x1c2830, roughness: .45, metalness: .7 });
  for (const dx of [-2.25, 0, 2.25]) addBox(bus, .09, 2.55, .09, fr, dx, 1.275, -6.15, { cast: true });
  addBox(bus, 4.8, .12, 1.36, fr, 0, 2.6, -6.72, { cast: true });
  addBox(bus, 4.65, .035, .06, new THREE.MeshBasicMaterial({ color: new THREE.Color(0x8fe0ff).multiplyScalar(1.8) }), 0, 2.52, -6.06, { cast: false, receive: false });
  addPlane(bus, 4.4, 1.9, new THREE.MeshPhysicalMaterial({ color: 0xa9d8ff, roughness: .05, transparent: true, opacity: .2, depthWrite: false, envMapIntensity: 1.4 }), 0, 1.45, -7.08, { cast: false, receive: false });
  addBox(bus, 4.4, .06, .06, fr, 0, 2.42, -7.08, { cast: false });
  addBox(bus, 3.0, .08, .42, M.metalWarm, 0, .58, -6.95);
  for (const dx of [-1.2, 1.2]) addBox(bus, .07, .55, .36, fr, dx, .28, -6.95, { cast: false });
  // ad lightbox at right end
  addBox(bus, .2, 1.95, 1.16, M.metalDark, 2.42, 1.25, -6.7, { cast: false });
  for (const sx of [-1, 1]) addPlane(bus, 1.02, 1.72, emissivePanel(16, 4, T.posters[1], 1.35), 2.42 + sx * .104, 1.25, -6.7, { ry: sx * Math.PI / 2 });
  const busSign = makeSignBoard(['N1 · NIGHT BUS', 'CENTRAL STATION  →  HARBOUR'], { w: 420, h: 110, bg: '#16303c', fg: '#f2fbff', accent: '#ffb45e', align: 'left', pad: 18 });
  addBox(bus, 1.5, .36, .07, M.metalDark, -1.25, 2.38, -6.05, { cast: false });
  addPlane(bus, 1.42, .32, emissivePanel(16, 4, busSign, 1.35), -1.25, 2.38, -6.01);
  // small warm roof underglow
  addBox(bus, 4.2, .025, .06, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffcf90).multiplyScalar(1.6) }), 0, 2.53, -6.9, { cast: false, receive: false });

  // ----- trees -----
  tree(root, M, -5.0, -6.25, .95, .14, 11);
  tree(root, M, 15.2, -6.65, .9, .14, 17);
  tree(root, M, -15.4, 3.35, .82, .14, 23);
  tree(root, M, -3.2, 3.42, .8, .14, 29);
  tree(root, M, 23.25, 10.45, 1.12, .14, 37);
  tree(root, M, -23.2, 10.8, 1.05, .14, 41);

  // ----- right column plaza: advertising column, bench, planter -----
  const ad = new THREE.Group(); ad.position.set(22.25, .14, 7.75); root.add(ad);
  addCyl(ad, .62, .72, .28, M.concreteDark, 0, .14, 0, { seg: 16 });
  addCyl(ad, .56, .56, 2.4, new THREE.MeshStandardMaterial({ color: 0x27313a, roughness: .55, metalness: .3 }), 0, 1.48, 0, { seg: 20 });
  addCyl(ad, .66, .6, .2, M.metalWarm, 0, 2.78, 0, { seg: 20 });
  addSphere(ad, .3, M.metalWarm, 0, 2.98, 0, { ws: 14, hs: 8, sy: .8 });
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + .4;
    const mat = new THREE.MeshBasicMaterial({ map: T.posters[k % 5], color: new THREE.Color(0xffffff).multiplyScalar(1.15), toneMapped: true });
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.575, .575, 1.5, 6, 1, true, a - .48, .96), mat); p.position.y = 1.52; ad.add(p);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.15), emissivePanel(16, 4, T.posters[(k + 1) % 5], 1.1)); p2.position.set(Math.sin(a) * .7, 1.25, Math.cos(a) * .7); p2.rotation.y = a; ad.add(p2);
  }
  addGlow(ad, 0xffcf9a, 2.2, 0, 1.8, 0, .25);
  addBox(root, .85, .1, 1.75, M.metalWarm, 22.6, .59, 11.15);
  for (const dz of [-.65, .65]) addBox(root, .72, .46, .08, M.metalDark, 22.6, .32, 11.15 + dz, { cast: false });
  addBox(root, 2.3, .5, 1.2, M.concreteCut, -23.0, .39, 6.0, { cast: false });
  addBox(root, 2.1, .08, 1.0, new THREE.MeshStandardMaterial({ color: 0x24211d, roughness: 1 }), -23.0, .66, 6.0, { cast: false });

  // ----- sidewalk clutter: bins, hydrant, sandwich boards, bike rack, manholes -----
  function bin(x, z) { addCyl(root, .15, .17, .62, M.metalDark, x, .45, z, { seg: 10 }); addCyl(root, .18, .18, .04, M.steelDark, x, .78, z, { seg: 10, cast: false }); }
  bin(-10.6, 3.55); bin(16.4, 3.58); bin(-8.4, -6.3); bin(8.2, -6.5);
  // hydrant
  addCyl(root, .1, .12, .48, new THREE.MeshStandardMaterial({ color: 0xa73327, roughness: .55, metalness: .3 }), 12.1, .39, 3.6, { seg: 10 });
  addSphere(root, .11, new THREE.MeshStandardMaterial({ color: 0xa73327, roughness: .55, metalness: .3 }), 12.1, .66, 3.6, { ws: 10, hs: 8 });
  addCyl(root, .06, .06, .34, M.steelDark, 12.1, .45, 3.6, { rz: Math.PI / 2, seg: 8, cast: false });
  // sandwich boards outside cafe & vinyl
  function aboard(x, z, rot, posterIdx) {
    const g = new THREE.Group(); g.position.set(x, .14, z); g.rotation.y = rot; root.add(g);
    const bm = new THREE.MeshStandardMaterial({ color: 0x1b2228, roughness: .7, metalness: .2 }); addBox(g, .62, .92, .06, bm, 0, .48, 0, { rx: -.16 }); addBox(g, .62, .92, .06, bm, 0, .48, -.16, { rx: .16, cast: false });
    addPlane(g, .5, .68, emissivePanel(16, 4, T.posters[posterIdx], 1.15), 0, .5, .075, { rx: -.16 });
  }
  aboard(-11.6, -6.1, .2, 0); aboard(-1.9, -6.25, -.25, 2); aboard(10.1, -6.15, .15, 3);
  // bike rack on near sidewalk (small)
  for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.32, .03, 6, 14, Math.PI), M.steel); t.position.set(-12.0 + i * .7, .46, 3.5); root.add(t); }

  // ----- overhead wires -----
  function wire(a, b, sag, rad = .018) {
    const mid = new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), mid, new THREE.Vector3(...b));
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, rad, 5, false), new THREE.MeshBasicMaterial({ color: 0x0b0e12 })); root.add(m);
  }
  wire([11.1, 5.95, 3.6], [12.8, 7.3, -7.55], .55); wire([11.1, 5.8, 3.6], [10.0, 8.9, -7.55], .8);
  wire([-11.1, 5.95, -5.55], [-12.4, 7.0, -7.55], .28); wire([-9.0, 6.0, -5.95], [3.0, 6.2, -5.95], .5);

  // ----- update -----
  const colOff = { red: new THREE.Color(0x3a0b08), amber: new THREE.Color(0x3a2905), green: new THREE.Color(0x06301a) };
  const colOn = { red: new THREE.Color(0xff2e1e).multiplyScalar(5.0), amber: new THREE.Color(0xffb000).multiplyScalar(5.0), green: new THREE.Color(0x2cff8a).multiplyScalar(4.6) };
  const pedCol = { walk: new THREE.Color(0x8dffc0).multiplyScalar(1.5), flash: new THREE.Color(0xffc45e).multiplyScalar(1.6), stop: new THREE.Color(0xff5648).multiplyScalar(1.45) };
  function update(t) {
    const st = signalState(t);
    // active: green for green; amber for amber; red for red. Other lenses show dim off, except keep red dark during green etc.
    for (const mast of signalMasts) {
      for (const head of mast.heads) {
        const Ls = head.userData.lights;
        for (const name of ['red', 'amber', 'green']) {
          const on = st.phase === name;
          Ls[name].mat.color.copy(on ? colOn[name] : colOff[name]);
          Ls[name].glow.material.opacity = on ? .8 : 0;
        }
      }
    }
    let pk = 'stop';
    if (st.pedWalk && !st.pedFlash) pk = 'walk'; else if (st.pedFlash) pk = st.blink ? 'flash' : 'walk';
    // blink semantics: while flashing, alternate walk/flash to catch the eye
    if (st.pedFlash) pk = st.blink ? 'walk' : 'flash';
    for (const ps of pedSignals) {
      if (ps.curKey !== pk) { ps.curKey = pk; ps.mat.map = pedTex[pk]; ps.mat.needsUpdate = true; }
      ps.mat.color.copy(pedCol[pk]);
      ps.glow.material.color.setHex(pk === 'walk' ? 0x8dffc0 : pk === 'flash' ? 0xffc45e : 0xff5648);
      ps.glow.material.opacity = pk === 'stop' ? .35 : .42;
    }
  }
  update(0);
  return { update, signalMasts, pedSignals };
}

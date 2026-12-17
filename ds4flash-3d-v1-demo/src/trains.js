import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { L } from './layout.js';
import { addBox, addCyl, addSphere, addGlow, clamp, lerp, easeInOut, smoothstep, easeOutCubic, easeInCubic, easeOutQuart } from './util3d.js';
import { makeRouteSign } from './tex-props.js';

export const HERO_TIMES = {
  ARRIVE_END: 4.0, DOOR_OPEN_A: 4.05, DOOR_OPEN_B: 4.85,
  ALIGHT_START: 5.05, ALIGHT_END: 7.35,
  BOARD_START: 7.3, BOARD_END: 12.8,
  DOOR_CLOSE_A: 13.3, DOOR_CLOSE_B: 14.15,
  DEPART_START: 14.55, DEPART_END: 19.2,
};
export const HERO_DOORS = [-1.51, 0.59, 2.95, 5.05, 7.41, 9.51]; // world X at stop, sorted

export function heroLocal(t) {
  const c = ((t % L.CYCLE) + L.CYCLE) % L.CYCLE;
  let x = L.TRAIN_WAIT_X, status = 'waiting';
  if (c < HERO_TIMES.ARRIVE_END) {
    const u = c / HERO_TIMES.ARRIVE_END; x = lerp(L.TRAIN_WAIT_X, L.TRAIN_STOP_X, easeOutQuart(u));
    status = c < HERO_TIMES.ARRIVE_END - .55 ? 'arriving' : 'arriving';
  } else if (c < HERO_TIMES.DEPART_START) {
    x = L.TRAIN_STOP_X;
    status = c < HERO_TIMES.DOOR_OPEN_B ? 'opening' : c < HERO_TIMES.DOOR_CLOSE_A ? 'open' : c < HERO_TIMES.DOOR_CLOSE_B ? 'closing' : 'closed';
  } else if (c < HERO_TIMES.DEPART_END) {
    const u = (c - HERO_TIMES.DEPART_START) / (HERO_TIMES.DEPART_END - HERO_TIMES.DEPART_START);
    x = lerp(L.TRAIN_STOP_X, L.TRAIN_WAIT_X, easeInCubic(u)); status = 'departing';
  }
  let doorOpen = 0;
  if (c > HERO_TIMES.DOOR_OPEN_A && c < HERO_TIMES.DOOR_OPEN_B) doorOpen = easeInOut((c - HERO_TIMES.DOOR_OPEN_A) / (HERO_TIMES.DOOR_OPEN_B - HERO_TIMES.DOOR_OPEN_A));
  else if (c >= HERO_TIMES.DOOR_OPEN_B && c <= HERO_TIMES.DOOR_CLOSE_A) doorOpen = 1;
  else if (c > HERO_TIMES.DOOR_CLOSE_A && c < HERO_TIMES.DOOR_CLOSE_B) doorOpen = 1 - easeInOut((c - HERO_TIMES.DOOR_CLOSE_A) / (HERO_TIMES.DOOR_CLOSE_B - HERO_TIMES.DOOR_CLOSE_A));
  return { c, x, status, doorOpen };
}

export function line2Local(t) {
  const c = (((t - 5.0) % L.CYCLE) + L.CYCLE) % L.CYCLE;
  let z = L.L2_TRAIN_WAIT_Z, status = 'hidden';
  if (c < 4.3) { const u = c / 4.3; z = lerp(L.L2_TRAIN_WAIT_Z, L.L2_TRAIN_STOP_Z, easeOutCubic(u)); status = 'arriving'; }
  else if (c < 11.2) { z = L.L2_TRAIN_STOP_Z; status = c < 5.0 ? 'opening' : c < 9.9 ? 'open' : 'closing'; }
  else if (c < 15.6) { const u = (c - 11.2) / 4.4; z = lerp(L.L2_TRAIN_STOP_Z, L.L2_TRAIN_WAIT_Z, easeInCubic(u)); status = 'departing'; }
  return { c, z, status };
}

function rb(w, h, d, r, mat, seg = 3) { return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, r), mat); }

function makeCarWallGeometry(holes) {
  const w = 2.13, h = 1.24, r = .2;
  const s = new THREE.Shape();
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  for (const ho of holes) {
    const { cx, cy, w: hw, h: hh, r: hr = .05 } = ho;
    const p = new THREE.Path();
    p.moveTo(cx - hw / 2 + hr, cy - hh / 2); p.lineTo(cx + hw / 2 - hr, cy - hh / 2); p.quadraticCurveTo(cx + hw / 2, cy - hh / 2, cx + hw / 2, cy - hh / 2 + hr);
    p.lineTo(cx + hw / 2, cy + hh / 2 - hr); p.quadraticCurveTo(cx + hw / 2, cy + hh / 2, cx + hw / 2 - hr, cy + hh / 2);
    p.lineTo(cx - hw / 2 + hr, cy + hh / 2); p.quadraticCurveTo(cx - hw / 2, cy + hh / 2, cx - hw / 2, cy + hh / 2 - hr);
    p.lineTo(cx - hw / 2, cy - hh / 2 + hr); p.quadraticCurveTo(cx - hw / 2, cy - hh / 2, cx - hw / 2 + hr, cy - hh / 2);
    s.holes.push(p);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: .085, bevelEnabled: false, curveSegments: 8 });
  return g;
}

export function buildTrains(scene, T, M) {
  const root = new THREE.Group(); root.name = 'trains'; scene.add(root);

  // ---------- Hero central-line train ----------
  const train = new THREE.Group(); train.name = 'heroTrain'; root.add(train);
  const Y0 = -5.55, Z0 = L.TRAIN_Z;
  const shellMat = new THREE.MeshStandardMaterial({ color: 0xd2d8de, roughness: .34, metalness: .74, envMapIntensity: 1.2 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0xb9c2ca, roughness: .3, metalness: .78, envMapIntensity: 1.1 });
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x12293a, roughness: .38, metalness: .55 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x848c94, roughness: .64, metalness: .45 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffa23b, roughness: .4, metalness: .25, emissive: 0x8a440a, emissiveIntensity: .45 });
  const interiorLight = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe8c2).multiplyScalar(1.7), toneMapped: true });
  const interiorWall = new THREE.MeshStandardMaterial({ color: 0xe2d3b8, roughness: .62, emissive: 0x8a6b42, emissiveIntensity: .55 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x25526e, roughness: .8, emissive: 0x0a1a24, emissiveIntensity: .4 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x101317, roughness: .86 });
  const headMatPlus = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff4de).multiplyScalar(5.5), toneMapped: true });
  const headMatMinus = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff4de).multiplyScalar(4.8), toneMapped: true });
  const redMatMinus = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2e1c).multiplyScalar(3.0), toneMapped: true });
  const routeTex = makeRouteSign('07  CENTRAL', '#0d1722', '#ffb45e');
  const routeMat = new THREE.MeshBasicMaterial({ map: routeTex, color: new THREE.Color(0xffffff).multiplyScalar(1.7), toneMapped: true });
  const wallGeo = makeCarWallGeometry([
    { cx: -1.05, cy: -.17, w: .98, h: 1.99, r: .07 },
    { cx: 1.05, cy: -.17, w: .98, h: 1.99, r: .07 },
    { cx: 0, cy: .5, w: .94, h: .86, r: .1 },
  ]);
  const darkGlassMesh = new THREE.MeshStandardMaterial({ color: 0x0c1620, roughness: .06, metalness: .55, transparent: true, opacity: .72, envMapIntensity: 1.8 });
  const panelSpecs = [];
  const cars = [];
  const pitch = L.TRAIN_CAR_LEN + L.TRAIN_CAR_GAP;
  for (let k = 0; k < L.TRAIN_CARS; k++) {
    const car = new THREE.Group(); car.position.set((k - 1) * pitch, Y0, Z0); train.add(car); cars.push(car);
    // side walls with real door + window holes
    const wPlus = new THREE.Mesh(wallGeo, shellMat); wPlus.position.z = 1.07; wPlus.castShadow = true; wPlus.receiveShadow = true; car.add(wPlus);
    const wMinus = new THREE.Mesh(wallGeo, shellMat); wMinus.position.z = -1.155; wMinus.castShadow = true; wMinus.receiveShadow = true; car.add(wMinus);
    // window glass
    for (const sz of [1, -1]) { const gl = addBox(car, .94, .86, .025, darkGlassMesh, 0, .5, sz * 1.1, { cast: false, receive: false }); }
    // roof, floor, end caps
    const roof = rb(4.3, .48, 2.27, .16, roofMat, 3); roof.position.y = 1.1; roof.castShadow = true; car.add(roof);
    const roofTop = rb(3.7, .1, 1.7, .04, shellMat, 2); roofTop.position.y = 1.37; car.add(roofTop);
    addBox(car, 4.08, .16, 2.12, navyMat, 0, -1.2, 0, { cast: false });
    for (const sx of [-1, 1]) {
      const cap = rb(.56, 2.3, 2.22, .22, shellMat, 3); cap.position.set(sx * 1.9, 0, 0); cap.castShadow = true; car.add(cap);
    }
    // underframe + bogies + wheels
    addBox(car, 3.9, .26, 1.9, rubberMat, 0, -1.38, 0, { cast: false });
    for (const bx of [-1.35, 1.35]) {
      addBox(car, .92, .26, 1.98, navyMat, bx, -1.48, 0, { cast: false });
      for (const wx of [-.27, .27]) for (const wz of [-.73, .73]) {
        addCyl(car, .27, .27, .15, M.steelDark, bx + wx, -1.63, wz, { rx: Math.PI / 2, seg: 16, cast: false });
        addCyl(car, .12, .12, .17, M.steel, bx + wx, -1.63, wz, { rx: Math.PI / 2, seg: 10, cast: false });
      }
    }
    // roof AC + aerials
    for (const ax of [-1.12, 1.08]) {
      addBox(car, 1.18, .2, 1.18, navyMat, ax, 1.45, 0, { cast: false });
      for (let i = 0; i < 4; i++) addBox(car, .98, .025, .08, M.steelDark, ax, 1.56, -.4 + i * .26, { cast: false });
    }
    addBox(car, .05, .5, .05, M.steelDark, 1.9, 1.62, .7, { cast: false });
    // livery stripes on wall segments between doors
    for (const [sx, sw] of [[-1.83, .5], [0, 1.0], [1.83, .5]]) {
      for (const sz of [1, -1]) {
        addBox(car, sw, .1, .02, stripeMat, sx, -.12, sz * 1.163, { cast: false, receive: false });
        addBox(car, sw, .07, .02, navyMat, sx, -.25, sz * 1.163, { cast: false, receive: false });
        addBox(car, sw, .55, .02, navyMat, sx, -.93, sz * 1.163, { cast: false, receive: false });
      }
    }
    // window frame trim
    for (const sz of [1, -1]) {
      const fr = [addBox(car, 1.06, .05, .035, rubberMat, 0, .955, sz * 1.16, { cast: false }), addBox(car, 1.06, .05, .035, rubberMat, 0, .045, sz * 1.16, { cast: false }), addBox(car, .05, .9, .035, rubberMat, -.5, .5, sz * 1.16, { cast: false }), addBox(car, .05, .9, .035, rubberMat, .5, .5, sz * 1.16, { cast: false })];
    }
    // interior
    addBox(car, 4.0, .05, 2.0, new THREE.MeshStandardMaterial({ color: 0x78756f, roughness: .72 }), 0, -1.105, 0, { cast: false });
    addBox(car, 4.0, 2.08, .04, interiorWall, 0, -.0, -.98, { cast: false, receive: false });
    addBox(car, .04, 2.08, 1.95, interiorWall, -1.99, 0, 0, { cast: false });
    addBox(car, .04, 2.08, 1.95, interiorWall, 1.99, 0, 0, { cast: false });
    addBox(car, 3.84, .05, 1.9, new THREE.MeshStandardMaterial({ color: 0xd9d1c3, roughness: .7 }), 0, 1.0, 0, { cast: false });
    for (const sz of [-.4, .4]) addBox(car, 3.4, .028, .085, interiorLight, 0, .965, sz, { cast: false, receive: false });
    // far side bench
    addBox(car, 3.5, .09, .44, seatMat, 0, -.76, -.74, { cast: false });
    addBox(car, 3.5, .46, .07, seatMat, 0, -.5, -.95, { cast: false });
    // near side benches (between doors)
    for (const [sx, sw] of [[-.05, .86], [-1.82, .42], [1.82, .42]]) {
      addBox(car, sw, .09, .38, seatMat, sx, -.76, .7, { cast: false });
      addBox(car, sw, .46, .07, seatMat, sx, -.5, .92, { cast: false });
    }
    // poles and overhead rails
    for (const px of [-1.62, 0, 1.62]) for (const pz of [-.22, .22]) addCyl(car, .022, .022, 1.98, M.steel, px, -.12, pz, { seg: 6, cast: false });
    for (const pz of [-.48, .48]) addCyl(car, .02, .02, 3.6, M.steel, 0, .68, pz, { rz: Math.PI / 2, seg: 6, cast: false });
    // seated silhouettes inside (fixed passengers)
    const passCols = [0x223344, 0x7a3f3a, 0x3e5a48, 0xbc9a64, 0x4d3f6b, 0x2d2f36];
    for (let pi = 0; pi < 4; pi++) {
      const px = [-1.6, -.35, .85, 1.75][pi];
      const bodyMat = new THREE.MeshStandardMaterial({ color: passCols[(pi + k * 2) % passCols.length], roughness: .85 });
      const tor = new THREE.Mesh(new THREE.CapsuleGeometry(.17, .32, 3, 8), bodyMat); tor.position.set(px, -.5, -.7); car.add(tor);
      const hd = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshStandardMaterial({ color: [0xd4a17c, 0x9a6a4a, 0xe0b494, 0x6b4a36][(pi + k) % 4], roughness: .8 })); hd.position.set(px, -.13, -.68); car.add(hd);
      addBox(car, .32, .26, .4, new THREE.MeshStandardMaterial({ color: 0x262a33, roughness: .85 }), px, -.88, -.45, { cast: false });
    }
    // doors on both sides
    for (const dx of [-1.05, 1.05]) {
      for (const sz of [1, -1]) {
        // threshold & edge warning
        addBox(car, .98, .035, .08, M.amberGlow, dx, -1.17, sz * 1.105, { cast: false, receive: false });
        addBox(car, .03, .5, .02, M.amberGlow, dx - .515, -.8, sz * 1.162, { cast: false, receive: false });
        addBox(car, .03, .5, .02, M.amberGlow, dx + .515, -.8, sz * 1.162, { cast: false, receive: false });
        for (const slide of [-1, 1]) {
          const panel = new THREE.Group(); const baseX = dx + slide * .245; panel.position.set(baseX, -.17, sz * 1.17); car.add(panel);
          const leaf = addBox(panel, .488, 1.985, .05, doorMat, 0, 0, 0); leaf.castShadow = false;
          addBox(panel, .33, .84, .016, darkGlassMesh, 0, .28, sz * .032, { cast: false, receive: false });
          addBox(panel, .025, 1.985, .022, new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: .5 }), -slide * .232, 0, sz * .03, { cast: false });
          addBox(panel, .42, .04, .058, navyMat, 0, -.96, sz * .004, { cast: false });
          panelSpecs.push({ panel, baseX, slide, side: sz });
        }
      }
    }
  }
  // gangways between cars
  for (const gx of [-pitch / 2, pitch / 2]) addBox(train, .34, 1.9, 1.8, rubberMat, gx, Y0, Z0, { cast: false });

  // ----- cab ends -----
  const cabInfo = {};
  for (const end of [1, -1]) {
    const ex = end * (pitch + 2.19); // outer ends of train in train-local coords
    const cab = new THREE.Group(); cab.position.set(ex, Y0, Z0); train.add(cab);
    const plate = rb(.16, 2.16, 2.12, .12, end === 1 ? shellMat : shellMat, 3); plate.position.x = 0; cab.add(plate);
    addBox(cab, .06, 1.98, 2.05, navyMat, end * .01, -.12, 0, { cast: false });
    // windshield
    const ws = addBox(cab, .04, .74, 1.66, new THREE.MeshStandardMaterial({ color: 0x08121b, roughness: .04, metalness: .6, envMapIntensity: 2.0 }), end * .095, .42, 0, { cast: false, receive: false });
    addBox(cab, .05, .05, 1.75, rubberMat, end * .1, .81, 0, { cast: false });
    // destination display
    addBox(cab, .05, .25, 1.05, rubberMat, end * .095, .95, 0, { cast: false });
    const rs = new THREE.Mesh(new THREE.PlaneGeometry(.92, .2), routeMat); rs.position.set(end * .125, .95, 0); rs.rotation.y = end * Math.PI / 2; cab.add(rs);
    // headlight pods
    const Hmat = end === 1 ? headMatPlus : headMatMinus;
    const lights = { heads: [], reds: [] };
    for (const zz of [-.68, .68]) {
      addBox(cab, .07, .24, .34, rubberMat, end * .095, -.58, zz, { cast: false });
      const hm = new THREE.Mesh(new THREE.CylinderGeometry(.095, .095, .06, 14), Hmat); hm.rotation.z = Math.PI / 2; hm.position.set(end * .135, -.54, zz); cab.add(hm); lights.heads.push(hm);
      const rm = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .062, 10), end === 1 ? M.tailRed : redMatMinus); rm.rotation.z = Math.PI / 2; rm.position.set(end * .137, -.69, zz); cab.add(rm); lights.reds.push(rm);
      addGlow(cab, 0xfff0d2, end === 1 ? .62 : .48, end * .2, -.56, zz, end === 1 ? .52 : .38);
    }
    // lower bumper & coupler
    addBox(cab, .16, .16, 1.9, rubberMat, end * .05, -1.14, 0, { cast: false });
    addBox(cab, .22, .14, .3, M.steelDark, end * .13, -1.08, 0, { cast: false });
    cabInfo[end] = { cab, lights };
  }

  // ----- volumetric beams & spotlights (hero) -----
  const beamLen = 7.5, beamRad = 1.7;
  const beamPlusMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffedc8).multiplyScalar(1.0), transparent: true, opacity: .05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: true });
  const beamMinusMat = beamPlusMat.clone();
  const conePlus = new THREE.Mesh(new THREE.ConeGeometry(beamRad, beamLen, 22, 1, true), beamPlusMat);
  conePlus.rotation.z = Math.PI / 2; conePlus.position.set(pitch + 2.19 + .15 + beamLen / 2, Y0 - .56, Z0); train.add(conePlus);
  const coneMinus = new THREE.Mesh(new THREE.ConeGeometry(beamRad, beamLen, 22, 1, true), beamMinusMat);
  coneMinus.rotation.z = -Math.PI / 2; coneMinus.position.set(-(pitch + 2.19 + .15 + beamLen / 2), Y0 - .56, Z0); train.add(coneMinus);
  conePlus.visible = false; coneMinus.visible = false; // rely on real spotlights + headlight glows inside tunnels

  const spotPlus = new THREE.SpotLight(0xffefd0, 0, 30, .42, .6, 1.5);
  spotPlus.position.set(pitch + 2.3, Y0 - .55, Z0); train.add(spotPlus);
  const sptPlus = new THREE.Object3D(); sptPlus.position.set(pitch + 2.3 + 12, Y0 - .8, Z0); train.add(sptPlus); spotPlus.target = sptPlus;
  const spotMinus = new THREE.SpotLight(0xffefd0, 0, 26, .38, .6, 1.5);
  spotMinus.position.set(-(pitch + 2.3), Y0 - .55, Z0); train.add(spotMinus);
  const sptMinus = new THREE.Object3D(); sptMinus.position.set(-(pitch + 2.3 + 12), Y0 - .8, Z0); train.add(sptMinus); spotMinus.target = sptMinus;

  const cabinLight = new THREE.PointLight(0xffd9a8, 2, 8, 1.6); cabinLight.position.set(0, Y0 + .2, Z0 + 2.0); train.add(cabinLight);

  // ---------- Line 2 deep train ----------
  const l2 = new THREE.Group(); l2.name = 'line2Train'; l2.rotation.y = -Math.PI / 2; root.add(l2);
  const L2Y = -9.95;
  const l2Shell = new THREE.MeshStandardMaterial({ color: 0xc7ccd6, roughness: .3, metalness: .78, envMapIntensity: 1.15 });
  const l2Navy = new THREE.MeshStandardMaterial({ color: 0x1a1730, roughness: .4, metalness: .5 });
  const l2Purple = new THREE.MeshStandardMaterial({ color: 0x8a5cf5, roughness: .4, metalness: .25, emissive: 0x3a1d8a, emissiveIntensity: .8 });
  const l2Win = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe7bd).multiplyScalar(1.35), toneMapped: true });
  const l2Frame = new THREE.MeshStandardMaterial({ color: 0x0f1117, roughness: .6, metalness: .3 });
  const l2HeadMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff4de).multiplyScalar(6.0), toneMapped: true });
  const l2RedMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff3020).multiplyScalar(3.2), toneMapped: true });
  const l2Pitch = L.L2_CAR_LEN + L.L2_CAR_GAP;
  const l2Cars = [];
  for (let k = 0; k < L.L2_CARS; k++) {
    const car = new THREE.Group(); car.position.set((k - 1) * l2Pitch, L2Y, 0); l2.add(car); l2Cars.push(car);
    const body = rb(L.L2_CAR_LEN - .04, 2.3, 1.94, .24, l2Shell, 3); body.castShadow = false; car.add(body);
    addBox(car, L.L2_CAR_LEN - .3, .16, 1.98, l2Navy, 0, -.9, 0, { cast: false });
    addBox(car, L.L2_CAR_LEN - .5, .08, 1.978, l2Purple, 0, -.2, 0, { cast: false, receive: false });
    addBox(car, 3.3, .33, 1.55, l2Frame, 0, 1.27, 0, { cast: false });
    // illuminated side windows & door seams both sides
    for (const sz of [1, -1]) {
      for (const wx of [-1.42, -.48, .48, 1.42]) {
        addBox(car, .74, .72, .022, l2Frame, wx, .42, sz * .972, { cast: false });
        addBox(car, .64, .62, .024, l2Win, wx, .42, sz * .978, { cast: false, receive: false });
      }
      for (const dx of [-.98, .98]) {
        addBox(car, .46, 1.78, .03, l2Frame, dx, -.13, sz * .976, { cast: false });
        addBox(car, .34, .62, .026, l2Win, dx, .3, sz * .98, { cast: false, receive: false });
      }
    }
  }
  for (const gx of [-l2Pitch / 2, l2Pitch / 2]) addBox(l2, .2, 1.8, 1.7, l2Frame, gx, L2Y, 0, { cast: false });
  // l2 nose at +local X = world +Z
  const l2Cab = new THREE.Group(); l2Cab.position.set(l2Pitch + L.L2_CAR_LEN / 2 - .02, L2Y, 0); l2.add(l2Cab);
  const nose = rb(.2, 2.28, 2.02, .22, l2Shell, 3); l2Cab.add(nose);
  addBox(l2Cab, .06, 1.92, 1.88, l2Navy, .07, -.06, 0, { cast: false });
  addBox(l2Cab, .05, .68, 1.56, new THREE.MeshStandardMaterial({ color: 0x070d16, roughness: .06, metalness: .6, envMapIntensity: 1.8 }), .112, .42, 0, { cast: false });
  addBox(l2Cab, .07, .22, 1.0, l2Frame, .11, .93, 0, { cast: false });
  const l2Route = new THREE.Mesh(new THREE.PlaneGeometry(.9, .18), new THREE.MeshBasicMaterial({ map: routeTex, color: new THREE.Color(0xd6b8ff).multiplyScalar(1.5), toneMapped: true }));
  // route sign drawn for 07 — override text with small plane using generic canvas omitted; use bright purple accent bar instead
  l2Route.visible = false; l2Cab.add(l2Route);
  addBox(l2Cab, .052, .16, .84, l2Purple, .14, .93, 0, { cast: false, receive: false });
  const l2Heads = [], l2Reds = [];
  for (const zz of [-.62, .62]) {
    addBox(l2Cab, .08, .24, .32, l2Frame, .11, -.55, zz, { cast: false });
    const hm = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .06, 16), l2HeadMat); hm.rotation.z = Math.PI / 2; hm.position.set(.155, -.52, zz); l2Cab.add(hm); l2Heads.push(hm);
    const rm = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .066, 12), l2RedMat); rm.rotation.z = Math.PI / 2; rm.position.set(.155, -.7, zz); l2Cab.add(rm); l2Reds.push(rm);
    addGlow(l2Cab, 0xfff1d8, .58, .24, -.52, zz, .58);
  }
  const l2Glow = addGlow(l2Cab, 0xffe7c0, 1.15, .4, -.5, 0, .3);
  // l2 volumetric beam & spotlight along +Z (added to scene in world coords, updated each frame)
  const l2BeamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffedc8).multiplyScalar(1.0), transparent: true, opacity: .055, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: true });
  const l2Beam = new THREE.Mesh(new THREE.ConeGeometry(1.35, 5.5, 20, 1, true), l2BeamMat);
  l2Beam.rotation.x = -Math.PI / 2; // apex toward -Z (the train), cone opens toward +Z
  l2Beam.visible = false; root.add(l2Beam);
  const l2Spot = new THREE.SpotLight(0xffefd0, 0, 14, .36, .7, 1.6);
  root.add(l2Spot); const l2SpotTarget = new THREE.Object3D(); root.add(l2SpotTarget); l2Spot.target = l2SpotTarget;
  // l2 small red tail lights at rear (world -Z end) glow omitted

  // ---------- update ----------
  let lastStatus = '';
  const tmp = new THREE.Vector3();
  function update(t, dt) {
    const h = heroLocal(t);
    train.position.x = h.x;
    for (const ps of panelSpecs) { ps.panel.position.x = ps.baseX + ps.slide * h.doorOpen * .46; }
    // headlight behavior
    const atStation = h.status !== 'arriving' && h.status !== 'departing' && h.status !== 'waiting';
    const minusIsHead = h.status === 'arriving' || h.status === 'opening' || h.status === 'open' || h.status === 'closing' || h.status === 'closed';
    for (const m of cabInfo[-1].lights.reds) m.material = minusIsHead ? M.tailRed : redMatMinus;
    // simpler: toggle visibility / colors via shared material scalars (not per-mesh material swap needed for plus)
    const moving = h.status === 'arriving' || h.status === 'departing';
    const plusFactor = (h.status === 'waiting' && false) ? .3 : 1.0;
    headMatPlus.color.setRGB(5.5, 5.25, 4.85).multiplyScalar(moving ? 1.0 : .82);
    beamPlusMat.opacity = (moving ? .04 : .022);
    beamMinusMat.opacity = (h.status === 'arriving' ? .036 : h.status === 'departing' ? .012 : .018);
    beamMinusMat.color.setHex(h.status === 'departing' ? 0xff5a44 : 0xffedc8);
    coneMinus.material = beamMinusMat;
    spotPlus.intensity = moving ? 62 : 26;
    spotMinus.intensity = h.status === 'departing' ? 12 : h.status === 'arriving' ? 50 : 10;
    spotMinus.color.setHex(h.status === 'departing' ? 0xff6a56 : 0xffefd0);
    const doorGlow = h.doorOpen;
    cabinLight.intensity = (atStation ? 1.4 : .6) + doorGlow * 5.5;
    interiorLight.color.setRGB(1.75, 1.55, 1.25).multiplyScalar(.6 + .4 * (atStation ? 1 : .65));
    // line 2
    const l2s = line2Local(t);
    l2.position.set(L.L2_TRACK_X, 0, l2s.z);
    const l2Moving = l2s.status === 'arriving' || l2s.status === 'departing';
    const l2Dep = l2s.status === 'departing';
    const isHiddenDeep = l2s.status === 'hidden';
    l2.visible = !(isHiddenDeep && false);
    l2Heads.forEach(m => { m.visible = !l2Dep; });
    l2Reds.forEach(m => { m.visible = !l2Dep || true; });
    // l2 beam: apex at nose, spreads toward +Z
    const l2NoseZ = l2s.z + L.L2_HALF_LEN + .12;
    l2Beam.position.set(L.L2_TRACK_X, -10.45, l2NoseZ + 2.75);
    l2Beam.scale.set(1, 1, 1);
    l2BeamMat.opacity = l2Dep ? .008 : (l2s.status === 'hidden' ? 0 : l2Moving ? .04 : .026);
    l2BeamMat.color.setHex(l2Dep ? 0xff4a36 : 0xffedc8);
    l2Spot.position.set(L.L2_TRACK_X, -10.35, l2NoseZ - .2);
    l2SpotTarget.position.set(L.L2_TRACK_X, -10.9, l2NoseZ + 5.2);
    l2Spot.intensity = l2s.status === 'hidden' ? 0 : l2Dep ? 7 : l2Moving ? 30 : 13;
    l2Spot.color.setHex(l2Dep ? 0xff5b46 : 0xffefd0);
    l2Glow.material.opacity = l2Dep ? .22 : .55;
    l2Glow.material.color.setHex(l2Dep ? 0xff4b38 : 0xffedc8);
    for (const m of l2Reds) { m.visible = l2Dep; }
    // status for UI / departure board
    let status = 'waiting';
    if (h.status === 'arriving') status = 'arriving';
    else if (h.status === 'open' || h.status === 'opening') status = 'open';
    else if (h.status === 'closing') status = 'closing';
    else if (h.status === 'closed') status = 'closed';
    else if (h.status === 'departing') status = 'departing';
    return { hero: { ...h, phase: status }, line2: l2s };
  }
  return { group: root, update, train, l2, l2Beam, l2Spot, getMeshes: () => ({ train, l2 }) };
}

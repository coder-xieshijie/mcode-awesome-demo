import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { L } from './layout.js';
import { box, plane, sphere, clamp, lerp, smooth, easeInOut, easeOutCubic } from './util.js';
import { makeSign } from './textures.js';

const mod = (x, p) => ((x % p) + p) % p;
const HALF_PI = Math.PI / 2;

function headlightGlow(parent, T, x, y, z, size = .8) {
  const mat = new THREE.SpriteMaterial({ map: T.glow, color: 0xeaf5ff, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const s = new THREE.Sprite(mat); s.position.set(x, y, z); s.scale.set(size, size, 1); parent.add(s); return s;
}

export function buildTrains(scene, T, M) {
  const root = new THREE.Group(); root.name = 'trains'; scene.add(root);
  // ============================================================ MAIN LINE
  const main = new THREE.Group(); main.name = 'mainTrain'; main.position.z = L.TRAIN_Z; root.add(main);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xa9b3bb, roughness: .3, metalness: .62, envMapIntensity: 1.15 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x555d64, roughness: .55, metalness: .45 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0b1015, roughness: .55, metalness: .35 });
  const windowMat = new THREE.MeshPhysicalMaterial({ color: 0x07141d, roughness: .08, metalness: .5, clearcoat: .7, clearcoatRoughness: .06, transparent: true, opacity: .9, envMapIntensity: 1.5 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x030505, emissive: 0x49dfe7, emissiveIntensity: 2.4, roughness: .4 });
  const interiorMat = new THREE.MeshStandardMaterial({ map: T.trainInterior, emissiveMap: T.trainInterior, emissive: 0xffffff, emissiveIntensity: 1.2, color: 0x6d6d6d, roughness: .5, metalness: .05 });
  const carCenters = [(L.CAR_LEN + L.CAR_GAP), 0, -(L.CAR_LEN + L.CAR_GAP)];
  // make local coordinates a little easier: first car at -4.29, then 0, +4.29
  carCenters.sort((a, b) => a - b);
  const leaves = [];
  const halfW = L.CAR_W / 2, carBot = L.TRAIN_BOTTOM, carTop = L.TRAIN_TOP;
  const bodyY = (carBot + carTop) / 2, bodyH = carTop - carBot;
  const doorBot = L.TRAIN_FLOOR + .06, doorH = L.DOOR_H, doorY = doorBot + doorH / 2;
  for (const cx of carCenters) {
    const car = new THREE.Group(); main.add(car);
    // body
    const body = new THREE.Mesh(new RoundedBoxGeometry(L.CAR_LEN, bodyH, L.CAR_W, 4, .16), bodyMat);
    body.position.set(cx, bodyY, 0); body.castShadow = true; body.receiveShadow = true; car.add(body);
    // roof equipment
    box(car, 2.9, .2, 1.55, roofMat, cx, carTop + .08, 0, { cast: true });
    box(car, 1.15, .24, .9, darkMat, cx - 1.15, carTop + .25, 0, { cast: true });
    box(car, 1.15, .24, .9, darkMat, cx + 1.15, carTop + .25, 0, { cast: true });
    // dark window band on both sides
    for (const s of [-1, 1]) {
      box(car, 3.85, .84, .03, new THREE.MeshStandardMaterial({ color: 0x08141c, roughness: .18, metalness: .58, envMapIntensity: 1.1 }), cx, -5.16, s * (halfW + .006), { cast: false });
      const lower = box(car, 3.75, .038, .022, stripeMat, cx, -6.36, s * (halfW + .02), { cast: false });
      const upper = box(car, 3.75, .024, .02, stripeMat, cx, carTop - .18, s * (halfW + .02), { cast: false });
      // side windows
      for (const [wx, ww] of [[-1.8, .34], [0, .82], [1.8, .34]]) {
        const wp = box(car, ww, .74, .032, windowMat, cx + wx, -5.17, s * (halfW + .022), { cast: false });
        box(car, ww + .06, .04, .03, darkMat, cx + wx, -4.78, s * (halfW + .025), { cast: false });
        box(car, ww + .06, .04, .03, darkMat, cx + wx, -5.56, s * (halfW + .025), { cast: false });
      }
    }
    // doors and interiors
    for (const dx of L.DOOR_LOCAL) {
      for (const s of [-1, 1]) {
        const doorX = cx + dx;
        // fake lit interior
        plane(car, L.DOOR_W, doorH, interiorMat, doorX, doorY, s * (halfW + .017), { ry: s > 0 ? 0 : Math.PI, receive: false });
        // frame
        for (const off of [-L.DOOR_W / 2 - .025, L.DOOR_W / 2 + .025]) box(car, .05, doorH + .1, .045, darkMat, doorX + off, doorY, s * (halfW + .03), { cast: false });
        box(car, L.DOOR_W + .1, .045, .05, darkMat, doorX, doorY + doorH / 2 + .03, s * (halfW + .03), { cast: false });
        box(car, L.DOOR_W + .1, .045, .05, darkMat, doorX, doorY - doorH / 2 - .03, s * (halfW + .03), { cast: false });
        box(car, L.DOOR_W - .05, .025, .06, new THREE.MeshStandardMaterial({ color: 0x2a1d04, emissive: 0xffb14b, emissiveIntensity: 1.8, roughness: .4 }), doorX, doorBot - .02, s * (halfW + .045), { cast: false });
        // sliding leaves
        for (const l of [-1, 1]) {
          const leaf = new THREE.Group(); leaf.position.set(doorX + l * L.DOOR_W / 4, doorY, s * (halfW + .047)); car.add(leaf);
          const panel = new THREE.Mesh(new THREE.BoxGeometry(L.DOOR_W / 2 - .014, doorH, .035), bodyMat); panel.castShadow = false; leaf.add(panel);
          const lw = new THREE.Mesh(new THREE.BoxGeometry(.3, .95, .012), windowMat); lw.position.set(0, .28, s * .024); leaf.add(lw);
          const seam = new THREE.Mesh(new THREE.BoxGeometry(.012, doorH, .037), darkMat); seam.position.set(l * -.5 * L.DOOR_W / 2, 0, 0); leaf.add(seam);
          const lstrip = new THREE.Mesh(new THREE.BoxGeometry(.34, .018, .014), stripeMat); lstrip.position.set(0, -.78, s * .024); leaf.add(lstrip);
          leaves.push({ node: leaf, base: doorX + l * L.DOOR_W / 4, dir: l });
        }
      }
    }
    // underframe and bogies
    box(car, 3.4, .34, 1.75, darkMat, cx, carBot - .13, 0, { cast: false });
    for (const bx of [-1.32, 1.32]) {
      box(car, .8, .2, 1.8, darkMat, cx + bx, carBot - .32, 0, { cast: false });
      for (const wz of [-.76, .76]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .1, 18), M.steelDark); wheel.rotation.x = HALF_PI; wheel.position.set(cx + bx, carBot - .35, wz); car.add(wheel);
      }
    }
    // route number roundel
    for (const s of [-1, 1]) {
      const icon = new THREE.Mesh(new THREE.CircleGeometry(.22, 24), new THREE.MeshStandardMaterial({ map: T.line1Icon, emissiveMap: T.line1Icon, emissive: 0xffffff, emissiveIntensity: 1.3, roughness: .4 }));
      icon.position.set(cx - L.CAR_LEN / 2 + .55, -4.38, s * (halfW + .021)); icon.rotation.y = s > 0 ? 0 : Math.PI; car.add(icon);
    }
  }
  // inter-car bellows
  for (const bx of [-2.145, 2.145]) box(main, .2, 2.25, 1.72, darkMat, bx, -5.35, 0, { cast: false });
  // ---- cab ends ----
  const trainSign = makeSign({ text: 'CITY CENTRE', sub: 'LINE 1 · NIGHT SERVICE', color: '#ffc15e', bg: '#070604', font: 'Menlo, Consolas, monospace' });
  const signMat = new THREE.MeshStandardMaterial({ map: trainSign, emissiveMap: trainSign, emissive: 0xffffff, emissiveIntensity: 1.9, roughness: .35, metalness: .1 });
  const headMatF = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.6, 2.6), toneMapped: false });
  const headMatR = new THREE.MeshBasicMaterial({ color: new THREE.Color(.25, .25, .25), toneMapped: false });
  const tailMatF = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, .08, .05), toneMapped: false });
  const tailMatR = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, .08, .05), toneMapped: false });
  const cabGlass = new THREE.MeshPhysicalMaterial({ color: 0x04101a, roughness: .05, metalness: .5, clearcoat: 1, envMapIntensity: 1.5 });
  const frontGlows = [], rearGlows = [], spots = [];
  for (const dir of [-1, 1]) {
    const end = dir * L.TRAIN_HALF_LEN;
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.65, .78), cabGlass); glass.position.set(end + dir * .026, -4.92, 0); glass.rotation.y = dir > 0 ? HALF_PI : -HALF_PI; main.add(glass);
    const mask = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 2.0), darkMat); mask.position.set(end + dir * .018, -5.4, 0); mask.rotation.y = dir > 0 ? HALF_PI : -HALF_PI; main.add(mask);
    // plate strip across the cab
    box(main, .04, .05, 1.88, stripeMat, end + dir * .03, -4.25, 0, { cast: false });
    // destination sign
    const ds = new THREE.Mesh(new THREE.PlaneGeometry(1.32, .3), signMat); ds.position.set(end + dir * .034, -4.4, 0); ds.rotation.y = dir > 0 ? HALF_PI : -HALF_PI; main.add(ds);
    // headlights and tail lights
    const hm = dir < 0 ? headMatF : headMatR;
    const glows = [];
    for (const hz of [-.64, .64]) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(.085, 14, 10), hm); h.position.set(end + dir * .075, -5.63, hz); main.add(h);
      box(main, .06, .22, .26, darkMat, end + dir * .038, -5.63, hz, { cast: false });
      const g = headlightGlow(main, T, end + dir * .22, -5.63, hz, .88); glows.push(g);
      const tl = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), dir < 0 ? tailMatF : tailMatR); tl.position.set(end + dir * .07, -5.48, hz * 1.25); main.add(tl);
    }
    const bumper = box(main, .24, .16, 2.0, M.steelDark, end + dir * .12, carBot - .13, 0, { cast: false });
    // flat front lower panel
    const low = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .55), darkMat); low.position.set(end + dir * .027, -5.25, 0); low.rotation.y = dir > 0 ? HALF_PI : -HALF_PI; main.add(low);
    if (dir < 0) frontGlows.push(...glows); else rearGlows.push(...glows);
    // spot beam
    const spot = new THREE.SpotLight(0xe8f3ff, 0, 34, .38, .68, 1.7);
    spot.position.set(end + dir * .2, -5.65, 0); main.add(spot);
    const target = new THREE.Object3D(); target.position.set(end + dir * 16, -5.55, 0); main.add(target); spot.target = target;
    spots.push({ dir, spot });
  }
  // beam cones (very subtle)
  const beamMatF = new THREE.MeshBasicMaterial({ map: T.cone, color: 0xbfe4ff, transparent: true, opacity: .05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const beamMatR = beamMatF.clone();
  const beamF = new THREE.Mesh(new THREE.ConeGeometry(1.15, 7.5, 20, 1, true), beamMatF); beamF.rotation.z = -HALF_PI; beamF.position.set(-L.TRAIN_HALF_LEN - 3.75, -5.6, 0); main.add(beamF);
  const beamR = new THREE.Mesh(new THREE.ConeGeometry(1.15, 7.5, 20, 1, true), beamMatR); beamR.rotation.z = HALF_PI; beamR.position.set(L.TRAIN_HALF_LEN + 3.75, -5.6, 0); main.add(beamR);

  // ============================================================ LINE 2
  const l2 = new THREE.Group(); l2.name = 'line2Train'; root.add(l2);
  l2.position.x = L.L2_TRAIN_X;
  const l2Body = new THREE.MeshStandardMaterial({ color: 0x666a8e, roughness: .32, metalness: .55, envMapIntensity: 1.1 });
  const l2Roof = new THREE.MeshStandardMaterial({ color: 0x2a2c3a, roughness: .55, metalness: .45 });
  const l2Stripe = new THREE.MeshStandardMaterial({ color: 0x05030a, emissive: 0xb387ff, emissiveIntensity: 2.4, roughness: .4 });
  const l2Interior = new THREE.MeshStandardMaterial({ map: T.trainInterior, emissiveMap: T.trainInterior, emissive: 0xffffff, emissiveIntensity: 1.0, color: 0x5d537c, roughness: .5 });
  const l2Dark = new THREE.MeshStandardMaterial({ color: 0x08070f, roughness: .5, metalness: .4 });
  const l2HalfW = 1.0, l2HalfL = 3.9 / 2, l2Bot = -11.35, l2Top = -8.9, l2BodyH = l2Top - l2Bot, l2BodyY = (l2Top + l2Bot) / 2;
  const l2DoorW = .8, l2DoorH = 1.7, l2DoorY = -10.05, l2DoorZ = [-1.0, 1.0];
  const l2Leaves = [];
  const l2CarCenters = [-(L.L2_CAR_LEN + L.L2_CAR_GAP) / 2, (L.L2_CAR_LEN + L.L2_CAR_GAP) / 2];
  for (const cz of l2CarCenters) {
    const car = new THREE.Group(); l2.add(car);
    const body = new THREE.Mesh(new RoundedBoxGeometry(2.0, l2BodyH, L.L2_CAR_LEN, 4, .16), l2Body); body.position.set(0, l2BodyY, cz); body.castShadow = true; l2.add(body);
    box(car, 1.35, .18, 2.7, l2Roof, 0, l2Top + .07, cz, { cast: true });
    // window band on the platform side (-X) and outer side
    for (const s of [-1, 1]) {
      box(car, .03, .68, 3.65, l2Dark, s * (l2HalfW + .006), -10.0, cz, { cast: false });
      for (const [wz, ww] of [[-1.42, .27], [0, .64], [1.42, .27]]) box(car, .032, .56, ww, windowMat, s * (l2HalfW + .024), -10.0, cz + wz, { cast: false });
      box(car, .02, .036, 3.65, l2Stripe, s * (l2HalfW + .024), -11.15, cz, { cast: false });
      box(car, .02, .022, 3.65, l2Stripe, s * (l2HalfW + .024), l2Top - .16, cz, { cast: false });
    }
    // doors on -X side
    for (const dz of l2DoorZ) {
      const doorZ = cz + dz;
      plane(car, l2DoorW, l2DoorH, l2Interior, -(l2HalfW + .017), l2DoorY, doorZ, { ry: -HALF_PI, receive: false });
      for (const off of [-l2DoorW / 2 - .022, l2DoorW / 2 + .022]) box(car, .04, l2DoorH + .08, .045, l2Dark, -(l2HalfW + .028), l2DoorY, doorZ + off, { cast: false });
      for (const off of [-l2DoorH / 2 - .025, l2DoorH / 2 + .025]) box(car, .045, .045, l2DoorW + .08, l2Dark, -(l2HalfW + .028), l2DoorY + off, doorZ, { cast: false });
      for (const l of [-1, 1]) {
        const leaf = new THREE.Group(); leaf.position.set(-(l2HalfW + .045), l2DoorY, doorZ + l * l2DoorW / 4); car.add(leaf);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(.032, l2DoorH, l2DoorW / 2 - .012), l2Body); leaf.add(panel);
        const win = new THREE.Mesh(new THREE.BoxGeometry(.012, .72, .27), windowMat); win.position.set(-.022, .28, 0); leaf.add(win);
        l2Leaves.push({ node: leaf, base: doorZ + l * l2DoorW / 4, dir: l });
      }
    }
    box(car, 1.4, .3, 3.0, l2Dark, 0, l2Bot - .1, cz, { cast: false });
    box(car, 1.7, .16, .85, l2Dark, 0, l2Bot - .32, cz - 1.2, { cast: false });
    box(car, 1.7, .16, .85, l2Dark, 0, l2Bot - .32, cz + 1.2, { cast: false });
  }
  box(l2, 1.65, 2.0, .16, l2Dark, 0, -10.1, 0, { cast: false });
  const l2Sign = makeSign({ text: 'DAWN PARK', sub: 'LINE 2 · CROSSING', color: '#c39eff', bg: '#06040b', font: 'Menlo, Consolas, monospace' });
  const l2SignMat = new THREE.MeshStandardMaterial({ map: l2Sign, emissiveMap: l2Sign, emissive: 0xffffff, emissiveIntensity: 1.8, roughness: .35 });
  const l2HeadF = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.4, 2.4), toneMapped: false });
  const l2HeadB = new THREE.MeshBasicMaterial({ color: new THREE.Color(.25, .25, .25), toneMapped: false });
  const l2Glows = { front: [], back: [] };
  const l2Spots = [];
  const l2Half = L.L2_HALF_LEN;
  // white livery band around the lower cab
  for (const dir of [1, -1]) {
    const end = dir * l2Half;
    box(l2, 1.9, .12, .05, new THREE.MeshStandardMaterial({ color: 0xe7e9ef, roughness: .35, metalness: .2 }), 0, -10.85, end + dir * .035, { cast: false });
  }
  for (const dir of [1, -1]) {
    const end = dir * l2Half;
    // cab panel (plane faces along Z)
    const mask = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.9), l2Dark); mask.position.set(0, -10.15, end + dir * .02); mask.rotation.y = dir > 0 ? 0 : Math.PI; l2.add(mask);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .54), cabGlass); glass.position.set(0, -9.82, end + dir * .028); glass.rotation.y = dir > 0 ? 0 : Math.PI; l2.add(glass);
    const ds = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .26), l2SignMat); ds.position.set(0, -9.4, end + dir * .032); ds.rotation.y = dir > 0 ? 0 : Math.PI; l2.add(ds);
    box(l2, 1.86, .045, .03, l2Stripe, 0, -9.14, end + dir * .03, { cast: false });
    for (const hx of [-.62, .62]) {
      const hm = dir > 0 ? l2HeadF : l2HeadB;
      const h = new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 8), hm); h.position.set(hx, -10.36, end + dir * .08); l2.add(h);
      box(l2, .22, .2, .05, l2Dark, hx, -10.36, end + dir * .03, { cast: false });
      const g = headlightGlow(l2, T, hx, -10.36, end + dir * .22, .62); if (dir > 0) l2Glows.front.push(g); else l2Glows.back.push(g);
      const tl = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), tailMatF); tl.position.set(hx * 1.25, -10.46, end + dir * .06); l2.add(tl);
    }
    box(l2, 2.0, .16, .22, M.steelDark, 0, l2Bot - .02, end + dir * .1, { cast: false });
    const spot = new THREE.SpotLight(0xe9e8ff, 0, 26, .4, .7, 1.65); spot.position.set(0, -10.4, end + dir * .2); l2.add(spot);
    const target = new THREE.Object3D(); target.position.set(0, -10.1, end + dir * 12); l2.add(target); spot.target = target;
    l2Spots.push({ dir, spot });
  }
  const l2BeamMatF = new THREE.MeshBasicMaterial({ map: T.cone, color: 0xd8caff, transparent: true, opacity: .04, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const l2BeamMatB = l2BeamMatF.clone();
  const l2BeamF = new THREE.Mesh(new THREE.ConeGeometry(.95, 5.5, 18, 1, true), l2BeamMatF); l2BeamF.rotation.x = -HALF_PI; l2BeamF.position.set(0, -10.3, l2Half + 2.75); l2.add(l2BeamF);
  const l2BeamB = new THREE.Mesh(new THREE.ConeGeometry(.95, 5.5, 18, 1, true), l2BeamMatB); l2BeamB.rotation.x = HALF_PI; l2BeamB.position.set(0, -10.3, -l2Half - 2.75); l2.add(l2BeamB);

  // ============================================================ update
  const state = { main: null, l2: null };
  function mainPose(t) {
    const tau = mod(t, L.CYCLE);
    let x;
    if (tau < L.T_ARRIVE_END) x = lerp(L.TRAIN_WAIT_X, L.TRAIN_STOP_X, easeOutCubic(tau / L.T_ARRIVE_END));
    else if (tau < L.T_DEPART_START) x = L.TRAIN_STOP_X;
    else if (tau < L.T_DEPART_END) x = lerp(L.TRAIN_STOP_X, L.TRAIN_WAIT_X, easeInOut((tau - L.T_DEPART_START) / (L.T_DEPART_END - L.T_DEPART_START)));
    else x = L.TRAIN_WAIT_X;
    let door = 0;
    if (tau >= L.T_OPEN_START && tau <= L.T_OPEN_END) door = smooth(L.T_OPEN_START, L.T_OPEN_END, tau);
    else if (tau > L.T_OPEN_END && tau < L.T_CLOSE_START) door = 1;
    else if (tau >= L.T_CLOSE_START && tau <= L.T_CLOSE_END) door = 1 - smooth(L.T_CLOSE_START, L.T_CLOSE_END, tau);
    const leadFront = tau < L.T_DEPART_START;
    const phase = tau < L.T_ARRIVE_END ? 'arriving' : tau < L.T_OPEN_START ? 'stopped' : tau < L.T_OPEN_END ? 'opening' : tau < L.T_CLOSE_START ? 'open' : tau < L.T_CLOSE_END ? 'closing' : tau < L.T_DEPART_START ? 'closed' : tau < L.T_DEPART_END ? 'departing' : 'tunnel';
    return { tau, x, door, leadFront, phase };
  }
  function l2Pose(t) {
    const tau = mod(t + 1.5, L.CYCLE);
    let z;
    if (tau < L.L2_ARRIVE_END) z = lerp(L.L2_WAIT_CZ, L.L2_STOP_CZ, easeOutCubic(tau / L.L2_ARRIVE_END));
    else if (tau < L.L2_DEPART_START) z = L.L2_STOP_CZ;
    else if (tau < L.L2_DEPART_END) z = lerp(L.L2_STOP_CZ, L.L2_WAIT_CZ, easeInOut((tau - L.L2_DEPART_START) / (L.L2_DEPART_END - L.L2_DEPART_START)));
    else z = L.L2_WAIT_CZ;
    let door = 0;
    if (tau >= L.L2_OPEN_START && tau <= L.L2_OPEN_END) door = smooth(L.L2_OPEN_START, L.L2_OPEN_END, tau);
    else if (tau > L.L2_OPEN_END && tau < L.L2_CLOSE_START) door = 1;
    else if (tau >= L.L2_CLOSE_START && tau <= L.L2_CLOSE_END) door = 1 - smooth(L.L2_CLOSE_START, L.L2_CLOSE_END, tau);
    const leadFront = tau < L.L2_DEPART_START;
    return { tau, z, door, leadFront };
  }
  function update(t) {
    const m = mainPose(t), l = l2Pose(t);
    main.position.x = m.x;
    // doors
    for (const lf of leaves) lf.node.position.x = lf.base + lf.dir * m.door * (L.DOOR_W / 2 - .02);
    // main lights: white on leading end, red tails on trailing
    headMatF.color.setScalar(m.leadFront ? 2.6 : .22);
    headMatR.color.setScalar(m.leadFront ? .22 : 2.6);
    for (const g of frontGlows) g.material.opacity = m.leadFront ? .88 : .12;
    for (const g of rearGlows) g.material.opacity = m.leadFront ? .12 : .88;
    for (const s of spots) s.spot.intensity = s.dir < 0 ? (m.leadFront ? 160 : 0) : (m.leadFront ? 0 : 160);
    beamMatF.opacity = m.leadFront ? .05 : 0;
    beamMatR.opacity = m.leadFront ? 0 : .05;
    // line 2
    l2.position.z = l.z;
    for (const lf of l2Leaves) lf.node.position.z = lf.base + lf.dir * l.door * (l2DoorW / 2 - .018);
    l2HeadF.color.setScalar(l.leadFront ? 2.4 : .22);
    l2HeadB.color.setScalar(l.leadFront ? .22 : 2.4);
    for (const g of l2Glows.front) g.material.opacity = l.leadFront ? .85 : .1;
    for (const g of l2Glows.back) g.material.opacity = l.leadFront ? .1 : .85;
    for (const s of l2Spots) s.spot.intensity = s.dir > 0 ? (l.leadFront ? 110 : 0) : (l.leadFront ? 0 : 110);
    l2BeamMatF.opacity = l.leadFront ? .04 : 0;
    l2BeamMatB.opacity = l.leadFront ? 0 : .04;
    state.main = { ...m, x: m.x, phase: m.phase };
    state.l2 = l;
    return { main: state.main, l2: state.l2 };
  }
  update(0);
  return { group: root, main, l2, update, state };
}

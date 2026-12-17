import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { L } from './layout.js';
import { addBox, addCyl, addPlane, emissivePanel } from './util3d.js';
import { makeNeonSign } from './tex-city.js';
import { rng } from './tex-core.js';

function cloneTex(tex, rx, ry, ox = 0, oy = 0) {
  const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.offset.set(ox, oy); t.needsUpdate = true; return t;
}

export function buildStreetBase(root, T, M) {
  const R = rng(4242);
  // Reflector for wet asphalt
  const reflector = new Reflector(new THREE.PlaneGeometry(50, 7.0), { clipBias: .003, textureWidth: 1024, textureHeight: 512, color: 0x424c5c, multisample: 2 });
  reflector.rotation.x = -Math.PI / 2; reflector.position.set(0, 0.003, -2.1); root.add(reflector);
  const roadMat = new THREE.MeshStandardMaterial({ map: cloneTex(T.asphalt, 7.5, 1.15), alphaMap: T.wetMask, roughness: .58, metalness: .18, color: 0x8f96a2, transparent: true, depthWrite: false });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(50, 7.0), roadMat); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, -2.1); road.renderOrder = 2; road.receiveShadow = true; root.add(road);
  addBox(root, 50, .28, .14, M.concreteCut, 0, -.08, -5.62, { cast: false });
  addBox(root, 50, .28, .14, M.concreteCut, 0, -.08, 1.42, { cast: false });

  // lane markings
  const mk = (w, d, x, z, mat = M.paintWhite) => addBox(root, w, .012, d, mat, x, .02, z, { cast: false, receive: false });
  mk(50, .085, 0, -2.02, M.paintYellow); mk(50, .085, 0, -2.18, M.paintYellow);
  for (let x = -24; x < 24; x += 4.8) { mk(2.1, .09, x + 1.05, -3.85); mk(2.1, .09, x + 1.05, -.35); }
  for (const cx of [L.CROSS_E, L.CROSS_W]) {
    for (let z = -5.28; z < 1.25; z += .82) mk(2.85, .42, cx, z + .21, M.paintWhite);
  }
  mk(.38, 3.35, L.STOP_E, -0.38); mk(.38, 3.35, L.STOP_W, -3.82);
  function arrow(x, z, dir) {
    const s = new THREE.Shape();
    s.moveTo(-.9, -.1); s.lineTo(.15, -.1); s.lineTo(.15, -.34); s.lineTo(.95, 0); s.lineTo(.15, .34); s.lineTo(.15, .1); s.lineTo(-.9, .1); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: 0xd9dde0, roughness: .6, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = dir; m.position.set(x, .022, z); root.add(m);
  }
  arrow(4.8, L.LANE_INNER_N, 0); arrow(-1.6, L.LANE_CURB_N, 0);
  arrow(-4.8, L.LANE_INNER_S, Math.PI); arrow(1.6, L.LANE_CURB_S, Math.PI);

  // sidewalk paving slabs
  function paving(x0, x1, z0, z1, topY = .14) {
    const w = x1 - x0, d = z1 - z0;
    addBox(root, w, .16, d, M.concreteCut, (x0 + x1) / 2, topY - .09, (z0 + z1) / 2, { cast: false });
    const m = new THREE.MeshStandardMaterial({ map: cloneTex(T.sidewalk, w / 2.6, d / 2.6), roughness: .58, metalness: .12, color: 0xbfc5cc });
    addPlane(root, w, d, m, (x0 + x1) / 2, topY + .003, (z0 + z1) / 2, { rx: -Math.PI / 2, receive: true });
  }
  paving(-25, 25, -7.6, -5.6);
  paving(-25, 25, 1.4, 3.9);
  paving(-25, -21, 3.9, 12.2);
  paving(21, 25, 3.9, 12.2);
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xa9adb1, roughness: .5, metalness: .15 });
  addBox(root, 50, .17, .16, curbMat, 0, .07, -5.62, { cast: false });
  addBox(root, 50, .17, .16, curbMat, 0, .07, 1.42, { cast: false });
  addBox(root, .08, .06, 8.3, M.metalDark, -21.03, .125, 8.05, { cast: false });
  addBox(root, .08, .06, 8.3, M.metalDark, 21.03, .125, 8.05, { cast: false });
  addBox(root, 4.0, .06, .08, M.metalDark, 23, .125, 12.17, { cast: false });
  addBox(root, 4.0, .06, .08, M.metalDark, -23, .125, 12.17, { cast: false });
  return { reflector, road };
}

export function buildBuildings(root, T, M) {
  const R = rng(4242);
  const heights = [8.7, 7.4, 9.9, 6.9, 8.2, 7.8, 9.4];
  const facTex = [T.brickRed, T.stuccoWarm, T.brickDark, T.stuccoTeal, T.stuccoWarm, T.brickCream, T.stuccoDusk];
  const awnCols = [0x7a1f1a, 0x1b3b3e, null, 0x1b2f4f, null, 0x7a4a1c, 0x42132d];
  const winMats = {};
  for (const [kind, arr] of Object.entries(T.windows)) arr.forEach((tex, i) => { winMats[kind + i] = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(kind === 'dark' ? 0xb8c4d4 : 0xfff2df).multiplyScalar(kind === 'dark' ? .8 : 1.38), toneMapped: true }); });
  const winGeoBatches = {};
  const sillGeos = [];
  const winChoices = { warm: [0, 0, 1, 1, 0], blinds: [0, 0, 1, 1], cool: [0, 0], tv: [0], dark: [0, 0, 1, 1, 0, 1] };
  function addWin(kind, x, y, z, w, h) {
    const arr = winChoices[kind]; const key = kind + arr[Math.floor(R() * arr.length)];
    const g = new THREE.PlaneGeometry(w, h); g.translate(x, y, z); (winGeoBatches[key] ||= { mat: winMats[key], geos: [] }).geos.push(g);
    const sg = new THREE.BoxGeometry(w + .22, .07, .2); sg.translate(x, y - h / 2 - .045, z + .07); sillGeos.push(sg);
  }
  const shops = T.shops, fz = -7.6;
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x151a21, roughness: .4, metalness: .65 });
  for (let bi = 0; bi < shops.length; bi++) {
    const s = shops[bi], w = s.w, H = heights[bi], cx = s.x;
    const bodyMat = new THREE.MeshStandardMaterial({ map: cloneTex(facTex[bi], w / 2.2, H / 2.2), roughness: .86, metalness: .02 });
    addBox(root, w - .12, H, 3.36, bodyMat, cx, H / 2, -9.3, { cast: true, receive: true });
    addBox(root, w - .04, .28, 3.46, M.concreteCut, cx, H + .1, -9.3, { cast: false });
    addBox(root, w - .02, .13, 3.52, new THREE.MeshStandardMaterial({ color: 0x23272e, roughness: .7 }), cx, 4.05, -9.28, { cast: false });
    // roof clutter
    addBox(root, w * .4, .5, 1.6, M.steelDark, cx - w * .18, H + .48, -9.45, { cast: false });
    addBox(root, 1.0, .45, .9, M.metalDark, cx + w * .2, H + .45, -9.6, { cast: false });
    if (bi === 0 || bi === 3) {
      addCyl(root, .62, .62, 1.1, new THREE.MeshStandardMaterial({ color: 0x4f3a2c, roughness: .85 }), cx + w * .23, H + 1.05, -9.7, { seg: 12 });
      addCyl(root, .66, .66, .1, M.metalDark, cx + w * .23, H + 1.64, -9.7, { seg: 12 });
      for (const dx of [-.4, .4]) for (const dz of [-.3, .3]) addBox(root, .07, .55, .07, M.steelDark, cx + w * .23 + dx, H + .25, -9.7 + dz, { cast: false });
    }
    if (bi === 2) {
      const bb = makeNeonSign({ text: 'HOTEL', sub: 'ROOMS · 24H', color: '#ffd08a', bg: '#0e1420', border: '#ffd08a', w: 512, h: 200, size: 104, glow: 24 });
      addBox(root, 3.5, 1.55, .14, M.metalDark, cx + .5, H + 1.2, -9.0, { cast: false });
      addPlane(root, 3.36, 1.28, emissivePanel(16, 4, bb, 1.9), cx + .5, H + 1.22, -8.92);
      for (const dx of [-1.35, 1.35]) addBox(root, .08, 1.0, .08, M.steelDark, cx + .5 + dx, H + .35, -9.05, { cast: false });
    }
    if (bi === 6) {
      const bs = makeNeonSign({ text: 'BLUE HOUR', sub: 'ROOFTOP BAR', color: '#ff7c9f', bg: '#100811', border: '#ff7c9f', w: 512, h: 180, size: 76, glow: 26 });
      addBox(root, 4.2, 1.45, .12, M.metalDark, cx, H + 1.05, -8.4, { cast: false });
      addPlane(root, 4.06, 1.24, emissivePanel(16, 4, bs, 2.0), cx, H + 1.07, -8.33);
      for (const dx of [-1.7, 1.7]) addBox(root, .07, 1.4, .07, M.steelDark, cx + dx, H + .25, -8.55, { cast: false });
    }
    if (bi === 5) {
      for (const dx of [-1.4, -.7, 1.2]) { addBox(root, .045, 1.6 + R() * .9, .045, M.steelDark, cx + dx, H + 1.15, -9.7, { cast: false }); addBox(root, .7, .035, .035, M.steelDark, cx + dx, H + 1.6, -9.7, { cast: false }); }
    }
    // vertical blade sign on two shops
    if (bi === 2 || bi === 4) {
      const bs = makeNeonSign({ text: bi === 2 ? 'OPEN' : '24H', color: bi === 2 ? '#7af0e0' : '#8fffd0', bg: '#061214', border: bi === 2 ? '#7af0e0' : '#8fffd0', w: 128, h: 256, size: bi === 2 ? 38 : 62, glow: 16, sub: '' });
      addBox(root, .16, 1.55, .62, M.metalDark, cx + w / 2 - .42, 4.9, fz + .45, { cast: false });
      addPlane(root, .56, 1.42, emissivePanel(16, 4, bs, 1.8), cx + w / 2 - .42, 4.9, fz + .78);
    }
    // ----- ground floor shopfront -----
    addBox(root, w - .16, .42, .3, M.metalDark, cx, .35, fz + .06, { cast: false });
    addPlane(root, w - .9, 2.35, emissivePanel(16, 4, T.shopInteriors[bi], 1.65), cx, 1.72, fz + .028);
    addPlane(root, w - .9, 2.35, new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: .055, depthWrite: false }), cx, 1.72, fz + .036);
    addBox(root, w - .8, .1, .16, frameMat, cx, 2.95, fz + .05, { cast: false });
    addBox(root, w - .8, .1, .16, frameMat, cx, .52, fz + .05, { cast: false });
    const nMul = Math.max(2, Math.round(w / 1.9));
    for (let m = 0; m <= nMul; m++) addBox(root, .11, 2.5, .16, frameMat, cx - (w - .86) / 2 + m * (w - .86) / nMul, 1.74, fz + .06, { cast: false });
    const doorX = cx + (bi % 2 === 0 ? -1 : 1) * (w / 2 - 1.28);
    addBox(root, .055, 2.25, .07, frameMat, doorX - .48, 1.55, fz + .13, { cast: false });
    addBox(root, .055, 2.25, .07, frameMat, doorX + .48, 1.55, fz + .13, { cast: false });
    addBox(root, 1.0, .06, .07, frameMat, doorX, 2.68, fz + .13, { cast: false });
    addCyl(root, .025, .025, .5, M.metalWarm, doorX + .33, 1.45, fz + .17, { seg: 6, cast: false });
    // neon sign box
    const signW = Math.min(w - 1.0, 5.3), signH = signW / (512 / 150);
    const sy = 3.66;
    addBox(root, signW + .16, signH + .14, .2, M.metalDark, cx, sy, fz - .02, { cast: false });
    addPlane(root, signW, signH, emissivePanel(16, 4, T.shopSigns[bi], 2.0), cx, sy, fz + .085);
    addBox(root, signW * .86, .035, .04, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd9a0).multiplyScalar(1.7) }), cx, sy - signH / 2 - .08, fz + .1, { cast: false, receive: false });
    // awning & bulbs
    if (awnCols[bi] !== null) {
      const aw = w - .9, awnMat = new THREE.MeshStandardMaterial({ color: awnCols[bi], roughness: .82, side: THREE.DoubleSide });
      const awn = new THREE.Mesh(new THREE.BoxGeometry(aw, .06, 1.15), awnMat); awn.position.set(cx, 2.94, fz + .6); awn.rotation.x = .22; awn.castShadow = true; root.add(awn);
      addBox(root, aw, .24, .05, awnMat, cx, 2.68, fz + 1.15, { cast: false });
      addBox(root, aw, .03, .03, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc77a).multiplyScalar(2.2) }), cx, 2.55, fz + 1.18, { cast: false, receive: false });
    }
    // upper windows
    const cols = Math.max(2, Math.floor((w - 1.1) / 1.65));
    const floorHs = [4.32, 7.12];
    const nFloors = Math.max(1, Math.floor((H - 4.2) / 2.75));
    for (let f = 0; f < nFloors; f++) {
      const wy = 5.2 + f * 2.75;
      if (wy + .9 > H - .15) break;
      for (let cIdx = 0; cIdx < cols; cIdx++) {
        const wx = cx - (w - 1.6) * .5 + (cols === 1 ? (w - 1.6) * .5 : cIdx * (w - 1.6) / (cols - 1));
        const roll = R();
        const kind = roll < .2 ? 'warm' : roll < .4 ? 'blinds' : roll < .49 ? 'cool' : roll < .58 ? 'tv' : 'dark';
        addWin(kind, wx, wy, fz + .035, 1.08, 1.48);
      }
      // floor string course on some buildings
      if (bi % 2 === 0 || f > 0) addBox(root, w - .4, .07, .12, new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: .8 }), cx, wy + 1.16, fz + .02, { cast: false });
    }
    // drainpipe
    addCyl(root, .055, .055, H - .3, M.steelDark, cx - w / 2 + .22, (H - .3) / 2 + .2, fz + .1, { seg: 7, cast: false });
    // back windows (for 360 orbit) — simple dark planes merged separately? add few dim rectangles
    for (let f = 0; f < Math.min(nFloors, 2); f++) for (let cIdx = 0; cIdx < 2; cIdx++) {
      const g = new THREE.PlaneGeometry(1.0, 1.3); g.rotateY(Math.PI); g.translate(cx - w * .2 + cIdx * w * .4, 5.3 + f * 2.75, -10.99);
      const rr2 = R(); const bk = rr2 < .24 ? 'warm' : rr2 < .42 ? 'blinds' : rr2 < .54 ? 'tv' : 'dark';
      const bArr = winChoices[bk]; const bkey = bk + bArr[Math.floor(R() * bArr.length)];
      (winGeoBatches[bkey] ||= { mat: winMats[bkey], geos: [] }).geos.push(g);
    }
  }
  // merged window panes + sills
  for (const key of Object.keys(winGeoBatches)) {
    const b = winGeoBatches[key]; const merged = mergeGeometries(b.geos, false); const m = new THREE.Mesh(merged, b.mat); m.frustumCulled = false; root.add(m);
  }
  if (sillGeos.length) { const sm = new THREE.Mesh(mergeGeometries(sillGeos, false), new THREE.MeshStandardMaterial({ color: 0x31363d, roughness: .6, metalness: .2 })); root.add(sm); }
  return { heights, winBatches: winGeoBatches };
}

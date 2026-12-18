import * as THREE from 'three';
import { L } from './layout.js';
import { box, plane, cyl, sphere, tubeCurve, rng, clamp } from './util.js';
import { signalState } from './signals.js';

function lampGlow(parent, T, x, y, z, color, size, opacity = .55) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.glow, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  s.position.set(x, y, z); s.scale.set(size, size, 1); parent.add(s); return s;
}
function groundPool(parent, T, x, z, size, color, opacity = .5, map = null) {
  const mat = new THREE.MeshBasicMaterial({ map: map || T.poolWarm, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const p = plane(parent, size, size, mat, x, .125, z, { rx: -Math.PI / 2, receive: false }); p.renderOrder = 2; return p;
}

function tree(parent, x, z, s, seed, M, side = 1) {
  const r = rng(seed), g = new THREE.Group(); g.position.set(x, L.STREET_Y, z); parent.add(g);
  // grate
  const grate = new THREE.Mesh(new THREE.RingGeometry(.34, .9, 16, 1), new THREE.MeshStandardMaterial({ color: 0x1c1e21, roughness: .8, metalness: .5, side: THREE.DoubleSide }));
  grate.rotation.x = -Math.PI / 2; grate.position.y = .004; g.add(grate);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2c2018, roughness: .95 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.1 * s, .17 * s, 4.1 * s, 9), trunkMat); trunk.position.y = 2.05 * s; trunk.castShadow = true; g.add(trunk);
  // branches
  for (let i = 0; i < 3; i++) {
    const len = 1.5 * s; const br = new THREE.Mesh(new THREE.CylinderGeometry(.03 * s, .06 * s, len, 6), trunkMat);
    br.position.set((r() - .5) * .5, 3.5 * s + i * .2, (r() - .5) * .5); br.rotation.set((r() - .5) * .8, r() * 6.3, (r() - .5) * .9); br.castShadow = true; g.add(br);
  }
  const leafMats = [0x243c25, 0x2b4a2a, 0x1d3320, 0x34522f].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .92, metalness: 0, flatShading: true, envMapIntensity: .35 }));
  for (let i = 0; i < 7; i++) {
    const rad = (.85 + r() * .65) * s; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), leafMats[i % leafMats.length]);
    m.position.set((r() - .5) * 2.2 * s, (4.7 + r() * 1.3) * s, (r() - .5) * 1.8 * s); m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = true; m.receiveShadow = true; g.add(m);
  }
  // planter ring
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(.95, 1.0, .12, 16), new THREE.MeshStandardMaterial({ color: 0x353a3e, roughness: .8, metalness: .4 })); ring.position.y = .05; ring.receiveShadow = true; g.add(ring);
  return g;
}

function streetLamp(parent, T, M, x, z, side, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, L.STREET_Y, z); parent.add(g);
  const h = opts.h || 6.5, reach = opts.reach || 1.8;
  // base
  cyl(g, .17, .24, .5, M.steelBlack, 0, .25, 0, { seg: 10, cast: true });
  cyl(g, .075, .11, h, M.steelBlack, 0, h / 2, 0, { seg: 10, cast: true });
  // arm (sweeps over road, side = -1 near sidewalk, +1 far sidewalk)
  const armPts = [[0, h, 0], [0, h + .22, side * reach * .38], [0, h + .2, side * reach]];
  tubeCurve(g, armPts, .06, M.steelBlack, { seg: 18, radial: 7 });
  const lz = side * reach, ly = h + .12;
  box(g, .32, .14, .66, M.steelBlack, 0, ly, lz, { cast: false });
  box(g, .26, .05, .5, M.warmStrong, 0, ly - .09, lz, { cast: false });
  lampGlow(g, T, 0, ly - .18, lz, 0xffc27a, 2.5, .46);
  // a very soft light cone
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5.8, 20, 1, true), new THREE.MeshBasicMaterial({ map: T.cone, color: 0xffb36c, transparent: true, opacity: .055, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  cone.position.set(0, ly - 3.05, lz); cone.renderOrder = 3; g.add(cone);
  if (opts.pool !== false) groundPool(parent, T, x, z + side * (reach + .4), 7.0, 0xffa65b, .25);
  return g;
}

function makeVehicleSignalHead(T, M) {
  const g = new THREE.Group();
  const W = 1.18, H = .38, D = .3;
  box(g, W + .1, H + .1, D, M.steelBlack, 0, 0, 0, { cast: true });
  const geos = [];
  const lensGeo = new THREE.CircleGeometry(.125, 20);
  for (const side of [1, -1]) {
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(lensGeo, T.lampMats.off); m.position.set(-.36 + i * .36, 0, side * (D / 2 + .004)); m.rotation.y = side > 0 ? 0 : Math.PI; g.add(m); geos.push(m);
      box(g, .27, .06, .2, M.steelBlack, -.36 + i * .36, .18, side * (D / 2 + .08), { cast: false });
    }
  }
  return { group: g, lenses: geos, order: ['red', 'yellow', 'green'] };
}
function makePedSignalHead(T, M) {
  const g = new THREE.Group();
  box(g, .48, .6, .22, M.steelBlack, 0, 0, 0, { cast: false });
  const stop = [], walk = [];
  const geo = new THREE.PlaneGeometry(.34, .34);
  for (const side of [1, -1]) {
    const a = new THREE.Mesh(geo, T.lampMats.stopOff); a.position.set(0, .14, side * .116); a.rotation.y = side > 0 ? 0 : Math.PI; g.add(a); stop.push(a);
    const b = new THREE.Mesh(geo, T.lampMats.walkOff); b.position.set(0, -.14, side * .116); b.rotation.y = side > 0 ? 0 : Math.PI; g.add(b); walk.push(b);
  }
  return { group: g, stop, walk };
}
function signalMast(parent, T, M, cx, near, idx) {
  const zPole = near ? 3.06 : -7.28;
  const armDir = near ? -1 : 1; // toward the road
  const x = cx + (near ? 2.35 : -2.35);
  const g = new THREE.Group(); parent.add(g);
  const gx = x, gy = L.STREET_Y, gz = zPole;
  const poleH = 5.45;
  cyl(g, .085, .12, poleH, M.steelBlack, gx, gy + poleH / 2, gz, { seg: 10, cast: true });
  cyl(g, .2, .26, .32, M.steelDark, gx, gy + .16, gz, { seg: 12, cast: true });
  // mast arm
  box(g, .09, .09, 3.05, M.steelBlack, gx, gy + poleH - .1, gz + armDir * 1.52, { cast: false });
  // diagonal brace
  const brace = new THREE.Mesh(new THREE.BoxGeometry(.055, .055, 1.25), M.steelBlack); brace.position.set(gx, gy + poleH - .6, gz + armDir * .55); brace.rotation.x = armDir * -.72; g.add(brace);
  const head = makeVehicleSignalHead(T, M);
  head.group.position.set(gx, gy + poleH - .5, gz + armDir * 2.85); g.add(head.group);
  // pole-mounted smaller signal facing down the street too
  const head2 = makeVehicleSignalHead(T, M);
  head2.group.position.set(gx + (near ? .15 : -.15), gy + 3.55, gz); head2.group.rotation.y = near ? Math.PI / 2 : -Math.PI / 2; g.add(head2.group);
  const ped = makePedSignalHead(T, M);
  ped.group.position.set(gx + (near ? .22 : -.22) * -1, gy + 2.72, gz + (near ? .02 : -.02));
  g.add(ped.group);
  // a small street name plate
  box(g, .06, .2, .86, new THREE.MeshStandardMaterial({ color: 0x1d4f4f, roughness: .6, metalness: .1 }), gx + .12, gy + 3.1, gz + .7, { cast: false });
  return { g, head, head2, ped, idx };
}

function busShelter(parent, T, M) {
  const g = new THREE.Group(); g.position.set(4.1, L.STREET_Y, 2.25); parent.add(g);
  // posts and roof
  for (const [dx, dz] of [[-2.1, -.5], [2.1, -.5], [-2.1, .55], [2.1, .55]]) box(g, .08, 2.45, .08, M.steelBlack, dx, 1.22, dz, { cast: true });
  box(g, 4.6, .12, 1.55, M.steelBlack, 0, 2.5, .02, { cast: true });
  box(g, 4.2, .035, 1.15, M.coolWhite, 0, 2.43, .02, { cast: false });
  // glass back (near cut edge)
  box(g, 4.2, 2.2, .035, M.glass, 0, 1.25, .54, { cast: false, receive: false });
  box(g, 4.2, .05, .07, M.steel, 0, 2.28, .54, { cast: false });
  // ad lightbox at one end
  box(g, .92, 1.9, .18, M.steelBlack, -1.55, 1.2, .38, { cast: true });
  const mat = new THREE.MeshStandardMaterial({ map: T.posterC, emissiveMap: T.posterC, emissive: 0xffffff, emissiveIntensity: 1.6, roughness: .35, metalness: .1 });
  plane(g, .8, 1.72, mat, -1.55, 1.22, .49, { receive: false });
  plane(g, .8, 1.72, mat, -1.55, 1.22, .27, { ry: Math.PI, receive: false });
  // bench
  box(g, 2.2, .08, .48, M.steelDark, .5, .5, .22, { cast: true });
  box(g, 2.2, .42, .07, M.steelDark, .5, .74, .46, { cast: true });
  for (const dx of [-.8, .8, 1.8]) box(g, .07, .48, .4, M.steelBlack, dx, .25, .22, { cast: false });
  // bus stop sign
  cyl(g, .045, .055, 2.8, M.steelDark, 2.55, 1.4, .6, { seg: 8, cast: true });
  box(g, .48, .7, .06, M.steelBlack, 2.55, 2.85, .6, { cast: false });
  const bm = new THREE.MeshStandardMaterial({ map: T.line1Icon, emissiveMap: T.line1Icon, emissive: 0xffffff, emissiveIntensity: 1.0, roughness: .6 });
  plane(g, .34, .34, bm, 2.55, 2.84, .635, { receive: false });
  // small warm strip
  box(g, 3.2, .035, .08, M.warmGlow, 0, 2.38, -.2, { cast: false });
  // glow
  lampGlow(g, T, 0, 2.28, 0, 0xbfe9ff, 3.4, .2);
  return g;
}

function hydrant(parent, M, x, z) {
  const g = new THREE.Group(); g.position.set(x, L.STREET_Y, z); parent.add(g);
  const mat = new THREE.MeshStandardMaterial({ color: 0xaa2f21, roughness: .55, metalness: .25 });
  cyl(g, .13, .16, .62, mat, 0, .31, 0, { seg: 12, cast: true });
  cyl(g, .17, .15, .12, mat, 0, .67, 0, { seg: 12, cast: true });
  sphere(g, .1, mat, 0, .78, 0, { ws: 12, hs: 8 });
  cyl(g, .07, .07, .38, mat, 0, .46, 0, { rz: Math.PI / 2, seg: 10 });
  cyl(g, .075, .075, .1, M.steelDark, .22, .46, 0, { rz: Math.PI / 2, seg: 10 });
  return g;
}
function trashCan(parent, M, x, z) {
  const g = new THREE.Group(); g.position.set(x, L.STREET_Y, z); parent.add(g);
  cyl(g, .26, .23, .78, M.steelDark, 0, .39, 0, { seg: 14, cast: true });
  cyl(g, .29, .28, .06, M.steelBlack, 0, .79, 0, { seg: 14, cast: true });
  return g;
}
function planter(parent, M, x, z, w = 1.5, d = .55, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, L.STREET_Y, z); parent.add(g);
  box(g, w, .48, d, M.concreteDark, 0, .24, 0, { cast: true });
  box(g, w - .14, .05, d - .14, new THREE.MeshStandardMaterial({ color: 0x2c2118, roughness: 1 }), 0, .49, 0, { cast: false });
  const leafMat = [0x2e4d2e, 0x3a5d36, 0x223c27].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .9, flatShading: true }));
  const r = rng(seed);
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(.16 + r() * .15, 1), leafMat[i % 3]); s.position.set(-w * .4 + i * (w * .8 / 5), .63 + r() * .1, (r() - .5) * d * .4); s.castShadow = true; g.add(s); }
  return g;
}
function bikeRack(parent, M, x, z) {
  const g = new THREE.Group(); g.position.set(x, L.STREET_Y, z); parent.add(g);
  for (let i = 0; i < 4; i++) {
    const pts = []; for (let k = 0; k <= 10; k++) { const a = Math.PI * k / 10; pts.push([i * .36 - .54, .02 + Math.sin(a) * .65, 0]); } // half circle along X-Y
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0))); const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, .025, 6, false), M.steelDark); tube.rotation.y = Math.PI / 2; tube.position.y = 0; g.add(tube);
  }
  return g;
}
function benchStreet(parent, T, M, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, L.STREET_Y, z); g.rotation.y = ry; parent.add(g);
  box(g, 1.7, .07, .42, M.steelDark, 0, .45, 0, { cast: true });
  box(g, 1.7, .4, .055, M.steelDark, 0, .68, .19, { rx: -.1, cast: true });
  for (const dx of [-.65, .65]) { box(g, .06, .45, .38, M.steelBlack, dx, .225, 0, { cast: false }); }
  return g;
}
function newspaperBoxes(parent, T, M, x, z) {
  const g = new THREE.Group(); g.position.set(x, L.STREET_Y, z); parent.add(g);
  for (let i = 0; i < 2; i++) {
    box(g, .46, .95, .4, M.steelBlack, 0, .47, i * .48, { cast: true });
    const m = new THREE.MeshStandardMaterial({ map: i ? T.posterA : T.posterB, emissiveMap: i ? T.posterA : T.posterB, emissive: 0xffffff, emissiveIntensity: .9, roughness: .5 });
    plane(g, .38, .5, m, 0, .62, i * .48 - .205, { ry: Math.PI, receive: false });
  }
  return g;
}

export function buildStreetProps(scene, T, M) {
  const g = new THREE.Group(); g.name = 'streetProps'; scene.add(g);
  const lights = [];
  // warm sodium lamps; return a subset as real point lights
  const lampDefs = [
    [-20.0, 2.92, -1, 0xffac62, 48], [-6.4, 2.92, -1, 0xffa95c, 52], [8.2, 2.92, -1, 0xffae64, 50], [21.6, 2.92, -1, 0xffa95a, 40],
    [-13.7, -7.42, 1, 0xffad60, 44], [0.3, -7.42, 1, 0xffb264, 48], [14.0, -7.42, 1, 0xffa95c, 44],
  ];
  lampDefs.forEach(([x, z, side, color, I], i) => {
    streetLamp(g, T, M, x, z, side, {});
    if (i < 6) lights.push({ x, y: 6.1, z: z + side * 1.75, color, intensity: I, distance: 18, decay: 1.9 });
  });
  // traffic signals at each crosswalk
  const signalSets = [];
  for (let idx = 0; idx < 2; idx++) {
    const cx = L.CROSS_X[idx];
    for (const near of [true, false]) {
      const s = signalMast(g, T, M, cx, near, idx);
      signalSets.push(s);
    }
    // additional corner pedestrian posts
    for (const [px, pz, face] of [[cx - 2.4, 3.04, 1], [cx + 2.4, -7.28, -1]]) {
      const g2 = new THREE.Group(); g2.position.set(px, L.STREET_Y, pz); g.add(g2);
      cyl(g2, .055, .07, 3.0, M.steelBlack, 0, 1.5, 0, { seg: 8, cast: true });
      const ped = makePedSignalHead(T, M); ped.group.position.set(0, 2.62, face * .14); g2.add(ped.group);
      signalSets.push({ g: g2, head: null, head2: null, ped, idx });
    }
  }
  // trees
  tree(g, -18.6, 2.62, 1.05, 31, M, 1);
  tree(g, -2.6, 2.7, .98, 37, M, 1);
  tree(g, 22.8, 2.72, .92, 43, M, 1);
  tree(g, -20.2, -6.9, 1.0, 53, M, -1);
  tree(g, -1.4, -6.92, 1.06, 61, M, -1);
  tree(g, 17.2, -6.9, .98, 67, M, -1);
  // bus shelter
  busShelter(g, T, M);
  // railings along the cut edge, broken at the entrance landing
  const railZ = 3.15, railY = L.STREET_Y + .55;
  for (const [x0, x1] of [[-25.8, 15.9], [18.9, 25.8]]) {
    const len = x1 - x0, cx = (x0 + x1) / 2;
    box(g, len, .055, .065, M.steelDark, cx, L.STREET_Y + 1.04, railZ, { cast: true });
    box(g, len, .035, .05, M.steel, cx, railY, railZ, { cast: false });
    box(g, len, 1.0, .025, M.glass, cx, railY + .02, railZ, { cast: false, receive: false });
    const n = Math.ceil(len / 2.25);
    for (let i = 0; i <= n; i++) { const px = x0 + len * i / n; box(g, .07, 1.05, .07, M.steelDark, px, L.STREET_Y + .52, railZ, { cast: false }); }
  }
  // street furniture
  hydrant(g, M, -9.2, 2.72);
  trashCan(g, M, -16.9, 2.75); trashCan(g, M, .1, 2.7); trashCan(g, M, 12.3, 2.72); trashCan(g, M, -10.6, -6.95); trashCan(g, M, 8.4, -6.95);
  benchStreet(g, T, M, -22.6, -6.7, Math.PI);
  benchStreet(g, T, M, 9.3, -6.65, Math.PI);
  planter(g, M, -17.9, -6.86, 1.8, .56, 2); planter(g, M, -7.4, -6.86, 1.5, .56, 5); planter(g, M, 3.0, -6.86, 1.5, .56, 7); planter(g, M, 12.2, -6.86, 1.6, .56, 9); planter(g, M, 22.2, -6.86, 1.2, .56, 13);
  planter(g, M, -11.5, 2.82, 1.5, .5, 21); planter(g, M, 18.8, 2.82, 1.3, .5, 22);
  bikeRack(g, M, 10.0, -6.6);
  newspaperBoxes(g, T, M, 13.0, 2.82);
  benchStreet(g, T, M, 23.0, -6.7, Math.PI);
  // small construction / warning props near the cut edge
  for (const x of [-24.9, 15.95, 18.85, 24.9]) {
    cyl(g, .17, .2, .55, new THREE.MeshStandardMaterial({ color: 0xd37022, roughness: .6 }), x, L.STREET_Y + .275, 2.96, { seg: 10, cast: true });
    box(g, .28, .16, .03, M.whiteGlow, x, L.STREET_Y + .34, 2.76, { cast: false });
  }
  // utility boxes / vents
  box(g, .9, 1.25, .55, M.steelDark, -24.6, L.STREET_Y + .625, -6.8, { cast: true });
  box(g, .62, .05, .4, M.steel, -24.6, L.STREET_Y + 1.27, -6.8, { cast: false });
  // yellow tactile strip at the crossing curbs
  for (const cx of L.CROSS_X) {
    for (const z of [.93, -5.25]) {
      const mat = new THREE.MeshStandardMaterial({ map: T.tactile.clone(), color: 0xe8c268, roughness: .6 });
      mat.map.wrapS = mat.map.wrapT = THREE.RepeatWrapping; mat.map.repeat.set(4.5, .36); mat.map.needsUpdate = true;
      plane(g, 2.8, .36, mat, cx + (cx < 0 ? 2.35 : -2.35), .108, z, { rx: -Math.PI / 2, receive: true });
    }
  }
  // update signals
  let lastKey = '';
  function update(t) {
    const states = [signalState(t, 0), signalState(t, 1)];
    const key = states.map(s => s.state + (s.walk ? 'w' : 's')).join('|');
    if (key === lastKey) return;
    lastKey = key;
    for (const set of signalSets) {
      const s = states[set.idx];
      for (const h of [set.head, set.head2]) {
        if (!h) continue;
        h.lenses.forEach((lens, i) => {
          const kind = h.order[i];
          lens.material = s.state === kind ? T.lampMats[kind] : T.lampMats.off;
        });
      }
      if (set.ped) {
        for (const m of set.ped.stop) m.material = s.walk ? T.lampMats.stopOff : T.lampMats.stopOn;
        for (const m of set.ped.walk) m.material = s.walk ? T.lampMats.walkOn : T.lampMats.walkOff;
      }
    }
  }
  return { group: g, lights, update, signalSets };
}

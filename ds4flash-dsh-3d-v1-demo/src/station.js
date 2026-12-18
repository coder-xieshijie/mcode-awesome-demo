import * as THREE from 'three';
import { L } from './layout.js';
import { box, plane, cyl, sphere, tubeCurve, clamp } from './util.js';

// ---------- small local helpers ----------
function soilFace(parent, M, { w, h, x, y, z, ry = 0, rx = 0, repeatX = 1, tint = 0xffffff, cast = false }) {
  const mat = M.soil(Math.max(.5, repeatX), 1, tint);
  return plane(parent, w, h, mat, x, y, z, { ry, rx, cast, receive: true });
}
function tilePlane(parent, M, texMat, w, h, x, y, z, opts = {}) {
  const mat = texMat(M);
  return plane(parent, w, h, mat, x, y, z, opts);
}
function soilTopPlane(parent, T, M, w, d, x, y, z, rx = 5) {
  const t = T.soilTop.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / rx, d / rx); t.needsUpdate = true;
  const mat = new THREE.MeshStandardMaterial({ map: t, color: 0x9f8d78, roughness: 1, metalness: 0 });
  return plane(parent, w, d, mat, x, y, z, { rx: -Math.PI / 2, receive: true });
}
function pipeRun(parent, pts, radius, mat, opts = {}) {
  return tubeCurve(parent, pts, radius, mat, { seg: opts.seg || 28, radial: opts.radial || 8, cast: false });
}
function bracket(parent, M, x, y, z, w = .45, h = .12, d = .12) {
  return box(parent, w, h, d, M.steelDark, x, y, z, { cast: false });
}

export function buildStation(scene, T, M) {
  const g = new THREE.Group(); g.name = 'station'; scene.add(g);
  const earth = M.earth;
  // ============================================================
  // solid backing masses
  // ============================================================
  const solid = (w, h, d, x, y, z) => box(g, w, h, d, earth, x, y, z, { cast: false, receive: false });
  // back mass under the street and buildings
  solid(52, 13.5, 12.3, 0, -6.75, -5.35);                    // z -11.5 .. 0.8, y -13.5 .. 0
  // street slab above the covered back half of the ticket hall
  solid(52, .8, 2.4, 0, -.4, 2.0);                            // z 0.8 .. 3.2, y -0.8..0
  // mass under the ticket hall
  solid(42, 9.8, 6.0, 1, -8.6, 3.8);                          // x -20..22, z 0.8..6.8
  solid(11.8, 9.8, .4, -14.1, -8.6, 7.0);                     // left of line-2 alcove
  solid(21.8, 9.8, .4, 11.1, -8.6, 7.0);                      // right of line-2 alcove
  solid(8.4, 4.7, .4, -4, -6.05, 7.0);                        // above line-2 tunnel
  solid(8.4, 2.5, .4, -4, -12.25, 7.0);                       // below line-2 tunnel
  // side masses beside the open ticket hall
  solid(6, 12.7, 6.4, -23, -7.15, 4.0);                       // x -26..-20, z 0.8..7.2, y -13.5..-0.8
  solid(4, 12.7, 6.4, 24, -7.15, 4.0);                        // x 22..26, z 0.8..7.2
  // front-left mass
  solid(11, 9.85, 5.3, -20.5, -8.575, 9.85);                  // x -26..-15, z 7.2..12.5, y -13.5..-3.65
  // right block carved around the running tunnel
  solid(16, .45, 5.3, 18, -3.875, 9.85);                      // top of right block
  solid(16, 9.4, 2.65, 18, -8.8, 11.175);                     // z 9.85..12.5
  solid(16, 9.4, .15, 18, -8.8, 7.275);                       // z 7.2..7.35
  solid(16, 6.4, 2.5, 18, -10.3, 8.6);                        // below tunnel, y -13.5..-7.1
  // platform base
  solid(6.8, 5.1, 5.3, -11.6, -10.95, 9.85);                  // x -15..-8.2 below platform
  solid(9.8, 5.1, 5.3, 5.1, -10.95, 9.85);                    // x 0.2..10
  solid(8.4, 2.5, 5.3, -4, -12.25, 9.85);                     // below line-2 chamber
  // platform slab (front strip) and track sub-slab
  solid(25, 2.0, 2.65, -2.5, -7.4, 11.175);                   // x -15..10, z 9.85..12.5, y -8.4..-6.4
  solid(25, 1.3, 2.5, -2.5, -7.75, 8.6);                      // x -15..10, z 7.35..9.85, y -8.4..-7.1
  // ============================================================
  // exterior & cut faces
  // ============================================================
  const zf = L.Z_FRONT + .012;
  soilFace(g, M, { w: 11, h: 9.85, x: -20.5, y: -8.575, z: zf, repeatX: 1.5 });
  soilFace(g, M, { w: 16, h: 9.85, x: 18, y: -8.575, z: zf, repeatX: 2.1 });
  soilFace(g, M, { w: 6.8, h: 5.1, x: -11.6, y: -10.95, z: zf, repeatX: .95 });
  soilFace(g, M, { w: 9.8, h: 5.1, x: 5.1, y: -10.95, z: zf, repeatX: 1.35 });
  soilFace(g, M, { w: 8.4, h: 2.5, x: -4, y: -12.25, z: zf, repeatX: 1.2 });
  // platform slab front edge
  const slabFrontMat = new THREE.MeshStandardMaterial({ color: 0x646b71, roughness: .86, metalness: .04 });
  plane(g, 25, 2.0, slabFrontMat, -2.5, -7.4, zf + .004);
  box(g, 25, .07, .16, M.steel, -2.5, -6.43, zf + .06, { cast: false });
  box(g, 23.8, .022, .03, M.coolGlow, -2.5, -6.62, zf + .09, { cast: false });
  // outer side walls
  for (const x of [-26.012, 26.012]) {
    const ry = x < 0 ? -Math.PI / 2 : Math.PI / 2;
    soilFace(g, M, { w: 14.7, h: 13.5, x, y: -6.75, z: -4.15, ry, repeatX: 2.0 });
    soilFace(g, M, { w: 4.0, h: 12.7, x, y: -7.15, z: 5.2, ry, repeatX: .55 });
    soilFace(g, M, { w: 5.3, h: 9.85, x, y: -8.575, z: 9.85, ry, repeatX: .72 });
  }
  // back face and underside
  soilFace(g, M, { w: 52, h: 13.5, x: 0, y: -6.75, z: L.Z_BACK - .012, ry: Math.PI, repeatX: 7.0 });
  plane(g, 52, 24, new THREE.MeshStandardMaterial({ color: 0x181617, roughness: .96 }), 0, L.Y_BOTTOM - .012, .5, { rx: Math.PI / 2 });
  // soil terraces left/right of the open pit
  soilTopPlane(g, T, M, 6, 4.0, -23, -.802, 5.2);
  soilTopPlane(g, T, M, 4, 4.0, 24, -.802, 5.2);
  soilTopPlane(g, T, M, 11, 5.3, -20.5, -3.652, 9.85);
  soilTopPlane(g, T, M, 16, 5.3, 18, -3.652, 9.85);
  // cut face of the street slab at z = 3.2
  plane(g, 52, .14, new THREE.MeshStandardMaterial({ color: 0x1b1d21, roughness: .92 }), 0, -.07, 3.212);
  plane(g, 52, .36, new THREE.MeshStandardMaterial({ color: 0x4c4b48, roughness: .95 }), 0, -.32, 3.211);
  plane(g, 52, .3, M.soil(6.5, 1), 0, -.65, 3.21);
  box(g, 52, .04, .22, M.concreteDark, 0, .012, 3.24, { cast: false });
  // edge trims on the three principal terraces
  box(g, 6.25, .12, .12, M.concreteCut, -23, -.8, 3.24, { cast: false });
  box(g, 4.25, .12, .12, M.concreteCut, 24, -.8, 3.24, { cast: false });
  // ============================================================
  // ticket hall interior
  // ============================================================
  const cFloorMat = (rx, rz) => {
    const t = T.terrazzo.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, rz); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: 0xb6bfc5, roughness: .26, metalness: .28, envMapIntensity: 1.15 });
  };
  const floorPieces = [
    [-20, 1.86, 0.8, 7.2], [5.14, 22, 0.8, 7.2], [1.86, 5.14, 0.8, L.PESC_TOP_Z]
  ];
  for (const [x0, x1, z0, z1] of floorPieces) {
    const w = x1 - x0, d = z1 - z0;
    box(g, w, .5, d, M.concreteCut, (x0 + x1) / 2, -3.45, (z0 + z1) / 2, { cast: false });
    plane(g, w, d, cFloorMat(w / 3.6, d / 3.6), (x0 + x1) / 2, L.CONC_FLOOR + .004, (z0 + z1) / 2, { rx: -Math.PI / 2, receive: true });
  }
  // slab edge around escalator well
  box(g, 3.28, .1, .12, M.steel, 3.5, -3.24, 6.0, { cast: false });
  box(g, .12, .1, 1.2, M.steel, 1.86, -3.24, 6.6, { cast: false });
  box(g, .12, .1, 1.2, M.steel, 5.14, -3.24, 6.6, { cast: false });
  box(g, 3.0, .03, .05, M.coolGlow, 3.5, -3.67, 7.17, { cast: false });
  // concourse back wall (under street)
  const backTile = () => {
    const t = T.tileWhite.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(17, 1.5); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: 0xcbd7de, roughness: .3, metalness: .12, envMapIntensity: .85 });
  };
  plane(g, 42, 2.4, backTile(), 1, -2.0, L.CONC_Z0 + .006, { receive: true });
  box(g, 42, .12, .08, M.steelDark, 1, -1.0, L.CONC_Z0 + .06, { cast: false });
  box(g, 41.4, .035, .05, M.coolWhite, 1, -.93, L.CONC_Z0 + .08, { cast: false });
  // covered ceiling
  plane(g, 42, 2.4, new THREE.MeshStandardMaterial({ color: 0x8a9096, roughness: .88, metalness: .02 }), 1, -.805, 2.0, { rx: Math.PI / 2, receive: true });
  for (let x = -18; x <= 20; x += 3.1) {
    box(g, 1.8, .035, .12, M.coolWhite, x, -.83, 2.2, { cast: false });
  }
  // side walls of open ticket hall
  for (const [x, ry] of [[-19.99, Math.PI / 2], [21.99, -Math.PI / 2]]) {
    const t = T.tileTeal.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.6, 1.05); t.needsUpdate = true;
    const mat = new THREE.MeshStandardMaterial({ map: t, color: 0xbacfd1, roughness: .3, metalness: .1, envMapIntensity: .85 });
    plane(g, 6.4, 2.4, mat, x, -2.0, 4.0, { ry, receive: true });
    box(g, .06, .1, 6.4, M.steelDark, x + (ry > 0 ? .04 : -.04), -3.12, 4.0, { cast: false });
    box(g, .06, .05, 6.1, M.cyanGlow, x + (ry > 0 ? .08 : -.08), -1.02, 4.0, { cast: false });
  }
  // structural bands on back wall
  for (const [y, c] of [[-2.72, 0x1c4d60], [-1.55, 0x1c4d60]]) {
    box(g, 42, .1, .06, new THREE.MeshStandardMaterial({ color: c, roughness: .5, metalness: .2 }), 1, y, L.CONC_Z0 + .08, { cast: false });
  }
  // entry landing (floating over the hall)
  box(g, 2.5, .28, 4.0, M.concreteCut, 17.45, -.04, 5.2, { cast: true });
  plane(g, 2.5, 4.0, (() => { const m = M.soilTop.clone(); m.map = T.pavers.clone(); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(1.2, 2); m.map.needsUpdate = true; m.color.set(0x8d939a); m.roughness = .8; return m; })(), 17.45, .104, 5.2, { rx: -Math.PI / 2, receive: true });
  box(g, 2.5, .08, .1, M.steel, 17.45, .09, 3.23, { cast: false });
  box(g, .1, .08, 4.0, M.steel, 18.71, .09, 5.2, { cast: false });
  cylinderSupport(g, M, 18.55, 3.55, -.2, -.2, -3.2);
  cylinderSupport(g, M, 18.55, 6.85, -.2, -.2, -3.2);
  cylinderSupport(g, M, 16.6, 3.55, -.2, -.2, -3.2);
  // ============================================================
  // platform hall, walls & floor
  // ============================================================
  const pFasciaMat = new THREE.MeshStandardMaterial({ color: 0x2e3439, roughness: .7, metalness: .25 });
  // back wall split around the downward escalator well
  const pBackMat = (rx, ry) => { const t = T.tilePlatform.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, color: 0xb6c4cc, roughness: .28, metalness: .12, envMapIntensity: 1 }); };
  for (const [x0, x1] of [[-15, 1.86], [5.14, 10]]) {
    plane(g, x1 - x0, 2.75, pBackMat((x1 - x0) / 4.2, 1.15), (x0 + x1) / 2, -5.025, L.PLAT_Z0 + .006, { receive: true });
    box(g, x1 - x0, .1, .12, M.steelDark, (x0 + x1) / 2, -3.68, L.PLAT_Z0 + .06, { cast: false });
    box(g, x1 - x0, .05, .07, M.steel, (x0 + x1) / 2, -6.32, L.PLAT_Z0 + .07, { cast: false });
  }
  // wall edge vertical trims either side of the escalator opening
  for (const x of [1.82, 5.18]) box(g, .12, 2.75, .16, M.steelDark, x, -5.025, L.PLAT_Z0 + .06, { cast: false });
  // platform floor
  const pFloorMat = (rx, rz) => { const t = T.platformFloor.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, rz); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, color: 0x9fa7ae, roughness: .3, metalness: .23, envMapIntensity: 1.05 }); };
  plane(g, 25, 2.62, pFloorMat(9, 1), -2.5, L.PLAT_FLOOR + .004, 11.19, { rx: -Math.PI / 2, receive: true });
  // tactile strip and platform edge
  plane(g, 25, .38, (() => { const t = T.tactile.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(38, .6); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, color: 0xe8c268, roughness: .55, metalness: .05 }); })(), -2.5, L.PLAT_FLOOR + .014, 10.22, { rx: -Math.PI / 2, receive: true });
  box(g, 25, .08, .14, M.concreteDark, -2.5, L.PLAT_FLOOR + .008, L.PLAT_EDGE_Z - .02, { cast: false });
  box(g, 25, .02, .06, M.yellow, -2.5, L.PLAT_FLOOR + .02, L.PLAT_EDGE_Z - .1, { cast: false });
  // yellow safety line on platform side
  box(g, 24.8, .015, .045, M.yellow, -2.5, L.PLAT_FLOOR + .006, 10.55, { cast: false });
  // platform slab fascia + cool edge line
  box(g, 25, .06, .1, M.concreteCut, -2.5, L.PLAT_FLOOR - .02, L.Z_FRONT - .03, { cast: false });
  box(g, 24.4, .018, .025, M.coolGlow, -2.5, -7.25, L.Z_FRONT + .02, { cast: false });
  // right wall of platform hall, with running-tunnel portal. Soil faces form the wall around the opening.
  for (const x of [10.01]) {
    const ry = -Math.PI / 2; // faces -X
    soilFace(g, M, { w: 2.65, h: 9.85, x, y: -8.575, z: 11.175, ry, repeatX: .5 });
    soilFace(g, M, { w: .15, h: 9.85, x, y: -8.575, z: 7.275, ry, repeatX: .05 });
    soilFace(g, M, { w: 2.5, h: 6.4, x, y: -10.3, z: 8.6, ry, repeatX: .45 });
    soilFace(g, M, { w: 2.5, h: .45, x, y: -3.875, z: 8.6, ry, repeatX: .45 });
  }
  // left wall of platform hall
  soilFace(g, M, { w: 5.3, h: 9.85, x: -14.99, y: -8.575, z: 9.85, ry: Math.PI / 2, repeatX: 1.0 });
  // ============================================================
  // tunnel & track
  // ============================================================
  buildTunnel(g, M, T);
  buildTrack(g, M, -15, L.TUNNEL_X1);
  // ============================================================
  // Line 2 chamber
  // ============================================================
  buildLine2Chamber(g, M, T);
  // ============================================================
  // pipes, cables and services on the cut faces
  // ============================================================
  addServices(g, M);
  addTerraceServices(g, M, T);
  // ============================================================
  // base frame
  // ============================================================
  box(g, 53.2, .35, .35, M.steelBlack, 0, -13.58, 12.72, { cast: false });
  box(g, 53.2, .35, .35, M.steelBlack, 0, -13.58, -11.72, { cast: false });
  box(g, .35, .35, 24.8, M.steelBlack, -26.42, -13.58, .5, { cast: false });
  box(g, .35, .35, 24.8, M.steelBlack, 26.42, -13.58, .5, { cast: false });
  box(g, 52.4, .03, .035, M.cyanGlow, 0, -13.77, 12.91, { cast: false });
  box(g, 52.4, .03, .035, M.cyanGlow, 0, -13.77, -11.91, { cast: false });
  box(g, .035, .03, 24.6, M.cyanGlow, -26.61, -13.77, .5, { cast: false });
  box(g, .035, .03, 24.6, M.cyanGlow, 26.61, -13.77, .5, { cast: false });
  return { group: g };
}

function cylinderSupport(parent, M, x, z, y0, y1, y2) {
  const yTop = -.18, yBot = -3.2;
  const h = yTop - yBot;
  box(parent, .16, h, .16, M.steelDark, x, (yTop + yBot) / 2, z, { cast: false });
  box(parent, .34, .16, .34, M.concreteCut, x, yBot + .05, z, { cast: false });
}

function buildTunnel(g, M, T) {
  const x0 = L.TUNNEL_X0, x1 = L.TUNNEL_X1, z0 = L.TRACK_Z0, z1 = L.TRACK_Z1;
  const yb = L.TRACK_BED, yc = L.TUNNEL_CEIL;
  const wallMat = M.concreteDark;
  const tun = new THREE.Group(); tun.name = 'tunnel'; g.add(tun);
  // walls, ceiling, floor
  plane(tun, x1 - x0, yc - yb, wallMat, (x0 + x1) / 2, (yc + yb) / 2, z0 - .004, { receive: true });
  plane(tun, x1 - x0, yc - yb, wallMat.clone(), (x0 + x1) / 2, (yc + yb) / 2, z1 + .004, { ry: Math.PI, receive: true });
  plane(tun, x1 - x0, z1 - z0, wallMat.clone(), (x0 + x1) / 2, yc - .01, (z0 + z1) / 2, { rx: Math.PI / 2, receive: true });
  plane(tun, x1 - x0, z1 - z0, new THREE.MeshStandardMaterial({ color: 0x2e3237, roughness: .92 }), (x0 + x1) / 2, yb + .002, (z0 + z1) / 2, { rx: -Math.PI / 2, receive: true });
  plane(tun, z1 - z0, yc - yb, new THREE.MeshStandardMaterial({ color: 0x050607, roughness: .9 }), L.TUNNEL_END_X, (yc + yb) / 2, (z0 + z1) / 2, { ry: -Math.PI / 2 });
  // portal frame at x = 10
  const ringMat = M.concreteCut;
  box(tun, .42, .35, 3.3, ringMat, x0 + .05, yc + .1, 8.6, { cast: false });
  box(tun, .42, .35, 3.3, ringMat, x0 + .05, yb + .1, 8.6, { cast: false });
  box(tun, .42, yc - yb, .32, ringMat, x0 + .05, (yc + yb) / 2, z0 - .1, { cast: false });
  box(tun, .42, yc - yb, .32, ringMat, x0 + .05, (yc + yb) / 2, z1 + .1, { cast: false });
  // ribs and small lights down the tunnel
  for (let x = x0 + 1.8; x < x1 - .3; x += 1.9) {
    box(tun, .18, .2, z1 - z0, M.concreteDark, x, yc - .1, 8.6, { cast: false });
    box(tun, .18, yc - yb, .18, M.concreteDark, x, (yc + yb) / 2, z0 + .1, { cast: false });
    box(tun, .18, yc - yb, .18, M.concreteDark, x, (yc + yb) / 2, z1 - .1, { cast: false });
  }
  for (let x = x0 + 2.6; x < x1 - 1; x += 3.8) {
    box(tun, .9, .045, .12, M.amberGlow, x, yc - .22, 8.6, { cast: false });
  }
  // cable trays along tunnel walls
  box(tun, x1 - x0, .05, .14, M.cableBlack, (x0 + x1) / 2, yb + 2.5, z0 + .12, { cast: false });
  box(tun, x1 - x0, .05, .14, M.cableBlack, (x0 + x1) / 2, yb + 2.65, z0 + .14, { cast: false });
  // red/amber signal above portal (static amber = route clear when train is out, toggled by props in future)
  const sig = new THREE.Mesh(new THREE.SphereGeometry(.085, 12, 8), new THREE.MeshStandardMaterial({ color: 0x100000, emissive: 0xff3b2b, emissiveIntensity: 2.4, roughness: .4 }));
  sig.position.set(x0 + .27, yc + .35, 7.6); tun.add(sig);
  box(tun, .16, .32, .5, M.steelBlack, x0 + .22, yc + .35, 7.6, { cast: false });
}

function buildTrack(g, M, x0, x1) {
  const len = x1 - x0, cx = (x0 + x1) / 2;
  const zc = L.TRACK_C;
  const bedMat = new THREE.MeshStandardMaterial({ color: 0x3b3e43, roughness: .95 });
  plane(g, len, L.TRACK_Z1 - L.TRACK_Z0, bedMat, cx, L.TRACK_BED + .003, 8.6, { rx: -Math.PI / 2, receive: true });
  // rails
  for (const dz of [-.72, .72]) {
    box(g, len, .1, .08, M.steelDark, cx, L.TRACK_BED + .16, zc + dz, { cast: false });
    box(g, len, .035, .12, M.steel, cx, L.TRACK_BED + .225, zc + dz, { cast: false });
  }
  // sleepers
  const count = Math.floor(len / .7);
  const geo = new THREE.BoxGeometry(.22, .07, 2.2);
  const mat = new THREE.MeshStandardMaterial({ color: 0x35322e, roughness: .93 });
  const inst = new THREE.InstancedMesh(geo, mat, count); inst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    dummy.position.set(x0 + .4 + i * .7, L.TRACK_BED + .05, zc); dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix);
  }
  g.add(inst);
  // third rail
  box(g, len, .1, .09, M.steelDark, cx, L.TRACK_BED + .3, zc + 1.02, { cast: false });
  box(g, len, .02, .025, M.amberGlow, cx, L.TRACK_BED + .37, zc + 1.07, { cast: false });
}

function buildLine2Chamber(g, M, T) {
  const { L2_X0: x0, L2_X1: x1, L2_Z0: z0, L2_Z1: z1, L2_CEIL: yc, L2_PLATFORM: yp, L2_TRACK_BED: yt } = L;
  const grp = new THREE.Group(); grp.name = 'line2'; g.add(grp);
  const width = x1 - x0, depth = z1 - z0, cxm = (x0 + x1) / 2;
  // floor (platform + trough) and walls
  plane(grp, .5, depth, new THREE.MeshStandardMaterial({ color: 0x3d3f55, roughness: .55, metalness: .2 }), x0 + .25, yc - .015, (z0 + z1) / 2, { rx: Math.PI / 2, receive: true });
  // side walls
  const wallMat = (() => { const t = T.tileTeal.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.6, 1.2); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, color: 0x8fa6c4, roughness: .32, metalness: .14, envMapIntensity: .8 }); })();
  plane(grp, depth, yc - yp, wallMat, x0 + .005, (yc + yp) / 2, (z0 + z1) / 2, { ry: Math.PI / 2, receive: true });
  plane(grp, depth, yc - yp, wallMat.clone(), x1 - .005, (yc + yp) / 2, (z0 + z1) / 2, { ry: -Math.PI / 2, receive: true });
  // back wall facing the viewer, with dark portal around track
  const backMat = new THREE.MeshStandardMaterial({ color: 0x2a2e3c, roughness: .8, metalness: .08 });
  plane(grp, L.L2_PLATFORM_X1 - x0, yc - yp, backMat, (x0 + L.L2_PLATFORM_X1) / 2, (yc + yp) / 2, z0 + .006, { receive: true });
  plane(grp, x1 - L.L2_PLATFORM_X1, yc - yp, new THREE.MeshStandardMaterial({ color: 0x020203, roughness: 1 }), (L.L2_PLATFORM_X1 + x1) / 2, (yc + yp) / 2, z0 + .01, { receive: false });
  // portal frame
  const frame = M.concreteCut;
  box(grp, .22, yc - yp, .28, frame, L.L2_PLATFORM_X1, (yc + yp) / 2, z0 + .08, { cast: false });
  box(grp, x1 - L.L2_PLATFORM_X1 + .2, .2, .28, frame, (L.L2_PLATFORM_X1 + x1) / 2, yc - .1, z0 + .08, { cast: false });
  box(grp, x1 - L.L2_PLATFORM_X1 + .2, .42, .3, frame, (L.L2_PLATFORM_X1 + x1) / 2, yc + .22, z0 + .05, { cast: false });
  // ceiling LED strips
  for (const z of [z0 + 1.1, z0 + 3.3, z0 + 5.1]) box(grp, width - .7, .03, .07, M.purpleGlow, cxm, yc - .035, z, { cast: false });
  // line-2 platform edge + tactile strip
  const platW = L.L2_PLATFORM_X1 - x0;
  plane(grp, platW, depth, new THREE.MeshStandardMaterial({ color: 0x7f88bd, roughness: .3, metalness: .2, emissive: 0x1f123c, emissiveIntensity: .6 }), x0 + platW / 2, yp + .008, (z0 + z1) / 2, { rx: -Math.PI / 2, receive: true });
  box(grp, .06, .02, depth - .6, M.purpleGlow, L.L2_PLATFORM_X1 - .06, yp + .02, (z0 + z1) / 2 + .1, { cast: false });
  // track in chamber
  plane(grp, x1 - L.L2_PLATFORM_X1, depth - .2, new THREE.MeshStandardMaterial({ color: 0x12151b, roughness: .95 }), (L.L2_PLATFORM_X1 + x1) / 2, yt + .01, (z0 + z1) / 2, { rx: -Math.PI / 2, receive: true });
  for (const dx of [-.7, .7]) {
    box(grp, .08, .1, depth - .2, M.steelDark, L.L2_TRAIN_X + dx, yt + .15, (z0 + z1) / 2, { cast: false });
    box(grp, .12, .04, depth - .2, M.steel, L.L2_TRAIN_X + dx, yt + .22, (z0 + z1) / 2, { cast: false });
  }
  // chamber ceiling
  plane(grp, width, depth, new THREE.MeshStandardMaterial({ color: 0x20232e, roughness: .9 }), cxm, yc - .02, (z0 + z1) / 2, { rx: Math.PI / 2, receive: true });
  // portal glow
  box(grp, 2.3, .035, .04, M.purpleGlow, L.L2_TRAIN_X, yc - .3, z0 + .22, { cast: false });
  // tiled platform wall line
  box(grp, .08, .08, depth - .4, M.purpleGlow, x0 + .08, yp + 1.95, (z0 + z1) / 2, { cast: false });
}

function addServices(g, M) {
  const zf = L.Z_FRONT + .055;
  // --- front-left cut face ---
  pipeRun(g, [[-24.7, -13.3, zf], [-24.7, -10.8, zf], [-24.7, -8.4, zf], [-24.7, -4.1, zf]], .085, M.steelDark, { radial: 10 });
  for (const y of [-12.3, -9.7, -6.6, -4.5]) bracket(g, M, -24.7, y, zf - .01, .46, .1, .2);
  pipeRun(g, [[-25.7, -6.4, zf], [-22.4, -6.4, zf], [-19.4, -6.4, zf], [-15.4, -6.4, zf]], .055, M.metalCopper, { radial: 8 });
  pipeRun(g, [[-25.7, -8.95, zf], [-22.2, -8.95, zf], [-21.4, -9.6, zf], [-21.4, -11.8, zf]], .07, M.paintOrange, { radial: 9 });
  pipeRun(g, [[-19.8, -11.3, zf], [-18.2, -11.3, zf], [-17.2, -10.6, zf], [-17.2, -7.4, zf]], .045, M.pipeBlue, { radial: 8 });
  // black cable bundle sagging across the cut
  for (let k = 0; k < 3; k++) {
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([-25.6 + t * 10.5, -5.15 - k * .12 - Math.sin(Math.PI * t) * (0.55 + k * .1), zf - .015 - k * .015]); }
    pipeRun(g, pts, .03, M.cableBlack, { seg: 32, radial: 6 });
  }
  for (const x of [-23.3, -20.8, -17.5]) bracket(g, M, x, -5.38, zf + .08, .16, .54, .22);
  // small junction box
  box(g, .58, .8, .22, M.steelDark, -22.8, -10.72, zf + .12, { cast: false });
  box(g, .34, .16, .02, M.amberGlow, -22.8, -10.55, zf + .24, { cast: false });
  // --- front-right cut face ---
  pipeRun(g, [[10.4, -9.9, zf], [15.2, -9.9, zf], [18.0, -9.2, zf], [21.4, -9.2, zf], [24.7, -9.2, zf], [24.7, -4.3, zf]], .06, M.pipeBlue, { radial: 9 });
  pipeRun(g, [[23.2, -13.3, zf], [23.2, -11.8, zf], [23.2, -7.8, zf], [23.2, -4.2, zf]], .075, M.steelDark, { radial: 10 });
  for (const y of [-12.6, -8.6, -5.1]) bracket(g, M, 23.2, y, zf - .01, .48, .1, .2);
  pipeRun(g, [[11.1, -6.3, zf], [14.2, -6.3, zf], [16.5, -6.8, zf], [21.8, -6.8, zf], [25.6, -6.8, zf]], .045, M.metalCopper, { radial: 8 });
  for (let k = 0; k < 3; k++) {
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([10.5 + t * 15, -5.1 - k * .11 - Math.sin(Math.PI * t) * (.45 + k * .08), zf - .015 - k * .015]); }
    pipeRun(g, pts, .028, M.cableBlack, { seg: 32, radial: 6 });
  }
  for (const x of [13.2, 18.2, 23.0]) bracket(g, M, x, -5.34, zf + .08, .16, .5, .22);
  // recessed brick culvert / drain at the bottom right
  box(g, 2.9, 1.55, .18, M.soilSide(1, 1, 0x9f9488), 13.4, -12.55, zf + .05, { cast: false });
  box(g, 2.2, 1.05, .16, new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 1 }), 13.4, -12.6, zf + .13, { cast: false });
  for (let i = 0; i < 5; i++) box(g, .07, 1.05, .05, M.steelDark, 12.5 + i * .45, -12.6, zf + .23, { cast: false });
  // --- under the line-2 chamber ---
  pipeRun(g, [[-15.2, -12.15, zf], [-10.8, -12.15, zf], [-6.6, -12.35, zf], [-1.5, -12.35, zf], [5.6, -12.2, zf], [10.2, -12.2, zf]], .075, M.paintOrange, { radial: 9 });
  for (let k = 0; k < 3; k++) {
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([-15.3 + t * 25.2, -12.95 - k * .11 - Math.sin(Math.PI * t) * .14, zf - .01 - k * .015]); }
    pipeRun(g, pts, .028, M.cableBlack, { seg: 36, radial: 6 });
  }
  // --- left outer side x = -26 ---
  const xL = L.X0 - .055;
  const sidePts = (pts) => pts.map(([y, z]) => [xL, y, z]);
  pipeRun(g, sidePts([[-7.6, -11.2], [-7.6, -2.0], [-7.6, 3.4], [-7.6, 7.0], [-7.6, 11.8]]), .075, M.steelDark, { radial: 9 });
  for (const z of [-8.2, -1.2, 5.3, 10.6]) bracket(g, M, xL - .02, -7.6, z, .2, .48, .1);
  pipeRun(g, sidePts([[-5.25, -11.0], [-5.25, -3.2], [-5.25, 2.8], [-5.6, 7.4], [-5.6, 12.1]]), .05, M.metalCopper, { radial: 8 });
  pipeRun(g, sidePts([[-10.7, -3.5], [-10.7, 1.2], [-10.7, 5.4], [-10.7, 8.8], [-10.2, 12.0]]), .065, M.pipeGreen, { radial: 8 });
  // vertical service stack and cables
  pipeRun(g, [[xL - .015, -13.2, 1.8], [xL - .015, -8.0, 1.8], [xL - .015, -1.5, 1.8]], .055, M.steel, { radial: 8 });
  for (let k = 0; k < 3; k++) {
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([xL - .03 - k * .015, -5.7 - k * .1 - Math.sin(Math.PI * t) * (.4 + k * .08), -10.9 + t * 13.6]); }
    pipeRun(g, pts, .027, M.cableBlack, { seg: 30, radial: 6 });
  }
  // --- right outer side x = +26 ---
  const xR = L.X1 + .055;
  const sideR = (pts) => pts.map(([y, z]) => [xR, y, z]);
  pipeRun(g, sideR([[-8.7, -11.0], [-8.7, -4.0], [-8.7, 1.4], [-8.7, 8.5], [-8.7, 12.0]]), .085, M.steelDark, { radial: 9 });
  for (const z of [-7.8, -2.4, 4.8, 10.7]) bracket(g, M, xR + .02, -8.7, z, .2, .48, .1);
  pipeRun(g, sideR([[-6.1, -10.6], [-6.1, -2.2], [-6.1, 4.6], [-6.1, 11.6]]), .05, M.metalCopper, { radial: 8 });
  pipeRun(g, [[xR + .01, -13.2, 5.15], [xR + .01, -7.6, 5.15], [xR + .01, -1.2, 5.15]], .06, M.pipeBlue, { radial: 8 });
  for (let k = 0; k < 4; k++) {
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([xR + .03 + k * .015, -5.25 - k * .11 - Math.sin(Math.PI * t) * (.5 + k * .07), -9.8 + t * 15.4]); }
    pipeRun(g, pts, .026, M.cableBlack, { seg: 30, radial: 6 });
  }
  // --- pipes on the left terrace top and right terrace top ---
  for (const [yy, xs, xe, zz] of [[-3.62, 10.6, 25.2, 11.0], [-3.62, 10.6, 25.2, 11.35], [-.77, -25.5, -20.5, 5.8], [-.77, -25.5, -20.5, 6.2]]) {
    pipeRun(g, [[xs, yy + .06, zz], [xe, yy + .06, zz]], .055, M.steelDark, { radial: 8 });
  }
  // service pipes by the tunnel portal
  pipeRun(g, [[10.25, -9.8, 10.8], [10.25, -6.2, 10.8], [10.25, -3.9, 10.8]], .06, M.pipeOrange || M.paintOrange, { radial: 8 });
}


function addTerraceServices(g, M, T) {
  const topR = -3.65, topL = -3.65, mid = -.8;
  // ---- right terrace: mechanical yard above the running tunnel ----
  box(g, 15.95, .14, .26, M.concreteCut, 18, topR + .07, 12.37, { cast: false });
  box(g, .26, .14, 5.28, M.concreteCut, 10.14, topR + .07, 9.86, { cast: false });
  // two HVAC skids
  for (const [x, z, w, d] of [[14.3, 10.75, 2.1, 1.35], [17.5, 8.55, 1.75, 1.2]]) {
    box(g, w, .78, d, M.steelDark, x, topR + .42, z, { cast: true });
    box(g, w * .86, .06, d * .8, M.concreteDark, x, topR + .84, z, { cast: false });
    for (let i = 0; i < 2; i++) cyl(g, .23, .23, .03, M.black, x - w * .22 + i * w * .44, topR + .88, z, { seg: 18, cast: false });
    for (let k = 0; k < 4; k++) box(g, w * .86, .025, .045, M.black, x, topR + .25 + k * .11, z + d * .5 + .01, { cast: false });
  }
  // ducting between the units and the tunnel wall
  pipeRun(g, [[14.3, topR + .88, 10.75], [14.3, topR + 1.15, 11.65], [18.2, topR + 1.15, 11.65], [18.2, topR + .9, 12.3]], .15, M.steelDark, { radial: 10 });
  for (const x of [15.1, 17.3]) box(g, .16, .18, .62, M.steelDark, x, topR + 1.15, 11.65, { cast: false });
  // exhaust stack
  cyl(g, .28, .34, 2.55, M.steelDark, 24.1, topR + 1.28, 8.2, { seg: 16, cast: true });
  cyl(g, .42, .39, .18, M.steel, 24.1, topR + 2.62, 8.2, { seg: 16, cast: true });
  cyl(g, .31, .31, .12, M.black, 24.1, topR + 2.75, 8.2, { seg: 16, cast: false });
  box(g, .05, .04, .6, M.steelDark, 24.1, topR + .3, 8.55, { cast: false });
  sphere(g, .055, M.amberGlow, 24.1, topR + 2.94, 8.2, { ws: 8, hs: 6, cast: false });
  // electrical cabinet
  box(g, 1.25, 1.5, .7, M.steelDark, 21.4, topR + .78, 11.85, { cast: true });
  box(g, 1.05, .3, .03, M.steelBlack, 21.4, topR + 1.25, 12.22, { cast: false });
  box(g, .72, .06, .02, M.amberGlow, 21.4, topR + 1.25, 12.24, { cast: false });
  box(g, .06, .32, .04, M.steel, 20.9, topR + .82, 12.23, { cast: false });
  // small service ladder down the cut face
  const lz = L.Z_FRONT + .10, lx = 19.65;
  for (const dx of [-.28, .28]) box(g, .055, 5.6, .06, M.steelDark, lx + dx, -6.4, lz, { cast: false });
  for (let i = 0; i < 17; i++) box(g, .56, .045, .05, M.steelDark, lx, -9.1 + i * .32, lz, { cast: false });
  // low parapet on the outer right side of the yard
  box(g, .18, .5, 5.0, M.concreteDark, 25.82, topR + .25, 9.85, { cast: false });
  // a warm work light over the yard
  box(g, .12, .12, .4, M.steelDark, 25.3, topR + 2.1, 12.25, { cast: false });
  box(g, .18, .06, .22, M.warmStrong, 25.3, topR + 2.02, 12.38, { cast: false });

  // ---- left terrace: small services hut ----
  const hutW = 2.7, hutD = 2.1, hutH = 2.15, hx = -23.3, hz = 9.9;
  const hutMat = (() => { const t = T.brickDark.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 1.5); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, color: 0x9a8d80, roughness: .9, metalness: .02, envMapIntensity: .4 }); })();
  box(g, hutW, hutH, hutD, hutMat, hx, topL + hutH / 2, hz, { cast: true });
  box(g, hutW + .26, .16, hutD + .26, M.concreteCut, hx, topL + hutH + .08, hz, { cast: true });
  box(g, .72, 1.72, .06, M.steelDark, hx + .5, topL + .86, hz + hutD / 2 + .03, { cast: false });
  box(g, .08, .08, .08, M.amberGlow, hx + .1, topL + 1.62, hz + hutD / 2 + .08, { cast: false });
  box(g, 1.14, .12, .08, M.steel, hx + .5, topL + 1.83, hz + hutD / 2 + .07, { cast: false });
  // vents, condenser, pipe run
  box(g, 1.7, .75, 1.15, M.steelDark, -18.4, topL + .4, 8.25, { cast: true });
  box(g, 1.4, .06, .9, M.concreteDark, -18.4, topL + .82, 8.25, { cast: false });
  cyl(g, .2, .2, .03, M.black, -18.9, topL + .85, 8.25, { seg: 16, cast: false });
  cyl(g, .2, .2, .03, M.black, -17.9, topL + .85, 8.25, { seg: 16, cast: false });
  cyl(g, .22, .27, 2.2, M.steelDark, -16.1, topL + 1.1, 11.65, { seg: 14, cast: true });
  cyl(g, .34, .32, .14, M.steel, -16.1, topL + 2.27, 11.65, { seg: 14, cast: true });
  pipeRun(g, [[-22.0, topL + .18, 11.7], [-19.4, topL + .18, 11.7], [-16.2, topL + .18, 11.7], [-16.2, topL + .25, 11.65]], .095, M.metalCopper, { radial: 9 });
  pipeRun(g, [[-25.4, topL + .8, 10.9], [-23.3, topL + .8, 10.95], [-22.1, topL + .8, 11.2], [-18.2, topL + .8, 11.2]], .07, M.pipeBlue, { radial: 8 });
  // ladder on the left yard cut face
  for (const dx of [-.26, .26]) box(g, .05, 5.4, .06, M.steelDark, -25.1 + dx, -6.4, L.Z_FRONT + .1, { cast: false });
  for (let i = 0; i < 16; i++) box(g, .52, .04, .05, M.steelDark, -25.1, -9.05 + i * .32, L.Z_FRONT + .1, { cast: false });
  // warm lamp near the hut
  box(g, .1, .32, .1, M.warmStrong, -21.6, topL + 1.75, 11.9, { cast: false });
  box(g, .32, .06, .32, M.steelDark, -21.6, topL + 1.94, 11.9, { cast: false });

  // ---- small flat roofs flanking the ticket hall ----
  box(g, 1.5, .65, 1.0, M.steelDark, 24.0, mid + .35, 5.0, { cast: true });
  box(g, 1.2, .05, .8, M.concreteDark, 24.0, mid + .7, 5.0, { cast: false });
  cyl(g, .28, .28, 1.5, M.steelDark, -23.8, mid + .75, 6.1, { seg: 14, cast: true });
  cyl(g, .42, .4, .14, M.steel, -23.8, mid + 1.52, 6.1, { seg: 14, cast: true });
  pipeRun(g, [[-25.4, mid + .2, 4.2], [-22.4, mid + .2, 4.2], [-20.4, mid + .2, 4.2]], .08, M.metalCopper, { radial: 8 });
  // concrete cap strips at the mid terraces
  box(g, 5.9, .12, .24, M.concreteCut, -23, mid + .06, 7.1, { cast: false });
  box(g, 3.9, .12, .24, M.concreteCut, 24, mid + .06, 7.1, { cast: false });
}

import * as THREE from 'three';
import { L } from './layout.js';
import { addBox, addCyl, addPlane, addSphere, addGlow, soilFace, emissivePanel, addCapsule } from './util3d.js';
import { rng } from './tex-core.js';
import { makeSignBoard } from './tex-city.js';

function cloneTex(tex, rx, ry, ox = 0, oy = 0, rot = 0) {
  const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry); t.offset.set(ox, oy); if (rot) t.rotation = rot; t.needsUpdate = true; return t;
}
function texMat(tex, rx, ry, { color = 0xffffff, rough = .6, metal = .05, emissive = 0x000000, emissiveIntensity = 1, ox = 0, oy = 0, rot = 0 } = {}) {
  return new THREE.MeshStandardMaterial({ map: cloneTex(tex, rx, ry, ox, oy, rot), color, roughness: rough, metalness: metal, emissive, emissiveIntensity });
}

function glassRailX(parent, M, x0, x1, z, baseY, h = 1.06, opts = {}) {
  const len = x1 - x0, cx = (x0 + x1) / 2;
  addBox(parent, len, h - .1, .028, M.glass, cx, baseY + (h - .1) / 2, z, { cast: false, receive: false });
  addBox(parent, len, .055, .07, M.steel, cx, baseY + h, z, { cast: false });
  addBox(parent, len, .06, .05, M.steelDark, cx, baseY + .03, z, { cast: false });
  const n = Math.max(1, Math.round(len / (opts.step || 2.1)));
  for (let i = 0; i <= n; i++) addBox(parent, .055, h, .055, M.steel, x0 + (len * i) / n, baseY + h / 2, z, { cast: false });
}
function glassRailZ(parent, M, z0, z1, x, baseY, h = 1.06, opts = {}) {
  const len = z1 - z0, cz = (z0 + z1) / 2;
  addBox(parent, .028, h - .1, len, M.glass, x, baseY + (h - .1) / 2, cz, { cast: false, receive: false });
  addBox(parent, .07, .055, len, M.steel, x, baseY + h, cz, { cast: false });
  addBox(parent, .05, .06, len, M.steelDark, x, baseY + .03, cz, { cast: false });
  const n = Math.max(1, Math.round(len / (opts.step || 2.1)));
  for (let i = 0; i <= n; i++) addBox(parent, .055, h, .055, M.steel, x, baseY + h / 2, z0 + (len * i) / n, { cast: false });
}

function archOutline(shape, cx, baseY, halfW, legH, rise) {
  shape.moveTo(cx - halfW, baseY); shape.lineTo(cx - halfW, baseY + legH);
  shape.absellipse(cx, baseY + legH, halfW, rise, Math.PI, 0, true, 0);
  shape.lineTo(cx + halfW, baseY); shape.closePath();
}
function archRingMesh(innerHalf, innerLeg, innerRise, thick, depth, mat) {
  const s = new THREE.Shape();
  archOutline(s, 0, 0, innerHalf + thick, innerLeg, innerRise + thick * .78);
  const hole = new THREE.Path(); archOutline(hole, 0, 0, innerHalf, innerLeg, innerRise);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 20 });
  return new THREE.Mesh(g, mat);
}
function archInfill(innerHalf, innerLeg, innerRise, spanHalf, totalH, mat) {
  const s = new THREE.Shape();
  s.moveTo(-spanHalf, 0); s.lineTo(-spanHalf, totalH); s.lineTo(spanHalf, totalH); s.lineTo(spanHalf, 0); s.closePath();
  const hole = new THREE.Path(); archOutline(hole, 0, 0, innerHalf, innerLeg, innerRise); s.holes.push(hole);
  return new THREE.Mesh(new THREE.ShapeGeometry(s, 24), mat);
}

export function buildStationShell(scene, T, M) {
  const g = new THREE.Group(); g.name = 'stationShell'; scene.add(g);
  const earthFill = new THREE.MeshStandardMaterial({ color: 0x231d1a, roughness: 1 });
  // ----- solid backing volumes (prevent see-through gaps) -----
  addBox(g, 50, 14, 14.9, earthFill, 0, -7, -3.55, { cast: false });
  addBox(g, 4, 14.14, 8.3, earthFill, -23, -6.93, 8.05, { cast: false });
  // right column, carved around the running tunnel (x[21,25.4], z[7.3,9.7], y[-7.1,-3.95])
  addBox(g, 4, 14.14, 3.4, earthFill, 23, -6.93, 5.6, { cast: false });
  addBox(g, 4, 14.14, 2.5, earthFill, 23, -6.93, 10.95, { cast: false });
  addBox(g, 4, 6.9, 2.4, earthFill, 23, -10.55, 8.5, { cast: false });
  addBox(g, 4, 4.09, 2.4, earthFill, 23, -1.905, 8.5, { cast: false });
  // earth terrace block, carved around the tunnel
  addBox(g, 10, 10.25, 2.5, earthFill, 16, -8.875, 10.95, { cast: false });
  addBox(g, 10, 6.9, 2.4, earthFill, 16, -10.55, 8.5, { cast: false });
  addBox(g, 10, .2, 2.4, earthFill, 16, -3.85, 8.5, { cast: false });

  // ----- outer soil faces -----
  const zf = L.Z_FRONT + .012;
  soilFace(g, { x: -23, y: 0, z: zf, w: 4, h: 14.14, tex: T.soilFront, yBottom: L.Y_BOTTOM, yTop: .14, repeatX: .283 });
  soilFace(g, { x: 23, y: 0, z: zf, w: 4, h: 14.14, tex: T.soilFront, yBottom: L.Y_BOTTOM, yTop: .14, repeatX: .283 });
  soilFace(g, { x: 16, y: 0, z: zf, w: 10, h: 10.25, tex: T.soilFront, yBottom: L.Y_BOTTOM, yTop: -3.75, repeatX: .71, offsetX: .11 });
  // base under platform, around Line 2 opening
  soilFace(g, { x: (-21 - 6.4) / 2, y: 0, z: zf, w: 14.6, h: 5.55, tex: T.soilFront, yBottom: L.Y_BOTTOM, yTop: -8.45, repeatX: 1.03, offsetX: .27 });
  soilFace(g, { x: (2 + 11) / 2, y: 0, z: zf, w: 9, h: 5.55, tex: T.soilFront, yBottom: L.Y_BOTTOM, yTop: -8.45, repeatX: .636, offsetX: .58 });
  soilFace(g, { x: (-6.4 + 2) / 2, y: 0, z: zf, w: 8.4, h: 2.7, tex: T.soilFront, yBottom: L.Y_BOTTOM, yTop: -11.3, repeatX: .594, offsetX: .16 });
  // outer left / right / back / bottom
  soilFace(g, { x: -25.012, y: 0, z: .6, w: 23.2, h: 14.14, rotY: -Math.PI / 2, tex: T.soilSide, yBottom: L.Y_BOTTOM, yTop: .14, repeatX: 1.64 });
  soilFace(g, { x: 0, y: 0, z: -11.085, w: 50, h: 14.14, rotY: Math.PI, tex: T.soilBack, yBottom: L.Y_BOTTOM, yTop: .14, repeatX: 3.54, offsetX: .13 });
  addPlane(g, 50, 23.2, new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: .95 }), 0, L.Y_BOTTOM - .012, .6, { rx: Math.PI / 2, cast: false });
  // earth terrace top (right of platform, below concourse)
  const topMat = texMat(T.asphalt, 2.8, 1.4, { rough: .92, metal: 0, color: 0x7c746b });
  addPlane(g, 10, 4.9, topMat, 16, L.RIGHT_EARTH_TOP + .008, 9.75, { rx: -Math.PI / 2, receive: true });

  // ----- right outer face x=25 with tunnel portal hole -----
  const xr = 25.012;
  soilFace(g, { x: xr, y: 0, z: (-11 + 7.3) / 2, w: 18.3, h: 14.14, rotY: Math.PI / 2, tex: T.soilSide, yBottom: L.Y_BOTTOM, yTop: .14, repeatX: 1.294, offsetX: .32 });
  soilFace(g, { x: xr, y: 0, z: (9.7 + 12.2) / 2, w: 2.5, h: 14.14, rotY: Math.PI / 2, tex: T.soilSide, yBottom: L.Y_BOTTOM, yTop: .14, repeatX: .177, offsetX: .65 });
  soilFace(g, { x: xr, y: 0, z: 8.5, w: 2.4, h: 4.29, rotY: Math.PI / 2, tex: T.soilSide, yBottom: -4.15, yTop: .14, repeatX: .17, offsetX: .1 });
  soilFace(g, { x: xr, y: 0, z: 8.5, w: 2.4, h: 6.9, rotY: Math.PI / 2, tex: T.soilSide, yBottom: L.Y_BOTTOM, yTop: -7.1, repeatX: .17, offsetX: .42 });

  // portal arch: centered at z=8.5, base y=-7.1
  const portalBase = -7.1, portalLeg = 1.72, portalHalf = 1.2, portalRise = 1.2;
  const ring = archRingMesh(portalHalf, portalLeg, portalRise, .28, .55, M.concreteCut);
  ring.rotation.y = Math.PI / 2; ring.position.set(xr - .12, portalBase, 8.5 - 0); // extrude local x->? rotated below
  ring.rotation.z = 0; ring.castShadow = true; g.add(ring);
  // The extruded shape's x-axis maps to world Z after rotY=PI/2, depth maps to +X.
  // infill corners above the arch
  const infillMat = new THREE.MeshStandardMaterial({ color: 0x2a211c, roughness: .95 });
  const infill = archInfill(portalHalf, portalLeg, portalRise, 1.2, 2.95, infillMat);
  infill.rotation.y = Math.PI / 2; infill.position.set(xr + .008, portalBase, 8.5); g.add(infill);
  // portal keystone & warning lights
  addBox(g, .16, .24, .34, M.concreteCut, xr + .08, portalBase + portalLeg + portalRise + .18, 8.5);
  addGlow(g, 0xffb35c, 1.6, xr + .25, portalBase + portalLeg + .25, 8.5 - 1.1, .55);
  addSphere(g, .055, M.amberGlow, xr + .17, portalBase + portalLeg + .25, 8.5 - 1.1, { cast: false });

  // ----- tunnel tube x[11,25.4], track centre z=8.5 -----
  const tun = new THREE.Group(); g.add(tun);
  const tMat = texMat(T.concrete, 5, 1.2, { color: 0x5b6068, rough: .9, metal: 0, ox: .1 });
  addPlane(tun, 14.5, 3.15, tMat, 18.2, -5.525, L.TRACK_Z0 + .01, { receive: true });
  addPlane(tun, 14.5, 3.15, tMat, 18.2, -5.525, L.TRACK_Z1 - .01, { ry: Math.PI, receive: true });
  addPlane(tun, 14.5, 2.4, tMat, 18.2, L.TUNNEL_CEIL, 8.5, { rx: Math.PI / 2, receive: true });
  // ribs
  for (let x = 11.9; x < 25; x += 2.1) {
    addBox(tun, .22, .28, 2.4, M.concreteDark, x, L.TUNNEL_CEIL - .12, 8.5, { cast: false });
    addBox(tun, .22, 3.2, .22, M.concreteDark, x, -5.5, L.TRACK_Z0 + .11, { cast: false });
    addBox(tun, .22, 3.2, .22, M.concreteDark, x, -5.5, L.TRACK_Z1 - .11, { cast: false });
    // wall cable tray + dim amber light every other rib
    addBox(tun, .05, .06, 2.1, M.black, x + .8, -4.45, L.TRACK_Z1 - .08, { cast: false });
  }
  for (let x = 12.5; x < 25; x += 3.6) {
    addSphere(tun, .045, M.amberGlow, x, -4.32, L.TRACK_Z1 - .26, { cast: false });
    addGlow(tun, 0xffa64d, .7, x, -4.32, L.TRACK_Z1 - .3, .55);
  }

  // ----- concourse slab pieces & floor -----
  const slabTop = L.CONC_FLOOR, slabBot = L.CONC_SLAB;
  const hole = { x0: L.PB_HOLE_X0, x1: L.PB_HOLE_X1, z0: L.PB_HOLE_Z0, z1: L.PB_HOLE_Z1 };
  const slabPieces = [
    [-21, hole.x0, 3.9, 7.3],
    [hole.x1, 21, 3.9, 7.3],
    [hole.x0, hole.x1, 3.9, hole.z0],
    [hole.x0, hole.x1, hole.z1, 7.3],
  ];
  for (const [x0, x1, z0, z1] of slabPieces) addBox(g, x1 - x0, slabTop - slabBot, z1 - z0, M.concreteCut, (x0 + x1) / 2, (slabTop + slabBot) / 2, (z0 + z1) / 2, { cast: false });
  // top floor overlay (terrazzo)
  for (const [x0, x1, z0, z1, rx, rz] of [[-21, hole.x0, 3.9, 7.3, 3.3, 3.8], [hole.x1, 21, 3.9, 7.3, 4.6, 3.8], [hole.x0, hole.x1, 3.9, hole.z0, 1.5, .14], [hole.x0, hole.x1, hole.z1, 7.3, 1.5, .12]]) {
    const w = x1 - x0, d = z1 - z0;
    const m = texMat(T.concourseFloor, Math.max(.2, w / 3.4), Math.max(.2, d / 3.4), { rough: .28, metal: .22, color: 0xcfd9e2 });
    addPlane(g, w, d, m, (x0 + x1) / 2, slabTop + .004, (z0 + z1) / 2, { rx: -Math.PI / 2, receive: true });
  }
  // hole trim + glass rails around platform bank opening
  const trimY = slabTop + .012;
  addBox(g, hole.x1 - hole.x0 + .14, .05, .1, M.steel, (hole.x0 + hole.x1) / 2, trimY, hole.z0, { cast: false });
  addBox(g, hole.x1 - hole.x0 + .14, .05, .1, M.steel, (hole.x0 + hole.x1) / 2, trimY, hole.z1, { cast: false });
  addBox(g, .1, .05, hole.z1 - hole.z0, M.steel, hole.x0, trimY, (hole.z0 + hole.z1) / 2, { cast: false });
  addBox(g, .1, .05, hole.z1 - hole.z0, M.steel, hole.x1, trimY, (hole.z0 + hole.z1) / 2, { cast: false });
  // LED strip lining the floor hole
  addBox(g, hole.x1 - hole.x0, .035, .03, M.coolGlow, (hole.x0 + hole.x1) / 2, slabBot + .04, hole.z1 + .02, { cast: false, receive: false });
  // concourse front glass balustrade (z=7.26)
  glassRailX(g, M, -21, 21, 7.26, L.CONC_FLOOR, 1.06, { step: 2.1 });
  // front slab fascia accent line
  addBox(g, 42, .045, .04, M.steel, 0, slabTop - .04, 7.31, { cast: false });

  // ----- concourse back wall & soffit -----
  const wallH = L.CONC_FLOOR - L.BACK_WALL_TOP; // 2.85
  const wallCenterY = (L.CONC_FLOOR + L.BACK_WALL_TOP) / 2;
  const backMat = texMat(T.tileWhite, 26, 3.5, { rough: .3, metal: .08, color: 0xe6edf3 });
  addPlane(g, 42, wallH, backMat, 0, wallCenterY, 3.925, { receive: true });
  // accent bands
  addBox(g, 42, .11, .06, new THREE.MeshStandardMaterial({ color: 0x1d6f86, roughness: .35, metalness: .2 }), 0, -1.42, 3.96, { cast: false });
  addBox(g, 42, .16, .08, M.metalDark, 0, L.CONC_FLOOR + .08, 3.97, { cast: false });
  // soffit strip along back wall with recessed lights
  addBox(g, 42, .5, .95, M.concreteCut, 0, -.78, 4.42, { cast: false });
  addBox(g, 42, .055, .07, M.steelDark, 0, -1.055, 4.9, { cast: false });
  addBox(g, 41.6, .035, .055, M.coolWhite, 0, -1.03, 4.895, { cast: false, receive: false });
  for (let x = -19; x <= 19; x += 3.2) {
    addBox(g, 1.7, .035, .12, M.coolWhite, x, -1.035, 4.48, { cast: false, receive: false });
  }
  // side walls of concourse
  const sideMat = texMat(T.tileCool, 4, 3.4, { rough: .32, metal: .07, color: 0xdde9f1 });
  addPlane(g, 3.4, wallH, sideMat, -20.985, wallCenterY, 5.6, { ry: Math.PI / 2, receive: true });
  addPlane(g, 3.4, wallH, sideMat, 20.985, wallCenterY, 5.6, { ry: -Math.PI / 2, receive: true });
  // giant left wall mural on concourse end
  const muralMat = emissivePanel(16, 4, T.mural, 1.15);
  addPlane(g, 3.15, .82, muralMat, -20.955, -1.9, 5.58, { ry: Math.PI / 2 });
  addBox(g, .06, .96, 3.3, M.metalDark, -20.99, -1.9, 5.58, { cast: false });

  // ----- platform room -----
  // floor top pieces
  const pFloorMat = (rx, rz) => texMat(T.platformFloor, rx, rz, { rough: .34, metal: .18, color: 0xc9cbd0 });
  addPlane(g, 32, 2.55, pFloorMat(11, .9), -5, L.PLAT_FLOOR + .004, 10.925, { rx: -Math.PI / 2, receive: true });
  addPlane(g, 15, 5.75, pFloorMat(5, 2), -13.5, L.PLAT_FLOOR + .004, 6.775, { rx: -Math.PI / 2, receive: true });
  addPlane(g, 17, 3.45, pFloorMat(5.6, 1.2), 2.5, L.PLAT_FLOOR + .004, 5.625, { rx: -Math.PI / 2, receive: true });
  // fill strip under front platform to cover seams
  // platform front fascia band (thickness)
  addPlane(g, 32, 2.05, texMat(T.concrete, 9, .8, { color: 0xb4b8ba, rough: .84 }), -5, -7.425, L.Z_FRONT + .004, { receive: true });
  addBox(g, 32, .09, .1, M.concreteCut, -5, -6.43, L.Z_FRONT + .02, { cast: false });
  // recessed warm/cool raceway line on fascia
  addBox(g, 31.4, .04, .025, M.coolGlow, -5, -7.12, L.Z_FRONT + .075, { cast: false, receive: false });
  // tactile strip & safety line
  addPlane(g, 17, .38, texMat(T.tactile, 28, .7, { rough: .55, metal: .05, color: 0xffe08a }), 2.5, L.PLAT_FLOOR + .012, 10.08, { rx: -Math.PI / 2, receive: true });
  addBox(g, 17, .022, .09, M.yellow, 2.5, L.PLAT_FLOOR + .014, 9.7, { cast: false });
  addBox(g, 15, .022, .09, M.yellow, -13.5, L.PLAT_FLOOR + .014, 9.7, { cast: false });
  // track trough
  const troughMat = new THREE.MeshStandardMaterial({ color: 0x34383d, roughness: .88 });
  addBox(g, 17, .045, .1, M.concreteDark, 2.5, L.PLAT_FLOOR - .03, L.TRACK_Z1 + .01, { cast: false });
  addPlane(g, 31.35, 2.3, new THREE.MeshStandardMaterial({ map: cloneTex(T.asphalt, 12, 1), color: 0x565a60, roughness: .96 }), 9.675, L.TRACK_BED, 8.5, { rx: -Math.PI / 2, receive: true });
  // track end wall at x=-6.0 (portal facade)
  addBox(g, .18, 2.9, 2.5, M.concreteDark, L.TRACK_X0 - .1, L.TRACK_BED + 1.4, 8.5, { cast: false });
  addBox(g, .05, 1.0, 2.0, M.black, L.TRACK_X0 + .005, L.TRACK_BED + 1.55, 8.5, { cast: false });
  addBox(g, .05, .12, 2.2, M.yellow, L.TRACK_X0 + .02, L.TRACK_BED + .4, 8.5, { cast: false });
  addSphere(g, .06, M.redGlow, L.TRACK_X0 + .06, L.TRACK_BED + 2.25, 8.5, { cast: false });
  addGlow(g, 0xff4230, 1.1, L.TRACK_X0 + .12, L.TRACK_BED + 2.25, 8.5, .7);

  // rails & sleepers
  const railMat = M.steelDark;
  for (const zz of [L.TRACK_C - .72, L.TRACK_C + .72]) {
    addBox(g, 31.25, .11, .09, railMat, 9.6, L.TRACK_BED + .2, zz, { cast: false });
    addBox(g, 31.25, .035, .13, M.steel, 9.6, L.TRACK_BED + .055, zz, { cast: false });
  }
  const sleeperGeo = new THREE.BoxGeometry(.24, .07, 2.15);
  const sleeperCount = Math.floor(31 / .72);
  const sleepers = new THREE.InstancedMesh(sleeperGeo, new THREE.MeshStandardMaterial({ color: 0x3a3632, roughness: .92 }), sleeperCount);
  const dm = new THREE.Object3D();
  for (let i = 0; i < sleeperCount; i++) { dm.position.set(-5.8 + i * .72 + .36, L.TRACK_BED + .035, 8.5); dm.updateMatrix(); sleepers.setMatrixAt(i, dm.matrix); }
  sleepers.receiveShadow = true; g.add(sleepers);

  // platform room walls
  const pBackMat = texMat(T.tileCool, 20, 2.2, { rough: .34, metal: .08, color: 0xb8c9d4 });
  addPlane(g, 32, 2.65, pBackMat, -5, -5.075, 3.95, { receive: true });
  addBox(g, 32, .12, .06, new THREE.MeshStandardMaterial({ color: 0x1c4d6b, roughness: .4, metalness: .2 }), -5, -4.35, 3.98, { cast: false });
  // left wall: lower tiled, upper exposed earth cut
  addPlane(g, 8.3, 2.65, texMat(T.tileCream, 5.2, 2.0, { rough: .36, metal: .05, color: 0xdfe6e8 }), -20.985, -5.075, 8.05, { ry: Math.PI / 2, receive: true });
  soilFace(g, { x: -20.985, y: 0, z: 9.75, w: 4.9, h: 3.89, rotY: Math.PI / 2, tex: T.soilSide, yBottom: -3.75, yTop: .14, repeatX: .346, offsetX: .22 });
  addBox(g, .16, .22, 4.9, M.concreteCut, -20.9, -3.78, 9.75, { cast: false });
  // retaining wall for z 3.9..7.3 above concourse wall (column edge)
  soilFace(g, { x: -20.99, y: 0, z: 5.6, w: 3.4, h: .5, rotY: Math.PI / 2, tex: T.soilSide, yBottom: -.36, yTop: .14, repeatX: .24, offsetX: .2 });
  // right platform wall x=11 (with tunnel arch opening) faces -X
  const rw = new THREE.Group(); g.add(rw);
  const rwMat = texMat(T.tileCool, 5.5, 2.1, { rough: .4, metal: .05, color: 0x8fa7b6 });
  addPlane(rw, 3.4, 2.65, rwMat, 10.985, -5.075, 5.6, { ry: -Math.PI / 2, receive: true });
  addPlane(rw, 2.5, 2.65, rwMat, 10.985, -5.075, 10.95, { ry: -Math.PI / 2, receive: true });
  addPlane(rw, 2.1, .4, M.concreteDark, 10.985, -3.95, 8.5, { ry: -Math.PI / 2 });
  const tRing = archRingMesh(1.2, 1.72, 1.15, .22, .35, M.concreteCut);
  tRing.rotation.y = -Math.PI / 2; tRing.position.set(10.985, L.TRACK_BED, 8.5); rw.add(tRing);
  // tunnel infill corners on platform side (above arch)
  // platform columns
  const colMat = M.concreteCut;
  for (const cx of [-8.65, 2.05, 7.0, -14.9]) {
    addBox(g, .42, 2.65, .42, colMat, cx, -5.075, 7.02, { cast: true });
    addBox(g, .5, .14, .5, M.concreteDark, cx, -3.82, 7.02, { cast: false });
    addBox(g, .5, .1, .5, M.concreteDark, cx, -6.35, 7.02, { cast: false });
    addCyl(g, .026, .026, .42, M.coolGlow, cx, -5.1, 7.24, { seg: 6, cast: false });
  }
  // structural beam under slab front edge between columns
  addBox(g, 32, .24, .34, M.concreteDark, -5, -3.9, 7.12, { cast: false });

  // ----- Line 2 deep room -----
  const l2 = new THREE.Group(); l2.name = 'line2'; g.add(l2);
  const lx0 = L.L2_X0, lx1 = L.L2_X1, lz0 = L.L2_Z0, lz1 = L.Z_FRONT, lfy = L.L2_FLOOR, lcy = L.L2_CEIL;
  // floor: platform strip left + walkway right + track trough
  addPlane(l2, 4.15, 4.2, texMat(T.platformFloor, 2.6, 1.8, { color: 0x8e90a8, rough: .38, metal: .2 }), -4.325, lfy + .004, 10.1, { rx: -Math.PI / 2, receive: true });
  addPlane(l2, 1.25, 4.2, texMat(T.platformFloor, .8, 1.8, { color: 0x8e90a8, rough: .4, metal: .18 }), 1.375, lfy + .004, 10.1, { rx: -Math.PI / 2, receive: true });
  addPlane(l2, 2.95, 4.2, new THREE.MeshStandardMaterial({ color: 0x292633, roughness: .92 }), -0.675, L.L2_BED, 10.1, { rx: -Math.PI / 2, receive: true });
  addBox(l2, 8.4, .5, .2, M.concreteDark, -2.2, lfy - .25, lz0 + .05, { cast: false });
  // track edge and tactile
  addBox(l2, .08, .02, 4.1, M.yellow, -2.28, lfy + .014, 10.08, { cast: false });
  addPlane(l2, .3, 4.0, texMat(T.tactile, 1.2, 6.2, { rough: .55, color: 0xffdf85 }), -2.62, lfy + .012, 10.08, { rx: -Math.PI / 2 });
  // ceiling & walls
  addPlane(l2, lx1 - lx0, lz1 - lz0, new THREE.MeshStandardMaterial({ map: cloneTex(T.concrete, 2, 1.2), color: 0x404254, roughness: .9 }), (lx0 + lx1) / 2, lcy - .004, 10.1, { rx: Math.PI / 2, receive: true });
  const l2WallMat = texMat(T.tileCool, 3.4, 2.1, { rough: .36, metal: .1, color: 0x9aa0c8 });
  addPlane(l2, 4.2, 2.85, l2WallMat, lx0 + .008, (lfy + lcy) / 2, 10.1, { ry: Math.PI / 2, receive: true });
  addPlane(l2, 4.2, 2.85, texMat(T.concrete, 1.5, 1.4, { color: 0x5b5d75, rough: .88 }), lx1 - .008, (lfy + lcy) / 2, 10.1, { ry: -Math.PI / 2, receive: true });
  // back wall z=8.0 with tunnel mouth for Line 2
  addPlane(l2, lx1 - lx0, lcy - lfy, texMat(T.concrete, 2, 1, { color: 0x50526a, rough: .9 }), (lx0 + lx1) / 2, (lfy + lcy) / 2, lz0 + .01, { receive: true });
  const l2ArchMat = new THREE.MeshBasicMaterial({ color: 0x030308 });
  const l2Arch = archInfill(1.02, 1.45, .82, 1.15, 2.45, l2ArchMat);
  l2Arch.position.set(L.L2_TRACK_X, L.L2_BED, lz0 + .03); l2.add(l2Arch);
  const l2Ring = archRingMesh(1.02, 1.45, .82, .16, .25, M.steelDark); l2Ring.position.set(L.L2_TRACK_X, L.L2_BED, lz0 + .01); l2.add(l2Ring);
  // deep tunnel extension (dark)
  addBox(l2, 2.7, 3.3, 13, new THREE.MeshBasicMaterial({ color: 0x020204 }), L.L2_TRACK_X, L.L2_BED + 1.45, lz0 - 6.4, { cast: false });
  // line 2 rails
  for (const dx of [-.6, .6]) addBox(l2, .07, .1, 15.85, M.steelDark, L.L2_TRACK_X + dx, L.L2_BED + .22, 4.175, { cast: false });
  for (let z = lz0 + .25; z < 12.2; z += .62) addBox(l2, 1.9, .065, .23, M.black, L.L2_TRACK_X, L.L2_BED + .035, z, { cast: false });
  // portal frame at cut face z=12.22
  const frameMat = M.concreteCut;
  addBox(l2, .26, 3.4, .35, frameMat, lx0 - .06, -9.6, L.Z_FRONT + .04, { cast: false });
  addBox(l2, .26, 3.4, .35, frameMat, lx1 + .06, -9.6, L.Z_FRONT + .04, { cast: false });
  addBox(l2, lx1 - lx0 + .5, .24, .35, frameMat, (lx0 + lx1) / 2, lcy + .1, L.Z_FRONT + .04, { cast: false });
  addBox(l2, lx1 - lx0, .04, .04, M.purpleGlow, (lx0 + lx1) / 2, lcy - .04, L.Z_FRONT - .06, { cast: false, receive: false });
  // ceiling light strips inside Line 2
  for (let z = 8.6; z < 12.1; z += 1.1) addBox(l2, 1.7, .025, .09, M.purpleGlow, -3.4, lcy - .035, z, { cast: false, receive: false });
  // LINE 2 sign, small bench & signal
  addPlane(l2, 3.1, .66, emissivePanel(16, 4, T.boards.line2, 1.25), -4.25, -9.1, lx0 + .03, { ry: Math.PI / 2 });
  addBox(l2, 1.5, .08, .42, M.metalDark, -4.8, lfy + .48, 9.25); addBox(l2, .08, .45, .38, M.metalDark, -4.8, lfy + .24, 9.25);
  addSphere(l2, .055, M.greenGlow, L.L2_TRACK_X - 1.12, L.L2_BED + 2.3, lz0 + .12, { cast: false });
  addGlow(l2, 0x4dff9a, .8, L.L2_TRACK_X - 1.15, L.L2_BED + 2.3, lz0 + .2, .65);

  // ----- 3D relief: pipes, cables, rocks on cut faces -----
  buildCutRelief(g, T, M, earthFill);

  // ----- floating model plinth: slim dark metal base frame -----
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x14181e, roughness: .36, metalness: .78 });
  const plinthTrim = new THREE.MeshStandardMaterial({ color: 0x9a7a4a, roughness: .32, metalness: .82 });
  addBox(g, 50.42, .26, .42, plinthMat, 0, -14.16, 12.32, { cast: false });
  addBox(g, 50.42, .26, .42, plinthMat, 0, -14.16, -11.16, { cast: false });
  addBox(g, .42, .26, 23.9, plinthMat, 25.16, -14.16, .6, { cast: false });
  addBox(g, .42, .26, 23.9, plinthMat, -25.16, -14.16, .6, { cast: false });
  addBox(g, 50.3, .035, .05, plinthTrim, 0, -14.0, 12.54, { cast: false });
  addBox(g, .05, .035, 23.6, plinthTrim, 25.38, -14.0, .6, { cast: false });
  addBox(g, 50.3, .035, .05, plinthTrim, 0, -14.0, -11.38, { cast: false });

  return { group: g };
}

function buildCutRelief(g, T, M, earthFill) {
  const r = rng(900);
  const pipeCopper = new THREE.MeshStandardMaterial({ color: 0x9c5a3a, roughness: .36, metalness: .82 });
  const pipeSteel = new THREE.MeshStandardMaterial({ color: 0x747c86, roughness: .42, metalness: .8 });
  const pipeOrange = new THREE.MeshStandardMaterial({ color: 0xd17a2c, roughness: .5, metalness: .25 });
  const pipeGreen = new THREE.MeshStandardMaterial({ color: 0x3d7c70, roughness: .5, metalness: .2 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x121419, roughness: .72, metalness: .1 });
  const zF = L.Z_FRONT + .07;
  function pipeRun(points, radius, mat, tag = 'front') {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], p[2])));
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(8, points.length * 8), radius, 7, false), mat);
    m.castShadow = false; g.add(m); return m;
  }
  // left column front z=12.2: horizontal pipe bundle + cable bundle
  for (const [yy, rr, mat] of [[-1.4, .1, pipeSteel], [-1.78, .065, pipeCopper], [-2.1, .045, pipeOrange], [-5.6, .12, pipeSteel], [-8.8, .08, pipeGreen]]) {
    addCyl(g, rr, rr, 4.0, mat, -23, yy, zF, { rz: Math.PI / 2, seg: 10, cast: false });
    for (const sx of [-24.5, -21.5]) addBox(g, .12, rr * 2.8, .16, M.metalDark, sx, yy, zF - .02, { cast: false });
  }
  // vertical drops + elbow curves on left column
  pipeRun([[-24.6, -1.4, zF], [-24.6, -2.3, zF + .03], [-24.3, -2.45, zF + .05], [-23.8, -2.45, zF + .05]], .1, pipeSteel);
  pipeRun([[-21.4, -2.1, zF], [-21.4, -3.2, zF + .02], [-21.9, -3.35, zF + .04], [-23.3, -3.35, zF + .04], [-24.5, -4.6, zF + .03], [-24.5, -8.9, zF]], .07, pipeOrange);
  pipeRun([[-23.7, -5.6, zF], [-23.7, -7.0, zF + .03], [-24.0, -7.15, zF + .05], [-25.0, -7.15, zF + .05]], .12, pipeSteel);
  // sagging black cables
  const cablePts = [[-24.8, -0.55, zF], [-23.9, -0.85, zF + .04], [-23.0, -0.55, zF], [-22.1, -0.9, zF + .04], [-21.2, -0.55, zF]];
  pipeRun(cablePts, .035, cableMat); pipeRun(cablePts.map(p => [p[0], p[1] - .13, p[2]]), .026, cableMat);
  pipeRun(cablePts.map(p => [p[0], p[1] - .24, p[2]]), .03, pipeOrange);

  // right column front: vertical services
  for (const [xx, yy0, yy1, rr, mat] of [[21.55, -13.4, -1.2, .1, pipeSteel], [21.95, -13.2, -3.0, .065, pipeOrange], [24.5, -13.5, -2.2, .085, pipeGreen], [24.15, -13.1, -6.9, .05, pipeCopper]]) {
    addCyl(g, rr, rr, yy1 - yy0, mat, xx, (yy0 + yy1) / 2, zF, { seg: 10, cast: false });
  }
  pipeRun([[21.55, -1.2, zF], [21.55, -0.9, zF - .05], [22.4, -0.9, zF - .3], [24.2, -0.9, zF - .4]], .1, pipeSteel);
  for (let yy = -12.2; yy < -1.5; yy += 2.1) addBox(g, 3.6, .08, .12, M.metalDark, 23, yy, zF - .03, { cast: false });
  // cable tray
  for (let k = 0; k < 3; k++) pipeRun([[21.2, -4.1 - k * .11, zF], [22.0, -4.3 - k * .11, zF + .02], [23.0, -4.1 - k * .11, zF], [24.0, -4.35 - k * .11, zF + .02], [24.8, -4.1 - k * .11, zF]], .028, k === 1 ? pipeOrange : cableMat);
  // big brick culvert + pipes on base front (left segment x[-21,-6.4])
  const brickMat = texMat(T.brickRed, 1.2, .7, { rough: .9, color: 0xbd9a86 });
  addBox(g, 2.2, 1.35, .22, brickMat, -17.6, -12.7, zF - .03, { cast: false });
  const culvert = archRingMesh(.62, .42, .62, .2, .2, M.concreteCut); culvert.position.set(-17.6, -13.35, zF - .02); g.add(culvert);
  addPlane(g, 1.24, 1.2, new THREE.MeshBasicMaterial({ color: 0x050506 }), -17.6, -12.9, zF - .04);
  // big concrete outfall pipe cross-sections
  for (const [px, py, pr] of [[-11.7, -10.3, .58], [-10.2, -12.9, .32], [-9.4, -10.15, .2]]) {
    addCyl(g, pr, pr, .5, pipeSteel, px, py, zF - .16, { rx: Math.PI / 2, seg: 18, cast: false, open: true });
    const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(pr, .07, 8, 20), M.concreteCut); ringMesh.position.set(px, py, zF + .06); g.add(ringMesh);
    addCyl(g, pr * .82, pr * .82, .06, new THREE.MeshBasicMaterial({ color: 0x030405 }), px, py, zF - .05, { rx: Math.PI / 2, seg: 18, cast: false });
  }
  pipeRun([[-21, -9.25, zF], [-18.8, -9.5, zF + .03], [-15.8, -9.3, zF], [-13.6, -9.55, zF + .02], [-11.9, -9.3, zF]], .075, pipeOrange);
  pipeRun([[-21, -12.0, zF], [-17, -12.3, zF + .02], [-13, -12.0, zF], [-8.2, -12.25, zF + .02]], .06, pipeGreen);
  // right base segment x[2,11]: utility boxes, conduit bundle, old brick foundation
  addBox(g, 2.4, 1.5, .26, brickMat, 6.4, -12.6, zF - .05, { cast: false });
  addBox(g, 1.15, .85, .16, M.metalDark, 9.2, -11.2, zF + .06, { cast: false });
  addBox(g, .9, .06, .04, M.amberGlow, 9.2, -10.95, zF + .15, { cast: false, receive: false });
  addCyl(g, .065, .065, 8.6, pipeOrange, 3.55, -12.9, zF, { rz: Math.PI / 2, seg: 8, cast: false });
  addCyl(g, .05, .05, 8.6, cableMat, 3.55, -13.2, zF, { rz: Math.PI / 2, seg: 8, cast: false });
  pipeRun([[3.2, -10.0, zF], [5.0, -10.4, zF + .03], [7.2, -10.0, zF], [9.8, -10.2, zF + .02], [10.8, -9.8, zF]], .06, pipeSteel);

  // earth terrace front x[11,21], y[-14,-3.75]: foundation piles, cables, anchor plates, brick relic
  for (const px of [12.2, 14.6, 17.4, 19.8]) {
    addCyl(g, .2, .2, 9.6, M.concreteCut, px, -9.0, zF + .02, { seg: 14, cast: false });
    addCyl(g, .25, .25, .14, M.metalDark, px, -4.5, zF + .06, { seg: 14, cast: false });
  }
  addBox(g, 7.8, .16, .2, M.concreteCut, 16, -6.1, zF, { cast: false });
  addBox(g, 9.4, .14, .18, M.metalDark, 16, -8.9, zF - .01, { cast: false });
  pipeRun([[11.3, -4.7, zF], [13.2, -5.0, zF + .04], [15.4, -4.65, zF], [17.8, -5.0, zF + .04], [20.7, -4.65, zF]], .065, pipeOrange);
  pipeRun([[11.3, -7.2, zF], [13.6, -7.5, zF + .03], [16.0, -7.15, zF], [18.4, -7.5, zF + .03], [20.7, -7.1, zF]], .085, pipeSteel);
  pipeRun([[11.25, -9.8, zF], [14.0, -10.1, zF + .02], [17.2, -9.8, zF], [20.7, -9.95, zF]], .07, pipeGreen);
  // rusted anchor crossties
  for (const [ay, az] of [[-5.2, .25], [-7.9, .32], [-11.4, .3]]) { addBox(g, 9.5, .08, .08, M.metalWarm, 16, ay, zF + az, { cast: false }); }
  addBox(g, 1.8, 1.05, .2, brickMat, 15.4, -12.4, zF - .02, { cast: false });

  // left column inner wall above platform (x=-21, z[7.3,12.2], y[-3.75,0.14]): pipes & cables along Z
  const xIn = -20.9;
  for (const [yy, rr, mat] of [[-1.1, .09, pipeSteel], [-1.45, .06, pipeOrange], [-2.7, .11, pipeSteel], [-3.05, .06, pipeCopper]]) {
    addCyl(g, rr, rr, 4.7, mat, xIn, yy, 9.8, { rx: Math.PI / 2, seg: 10, cast: false });
  }
  for (let z = 7.8; z < 12; z += 1.3) addBox(g, .12, .3, .07, M.metalDark, xIn - .02, -2.2, z, { cast: false });
  pipeRun([[-20.85, -0.45, 7.5], [-20.82, -0.8, 8.3], [-20.85, -0.5, 9.1], [-20.82, -0.82, 10.0], [-20.85, -0.5, 10.8], [-20.82, -0.78, 11.9]], .028, cableMat);
  pipeRun([[-20.84, -0.62, 7.5], [-20.81, -0.95, 8.3], [-20.84, -0.66, 9.1], [-20.81, -0.98, 10.0], [-20.84, -0.66, 10.8], [-20.81, -0.94, 11.9]], .024, cableMat);
  // vertical ladder rungs on left soil wall
  for (const zz of [8.2, 8.52]) addBox(g, .07, 3.0, .05, M.metalDark, xIn - .04, -2.2, zz, { cast: false });
  for (let yy = -3.5; yy < -0.6; yy += .38) addBox(g, .05, .045, .36, M.metalDark, xIn - .04, yy, 8.36, { cast: false });

  // right outer face x=25: vertical pipes/cables and ground anchors
  const xOut = 25.07;
  for (const [zz, yy0, yy1, rr, mat] of [[10.7, -13.2, -1.2, .1, pipeSteel], [11.15, -12.6, -3.8, .065, pipeOrange], [-9.8, -13.0, -2.2, .09, pipeGreen], [-9.3, -13.4, -8.0, .06, pipeCopper], [-4.2, -13.1, -1.0, .08, pipeSteel]]) {
    addCyl(g, rr, rr, yy1 - yy0, mat, xOut, (yy0 + yy1) / 2, zz, { seg: 10, cast: false });
  }
  pipeRun([[25.05, -1.2, 10.7], [25.06, -0.8, 11.1], [24.95, -0.7, 11.9], [24.7, -0.7, 12.0]], .1, pipeSteel);
  for (let zz = -10.4; zz < 2; zz += 2.6) { addBox(g, .12, .09, 2.6, M.metalDark, xOut - .02, -3.4, zz, { cast: false }); addBox(g, .12, .09, 2.6, M.metalDark, xOut - .02, -9.6, zz, { cast: false }); }
  pipeRun([[25.06, -4.6, -10.6], [25.08, -5.0, -8.6], [25.06, -4.65, -6.6], [25.08, -5.0, -4.4], [25.06, -4.65, -2.2], [25.08, -4.95, 0.4]], .04, cableMat);
  pipeRun([[25.07, -4.8, -10.6], [25.09, -5.2, -8.6], [25.07, -4.85, -6.6], [25.09, -5.2, -4.4], [25.07, -4.85, -2.2], [25.09, -5.15, 0.4]], .032, pipeOrange);
  // wall anchors / rock bolts around front and side faces
  const boltGeo = new THREE.CylinderGeometry(.05, .05, .12, 8);
  const bolts = new THREE.InstancedMesh(boltGeo, M.metalDark, 28); bolts.castShadow = false;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 28; i++) {
    if (i < 14) { dummy.position.set(-24.6 + r() * 3.2, -12.8 + r() * 11.5, L.Z_FRONT + .07); dummy.rotation.set(Math.PI / 2, 0, 0); }
    else if (i < 22) { dummy.position.set(21.3 + r() * 3.2, -13.2 + r() * 9.2, L.Z_FRONT + .07); dummy.rotation.set(Math.PI / 2, 0, 0); }
    else { dummy.position.set(25.07, -13 + r() * 10.5, -10 + r() * 8); dummy.rotation.set(0, 0, Math.PI / 2); }
    dummy.scale.set(1, 1, 1); dummy.updateMatrix(); bolts.setMatrixAt(i, dummy.matrix);
  }
  g.add(bolts);

  // ----- services yard on the right earth terrace -----
  const padMat = M.concreteDark;
  for (const [px, pz, pw, pd] of [[13.2, 8.45, 2.4, 1.35], [18.3, 8.45, 2.3, 1.35], [13.3, 11.05, 2.5, 1.4], [18.2, 11.05, 2.4, 1.4]]) addBox(g, pw, .22, pd, padMat, px, L.RIGHT_EARTH_TOP + .11, pz, { cast: false });
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x6f7c86, roughness: .42, metalness: .72 });
  for (const [tx, tz] of [[13.3, 9.55], [18.1, 9.45]]) {
    addCyl(g, .42, .42, 1.75, tankMat, tx, L.RIGHT_EARTH_TOP + .58, tz, { rz: Math.PI / 2, seg: 16 });
    for (const dx of [-.72, .72]) addCyl(g, .46, .46, .1, M.steelDark, tx + dx, L.RIGHT_EARTH_TOP + .58, tz, { rz: Math.PI / 2, seg: 16, cast: false });
    addCyl(g, .1, .1, .32, M.steelDark, tx, L.RIGHT_EARTH_TOP + 1.06, tz, { seg: 10, cast: false });
    addBox(g, 1.5, .22, .9, M.concreteDark, tx, L.RIGHT_EARTH_TOP + .11, tz, { cast: false });
  }
  for (const [px, pz, h] of [[11.55, 8.2, 1.15], [12.0, 11.85, .95], [20.4, 8.25, 1.25]]) {
    addBox(g, .62, h, .62, M.steelDark, px, L.RIGHT_EARTH_TOP + h / 2, pz);
    addBox(g, .74, .1, .74, M.metalDark, px, L.RIGHT_EARTH_TOP + h + .04, pz, { cast: false });
    for (let k = 0; k < 3; k++) addBox(g, .66, .04, .66, M.black, px, L.RIGHT_EARTH_TOP + .45 + k * .2, pz, { cast: false });
  }
  // pipe manifold across the terrace
  addCyl(g, .095, .095, 4.3, pipeSteel, 15.65, L.RIGHT_EARTH_TOP + .27, 9.6, { rx: Math.PI / 2, seg: 10, cast: false });
  addCyl(g, .07, .07, 4.3, pipeOrange, 15.95, L.RIGHT_EARTH_TOP + .21, 9.6, { rx: Math.PI / 2, seg: 10, cast: false });
  addCyl(g, .08, .08, 8.6, pipeGreen, 16.0, L.RIGHT_EARTH_TOP + .34, 8.0, { rz: Math.PI / 2, seg: 10, cast: false });
  for (const zz of [7.75, 9.15, 10.55, 11.9]) addBox(g, .38, .16, .5, M.metalDark, 15.8, L.RIGHT_EARTH_TOP + .12, zz, { cast: false });
  pipeRun([[13.3, L.RIGHT_EARTH_TOP + .58, 8.68], [13.0, L.RIGHT_EARTH_TOP + .9, 8.5], [12.6, L.RIGHT_EARTH_TOP + .55, 8.2], [12.0, L.RIGHT_EARTH_TOP + .55, 8.2]], .085, tankMat);
  pipeRun([[18.1, L.RIGHT_EARTH_TOP + .58, 10.3], [18.3, L.RIGHT_EARTH_TOP + .8, 10.75], [18.8, L.RIGHT_EARTH_TOP + .45, 10.95], [20.1, L.RIGHT_EARTH_TOP + .45, 10.95]], .075, pipeOrange);
  // warning light on vent stack
  addSphere(g, .045, M.amberGlow, 20.4, L.RIGHT_EARTH_TOP + 1.38, 8.25, { cast: false });
  addGlow(g, 0xffb35c, .7, 20.4, L.RIGHT_EARTH_TOP + 1.4, 8.25, .5);

  // ----- services & fixtures on the back (z=-11) and left (x=-25) soil faces -----
  const zB = -11.075;
  addCyl(g, .1, .1, 47.5, pipeSteel, -0.25, -4.15, zB, { rz: Math.PI / 2, seg: 10, cast: false });
  addCyl(g, .075, .075, 47.5, pipeOrange, -0.25, -4.48, zB - .01, { rz: Math.PI / 2, seg: 10, cast: false });
  addCyl(g, .11, .11, 47.5, pipeGreen, -0.25, -8.9, zB, { rz: Math.PI / 2, seg: 10, cast: false });
  pipeRun([[-24.5, -1.55, zB], [-18, -1.95, zB - .03], [-11, -1.55, zB], [-4, -1.95, zB - .03], [3, -1.55, zB], [10, -1.95, zB - .03], [17, -1.55, zB], [24.5, -1.85, zB]], .05, cableMat);
  pipeRun([[-24.5, -2.4, zB], [-17, -2.8, zB - .02], [-9, -2.4, zB], [-1, -2.85, zB - .02], [7, -2.4, zB], [15, -2.82, zB - .02], [24.5, -2.45, zB]], .07, pipeSteel);
  for (const bx of [-16.5, -5.5, 5.5, 16.5]) {
    addBox(g, 1.5, 13.4, .28, M.concreteCut, bx, -7.1, -11.03, { cast: false });
    addBox(g, 1.9, .35, .42, M.concreteDark, bx, -0.3, -11.0, { cast: false });
    // amber bulkhead light + cool flood under each buttress
    addBox(g, .34, .14, .1, M.amberGlow, bx, -2.2, -11.19, { cast: false, receive: false });
    addGlow(g, 0xffb45c, 2.6, bx, -2.2, -11.3, .55);
    addBox(g, .48, .12, .1, M.coolGlow, bx, -6.2, -11.19, { cast: false, receive: false });
    addGlow(g, 0x7fc8ff, 2.3, bx, -6.2, -11.3, .42);
  }
  for (const cx of [-11.5, .2, 11.5]) {
    addCyl(g, .62, .62, .3, M.metalDark, cx, -10.2, -11.12, { rx: Math.PI / 2, seg: 18, cast: false });
    addCyl(g, .5, .5, .06, M.black, cx, -10.2, -11.28, { rx: Math.PI / 2, seg: 18, cast: false });
    for (let k = 0; k < 4; k++) addBox(g, .88, .035, .04, M.steelDark, cx, -10.56 + k * .24, -11.3, { cast: false });
  }
  // left outer face services (x=-25)
  const xL = -25.075;
  addCyl(g, .1, .1, 22.6, pipeSteel, xL, -4.6, .6, { rx: Math.PI / 2, seg: 10, cast: false });
  addCyl(g, .07, .07, 22.6, pipeOrange, xL - .02, -5.0, .6, { rx: Math.PI / 2, seg: 10, cast: false });
  addCyl(g, .11, .11, 22.6, pipeGreen, xL, -9.4, .6, { rx: Math.PI / 2, seg: 10, cast: false });
  for (const bz of [-6.8, 1.2, 8.6]) {
    addBox(g, .26, 13.2, 1.3, M.concreteCut, -25.02, -7.1, bz, { cast: false });
    addBox(g, .1, .14, .34, M.amberGlow, xL - .08, -2.1, bz, { cast: false, receive: false });
    addGlow(g, 0xffb45c, 2.5, xL - .2, -2.1, bz, .55);
    addBox(g, .1, .12, .48, M.coolGlow, xL - .08, -6.0, bz, { cast: false, receive: false });
    addGlow(g, 0x7fc8ff, 2.2, xL - .2, -6.0, bz, .42);
  }
  pipeRun([[xL, -1.3, -10.4], [xL - .03, -1.7, -6.8], [xL, -1.3, -3.2], [xL - .03, -1.7, .2], [xL, -1.3, 3.6], [xL - .03, -1.7, 7.0], [xL, -1.3, 11.6]], .055, cableMat);
  // tunnel portal nameplate (right face)
  const portalLabel = makeSignBoard(['TUNNEL 07 · CENTRAL LINE', 'NORTH GATE  →  RIVERSIDE'], { w: 480, h: 112, bg: '#08141f', fg: '#f4fbff', accent: '#ffb45e', align: 'left', pad: 20 });
  addBox(g, .12, .64, 2.5, M.metalDark, 25.08, -3.32, 8.5, { cast: false });
  addPlane(g, 2.4, .56, emissivePanel(16, 4, portalLabel, 1.15), 25.15, -3.32, 8.5, { ry: Math.PI / 2 });
  // red/green tunnel signal by the portal
  addBox(g, .16, .4, .5, M.metalDark, 25.1, -4.55, 10.2, { cast: false });
  addSphere(g, .055, M.greenGlow, 25.2, -4.46, 10.2, { cast: false });
  addGlow(g, 0x4dff9a, .7, 25.26, -4.46, 10.2, .55);

  // small rocks & rubble clusters along cut edges / terraces
  const rockGeo = new THREE.DodecahedronGeometry(.22, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x6f6a63, roughness: .95 });
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, 42);
  for (let i = 0; i < 42; i++) {
    let x, y, z;
    if (i < 18) { x = 11.2 + r() * 9.6; z = 7.5 + r() * 4.3; y = L.RIGHT_EARTH_TOP + .07; }
    else if (i < 30) { x = -24.6 + r() * 3.2; z = L.Z_FRONT + .06; y = -13.2 + r() * 2.4; }
    else { x = -20.7 + r() * 13; z = L.Z_FRONT + .08; y = -13.3 + r() * 1.2; }
    dummy.position.set(x, y, z); dummy.rotation.set(r() * 3, r() * 3, r() * 3); const s = .35 + r() * 1.1; dummy.scale.set(s, s * (.6 + r() * .4), s); dummy.updateMatrix(); rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.castShadow = true; rocks.receiveShadow = true; g.add(rocks);
}

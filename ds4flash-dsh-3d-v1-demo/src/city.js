import * as THREE from 'three';
import { L } from './layout.js';
import { makeFacade } from './textures.js';
import { cv, ctex } from './textures.js';
import { box, plane, cyl, sphere, clamp, cloneTex, rng, texMat } from './util.js';

function awningTexture(c1, c2, seed = 1) {
  const c = cv(256, 128), x = c.getContext('2d'), r = rng(seed);
  for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? c1 : c2; x.fillRect(i * 16, 0, 16, 128); }
  for (let i = 0; i < 256; i += 16) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(i, 96, 16, 32); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(i, 0, 2, 128); }
  x.globalAlpha = .15; for (let i = 0; i < 800; i++) { x.fillStyle = r() > .5 ? '#000' : '#fff'; x.fillRect(r() * 256, r() * 128, 2, 2); }
  x.globalAlpha = 1;
  return ctex(c);
}
function facadePlane(parent, w, h, tex, x, y, z, intensity = .82) {
  const mat = new THREE.MeshStandardMaterial({ map: tex.map, emissiveMap: tex.emissive, emissive: 0xffffff, emissiveIntensity: intensity, roughness: .83, metalness: .02, envMapIntensity: .6 });
  return plane(parent, w, h, mat, x, y, z, { receive: true, cast: false });
}
function shopfront(parent, b, M, T) {
  const w = b.x1 - b.x0, cx = (b.x0 + b.x1) / 2, zf = L.BLD_Z1;
  const sw = w - 1.05, sh = 2.85, sy = L.STREET_Y + 1.78;
  const tex = b.shop;
  const glassMat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: (b.interiorGlow || 1.5) * .55, roughness: .28, metalness: .22, envMapIntensity: 1.3 });
  const front = plane(parent, sw, sh, glassMat, cx, sy, zf + .05, { receive: true });
  // dark shop base and frame
  box(parent, w + .08, .34, .18, M.steelBlack, cx, L.STREET_Y + .17, zf - .02, { cast: false });
  box(parent, w - .2, .16, .16, M.steelBlack, cx, sy + sh / 2 + .06, zf + .06, { cast: false });
  box(parent, .14, sh + .1, .16, M.steelBlack, cx - sw / 2 - .1, sy + .02, zf + .06, { cast: false });
  box(parent, .14, sh + .1, .16, M.steelBlack, cx + sw / 2 + .1, sy + .02, zf + .06, { cast: false });
  // mullions and door
  const mull = Math.max(2, Math.round(sw / 2.1));
  for (let i = 1; i < mull; i++) {
    const mx = cx - sw / 2 + (sw * i) / mull;
    if (b.shopType === 'cinema' && i === Math.ceil(mull / 2)) { box(parent, 1.3, 2.35, .12, M.steelBlack, mx, L.STREET_Y + 1.3, zf + .1, { cast: false }); box(parent, 1.08, 2.1, .03, M.steel, mx, L.STREET_Y + 1.28, zf + .17, { cast: false }); box(parent, .06, .6, .07, M.steel, mx + .48, L.STREET_Y + 1.25, zf + .22, { cast: false }); }
    else box(parent, .1, sh, .14, M.steelBlack, mx, sy, zf + .08, { cast: false });
  }
  // inner spotlights
  for (let i = 0; i < Math.max(2, Math.floor(sw / 2.6)); i++) {
    const lx = cx - sw * .34 + i * (sw * .68 / Math.max(1, Math.floor(sw / 2.6) - 1));
    box(parent, .35, .05, .22, M.steelBlack, lx, sy + sh / 2 - .1, zf + .12, { cast: false });
    box(parent, .22, .02, .1, b.lightMat || M.warmStrong, lx, sy + sh / 2 - .135, zf + .14, { cast: false });
  }
  // awning
  if (b.awning) {
    const aw = Math.min(sw + .3, w - .5), ad = 1.15;
    const awn = new THREE.Mesh(new THREE.BoxGeometry(aw, .08, ad), new THREE.MeshStandardMaterial({ map: b.awning, roughness: .72, metalness: .03, side: THREE.DoubleSide }));
    awn.position.set(cx, sy + sh / 2 + .01, zf + .52); awn.rotation.x = -.2; awn.castShadow = true; awn.receiveShadow = true; parent.add(awn);
    box(parent, aw, .26, .04, new THREE.MeshStandardMaterial({ map: b.awning, roughness: .75 }), cx, sy + sh / 2 - .22, zf + 1.07, { cast: false });
  }
  // sign board
  const signW = Math.min(w * .64, 6.0), signH = signW / 3.75;
  const signMat = new THREE.MeshStandardMaterial({ map: b.sign, emissiveMap: b.sign, emissive: 0xffffff, emissiveIntensity: 1.38, roughness: .38, metalness: .15, envMapIntensity: .8 });
  const sy2 = sy + sh / 2 + .44 + signH / 2;
  box(parent, signW + .18, signH + .16, .14, M.steelBlack, cx, sy2, zf + .13, { cast: false });
  plane(parent, signW, signH, signMat, cx, sy2, zf + .205, { receive: false });
  // sign backlight halo
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.glow, color: b.lightColor, transparent: true, opacity: .10, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  halo.position.set(cx, sy2, zf + .38); halo.scale.set(signW * 1.25, signH * 3.2, 1); parent.add(halo);
  // vertical blade sign
  if (b.blade) {
    const bw = .66, bh = 2.35, bx = b.bladeSide === 'left' ? b.x0 + .5 : b.x1 - .5;
    const by = sy + sh / 2 + 1.55 + bh / 2;
    box(parent, bw + .1, bh + .1, .13, M.steelBlack, bx, by, zf + .18, { cast: false });
    const mat = new THREE.MeshStandardMaterial({ map: b.blade, emissiveMap: b.blade, emissive: 0xffffff, emissiveIntensity: 1.46, roughness: .4, metalness: .1 });
    plane(parent, bw, bh, mat, bx, by, zf + .25, { receive: false });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.glow, color: b.lightColor, transparent: true, opacity: .11, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    sp.position.set(bx, by, zf + .36); sp.scale.set(bw * 3.0, bh * 1.7, 1); parent.add(sp);
  }
  // door step and pavement sign
  box(parent, 1.25, .06, .5, M.concreteCut, cx + (b.shopType === 'cinema' ? 0 : sw * .18), L.STREET_Y + .02, zf + .2, { cast: false });
  if (b.aBoard) {
    const ax = cx - sw * .27, az = zf + 1.35;
    box(parent, .48, .86, .05, M.steelBlack, ax, L.STREET_Y + .45, az, { rx: -.1, cast: true });
    box(parent, .44, .05, .6, M.steelBlack, ax, L.STREET_Y + .03, az, { cast: false });
    const abMat = new THREE.MeshStandardMaterial({ map: b.aBoard, emissiveMap: b.aBoard, emissive: 0xffffff, emissiveIntensity: 1.0, roughness: .7 });
    plane(parent, .4, .68, abMat, ax, L.STREET_Y + .54, az + .035, { rx: -.1, receive: false });
  }
  return { front, signY: sy2 };
}
function roofGear(parent, b, M, T, roofY) {
  const cx = (b.x0 + b.x1) / 2;
  const g = new THREE.Group(); g.position.set(cx, roofY, -9.35); parent.add(g);
  if (b.roof === 'water') {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.05, 1.7, 14), new THREE.MeshStandardMaterial({ color: 0x4a3325, roughness: .9, metalness: .05 }));
    tank.position.set(-1.6, 1.5, 0); tank.castShadow = true; g.add(tank);
    for (const y of [.9, 1.7, 2.25]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.02, .04, 6, 18), M.steelDark); ring.rotation.x = Math.PI / 2; ring.position.set(-1.6, y, 0); g.add(ring); }
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.12, .75, 14), M.steelDark); cap.position.set(-1.6, 2.75, 0); cap.castShadow = true; g.add(cap);
    for (const [dx, dz] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) box(g, .1, .65, .1, M.steelDark, -1.6 + dx, .32, dz, { cast: true });
  }
  if (b.roof === 'billboard') {
    // roof billboard
    const bw = 5.6, bh = 2.35, by = 2.1;
    box(g, bw + .25, bh + .25, .22, M.steelBlack, 0, by, .6, { cast: true });
    const mat = new THREE.MeshStandardMaterial({ map: T.billboard, emissiveMap: T.billboard, emissive: 0xffffff, emissiveIntensity: 1.35, roughness: .38, metalness: .1 });
    plane(g, bw, bh, mat, 0, by, .73, { receive: false });
    for (const dx of [-bw * .4, 0, bw * .4]) {
      box(g, .14, 1.7, .14, M.steelDark, dx, .9, .6, { cast: true });
      box(g, .1, .12, 2.9, M.steelDark, dx, .14, 0, { cast: false });
    }
    for (let i = -2; i <= 2; i++) { box(g, .18, .1, .32, M.steelBlack, i * bw * .2, by + bh / 2 + .18, .84, { cast: false }); }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.glow, color: 0xff5fae, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    sp.position.set(0, by, .9); sp.scale.set(bw * 1.5, bh * 2.4, 1); g.add(sp);
  }
  if (b.roof === 'hvac') {
    for (const [dx, dz, w] of [[-1.8, .4, 1.8], [.7, -.4, 1.3]]) {
      box(g, w, .85, 1.15, M.steelDark, dx, .55, dz, { cast: true });
      box(g, w * .86, .08, .9, M.concreteDark, dx, 1.01, dz, { cast: false });
      for (let k = 0; k < 3; k++) box(g, w * .8, .025, .05, M.black, dx, .35 + k * .14, dz + .58, { cast: false });
      cyl(g, .22, .22, .03, M.black, dx, 1.07, dz, { cast: false, seg: 16 });
    }
  }
  if (b.roof === 'antenna') {
    cyl(g, .055, .08, 4.6, M.steelDark, 1.8, 2.6, 0, { seg: 8, cast: true });
    for (let k = 0; k < 4; k++) box(g, 1.5 - k * .22, .04, .04, M.steelDark, 1.8, 1.6 + k * .7, 0, { cast: false });
    sphere(g, .07, M.redGlow, 1.8, 4.95, 0, { ws: 8, hs: 6, cast: false });
  }
  if (b.roof === 'box') {
    box(g, 1.8, .9, 1.2, M.steelDark, .5, .6, 0, { cast: true });
    box(g, 1.5, .6, .9, M.concreteDark, -1.0, .45, .5, { cast: true });
  }
  // roof parapet
  box(parent, b.x1 - b.x0, .28, .22, M.concreteDark, cx, roofY + .1, L.BLD_Z1 - .02, { cast: true });
  box(parent, .22, .28, 4.2, M.concreteDark, b.x0 + .05, roofY + .1, -9.35, { cast: false });
  box(parent, .22, .28, 4.2, M.concreteDark, b.x1 - .05, roofY + .1, -9.35, { cast: false });
}
function fireEscape(parent, b, M) {
  const x = b.x1 - 2.0, zf = L.BLD_Z1;
  for (let level = 0; level < 3; level++) {
    const y = 6.0 + level * 3.15;
    box(parent, 2.4, .08, .95, M.steelDark, x, y, zf + .42, { cast: true });
    for (let k = -11; k <= 11; k++) box(parent, .04, 1.02, .04, M.steelDark, x + k * .1, y + .52, zf + .88, { cast: false });
    box(parent, 2.32, .05, .05, M.steelDark, x, y + 1.04, zf + .88, { cast: false });
    for (const side of [-1, 1]) { box(parent, .05, 1.04, .05, M.steelDark, x + side * 1.2, y + .52, zf + .88, { cast: false }); box(parent, .05, .05, .9, M.steelDark, x + side * 1.2, y + 1.02, zf + .44, { cast: false }); }
    // ladder to next level
    if (level < 2) {
      const lad = new THREE.Mesh(new THREE.BoxGeometry(.42, .06, 1.1), M.steelDark); lad.position.set(x - .8, y + 1.5, zf + .45); lad.rotation.x = -.95; lad.castShadow = true; parent.add(lad);
      for (const s of [-.18, .18]) box(parent, .04, 3.0, .04, M.steelDark, x - .8 + s, y + 1.55, zf + .32, { rx: -.95, cast: false });
    }
  }
}

export function buildCity(scene, T, M) {
  const g = new THREE.Group(); g.name = 'city'; scene.add(g);
  const r = rng(777);
  // ------------------------------------------------ ground
  const roadT = T.asphalt.clone(); roadT.wrapS = roadT.wrapT = THREE.RepeatWrapping; roadT.repeat.set(9, 1.1); roadT.needsUpdate = true;
  const roadMat = new THREE.MeshPhysicalMaterial({ map: roadT, color: 0xd0d7e2, roughness: .34, metalness: .35, clearcoat: .5, clearcoatRoughness: .25, envMapIntensity: 1.25 });
  plane(g, 52, 6.2, roadMat, 0, 0, -2.3, { rx: -Math.PI / 2, receive: true });
  // sidewalks
  const walkT = T.pavers.clone(); walkT.wrapS = walkT.wrapT = THREE.RepeatWrapping; walkT.repeat.set(15, .9); walkT.needsUpdate = true;
  const walkMat = new THREE.MeshStandardMaterial({ map: walkT, color: 0x9ea4ab, roughness: .62, metalness: .12, envMapIntensity: .9 });
  box(g, 52, .1, 2.6, M.curb, 0, .05, -6.3, { cast: false, receive: true });
  plane(g, 52, 2.6, walkMat, 0, .102, -6.3, { rx: -Math.PI / 2, receive: true });
  const walkT2 = walkT.clone(); walkT2.repeat.set(15, .95); walkT2.needsUpdate = true;
  box(g, 52, .1, 2.4, M.curb, 0, .05, 2.0, { cast: false, receive: true });
  plane(g, 52, 2.4, new THREE.MeshStandardMaterial({ map: walkT2, color: 0xa6abb2, roughness: .58, metalness: .14, envMapIntensity: .95 }), 0, .102, 2.0, { rx: -Math.PI / 2, receive: true });
  // curb faces in lighter concrete
  box(g, 52, .12, .15, new THREE.MeshStandardMaterial({ color: 0x787f86, roughness: .8 }), 0, .06, .74, { cast: false });
  box(g, 52, .12, .15, new THREE.MeshStandardMaterial({ color: 0x787f86, roughness: .8 }), 0, .06, -5.46, { cast: false });
  // lane markings
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xe8e8e2, roughness: .38, metalness: .05, emissive: 0x181818, emissiveIntensity: .4, envMapIntensity: .5 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xd4a330, roughness: .45, metalness: .04 });
  const zs = [-3.825, -.675];
  for (const z of zs) {
    for (let x = -24; x <= 24; x += 3.6) {
      if (Math.abs(x - L.CROSS_X[0]) < 3.2 || Math.abs(x - L.CROSS_X[1]) < 3.2) continue;
      box(g, 1.7, .012, .11, whiteMat, x, .015, z, { cast: false });
    }
  }
  for (const z of [-2.34, -2.16]) {
    for (let x = -25.5; x < 25.5; x += 6.0) {
      if (Math.abs(x + 3 - L.CROSS_X[0]) < 4.2 || Math.abs(x + 3 - L.CROSS_X[1]) < 4.2) continue;
      box(g, 5.6, .012, .1, yellowMat, x + 3, .014, z, { cast: false });
    }
  }
  // zebra crossings
  for (const cx of L.CROSS_X) {
    for (let i = -3; i <= 3; i++) box(g, .42, .014, 5.92, whiteMat, cx + i * .85, .018, -2.3, { cast: false });
    // stop lines (eastbound far lanes, westbound near lanes)
    const dirEastStop = cx < 0 ? -1 : 1;
    if (cx < 0) {
      box(g, .32, .014, 3.05, whiteMat, cx - 2.35, .018, -3.82, { cast: false });
      box(g, .32, .014, 3.05, whiteMat, cx + 2.35, .018, -.78, { cast: false });
    } else {
      box(g, .32, .014, 3.05, whiteMat, cx + 2.35, .018, -3.82, { cast: false });
      box(g, .32, .014, 3.05, whiteMat, cx - 2.35, .018, -.78, { cast: false });
    }
  }
  // turn arrows (simple kits)
  for (const [ax, az, dir] of [[-19, -4.55, 1], [-19, -3.0, 1], [-7.5, -1.45, -1], [-7.5, .12, -1], [6.5, -4.55, 1], [19.8, -3.0, 1], [20.0, -1.45, -1], [5.5, .12, -1]]) {
    const w = .12, l = 1.5;
    box(g, l, .012, w, whiteMat, ax, .016, az, { cast: false });
    const s = new THREE.Shape(); s.moveTo(0, -.32); s.lineTo(.42, 0); s.lineTo(0, .32); s.closePath();
    const head = new THREE.Mesh(new THREE.ShapeGeometry(s), whiteMat); head.rotation.x = -Math.PI / 2; head.rotation.z = dir > 0 ? 0 : Math.PI; head.position.set(ax + dir * (l / 2), .017, az); head.receiveShadow = true; g.add(head);
  }
  // manhole covers
  for (const [mx, mz] of [[-8.8, -2.9], [7.3, -4.2], [17.5, -.9]]) {
    cyl(g, .46, .46, .02, new THREE.MeshStandardMaterial({ color: 0x2b2e32, roughness: .55, metalness: .55 }), mx, .013, mz, { seg: 24, cast: false, parent: g });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.46, .025, 6, 24), M.steelDark); ring.rotation.x = Math.PI / 2; ring.position.set(mx, .027, mz); g.add(ring);
  }
  // puddles
  for (const [px, pz, sx, sz] of [[-18.5, -1.2, 2.2, .8], [2.5, -4.2, 1.7, .6], [16.5, -2.0, 2.6, .9], [-4.0, .2, 1.2, .4], [-22, -6.4, 1.6, .5]]) {
    const pm = new THREE.MeshPhysicalMaterial({ color: 0x0a1118, roughness: .03, metalness: .55, transparent: true, opacity: .55, clearcoat: 1, envMapIntensity: 1.8, depthWrite: false });
    const p = new THREE.Mesh(new THREE.CircleGeometry(1, 26), pm); p.rotation.x = -Math.PI / 2; p.scale.set(sx, sz, 1); p.position.set(px, .021, pz); p.receiveShadow = true; g.add(p);
  }
  // ------------------------------------------------ buildings
  const awningRed = awningTexture('#732621', '#d8c6a7', 11);
  const awningGreen = awningTexture('#234c3c', '#dbcda9', 13);
  const awningPurple = awningTexture('#3a243f', '#9c6fa5', 17);
  const shopUse = { ramen: T.shopRamen, cinema: T.shopCinema, books: T.shopBooks, mart: T.shopMart, bar: T.shopBar, news: T.shopNews };
  const defs = [
    { id: 'ramen', x0: -24.8, x1: -15.8, h: 13.0, kind: 'brick', wall: '#6a3b2f', trim: '#2a1c16', seed: 101, shopType: 'ramen', shop: T.shopRamen, sign: T.signs.ramen, blade: T.vSigns.ramen, bladeSide: 'right', lightColor: 0xff8d44, lightMat: M.warmStrong, awning: awningRed, roof: 'water', sideTex: T.brickRed, interiorGlow: 1.5, lit: .45, aBoard: T.signs.ramen },
    { id: 'cinema', x0: -15.2, x1: -6.4, h: 15.4, kind: 'panel', wall: '#3d4350', trim: '#11151b', seed: 202, shopType: 'cinema', shop: T.shopCinema, sign: T.signs.cinema, blade: T.vSigns.cinema, bladeSide: 'left', lightColor: 0xff4f9d, lightMat: M.magentaGlow, awning: null, roof: 'antenna', sideTex: T.brickDark, interiorGlow: 1.42, lit: .4, fireEscape: true },
    { id: 'books', x0: -5.8, x1: 1.8, h: 11.2, kind: 'plaster', wall: '#7a654c', trim: '#2d2419', seed: 303, shopType: 'books', shop: T.shopBooks, sign: T.signs.books, blade: null, lightColor: 0xffc16b, lightMat: M.warmStrong, awning: awningGreen, roof: 'hvac', sideTex: T.brickCream, interiorGlow: 1.42, lit: .5, aBoard: T.signs.books },
    { id: 'mart', x0: 2.4, x1: 11.2, h: 14.2, kind: 'brick', wall: '#2c4e4a', trim: '#122a27', seed: 404, shopType: 'mart', shop: T.shopMart, sign: T.signs.mart, blade: T.vSigns.mart, bladeSide: 'right', lightColor: 0x6ef7dd, lightMat: M.coolGlow, awning: null, roof: 'hvac', sideTex: T.brickTeal, interiorGlow: 1.55, lit: .46 },
    { id: 'bar', x0: 11.8, x1: 21.4, h: 12.0, kind: 'plaster', wall: '#4b3447', trim: '#1a1119', seed: 505, shopType: 'bar', shop: T.shopBar, sign: T.signs.bar, blade: T.vSigns.bar, bladeSide: 'left', lightColor: 0xff4fa8, lightMat: M.magentaGlow, awning: awningPurple, roof: 'billboard', sideTex: T.brickDark, interiorGlow: 1.5, lit: .44 },
    { id: 'news', x0: 22.0, x1: 25.4, h: 8.6, kind: 'brick', wall: '#3f3833', trim: '#14110f', seed: 606, shopType: 'news', shop: T.shopNews, sign: T.signs.news, blade: null, lightColor: 0xffd36b, lightMat: M.warmStrong, awning: null, roof: 'box', sideTex: T.brickDark, interiorGlow: 1.4, lit: .4 },
  ];
  for (const b of defs) {
    const w = b.x1 - b.x0, cx = (b.x0 + b.x1) / 2, h = b.h, baseY = L.STREET_Y;
    // body with textured side walls and roof
    const sideTex = b.sideTex.clone(); sideTex.wrapS = sideTex.wrapT = THREE.RepeatWrapping; sideTex.repeat.set(Math.max(1.2, w / 3.5), Math.max(1.2, h / 2.2)); sideTex.needsUpdate = true;
    const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, color: b.wall, roughness: .9, metalness: .02, envMapIntensity: .45 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x25282c, roughness: .9, metalness: .04 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 4.3), [sideMat, sideMat, roofMat, roofMat, sideMat, sideMat]);
    body.position.set(cx, baseY + h / 2, -9.35); body.castShadow = true; body.receiveShadow = true; g.add(body);
    // front facade
    const facade = makeFacade({ width: w, height: h, wall: b.wall, kind: b.kind, seed: b.seed, trim: b.trim, lit: b.lit });
    facadePlane(g, w, h, facade, cx, baseY + h / 2, L.BLD_Z1 + .02, b.kind === 'panel' ? .76 : .84);
    // rear elevation (visible while orbiting) with its own scattered lit windows
    const rear = makeFacade({ width: w, height: h, wall: b.wall, kind: b.kind, seed: b.seed + 900, trim: b.trim, lit: .3, shopBase: '#0a0b0e' });
    const rearMat = new THREE.MeshStandardMaterial({ map: rear.map, emissiveMap: rear.emissive, emissive: 0xffffff, emissiveIntensity: .62, roughness: .9, metalness: .02, envMapIntensity: .35 });
    plane(g, w, h, rearMat, cx, baseY + h / 2, L.BLD_Z0 - .02, { ry: Math.PI, receive: true });
    // rear service pipework and a couple of wall lamps
    for (const px of [b.x0 + .35, b.x1 - .35]) cyl(g, .055, .055, h - .6, M.steelDark, px, baseY + (h - .6) / 2, L.BLD_Z0 - .12, { seg: 8, cast: false });
    for (const [lx, ly] of [[cx - w * .26, 4.1], [cx + w * .24, 8.0]]) {
      if (ly > h - 1) continue;
      box(g, .18, .12, .22, M.steelBlack, lx, ly, L.BLD_Z0 - .12, { cast: false });
      box(g, .16, .04, .14, M.warmStrong, lx, ly - .075, L.BLD_Z0 - .16, { cast: false });
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.glow, color: 0xffc27a, transparent: true, opacity: .17, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      sp.position.set(lx, ly - .1, L.BLD_Z0 - .28); sp.scale.set(1.15, 1.15, 1); g.add(sp);
    }
    if (b.id === 'cinema' || b.id === 'bar') {
      const vs = b.id === 'cinema' ? T.vSigns.cinema : T.vSigns.bar;
      const m = new THREE.MeshStandardMaterial({ map: vs, emissiveMap: vs, emissive: 0xffffff, emissiveIntensity: 1.4, roughness: .4, metalness: .1 });
      plane(g, .62, 2.2, m, b.id === 'cinema' ? cx - w * .28 : cx + w * .26, baseY + Math.min(h - 2, 8.5), L.BLD_Z0 - .26, { ry: Math.PI, receive: false });
      box(g, .72, 2.3, .12, M.steelBlack, b.id === 'cinema' ? cx - w * .28 : cx + w * .26, baseY + Math.min(h - 2, 8.5), L.BLD_Z0 - .19, { cast: false });
    }
    // storefront
    shopfront(g, b, M, T);
    // fire escape
    if (b.fireEscape) fireEscape(g, b, M);
    // roof
    roofGear(g, b, M, T, baseY + h);
    // base plinth and drainpipes at facade edges
    box(g, w + .16, .5, .28, M.concreteDark, cx, baseY + .25, L.BLD_Z1 + .08, { cast: false });
    for (const px of [b.x0 + .22, b.x1 - .22]) {
      cyl(g, .07, .07, h - .5, M.steelDark, px, baseY + (h - .5) / 2, L.BLD_Z1 + .14, { seg: 8, cast: false });
      for (const yy of [3.2, 6.5, 9.8]) if (yy < h - 1) box(g, .22, .06, .2, M.steelDark, px, yy, L.BLD_Z1 + .12, { cast: false });
    }
    // faint neon wash stripe below the shop sign
    box(g, w - 1.2, .035, .04, new THREE.MeshStandardMaterial({ color: 0x050505, emissive: b.lightColor, emissiveIntensity: 1.1, roughness: .4 }), cx, baseY + 3.48, L.BLD_Z1 + .2, { cast: false });
  }
  // ------------------------------------------------ roof-level wires between buildings
  const wireMat = new THREE.MeshStandardMaterial({ color: 0x08090b, roughness: .8 });
  for (const [x0, y0, x1, y1, z, sag] of [[-15.5, 9.2, -6.5, 10.4, -7.0, .8], [-6.2, 7.8, 2.1, 9.0, -7.0, .7], [11.4, 8.6, 21.8, 7.8, -7.0, .8]]) {
    const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * sag, z]); }
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, .018, 5, false), wireMat); g.add(tube);
  }
  // ------------------------------------------------ wet reflections and glows
  const addReflection = (x, z0, z1, width, map, color = 0xffffff, opacity = .5) => {
    const len = Math.abs(z1 - z0), cz = (z0 + z1) / 2;
    const mat = new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const p = plane(g, width, len, mat, x, .115, cz, { rx: -Math.PI / 2, receive: false });
    p.renderOrder = 2; return p;
  };
  addReflection(-20.3, -7.0, -1.5, 2.4, T.streakWarm, 0xffb06a, .38);
  addReflection(-10.8, -7.0, -2.0, 2.6, T.streakPink, 0xff78bb, .33);
  addReflection(-2.0, -7.0, -2.2, 1.8, T.streakGold, 0xffd084, .32);
  addReflection(6.8, -7.0, -1.8, 2.8, T.streakCool, 0x7ff6e4, .34);
  addReflection(16.6, -7.0, -2.0, 2.6, T.streakPink, 0xff5cab, .37);
  addReflection(23.7, -7.0, -4.0, 1.2, T.streakGold, 0xffce82, .3);
  // light pools under shop canopies
  for (const [x, z, col, s] of [[-20.3, -5.7, 0xff9d58, 4.5], [-10.8, -5.6, 0xff6cae, 4.2], [-2.0, -5.6, 0xffc275, 3.8], [6.8, -5.7, 0x8fffe0, 4.5], [16.6, -5.6, 0xff66b6, 4.2], [23.7, -5.6, 0xffd27e, 2.8]]) {
    const m = new THREE.MeshBasicMaterial({ map: T.poolWarm, color: col, transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const p = plane(g, s, s, m, x, .12, z, { rx: -Math.PI / 2, receive: false }); p.renderOrder = 1;
  }
  // wet sidewalk sheen strips
  for (const [x, w, c] of [[-20, 4.6, 0xffb06a], [-10.6, 5.0, 0xff77bc], [6.8, 5.0, 0x85ffe7], [16.5, 4.6, 0xff6cae]]) {
    const m = new THREE.MeshBasicMaterial({ map: T.streakWarm, color: c, transparent: true, opacity: .18, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const p = plane(g, w, 2.4, m, x, .108, 2.0, { rx: -Math.PI / 2, receive: false }); p.renderOrder = 1;
  }
  return { group: g, buildings: defs };
}

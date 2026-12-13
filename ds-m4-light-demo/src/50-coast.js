/* ============================== coast =================================== */
function rockGeometry(seed, squash = 0.72) {
  const g = new THREE.IcosahedronGeometry(1, 1);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = Math.sin(v.x * 12.9898 + v.y * 78.233 + v.z * 37.719 + seed) * 43758.5453;
    const k = 1 + (n - Math.floor(n) - 0.5) * 0.55;
    v.multiplyScalar(k);
    v.y *= squash;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

function glowTexture(size = 128, inner = "rgba(255,238,204,1)", outer = "rgba(255,238,204,0)") {
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, inner);
  grd.addColorStop(0.28, inner);
  grd.addColorStop(0.55, outer.replace(",0)", ",0.35)"));
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

let GLOW_TEX = null;
function glowSprite(scale, color = C.lamp, opacity = 0.85) {
  if (!GLOW_TEX) GLOW_TEX = glowTexture();
  const m = new THREE.SpriteMaterial({
    map: GLOW_TEX, color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, fog: false
  });
  const s = new THREE.Sprite(m);
  s.scale.setScalar(scale);
  return s;
}

function initCoast() {
  const stone = toonMat({ color: 0x33506a });
  const stoneDark = toonMat({ color: 0x24384f });
  const ink = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });

  /* ---------------- island ------------------------------------------------- */
  const island = new THREE.Group();
  island.position.copy(WORLD.islandCenter);
  G.scene.add(island);
  G.island = island;

  // plateau
  const plateauGeo = new THREE.CylinderGeometry(WORLD.islandRadius, WORLD.islandRadius + 2.2, 5.6, 18, 3);
  plateauGeo.translate(0, 0.2, 0);
  const plateau = new THREE.Mesh(plateauGeo, stone);
  plateau.position.y = -0.6;
  addOutline(plateau, 0.09);
  island.add(plateau);

  // a dark skirt so the island meets the water without a hard seam
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(WORLD.islandRadius + 2.4, WORLD.islandRadius + 5.5, 3.2, 20, 1, true), stoneDark);
  skirt.position.y = -2.1;
  island.add(skirt);

  // ring of boulders around the shore
  const rockGeos = [rockGeometry(1.7), rockGeometry(4.2), rockGeometry(9.1)];
  const rockSet = [];
  for (let i = 0; i < 54; i++) {
    const a = (i / 54) * TAU + rand(-0.05, 0.05);
    const rr = WORLD.islandRadius - rand(0.4, 3.4);
    const s = rand(1.1, 3.4) * (i % 5 === 0 ? 1.35 : 1);
    rockSet.push({
      x: Math.cos(a) * rr,
      y: rand(-0.5, 2.2),
      z: Math.sin(a) * rr,
      sx: s * rand(1.0, 1.7), sy: s * rand(0.55, 0.95), sz: s,
      ry: rand(0, TAU), geo: i % 3
    });
  }
  // craggy interior for the tower footing
  for (let i = 0; i < 22; i++) {
    const a = rand(0, TAU), rr = rand(2.6, 8.2);
    const s = rand(0.9, 2.3);
    rockSet.push({
      x: Math.cos(a) * rr, y: rand(1.2, 2.5), z: Math.sin(a) * rr,
      sx: s * rand(1, 1.6), sy: s * rand(0.5, 0.9), sz: s,
      ry: rand(0, TAU), geo: i % 3
    });
  }
  addRockInstances(island, rockSet, rockGeos, stone, ink);

  /* ---------------- sea stacks (hazards) ----------------------------------- */
  const stacks = [
    { x: -28, z: -22, r: 3.8, h: 7.6, seed: 0 },
    { x: -9.5, z: -1.5, r: 3.1, h: 6.0, seed: 1 },
    { x: 24, z: -36, r: 3.4, h: 6.4, seed: 2 },
    { x: -40, z: -46, r: 4.2, h: 7.0, seed: 0 },
    { x: 36, z: -14, r: 3.0, h: 5.0, seed: 1 },
    { x: -46, z: -12, r: 3.2, h: 5.4, seed: 1 }
  ];
  G.hazards = [];
  G.stackGroup = new THREE.Group();
  G.scene.add(G.stackGroup);
  stacks.forEach((s, i) => {
    const g = rockGeos[i % 3];
    const group = new THREE.Group();
    group.position.set(s.x, 0, s.z);
    const main = new THREE.Mesh(g, i % 2 ? stone : stoneDark);
    main.scale.set(s.r, s.h, s.r * 0.86);
    main.position.y = s.h * 0.34;
    main.rotation.y = rand(0, TAU);
    group.add(main);
    const cap = new THREE.Mesh(rockGeos[(i + 1) % 3], stone);
    cap.scale.set(s.r * 0.62, s.h * 0.28, s.r * 0.6);
    cap.position.set(rand(-1, 1), s.h * 0.82, rand(-1, 1));
    cap.rotation.set(rand(-0.3, 0.3), rand(0, TAU), rand(-0.3, 0.3));
    group.add(cap);
    G.stackGroup.add(group);
    const outline = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide }));
    outline.scale.copy(main.scale).multiplyScalar(1.055);
    outline.position.copy(main.position);
    outline.rotation.copy(main.rotation);
    group.add(outline);
    G.hazards.push({ x: s.x, z: s.z, r: s.r * 0.86, mesh: group });
  });

  /* ---------------- harbor: pier, torii, lanterns, huts --------------------- */
  const harbor = new THREE.Group();
  G.scene.add(harbor);
  G.harbor = harbor;

  const wood = toonMat({ color: 0x3a566b });
  const woodDark = toonMat({ color: 0x213447 });
  const vermilion = toonMat({ color: C.vermilion });
  const paperMat = toonMat({ color: C.paper });

  const pierAngle = Math.atan2(WORLD.dock.x - WORLD.pierRoot.x, WORLD.dock.z - WORLD.pierRoot.z);
  const pierLen = WORLD.pierRoot.distanceTo(WORLD.dock) + 6;
  const pier = new THREE.Group();
  pier.position.set((WORLD.dock.x + WORLD.pierRoot.x) / 2, 0, (WORLD.dock.z + WORLD.pierRoot.z) / 2);
  pier.rotation.y = pierAngle;
  harbor.add(pier);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.5, pierLen), wood);
  deck.position.y = 2.05;
  addOutline(deck, 0.07);
  pier.add(deck);

  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, pierLen), woodDark);
  railL.position.set(-2.1, 3.0, 0);
  pier.add(railL);
  const railR = railL.clone();
  railR.position.x = 2.1;
  pier.add(railR);
  for (let i = 0; i < 6; i++) {
    const z = -pierLen / 2 + 0.8 + i * (pierLen - 1.6) / 5;
    for (const sx of [-2.1, 2.1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.0, 6), woodDark);
      post.position.set(sx, 2.55, z);
      pier.add(post);
    }
    const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 3.6, 7), woodDark);
    pile.position.set(i % 2 ? -1.5 : 1.5, 0.4, z);
    pier.add(pile);
  }

  // torii gate at the root of the pier
  const torii = new THREE.Group();
  torii.position.set(WORLD.pierRoot.x + 1.5, 2.3, WORLD.pierRoot.z + 1.0);
  torii.rotation.y = pierAngle + Math.PI / 2;
  harbor.add(torii);
  for (const sx of [-2.3, 2.3]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 5.2, 8), vermilion);
    pillar.position.set(sx, 2.6, 0);
    pillar.rotation.z = sx > 0 ? -0.035 : 0.035;
    addOutline(pillar, 0.05);
    torii.add(pillar);
  }
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.34, 0.5), vermilion);
  topBeam.position.y = 5.35;
  addOutline(topBeam, 0.05);
  torii.add(topBeam);
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.2, 0.62), woodDark);
  topCap.position.y = 5.58;
  torii.add(topCap);
  const midBeam = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.26, 0.4), vermilion);
  midBeam.position.y = 4.3;
  torii.add(midBeam);

  // paper lanterns hanging under the torii beam
  G.lanterns = [];
  for (const sx of [-2.3, 2.3]) {
    const lg = new THREE.Group();
    lg.position.set(sx * 0.86, 4.55, 0.1);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), new THREE.MeshBasicMaterial({ color: 0xf6e7c4 }));
    body.scale.y = 1.25;
    lg.add(body);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 8), woodDark);
    cap.position.y = 0.56;
    lg.add(cap);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 4), woodDark);
    cord.position.y = 0.9;
    lg.add(cord);
    const glow = glowSprite(2.6, 0xffdfae, 0.55);
    lg.add(glow);
    torii.add(lg);
    G.lanterns.push({ group: lg, glow, phase: rand(0, 10) });
  }

  // a lantern post at the head of the pier, the warmest point in the scene
  const postMat = toonMat({ color: 0x2a3f52 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 3.4, 6), postMat);
  post.position.set(WORLD.dock.x - 2.6, 3.7, WORLD.dock.z + 1.2);
  harbor.add(post);
  const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.62), new THREE.MeshBasicMaterial({ color: 0xffdda6 }));
  lampBox.position.set(WORLD.dock.x - 2.6, 5.5, WORLD.dock.z + 1.2);
  harbor.add(lampBox);
  const dockGlow = glowSprite(7.0, 0xffc98a, 0.5);
  dockGlow.position.copy(lampBox.position);
  harbor.add(dockGlow);
  G.dockGlow = dockGlow;
  const dockLight = new THREE.PointLight(0xffc07a, 26, 34, 1.4);
  dockLight.position.copy(lampBox.position);
  G.scene.add(dockLight);

  // keeper's hut beside the tower on the island
  const hut = new THREE.Group();
  hut.position.set(WORLD.islandCenter.x + 6.2, 2.6, WORLD.islandCenter.z + 5.2);
  hut.rotation.y = -0.5;
  G.scene.add(hut);
  const hutBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 3.2), toonMat({ color: 0xd9cdb2 }));
  hutBody.position.y = 1.2;
  addOutline(hutBody, 0.05);
  hut.add(hutBody);
  const roofGeo = new THREE.ConeGeometry(4.0, 1.7, 4, 1);
  roofGeo.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofGeo, toonMat({ color: 0x17263a, flatShading: true }));
  roof.position.y = 3.2;
  roof.scale.set(1.15, 1, 0.95);
  addOutline(roof, 0.05);
  hut.add(roof);
  const windowMat = new THREE.MeshBasicMaterial({ color: 0xffdca4 });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), windowMat);
  win.position.set(0.4, 1.45, 1.62);
  hut.add(win);
  const hutGlow = glowSprite(3.2, 0xffc98a, 0.35);
  hutGlow.position.set(0.4, 1.45, 2.0);
  hut.add(hutGlow);

  /* ---------------- the far shore ----------------------------------------- */
  const shore = new THREE.Group();
  G.scene.add(shore);
  const shoreMat = toonMat({ color: 0x1a2c3e });
  const landShape = new THREE.Shape();
  landShape.moveTo(30, 34);
  landShape.lineTo(120, 30);
  landShape.lineTo(120, -120);
  landShape.lineTo(34, -60);
  landShape.quadraticCurveTo(28, -30, 33, 4);
  landShape.quadraticCurveTo(34, 18, 30, 34);
  const landGeo = new THREE.ExtrudeGeometry(landShape, { depth: 5, bevelEnabled: false });
  landGeo.rotateX(Math.PI / 2);
  const land = new THREE.Mesh(landGeo, shoreMat);
  land.position.y = 1.6;
  shore.add(land);

  // pines on the shore, pure silhouette
  const pineGeo = new THREE.ConeGeometry(1, 3.2, 5, 1);
  const pineMat = toonMat({ color: 0x122235 });
  const pineCount = 54;
  const pines = new THREE.InstancedMesh(pineGeo, pineMat, pineCount * 3);
  const tmpM = new THREE.Matrix4();
  const tmpQ = new THREE.Quaternion();
  const tmpS = new THREE.Vector3();
  const tmpP = new THREE.Vector3();
  let pi = 0;
  for (let i = 0; i < pineCount; i++) {
    const x = rand(36, 96), z = rand(-46, 26);
    const s = rand(0.8, 2.0);
    const y = 1.6 + s * 1.0;
    for (let k = 0; k < 3; k++) {
      tmpP.set(x + rand(-0.4, 0.4), y + k * s * 1.5, z + rand(-0.4, 0.4));
      tmpS.setScalar(s * (1 - k * 0.22));
      tmpQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand(0, TAU));
      tmpM.compose(tmpP, tmpQ, tmpS);
      pines.setMatrixAt(pi++, tmpM);
    }
  }
  pines.count = pi;
  pines.frustumCulled = false;
  shore.add(pines);

  /* ---------------- mooring slots beside the pier -------------------------- */
  const slots = [];
  for (let i = 0; i < 9; i++) {
    const t = 0.25 + i * 0.075;
    const x = lerp(WORLD.pierRoot.x, WORLD.dock.x, t) + (i % 2 ? 4.4 : -4.4);
    const z = lerp(WORLD.pierRoot.z, WORLD.dock.z, t) + (i % 2 ? -1.0 : 1.2);
    slots.push(new THREE.Vector3(x, 0, z));
  }
  G.harbor = { group: harbor, pier, torii, dock: WORLD.dock, slots, lanterns: G.lanterns };
}

function addRockInstances(parent, set, geos, mat, inkMat) {
  const buckets = [[], [], []];
  set.forEach((r) => buckets[r.geo].push(r));
  buckets.forEach((list, gi) => {
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(geos[gi], mat, list.length);
    const outline = new THREE.InstancedMesh(geos[gi], inkMat, list.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const p = new THREE.Vector3();
    const s = new THREE.Vector3();
    const e = new THREE.Euler();
    list.forEach((r, i) => {
      e.set(rand(-0.1, 0.1), r.ry, rand(-0.1, 0.1));
      q.setFromEuler(e);
      p.set(r.x, r.y, r.z);
      s.set(r.sx, r.sy, r.sz);
      m.compose(p, q, s);
      mesh.setMatrixAt(i, m);
      s.multiplyScalar(1.10);
      m.compose(p, q, s);
      outline.setMatrixAt(i, m);
    });
    mesh.frustumCulled = false;
    outline.frustumCulled = false;
    parent.add(mesh);
    parent.add(outline);
  });
}

function updateCoast(t) {
  if (G.lanterns) {
    for (const l of G.lanterns) {
      const f = 0.42 + 0.16 * Math.sin(t * 7.1 + l.phase) + 0.08 * Math.sin(t * 13.3 + l.phase * 2.1);
      l.glow.material.opacity = f;
    }
  }
}

/* =============================== ships ================================== */
const SHIP = {
  L: 9.0, W: 3.3, D: 1.55,
  cruise: 3.15,
  beamRange: 74,
  beamHalf: 11.5 * DEG,
  dockRadius: 12.0,
  arriveRadius: 3.4
};

let SAIL_TEX = null;
function sailTexture() {
  if (SAIL_TEX) return SAIL_TEX;
  const c = makeCanvas(256, 320);
  const g = c.getContext("2d");
  g.fillStyle = "#e9dfc7";
  g.fillRect(0, 0, 256, 320);
  // cloth seams
  g.strokeStyle = "rgba(30,45,62,0.18)";
  g.lineWidth = 2;
  for (let i = 1; i < 9; i++) {
    g.beginPath(); g.moveTo(0, i * 35.5); g.lineTo(256, i * 35.5); g.stroke();
  }
  // a vermilion sun, painted not printed
  g.fillStyle = "#c4412b";
  g.beginPath();
  g.arc(128, 132, 74, 0, Math.PI * 2);
  g.fill();
  // ink brush streak under the mark
  g.strokeStyle = "rgba(12,20,30,0.55)";
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(46, 246);
  g.bezierCurveTo(96, 232, 150, 258, 212, 240);
  g.stroke();
  // frayed bottom edge
  const grd = g.createLinearGradient(0, 268, 0, 320);
  grd.addColorStop(0, "rgba(233,223,199,0)");
  grd.addColorStop(1, "rgba(150,160,165,0.45)");
  g.fillStyle = grd;
  g.fillRect(0, 268, 256, 52);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  SAIL_TEX = t;
  return t;
}

let HULL_GEO = null, DECK_GEO = null, SAIL_GEO = null;
function hullGeometry() {
  if (HULL_GEO) return HULL_GEO;
  const cols = 18, rows = 10;
  const positions = [], uvs = [], indices = [];
  for (let i = 0; i <= cols; i++) {
    const u = i / cols;
    const taper = Math.pow(Math.sin(Math.PI * u), 0.34);
    const sheer = 0.34 * Math.pow(Math.abs(2 * u - 1), 2.1);
    for (let j = 0; j <= rows; j++) {
      const v = -1 + (2 * j) / rows;
      const x = v * (SHIP.W / 2) * taper;
      const y = -SHIP.D * (1 - Math.pow(Math.abs(v), 1.7)) * taper + sheer + 0.18;
      const z = (u - 0.5) * SHIP.L;
      positions.push(x, y, z);
      uvs.push(u, j / rows);
    }
  }
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const a = i * (rows + 1) + j, b = a + 1, c = a + rows + 1, d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  HULL_GEO = g;
  return g;
}

function deckGeometry() {
  if (DECK_GEO) return DECK_GEO;
  const cols = 16, rows = 4;
  const positions = [], indices = [];
  for (let i = 0; i <= cols; i++) {
    const u = i / cols;
    const taper = Math.pow(Math.sin(Math.PI * u), 0.34);
    const sheer = 0.34 * Math.pow(Math.abs(2 * u - 1), 2.1);
    for (let j = 0; j <= rows; j++) {
      const v = -1 + (2 * j) / rows;
      positions.push(v * (SHIP.W / 2) * taper * 0.94, sheer + 0.16, (u - 0.5) * SHIP.L);
    }
  }
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const a = i * (rows + 1) + j, b = a + 1, c = a + rows + 1, d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  DECK_GEO = g;
  return g;
}

function sailGeometry() {
  if (SAIL_GEO) return SAIL_GEO;
  const g = new THREE.PlaneGeometry(4.8, 5.4, 10, 8);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const u = (x / 4.8) + 0.5, v = (y / 5.4) + 0.5;
    const billow = Math.sin(Math.PI * u) * Math.pow(Math.sin(Math.PI * 0.92 * v + 0.12), 1.1);
    p.setZ(i, billow * 0.72);
    p.setY(i, y - Math.abs(x) * 0.03);
  }
  g.computeVertexNormals();
  SAIL_GEO = g;
  return g;
}

const SHIP_COLORS = {
  hull: new THREE.Color(0x2b4257),
  hullDark: new THREE.Color(0x1b3044),
  deck: new THREE.Color(0x1d2f42),
  deckDark: new THREE.Color(0x16293c),
  sail: new THREE.Color(0xffffff),
  sailDark: new THREE.Color(0x2c4259),
  trim: new THREE.Color(0xc4412b),
  trimDark: new THREE.Color(0x3a1712)
};

function buildShip() {
  const group = new THREE.Group();
  group.rotation.order = "YXZ";

  const hullMat = toonMat({ color: SHIP_COLORS.hull });
  const deckMat = toonMat({ color: SHIP_COLORS.deck });
  const sailMat = toonMat({ color: 0xffffff, map: sailTexture(), side: THREE.DoubleSide });
  const trimMat = toonMat({ color: SHIP_COLORS.trim });
  const mastMat = toonMat({ color: 0x1a2836 });

  const hull = new THREE.Mesh(hullGeometry(), hullMat);
  addOutline(hull, 0.06);
  group.add(hull);

  const deck = new THREE.Mesh(deckGeometry(), deckMat);
  group.add(deck);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 7.6, 6), mastMat);
  mast.position.set(0, 3.9, 0.4);
  group.add(mast);

  const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.2, 5), mastMat);
  yard.rotation.z = Math.PI / 2;
  yard.position.set(0, 6.55, 0.55);
  group.add(yard);

  const sail = new THREE.Mesh(sailGeometry(), sailMat);
  sail.position.set(0, 4.15, 0.62);
  sail.scale.setScalar(0.92);
  group.add(sail);

  // vermilion pennant
  const penGeo = new THREE.BufferGeometry();
  penGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, -0.5, 0, 1.15, -0.22, 0], 3));
  penGeo.setIndex([0, 1, 2]);
  penGeo.computeVertexNormals();
  const pennant = new THREE.Mesh(penGeo, new THREE.MeshBasicMaterial({ color: C.vermilion, side: THREE.DoubleSide }));
  pennant.position.set(0, 7.7, 0.55);
  group.add(pennant);

  // stern lantern
  const lantern = new THREE.Group();
  lantern.position.set(0, 1.6, -SHIP.L * 0.41);
  const lg = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
  lantern.add(lg);
  const glow = glowSprite(2.4, 0xffb877, 0.55);
  lantern.add(glow);
  group.add(lantern);

  // wake: two painted strokes trailing from the bow, no texture
  const wg = new THREE.BufferGeometry();
  const wpos = [
    0.9, 0, 0.4, 2.4, 0, -7.5, 1.3, 0, -7.5,
    -0.9, 0, 0.4, -1.3, 0, -7.5, -2.4, 0, -7.5,
    0.4, 0, 1.2, 1.0, 0, -3.0, -0.4, 0, 1.2
  ];
  wg.setAttribute("position", new THREE.Float32BufferAttribute(wpos, 3));
  wg.computeVertexNormals();
  const wake = new THREE.Mesh(wg, new THREE.MeshBasicMaterial({
    color: 0xdfe4dc, transparent: true, depthWrite: false, opacity: 0.30, side: THREE.DoubleSide
  }));
  wake.renderOrder = 2;
  group.add(wake);
  wake.visible = true;

  const riggingGeo = new THREE.BufferGeometry();
  riggingGeo.setAttribute("position", new THREE.Float32BufferAttribute([
    0, 7.5, 0.4, 0, 0.6, SHIP.L * 0.47,
    0, 7.5, 0.4, 0, 0.6, -SHIP.L * 0.47
  ], 3));
  const rigging = new THREE.LineSegments(riggingGeo, new THREE.LineBasicMaterial({ color: 0x0d1722, transparent: true, opacity: 0.7 }));
  group.add(rigging);

  group.userData = { hullMat, deckMat, sailMat, trimMat, glow, wake, sail, pennant };
  return group;
}

let WAKE_TEX = null;
function wakeTexture() {
  if (WAKE_TEX) return WAKE_TEX;
  const c = makeCanvas(256, 256);
  const g = c.getContext("2d");
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(240,238,226,0.9)";
  g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const t = i / 26;
    g.globalAlpha = (1 - t) * 0.55 + 0.08;
    g.lineWidth = 2 + (1 - t) * 6;
    g.beginPath();
    const y = 12 + t * 236;
    const spread = 18 + t * 96;
    g.moveTo(128 - spread, y);
    g.quadraticCurveTo(128, y - 10 - t * 24, 128 + spread, y);
    g.stroke();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  WAKE_TEX = t;
  return t;
}

/* --------------------------- ship behaviour ------------------------------ */
function spawnShip() {
  if (G.ships.length >= 3 + G.storm) return null;
  // spawn on the far arc, in open water: never inside the rocks
  let x = 0, z = 0;
  for (let tries = 0; tries < 24; tries++) {
    const a = rand(-2.62, -0.52);
    const r = rand(50, 70);
    x = WORLD.lampPos.x + Math.cos(a) * r;
    z = WORLD.lampPos.z + Math.sin(a) * r;
    let clear = true;
    for (const h of G.hazards) {
      if (Math.hypot(h.x - x, h.z - z) < Math.max(20, h.r + 14)) { clear = false; break; }
    }
    if (clear && Math.hypot(x - WORLD.harborMouth.x, z - WORLD.harborMouth.z) > 26) break;
  }
  const ship = buildShip();
  ship.position.set(x, 0, z);
  const harbor = WORLD.harborMouth;
  const heading = Math.atan2(harbor.x - x, harbor.z - z);
  const s = {
    group: ship,
    pos: new THREE.Vector2(x, z),
    heading,
    speed: SHIP.cruise * rand(0.85, 1.15),
    lit: 0,
    litFlash: 0,
    state: "sailing",
    age: 0,
    dockTimer: 0,
    slot: null,
    phase: rand(0, TAU),
    scale: rand(1.14, 1.42),
    bob: rand(0, 10)
  };
  ship.scale.setScalar(s.scale);
  ship.rotation.y = heading;
  G.scene.add(ship);
  G.ships.push(s);
  return s;
}

function nearestHazard(x, z) {
  let best = null, bd = Infinity;
  for (const h of G.hazards) {
    const d = (h.x - x) * (h.x - x) + (h.z - z) * (h.z - z);
    if (d < bd) { bd = d; best = h; }
  }
  return best;
}

function shipIsLit(s) {
  if (G.state !== "playing") return false;
  const dx = s.pos.x - WORLD.lampPos.x;
  const dz = s.pos.y - WORLD.lampPos.z;
  const dist = Math.hypot(dx, dz);
  if (dist > SHIP.beamRange || dist < 3) return false;
  const ang = Math.atan2(dx, dz);
  const diff = Math.abs(angleDelta(ang, G.beam.angle));
  // the cone widens with distance, so widen the test a little as well
  const half = SHIP.beamHalf + Math.atan(2.0 / Math.max(dist, 6)) * 0.6;
  return diff < half;
}

function updateShips(dt, t) {
  const mouth = WORLD.harborMouth;
  for (let i = G.ships.length - 1; i >= 0; i--) {
    const s = G.ships[i];
    s.age += dt;
    const g = s.group;

    if (s.state === "wreck") {
      s.dockTimer += dt;
      g.position.y = damp(g.position.y, seaHeight(s.pos.x, s.pos.y, t, G.storm) - 1.4, 2.0, dt);
      g.rotation.z = damp(g.rotation.z, -0.55, 1.6, dt);
      g.rotation.x = damp(g.rotation.x, 0.18, 1.6, dt);
      if (s.dockTimer > 2.6) {
        G.scene.remove(g);
        G.ships.splice(i, 1);
      }
      continue;
    }

    if (s.state === "docking") {
      s.dockTimer += dt;
      const target = s.slot || mouth;
      const dx = target.x - s.pos.x, dz = target.z - s.pos.y;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.8) {
        const desired = Math.atan2(dx, dz);
        s.heading += clamp(angleDelta(s.heading, desired), -1.8 * dt, 1.8 * dt);
        s.pos.x += Math.sin(s.heading) * s.speed * 0.9 * dt;
        s.pos.y += Math.cos(s.heading) * s.speed * 0.9 * dt;
      }
      const sink = clamp((s.dockTimer - 1.1) / 1.1, 0, 1);
      g.position.set(s.pos.x, seaHeight(s.pos.x, s.pos.y, t, G.storm) * (1 - sink) + 0.4 * sink, s.pos.y);
      g.rotation.y = s.heading;
      g.scale.setScalar(s.scale * (1 - sink * 0.35));
      g.traverse((o) => { if (o.material && o.material.transparent) o.material.opacity = 1 - sink; });
      if (s.dockTimer > 2.2) {
        moorenShip(s);
        G.scene.remove(g);
        G.ships.splice(i, 1);
      }
      continue;
    }

    // ---- steering ------------------------------------------------------
    const inBeam = s.ambient ? true : shipIsLit(s);
    // the light lingers on the sails for a moment after the beam moves on
    s.litTimer = inBeam ? 1.5 : Math.max(0, (s.litTimer || 0) - dt);
    const litNow = inBeam || s.litTimer > 0;
    s.lit = damp(s.lit, litNow ? 1 : 0, litNow ? 7 : 2.6, dt);
    if (litNow) s.litFlash = Math.min(1, s.litFlash + dt * 3);

    const dxHarbor = mouth.x - s.pos.x, dzHarbor = mouth.z - s.pos.y;
    const distHarbor = Math.hypot(dxHarbor, dzHarbor);
    let desired;
    if (litNow) {
      desired = Math.atan2(dxHarbor, dzHarbor);
    } else {
      const hz = nearestHazard(s.pos.x, s.pos.y);
      const near = hz && Math.hypot(hz.x - s.pos.x, hz.z - s.pos.y) < 42;
      desired = near ? Math.atan2(hz.x - s.pos.x, hz.z - s.pos.y) : Math.atan2(dxHarbor, dzHarbor);
    }
    const turn = litNow ? 0.85 : 0.26;
    s.heading += clamp(angleDelta(s.heading, desired), -turn * dt, turn * dt);
    // a little wander while blind
    if (!litNow) s.heading += Math.sin(t * 0.7 + s.phase) * 0.06 * dt;

    const speed = s.speed * (litNow ? 1.22 : 0.94) * (1 + (G.storm - 1) * 0.05);
    s.pos.x += Math.sin(s.heading) * speed * dt;
    s.pos.y += Math.cos(s.heading) * speed * dt;

    // arrived?
    if (distHarbor < SHIP.dockRadius && litNow) {
      s.state = "docking";
      s.dockTimer = 0;
      s.slot = G.harbor && G.harbor.slots ? G.harbor.slots[G.docked % G.harbor.slots.length] : null;
      if (!s.ambient) {
        const mult = 1 + G.combo * 0.25;
        const gain = Math.round(100 * mult);
        G.score += gain;
        G.combo = Math.min(5, G.combo + 1);
        G.docked += 1;
        G.oil = Math.min(WORLD.oilMax, G.oil + 4);
        showFloaterAt(g, "+" + gain, "vermilion", "big");
        toast(MESSAGES.dock);
      }
      continue;
    }

    // rocks
    if (!s.ambient) {
      for (const hz of G.hazards) {
        const d = Math.hypot(hz.x - s.pos.x, hz.z - s.pos.y);
        if (d < hz.r + 1.1) {
          wreckShip(s);
          break;
        }
      }
    }
    if (s.state === "wreck") continue;

    // never sail out of the world
    const fromLamp = Math.hypot(s.pos.x - WORLD.lampPos.x, s.pos.y - WORLD.lampPos.z);
    if (fromLamp > 118) {
      s.heading = Math.atan2(WORLD.lampPos.x - s.pos.x, WORLD.lampPos.z - s.pos.y);
    }

    // ---- transform -----------------------------------------------------
    const h = seaHeight(s.pos.x, s.pos.y, t, G.storm);
    const h2 = seaHeight(s.pos.x + Math.sin(s.heading) * 2.2, s.pos.y + Math.cos(s.heading) * 2.2, t, G.storm);
    const pitch = clamp((h2 - h) * 0.16, -0.14, 0.14);
    g.position.set(s.pos.x, h + 0.62 * s.scale, s.pos.y);
    g.rotation.y = s.heading;
    g.rotation.x = damp(g.rotation.x, -pitch + Math.sin(t * 0.9 + s.bob) * 0.035, 3, dt);
    g.rotation.z = damp(g.rotation.z, Math.sin(t * 0.75 + s.bob * 1.7) * 0.055, 3, dt);

    // ---- look: dark silhouette -> lit print ------------------------------
    const ud = g.userData;
    ud.hullMat.color.lerpColors(SHIP_COLORS.hullDark, SHIP_COLORS.hull, s.lit);
    ud.deckMat.color.lerpColors(SHIP_COLORS.deckDark, SHIP_COLORS.deck, s.lit);
    ud.sailMat.color.lerpColors(SHIP_COLORS.sailDark, SHIP_COLORS.sail, s.lit);
    ud.sailMat.emissive.setRGB(0.06 * s.lit, 0.05 * s.lit, 0.03 * s.lit);
    ud.glow.material.opacity = 0.25 + 0.45 * s.lit;
    ud.wake.material.opacity = 0.18 + 0.4 * s.lit;
    ud.pennant.visible = s.lit > 0.25;
    if (s.litFlash > 0) s.litFlash = Math.max(0, s.litFlash - dt * 0.6);
  }
}

function wreckShip(s) {
  s.state = "wreck";
  s.dockTimer = 0;
  G.wrecks += 1;
  G.combo = 0;
  kickCamera(1.0);
  toast(MESSAGES.wreck + " · " + G.wrecks + "/3");
  spawnDebris(s.pos.x, s.pos.y);
  // sail falls
  const ud = s.group.userData;
  ud.sail.rotation.z = 0.5;
  if (G.wrecks >= WORLD.maxWrecks) {
    endGame("wrecked");
  }
}

function moorenShip(s) {
  const slot = s.slot || WORLD.dock;
  const g = new THREE.Group();
  const hull = new THREE.Mesh(hullGeometry(), toonMat({ color: 0x1a2a3c }));
  hull.scale.setScalar(0.7);
  addOutline(hull, 0.06);
  g.add(hull);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 5, 5), toonMat({ color: 0x14202c }));
  mast.position.y = 2.6;
  mast.scale.setScalar(0.7);
  g.add(mast);
  g.position.set(slot.x + rand(-0.8, 0.8), 0.35, slot.z + rand(-1.6, 1.6));
  g.rotation.y = rand(0, TAU);
  g.scale.setScalar(0.72);
  G.scene.add(g);
  G.moorings.push(g);
  if (G.moorings.length > 9) {
    const old = G.moorings.shift();
    G.scene.remove(old);
  }
}

const debris = [];
function spawnDebris(x, z) {
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(rand(0.5, 1.6), 0.16, rand(0.28, 0.5)),
      toonMat({ color: i % 2 ? 0x24384c : 0x16232f })
    );
    m.position.set(x + rand(-2, 2), 0.4, z + rand(-2, 2));
    m.rotation.set(rand(-0.4, 0.4), rand(0, TAU), rand(-0.4, 0.4));
    G.scene.add(m);
    debris.push({ mesh: m, life: rand(5, 9), spin: rand(-0.8, 0.8), phase: rand(0, 6) });
  }
}

function updateDebris(dt, t) {
  for (let i = debris.length - 1; i >= 0; i--) {
    const d = debris[i];
    d.life -= dt;
    d.mesh.position.y = damp(d.mesh.position.y, seaHeight(d.mesh.position.x, d.mesh.position.z, t, G.storm) + 0.1 - (9 - d.life) * 0.06, 3, dt);
    d.mesh.rotation.y += d.spin * dt;
    d.mesh.rotation.z = Math.sin(t * 0.8 + d.phase) * 0.2;
    if (d.life <= 0) {
      G.scene.remove(d.mesh);
      debris.splice(i, 1);
    }
  }
}

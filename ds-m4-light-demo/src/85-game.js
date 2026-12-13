/* ============================== game logic =============================== */
const BARREL = { oil: 11, radius: 0.62, height: 1.35 };

let BARREL_GEO = null, BARREL_RING = null;

function initGame() {
  G.barrelGroup = new THREE.Group();
  G.scene.add(G.barrelGroup);
  G.hoverBarrel = null;
  G.pointer = { x: 0, y: 0 };
  G.gameOverAt = 0;
  G.introT = 0;
  G.elapsed = 0;
  G.storm = 1;
  G.oil = WORLD.oilMax;
  G.score = 0;
  G.docked = 0;
  G.wrecks = 0;
  G.combo = 0;
  G.ships = [];
  G.barrels = [];
  G.spawnTimer = 3.0;
  G.barrelTimer = 3.4;
  G.ambientTimer = 0;

  // ambient traffic so the title screen is not an empty sea
  for (let i = 0; i < 3; i++) {
    const s = spawnShip();
    if (s) { s.ambient = true; s.pos.set(rand(-40, 20), rand(-70, -45)); s.heading = Math.atan2(WORLD.harborMouth.x - s.pos.x, WORLD.harborMouth.z - s.pos.y); }
  }
}

function startGame() {
  G.state = "playing";
  G.introT = 0;
  G.elapsed = 0;
  G.storm = 1;
  G.oil = WORLD.oilMax;
  G.score = 0;
  G.docked = 0;
  G.wrecks = 0;
  G.combo = 0;
  G.spawnTimer = 1.6;
  G.barrelTimer = 4.0;
  G.beamDead = false;
  for (const s of G.ships) G.scene.remove(s.group);
  G.ships.length = 0;
  clearBarrels();
  document.body.classList.add("playing");
  toast("灯を掲げよ — the watch begins");
}

function endGame(reason) {
  if (G.state !== "playing") return;
  G.state = "over";
  G.reason = reason;
  G.gameOverAt = G.time;
  G.combo = 0;
  document.body.classList.remove("playing");
  setTimeout(() => showGameOver(reason), 1500);
}

function restartGame() {
  hideGameOver();
  for (const s of G.ships) G.scene.remove(s.group);
  G.ships.length = 0;
  clearBarrels();
  for (let i = G.moorings.length - 1; i >= 0; i--) G.scene.remove(G.moorings[i]);
  G.moorings.length = 0;
  for (let i = debris.length - 1; i >= 0; i--) G.scene.remove(debris[i].mesh);
  debris.length = 0;
  startGame();
}

function clearBarrels() {
  for (const b of G.barrels) G.barrelGroup.remove(b.group);
  G.barrels.length = 0;
  G.hoverBarrel = null;
}

/* ------------------------------- barrels --------------------------------- */
function buildBarrel() {
  if (!BARREL_GEO) {
    BARREL_GEO = new THREE.CylinderGeometry(BARREL.radius, BARREL.radius * 0.94, BARREL.height, 12, 1);
    BARREL_RING = new THREE.TorusGeometry(BARREL.radius * 1.02, 0.055, 4, 14);
    BARREL_RING.rotateX(Math.PI / 2);
  }
  const g = new THREE.Group();
  const body = new THREE.Mesh(BARREL_GEO, toonMat({ color: 0x2d4a60 }));
  addOutline(body, 0.05);
  g.add(body);
  for (const y of [-0.34, 0.34]) {
    const ring = new THREE.Mesh(BARREL_RING, toonMat({ color: C.vermilion }));
    ring.position.y = y * BARREL.height;
    g.add(ring);
  }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(BARREL.radius * 0.9, BARREL.radius * 0.9, 0.1, 10), toonMat({ color: 0xd8cdb2 }));
  cap.position.y = BARREL.height / 2;
  g.add(cap);
  const glow = glowSprite(2.0, 0xffd9a4, 0.4);
  g.add(glow);
  g.userData = { glow, body };
  return g;
}

function spawnBarrel() {
  if (G.barrels.length >= 6) return;
  const g = buildBarrel();
  let x, z;
  const lane = rng();
  if (lane < 0.55) {
    x = rand(-46, 46);
    z = rand(2, 24);
  } else if (lane < 0.8) {
    x = rand(-58, -30);
    z = rand(-22, 16);
  } else {
    x = rand(26, 52);
    z = rand(-18, 12);
  }
  const b = {
    group: g,
    x, z,
    phase: rand(0, TAU),
    drift: rand(0.10, 0.26),
    axis: rand(-0.6, 0.6),
    age: 0,
    life: rand(17, 26),
    collecting: -1,
    scale: rand(0.92, 1.12)
  };
  g.position.set(x, 0, z);
  g.scale.setScalar(b.scale);
  G.barrelGroup.add(g);
  G.barrels.push(b);
}

function updateBarrels(dt, t) {
  for (let i = G.barrels.length - 1; i >= 0; i--) {
    const b = G.barrels[i];
    const g = b.group;
    b.age += dt;

    if (b.collecting >= 0) {
      b.collecting += dt;
      const k = clamp(b.collecting / 0.55, 0, 1);
      g.position.y = b.lastY + k * 3.2;
      g.scale.setScalar(b.scale * (1 - k * 0.85));
      g.rotation.y += dt * 6;
      if (b.collecting > 0.6) {
        G.barrelGroup.remove(g);
        G.barrels.splice(i, 1);
      }
      continue;
    }

    b.x += Math.sin(t * 0.18 + b.phase) * b.drift * dt * 2.0 + b.drift * dt * 0.9;
    b.z += Math.cos(t * 0.14 + b.phase * 1.3) * b.drift * dt * 1.4 - b.drift * dt * 0.5;
    const h = seaHeight(b.x, b.z, t, G.storm);
    b.lastY = h + 0.25;
    g.position.set(b.x, h + 0.25, b.z);
    g.rotation.z = Math.sin(t * 0.8 + b.phase) * 0.16;
    g.rotation.x = Math.cos(t * 0.65 + b.phase) * 0.12;
    g.rotation.y += dt * 0.25;

    const fade = b.age > b.life - 3 ? clamp((b.life - b.age) / 3, 0, 1) : 1;
    const hovered = G.hoverBarrel === b;
    g.userData.glow.material.opacity = (hovered ? 0.85 : 0.38) * fade;
    g.scale.setScalar(b.scale * (hovered ? 1.16 : 1));

    if (b.age > b.life) {
      G.barrelGroup.remove(g);
      G.barrels.splice(i, 1);
    }
  }
}

/** Pick the barrel nearest to the pointer in screen space. */
function pickBarrel() {
  let best = null, bestD = 42;
  const w = window.innerWidth, h = window.innerHeight;
  const v = new THREE.Vector3();
  for (const b of G.barrels) {
    if (b.collecting >= 0) continue;
    v.set(b.x, b.lastY || 0, b.z).project(G.camera);
    if (v.z > 1) continue;
    const sx = (v.x * 0.5 + 0.5) * w;
    const sy = (-v.y * 0.5 + 0.5) * h;
    const d = Math.hypot(sx - G.pointer.x, sy - G.pointer.y);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best;
}

function collectBarrel(b) {
  if (b.collecting >= 0) return;
  b.collecting = 0;
  const gain = BARREL.oil;
  G.oil = Math.min(WORLD.oilMax, G.oil + gain);
  b.group.getWorldPosition(tmpVec);
  showFloater(tmpVec, "+" + gain + " oil", "vermilion");
  toast(MESSAGES.oil, 900);
  // a quick vermilion spark
  for (let i = 0; i < 7; i++) {
    const s = glowSprite(rand(0.5, 1.2), 0xd9553c, 0.85);
    s.position.copy(b.group.position).add(new THREE.Vector3(rand(-0.6, 0.6), rand(-0.2, 0.9), rand(-0.6, 0.6)));
    G.scene.add(s);
    sparks.push({ sprite: s, vy: rand(0.6, 1.8), life: rand(0.4, 0.9), max: 0.9 });
  }
}

const sparks = [];
function updateSparks(dt) {
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.life -= dt;
    s.sprite.position.y += s.vy * dt;
    s.vy *= 0.96;
    s.sprite.material.opacity = Math.max(0, s.life / s.max);
    if (s.life <= 0) {
      G.scene.remove(s.sprite);
      sparks.splice(i, 1);
    }
  }
}

const tmpVec = new THREE.Vector3();

/* ------------------------------- progression ------------------------------ */
function updateProgression(dt, t) {
  if (G.state !== "playing") return;
  G.elapsed += dt;
  G.introT += dt;

  const nextStorm = Math.min(WORLD.maxStorm, 1 + Math.floor(G.elapsed / WORLD.stormStep));
  if (nextStorm > G.storm) {
    G.storm = nextStorm;
    toast(MESSAGES.storm + " · " + G.storm, 1600);
    kickCamera(0.25);
  }

  G.oil = Math.max(0, G.oil - (0.62 + 0.235 * G.storm) * dt);
  if (G.oil <= 0) {
    endGame("dark");
  } else if (G.oil < 22 && !G.lowOilWarned) {
    G.lowOilWarned = true;
    toast(MESSAGES.lowOil, 1800);
  } else if (G.oil > 30) {
    G.lowOilWarned = false;
  }

  G.spawnTimer -= dt;
  if (G.spawnTimer <= 0) {
    spawnShip();
    G.spawnTimer = Math.max(1.9, 5.9 - G.storm * 0.62) * rand(0.8, 1.25);
  }

  G.barrelTimer -= dt;
  if (G.barrelTimer <= 0) {
    spawnBarrel();
    G.barrelTimer = rand(4.4, 7.4) * (1 - (G.storm - 1) * 0.03);
  }
}

function updateAmbient(dt, t) {
  // keep a couple of silhouettes on the water while the title screen is up
  if (G.state !== "title") return;
  G.ambientTimer -= dt;
  if (G.ambientTimer <= 0) {
    if (G.ships.length < 3) spawnShip();
    G.ambientTimer = 6;
  }
}

function updateGame(dt, t) {
  if (G.state === "playing") updateProgression(dt, t);
  updateAmbient(dt, t);
  updateShips(dt, t);
  updateBarrels(dt, t);
  updateDebris(dt, t);
  updateSparks(dt);

  if (G.state === "playing") {
    G.hoverBarrel = pickBarrel();
  } else {
    G.hoverBarrel = null;
  }
  if (G.ui) G.ui.updateHover(G.hoverBarrel);
}

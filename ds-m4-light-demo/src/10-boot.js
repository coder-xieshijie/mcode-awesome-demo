/* ============================================================================
   LAST LIGHT — 灯守
   A single-file, ukiyo-e styled 3D lighthouse game.
   All geometry, textures, shaders and effects are procedural.
   Three.js r169 is the only external dependency (pinned, from CDN).
   ========================================================================= */

const MODEL_REPORT = {
  title: "Last Light",
  build: "2026-12-13",
  featuresImplemented: [
    "Mouse-driven lighthouse beam: the cursor's x position swings the beam through 195°, damped so the lamp has weight, with a slight tilt from the cursor's y",
    "Ships inside the cone turn for the harbor and light up (paper sail, vermilion sun, lit hull); ships left dark steer for the nearest rocks and drop to a near-black silhouette — the beam is both the tool and the readability",
    "A short afterglow keeps a ship 'lit' for 1.5 s after the beam leaves it, so a fast sweep still counts",
    "Oil burns continuously (faster with each storm step); barrels drift on the swell, are highlighted under the cursor and collected by clicking them, with a projected hover ring and a vermilion spark",
    "Storm steps every 22 s up to 6: more ships, faster ships, taller waves, denser rain, more frequent lightning, stronger camera shake, darker cloud deck",
    "Score per docked ship with a rising multiplier for consecutive docks; game over at 3 wrecks or an empty lamp, with two distinct end states, a start screen and restart by button or R",
    "Procedural woodblock look: four-step toon ramp, inverted-hull ink outlines, indigo / Prussian blue / paper / single vermilion accent, in-engine paper veil and ink vignette",
    "Custom ocean shader shared with CPU buoyancy: six-step banded water, chiselled line work, seigaiha scallops in the near field, painted foam from a procedural brush-stroke texture, shore foam, fog fade, glints and lightning response",
    "Curling wave crests built as extruded claw silhouettes with a cream lip tube and foam fingers, bobbing on the same height field",
    "Rain as one batched line draw, jagged lightning with branches plus sky and screen flash, moon and contour-lined woodblock clouds in a procedural sky dome",
    "Lighthouse island with instanced boulders, a banded tower, lantern room, keeper's hut, stone lantern, harbor pier on piles, vermilion torii, hanging paper lanterns and a warm dock light",
    "Ship wakes, moorings that accumulate at the pier as ships dock, wreck debris that sinks, camera shake on a wreck, opening dolly-in and mouse parallax",
    "Eval panel (E) with live-measured FPS now and average, p95 frame time, draw calls, triangles, caught runtime errors and an entity breakdown",
    "Adaptive pixel ratio when the measured frame rate stays below 44 fps"
  ],
  knownLimitations: [
    "No audio: the storm is silent",
    "No shadow maps; depth reads from toon banding, fog and ink outlines",
    "Ships are kinematic and do not avoid each other, so two can overlap near the harbor mouth",
    "The beam is a cone shader plus one SpotLight: rocks occlude it by depth test but do not cast shadows into it",
    "Wave crests are rigid silhouettes that bob with the height field instead of deforming with it",
    "The beam angle is a linear mapping of the cursor's x across the window, not a ray through the water, so the cursor is a crank rather than a pointer",
    "Requires WebGL2 and one-time network access for the pinned three.js module (r169) from a CDN; no offline bundle",
    "Mouse only; no touch or gamepad input",
    "Balance was tuned in headless Chrome against a scripted keeper, not with a human playtest"
  ]
};

/* ---------------- error capture (registered before anything else loads) -- */
const ERRORS = { count: 0, log: [] };
function noteError(where, err) {
  ERRORS.count += 1;
  const msg = (err && (err.stack || err.message)) || String(err);
  ERRORS.log.push(where + ": " + msg);
  if (ERRORS.log.length > 8) ERRORS.log.shift();
  const el = document.getElementById("mErrors");
  if (el) { el.textContent = String(ERRORS.count); el.classList.toggle("warn", ERRORS.count > 0); }
}
window.addEventListener("error", (e) => noteError("window.error", e.error || e.message));
window.addEventListener("unhandledrejection", (e) => noteError("unhandledrejection", e.reason));

/* ---------------- three.js, pinned --------------------------------------- */
const THREE_VERSION = "0.169.0";
const THREE_SOURCES = [
  "https://cdn.jsdelivr.net/npm/three@" + THREE_VERSION + "/build/three.module.js",
  "https://unpkg.com/three@" + THREE_VERSION + "/build/three.module.js",
  "https://esm.sh/three@" + THREE_VERSION
];

let THREE = null;
const CDN_LOG = [];
for (const src of THREE_SOURCES) {
  try {
    THREE = await import(src);
    CDN_LOG.push("loaded " + src);
    break;
  } catch (err) {
    CDN_LOG.push("failed " + src + " — " + (err && err.message));
  }
}
if (!THREE) {
  noteError("three.js", new Error("no CDN source could be loaded"));
  const fatal = document.getElementById("fatal");
  const msg = document.getElementById("fatalMsg");
  if (msg) msg.textContent = "Three.js r" + THREE_VERSION + " could not be loaded. This page needs a network connection the first time it runs. Tried: " + THREE_SOURCES.join(", ");
  if (fatal) fatal.hidden = false;
  throw new Error("three.js unavailable");
}

/* ============================ palette ==================================== */
const C = {
  paper: 0xefe6d2,
  paperDim: 0xcfc2a6,
  paperMute: 0xa99c83,
  ink: 0x070c13,
  inkSoft: 0x0d1725,
  indigoDeep: 0x08111d,
  indigo: 0x101d31,
  prussian: 0x1b3a5c,
  wave: 0x2c5578,
  waveLight: 0x4b7794,
  mist: 0x93a7b8,
  vermilion: 0xc4412b,
  vermilionLit: 0xd9553c,
  lamp: 0xffe9c4
};
const col = (hex) => new THREE.Color(hex);
/** Raw-shader colour: components equal to the authored sRGB bytes. */
const srgb = (hex) => new THREE.Color(hex).convertLinearToSRGB();
const CSS = {
  paper: "#efe6d2",
  vermilion: "#c4412b"
};

/* ============================ world layout =============================== */
const WORLD = {
  seaY: 0,
  islandCenter: new THREE.Vector3(-18, 0, -8),
  islandRadius: 12.5,
  lampHeight: 15.4,
  harborMouth: new THREE.Vector3(12, 0, 1),
  dock: new THREE.Vector3(18, 0, -5),
  pierRoot: new THREE.Vector3(26, 0, -13),
  seaRadius: 260,
  stormStep: 22,
  maxStorm: 6,
  oilMax: 100,
  maxWrecks: 3
};
WORLD.lampPos = new THREE.Vector3(WORLD.islandCenter.x, WORLD.lampHeight, WORLD.islandCenter.z);

/* ============================ small utils ================================ */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
const smoothstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const wrapAngle = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const angleDelta = (a, b) => wrapAngle(b - a);

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20261213);
const rand = (a, b) => a + (b - a) * rng();
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(rng() * arr.length)];

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
}

/** Procedural paper grain tile, also exposed to CSS for the HTML panels. */
function paperGrainCanvas(size = 180) {
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  const img = g.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const n = 214 + Math.random() * 41;
    img.data[i * 4] = n;
    img.data[i * 4 + 1] = n;
    img.data[i * 4 + 2] = n;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // a few long fibres
  g.globalAlpha = 0.1;
  g.strokeStyle = "#ffffff";
  for (let i = 0; i < 26; i++) {
    g.lineWidth = Math.random() * 1.1 + 0.3;
    g.beginPath();
    const x = Math.random() * size, y = Math.random() * size;
    g.moveTo(x, y);
    g.bezierCurveTo(x + 40, y + rand(-12, 12), x + 90, y + rand(-18, 18), x + size * 0.7, y + rand(-24, 24));
    g.stroke();
  }
  return c;
}
function installCssGrain() {
  const url = paperGrainCanvas(180).toDataURL("image/png");
  document.documentElement.style.setProperty("--grain", 'url("' + url + '")');
}

/** Seamless value-ish noise tile used for canvas marks (sail, lantern paper). */
function noiseTile(size = 128, seed = 7) {
  const r = mulberry32(seed);
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  const img = g.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = 210 + r() * 45;
    img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v * 0.98; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

/* ============================ shared state =============================== */
const G = {
  scene: null, camera: null, renderer: null,
  state: "title",           // title | playing | over
  time: 0, dt: 0, realTime: 0,
  storm: 1, stormTimer: 0,
  score: 0, combo: 0, docked: 0, wrecks: 0,
  oil: WORLD.oilMax,
  ships: [], barrels: [], wrecksList: [], moorings: [], floaters: [],
  hazards: [], shoreFoam: [],
  beam: { angle: Math.PI, targetAngle: Math.PI, tilt: 0.05, targetTilt: 0.05, on: true },
  mouse: { x: 0.5, y: 0.45, px: 0, py: 0, down: false },
  cameraRig: null,
  sea: null, foamRing: null,
  rain: null, lightning: null,
  spawnTimer: 2.5, barrelTimer: 5.0,
  selected: null,
  paused: false,
  elapsed: 0
};

const MESSAGES = {
  start: "取舵 — take the helm",
  oil: "油 — oil taken",
  dock: "入港 — a hull in the harbor",
  wreck: "座礁 — a hull on the rocks",
  storm: "嵐 — the storm deepens",
  lowOil: "灯油が尽きる — the lamp is running dry"
};

/* =====================================================================
   MARIO 3D — first-person platformer
   Single-file build: three.js r187 is inlined by tools/build.mjs
   ===================================================================== */

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const hudCanvas = $('hud');
const hudCtx = hudCanvas.getContext('2d');
const params = new URLSearchParams(location.search);
const CAPTURE = params.has('capture');
const SIM_MODE = params.has('sim');
const AUTO_MODE = params.has('auto') || CAPTURE || SIM_MODE;

const V3 = THREE.Vector3;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
const smooth = (t) => t * t * (3 - 2 * t);
const lerpAngle = (a, b, t) => a + ((((b - a + Math.PI) % TAU) + TAU) % TAU - Math.PI) * t;
const TAU = Math.PI * 2;

/* ---------- renderer / scene / camera ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;

const scene = new THREE.Scene();
const colliders = [];
scene.fog = new THREE.Fog(0xd2efff, 90, 330);

const camera = new THREE.PerspectiveCamera(74, window.innerWidth / window.innerHeight, 0.08, 800);
camera.rotation.order = 'YXZ';

const hemi = new THREE.HemisphereLight(0xe2f6ff, 0x7ea650, 1.4);
scene.add(hemi);

const sunLight = new THREE.DirectionalLight(0xfff4d8, 2.45);
sunLight.position.set(26, 48, 22);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -34;
sunLight.shadow.camera.right = 34;
sunLight.shadow.camera.top = 34;
sunLight.shadow.camera.bottom = -34;
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 160;
sunLight.shadow.bias = -0.00035;
sunLight.shadow.normalBias = 0.035;
scene.add(sunLight);
scene.add(sunLight.target);

/* ---------- canvas texture helpers ---------- */
function makeTexture(w, h, draw, opts = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = opts.smooth ? THREE.LinearFilter : THREE.NearestFilter;
  t.minFilter = opts.smooth ? THREE.LinearMipmapLinearFilter : THREE.NearestMipmapNearestFilter;
  t.anisotropy = 4;
  t.generateMipmaps = true;
  return t;
}

function tiled(texture, rx, ry) {
  const t = texture.clone();
  t.needsUpdate = true;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

function noiseDots(g, w, h, count, colors, size = 2) {
  for (let i = 0; i < count; i++) {
    g.fillStyle = colors[(Math.random() * colors.length) | 0];
    const s = size * (0.6 + Math.random() * 1.2);
    g.fillRect((Math.random() * w) | 0, (Math.random() * h) | 0, s, s);
  }
}

/* ---------- textures ---------- */
const TEX = {};

TEX.brick = makeTexture(128, 128, (g, w, h) => {
  g.fillStyle = '#6e2614';
  g.fillRect(0, 0, w, h);
  const rows = 4, bh = h / rows, bw = w / 2;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (bw / 2);
    for (let c = -1; c < 3; c++) {
      const x = c * bw + off + 2, y = r * bh + 2, ww = bw - 4, hh = bh - 4;
      const grad = g.createLinearGradient(x, y, x, y + hh);
      grad.addColorStop(0, '#cf6a3d');
      grad.addColorStop(0.5, '#b9522b');
      grad.addColorStop(1, '#9c3f22');
      g.fillStyle = grad;
      g.fillRect(x, y, ww, hh);
      g.fillStyle = 'rgba(255,220,190,.30)';
      g.fillRect(x + 2, y + 2, ww - 4, 3);
      g.fillStyle = 'rgba(60,16,6,.35)';
      g.fillRect(x + 2, y + hh - 4, ww - 4, 3);
      g.fillStyle = 'rgba(255,255,255,.05)';
      for (let k = 0; k < 3; k++) g.fillRect(x + 4 + k * 11, y + 8 + (k % 2) * 6, 6, 2);
    }
  }
  noiseDots(g, w, h, 140, ['rgba(0,0,0,.12)', 'rgba(255,255,255,.07)'], 2);
});

TEX.question = makeTexture(128, 128, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#ffdd63');
  grad.addColorStop(0.55, '#ffc22e');
  grad.addColorStop(1, '#f0a10f');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,248,196,.85)';
  g.fillRect(0, 0, w, 5);
  g.fillRect(0, 0, 5, h);
  g.fillStyle = 'rgba(161,86,3,.55)';
  g.fillRect(0, h - 6, w, 6);
  g.fillRect(w - 6, 0, 6, h);
  g.strokeStyle = '#b46a05';
  g.lineWidth = 9;
  g.strokeRect(4.5, 4.5, w - 9, h - 9);
  // rivets
  for (const [x, y] of [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]]) {
    g.fillStyle = '#8a4a04';
    g.beginPath(); g.arc(x, y, 5.5, 0, TAU); g.fill();
    g.fillStyle = '#ffe08a';
    g.beginPath(); g.arc(x - 1.4, y - 1.4, 2.1, 0, TAU); g.fill();
  }
  g.font = "900 84px 'Courier New', monospace";
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 13;
  g.strokeStyle = '#8a4a04';
  g.strokeText('?', w / 2, h / 2 + 8);
  g.fillStyle = '#fff8e0';
  g.fillText('?', w / 2, h / 2 + 8);
});

TEX.used = makeTexture(128, 128, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#a7794b');
  grad.addColorStop(1, '#7b5230');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#5c3a1e';
  g.lineWidth = 10;
  g.strokeRect(5, 5, w - 10, h - 10);
  for (const [x, y] of [[19, 19], [w - 19, 19], [19, h - 19], [w - 19, h - 19]]) {
    g.fillStyle = '#5a3418';
    g.beginPath(); g.arc(x, y, 5.4, 0, TAU); g.fill();
  }
  noiseDots(g, w, h, 120, ['rgba(0,0,0,.12)', 'rgba(255,255,255,.05)'], 2);
});

TEX.grass = makeTexture(128, 128, (g, w, h) => {
  g.fillStyle = '#4e9b36';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = ['#5cae3f', '#438b2e', '#66bb47', '#3b7d28'][(Math.random() * 4) | 0];
    const s = 1 + ((Math.random() * 3) | 0);
    g.fillRect((Math.random() * w) | 0, (Math.random() * h) | 0, s, s);
  }
  for (let i = 0; i < 18; i++) {
    g.strokeStyle = 'rgba(120,200,90,.55)';
    g.lineWidth = 1;
    const x = Math.random() * w, y = Math.random() * h;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1, y - 4); g.stroke();
  }
});

TEX.dirt = makeTexture(128, 128, (g, w, h) => {
  g.fillStyle = '#8a5631';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = ['#7a4826', '#9a6440', '#6b3c20', '#a8714a'][(Math.random() * 4) | 0];
    const s = 2 + ((Math.random() * 5) | 0);
    g.fillRect((Math.random() * w) | 0, (Math.random() * h) | 0, s, s * 0.7);
  }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = i % 3 ? 'rgba(60,34,16,.45)' : 'rgba(220,190,150,.22)';
    g.beginPath();
    g.arc(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 2.4, 0, TAU);
    g.fill();
  }
});

TEX.pipe = makeTexture(128, 128, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#0f7a2c');
  grad.addColorStop(0.18, '#1d9c3c');
  grad.addColorStop(0.34, '#5fe070');
  grad.addColorStop(0.46, '#2fbb4d');
  grad.addColorStop(0.8, '#158a30');
  grad.addColorStop(1, '#0c6423');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.10)';
  g.fillRect(0, 0, w, 4);
  g.fillStyle = 'rgba(0,0,0,.12)';
  g.fillRect(0, h - 5, w, 5);
}, { smooth: true });

TEX.flag = makeTexture(256, 160, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  // pennant pointing left, white circle emblem
  g.beginPath();
  g.moveTo(24, 8);
  g.lineTo(w - 6, 22);
  g.lineTo(w - 6, h - 22);
  g.lineTo(24, h - 8);
  g.lineTo(52, h / 2);
  g.closePath();
  const grad = g.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#1c9a45');
  grad.addColorStop(1, '#0d6f31');
  g.fillStyle = grad;
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = 'rgba(0,0,0,.28)';
  g.stroke();
  g.beginPath();
  g.arc(w * 0.56, h * 0.5, 40, 0, TAU);
  g.fillStyle = '#fff8e6';
  g.fill();
  g.beginPath();
  g.arc(w * 0.56, h * 0.5, 27, 0, TAU);
  g.fillStyle = '#e0362a';
  g.fill();
}, { smooth: true });

TEX.sign = makeTexture(256, 128, (g, w, h) => {
  g.fillStyle = '#b07a45';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#6f4522';
  g.lineWidth = 12;
  g.strokeRect(6, 6, w - 12, h - 12);
  for (let i = 0; i < 5; i++) {
    g.fillStyle = 'rgba(90,55,26,.18)';
    g.fillRect(0, 18 + i * 22, w, 3);
  }
  g.font = "900 54px 'Courier New', monospace";
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fff3d4';
  g.fillText('1-1', w / 2 + 3, h / 2 + 5);
  g.fillStyle = '#4a2c12';
  g.fillText('1-1', w / 2, h / 2);
}, { smooth: true });

TEX.sun = makeTexture(256, 256, (g, w, h) => {
  const grad = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
  grad.addColorStop(0, 'rgba(255,255,235,1)');
  grad.addColorStop(0.18, 'rgba(255,246,190,.95)');
  grad.addColorStop(0.45, 'rgba(255,226,140,.35)');
  grad.addColorStop(1, 'rgba(255,220,120,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
}, { smooth: true });

/* ---------- materials / shared geometry ---------- */
const MAT = {
  brick: new THREE.MeshLambertMaterial({ map: TEX.brick }),
  question: new THREE.MeshLambertMaterial({ map: TEX.question, emissive: 0x3a2400, emissiveIntensity: 1 }),
  questionUnder: new THREE.MeshLambertMaterial({ color: 0xc08514 }),
  used: new THREE.MeshLambertMaterial({ map: TEX.used }),
  grass: new THREE.MeshLambertMaterial({ map: TEX.grass }),
  dirt: new THREE.MeshLambertMaterial({ map: TEX.dirt }),
  pipe: new THREE.MeshLambertMaterial({ map: TEX.pipe }),
  pipeDark: new THREE.MeshLambertMaterial({ color: 0x0d5f24 }),
  coin: new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: 0.55, roughness: 0.28, emissive: 0x8a5200, emissiveIntensity: 0.55 }),
  coinRim: new THREE.MeshStandardMaterial({ color: 0xffe68a, metalness: 0.6, roughness: 0.25, emissive: 0x6b3d00, emissiveIntensity: 0.4 }),
  goomba: new THREE.MeshLambertMaterial({ color: 0xa8612f }),
  goombaDark: new THREE.MeshLambertMaterial({ color: 0x3a2212 }),
  white: new THREE.MeshLambertMaterial({ color: 0xfffdf5 }),
  black: new THREE.MeshLambertMaterial({ color: 0x161016 }),
  castle: new THREE.MeshLambertMaterial({ map: TEX.brick, color: 0xd8b9a0 }),
  castleDark: new THREE.MeshLambertMaterial({ color: 0x2b1c16 }),
  trunk: new THREE.MeshLambertMaterial({ color: 0x7b4b26 }),
  leaf: new THREE.MeshLambertMaterial({ color: 0x3f8f38 }),
  leafDark: new THREE.MeshLambertMaterial({ color: 0x2f7530 }),
  hill: new THREE.MeshLambertMaterial({ color: 0x5aa347 }),
  hillFar: new THREE.MeshLambertMaterial({ color: 0x7fb37a }),
  cloud: new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xbfe3ff, emissiveIntensity: 0.28 }),
  pole: new THREE.MeshStandardMaterial({ color: 0xd9dde6, metalness: 0.65, roughness: 0.3 }),
  poleBall: new THREE.MeshStandardMaterial({ color: 0xffd23f, metalness: 0.75, roughness: 0.2, emissive: 0x5a3800, emissiveIntensity: 0.5 }),
  wood: new THREE.MeshLambertMaterial({ map: TEX.sign }),
  flag: new THREE.MeshLambertMaterial({ map: TEX.flag, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide }),
};

const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  coin: new THREE.CylinderGeometry(0.3, 0.3, 0.075, 22),
  coinRim: new THREE.TorusGeometry(0.27, 0.035, 8, 22),
  sphere: new THREE.SphereGeometry(1, 14, 12),
  sphereLow: new THREE.SphereGeometry(1, 9, 7),
  cylinder: new THREE.CylinderGeometry(1, 1, 1, 20),
  particle: new THREE.BoxGeometry(1, 1, 1),
};

/* ---------- sky ---------- */
const skyMat = new THREE.ShaderMaterial({
  uniforms: {
    top: { value: new THREE.Color(0x3d8ee8) },
    bottom: { value: new THREE.Color(0xd8f2ff) },
  },
  vertexShader: 'varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader:
    'uniform vec3 top; uniform vec3 bottom; varying vec3 vPos;' +
    'void main(){ float h = normalize(vPos).y; float t = pow(clamp(h, 0.0, 1.0), 0.55);' +
    'vec3 col = mix(bottom, top, t); gl_FragColor = vec4(col, 1.0); }',
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(640, 32, 18), skyMat);
scene.add(sky);

const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.sun, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
sunSprite.scale.set(150, 150, 1);
sunSprite.position.set(160, 150, -300);
scene.add(sunSprite);

/* ---------- low cloud bank under the floating course ---------- */
function addLowCloud(x, y, z, s) {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(GEO.sphereLow, MAT.cloud);
    const r = 2.4 + Math.random() * 2.6;
    m.scale.set(r * 1.4, r * 0.5, r);
    m.position.set((i - 1.5) * 3.2, Math.random() * 0.8, (Math.random() - 0.5) * 2);
    g.add(m);
  }
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  scene.add(g);
}
for (let i = 0; i < 14; i++) {
  addLowCloud(-10 + i * 10 + Math.random() * 4, -7 - Math.random() * 4, (i % 2 ? 1 : -1) * (13 + Math.random() * 12), 0.8 + Math.random() * 0.8);
}
for (let i = 0; i < 12; i++) {
  addLowCloud(-4 + i * 10.5, -9 - Math.random() * 4, (Math.random() - 0.5) * 10, 0.8 + Math.random() * 0.6);
}

/* ---------- clouds, hills, trees ---------- */
const clouds = [];
function addCloud(x, y, z, s) {
  const g = new THREE.Group();
  const n = 3 + ((Math.random() * 3) | 0);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(GEO.sphereLow, MAT.cloud);
    const r = 1.6 + Math.random() * 2.2;
    m.scale.set(r * 1.15, r * 0.68, r);
    m.position.set((i - (n - 1) / 2) * 2.2 + (Math.random() - 0.5), Math.random() * 1.1, (Math.random() - 0.5) * 1.6);
    g.add(m);
  }
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  scene.add(g);
  clouds.push({ g, speed: 0.35 + Math.random() * 0.5, x0: x, range: 260 });
}
for (let i = 0; i < 16; i++) {
  addCloud(-60 + Math.random() * 260, 26 + Math.random() * 20, -80 + Math.random() * 40, 1 + Math.random() * 1.5);
}

function addHill(x, z, sx, sy, mat) {
  const m = new THREE.Mesh(GEO.sphereLow, mat);
  m.scale.set(sx, sy, sx * 0.72);
  m.position.set(x, -sy * 0.32, z);
  m.receiveShadow = false;
  scene.add(m);
}
for (let i = 0; i < 9; i++) addHill(-20 + i * 30 + Math.random() * 12, -62 - Math.random() * 24, 20 + Math.random() * 16, 12 + Math.random() * 9, MAT.hill);
for (let i = 0; i < 7; i++) addHill(10 + i * 34 + Math.random() * 14, 64 + Math.random() * 26, 22 + Math.random() * 18, 13 + Math.random() * 10, MAT.hill);
for (let i = 0; i < 6; i++) addHill(120 + i * 40, -130 - Math.random() * 40, 34 + Math.random() * 22, 26 + Math.random() * 16, MAT.hillFar);

function addTree(x, z, s = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(GEO.cylinder, MAT.trunk);
  trunk.scale.set(0.24, 2.0, 0.24);
  trunk.position.y = 1.0;
  trunk.castShadow = true;
  g.add(trunk);
  const layers = [
    [0.0, 2.5, 1.25],
    [0.0, 3.5, 0.95],
    [0.0, 4.3, 0.62],
  ];
  for (const [ox, oy, r] of layers) {
    const leaf = new THREE.Mesh(GEO.sphereLow, Math.random() > 0.5 ? MAT.leaf : MAT.leafDark);
    leaf.scale.set(r, r * 0.85, r);
    leaf.position.set(ox, oy, 0);
    leaf.castShadow = true;
    g.add(leaf);
  }
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  g.rotation.y = Math.random() * TAU;
  scene.add(g);
}
for (let i = 0; i < 16; i++) {
  const side = i % 2 === 0 ? 1 : -1;
  const z = side * (8.4 + Math.random() * 0.8);
  const x = -10 + i * 8.5 + Math.random() * 3;
  addTree(x, z, 0.9 + Math.random() * 0.5);
  addCollider(x - 0.28, 0, z - 0.28, x + 0.28, 3.0, z + 0.28);
}
function addBush(x, z) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(GEO.sphereLow, MAT.leaf);
    const r = 0.9 + Math.random() * 0.4;
    m.scale.set(r * 1.3, r * 0.8, r);
    m.position.set((i - 1) * 1.2, 0.35, (Math.random() - 0.5) * 0.6);
    g.add(m);
  }
  g.position.set(x, 0, z);
  scene.add(g);
}
for (let i = 0; i < 14; i++) addBush(-4 + i * 9, (i % 2 ? 1 : -1) * (9.2 + Math.random() * 0.5));

/* ---------- audio ---------- */
const Sfx = (() => {
  let ctx = null;
  let master = null;
  let musicBus = null;
  let noiseBuf = null;
  let muted = false;
  let musicOn = false;
  let step = 0;
  let nextTime = 0;
  let timer = null;

  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  function ensure() {
    if (window.__NO_AUDIO) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      musicBus = ctx.createGain();
      musicBus.gain.value = 0.15;
      musicBus.connect(master);
      const len = Math.floor(ctx.sampleRate * 0.5);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(o) {
    if (!ctx) return;
    const t0 = o.when !== undefined ? o.when : ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.freq, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + o.dur);
    const vol = o.vol === undefined ? 0.16 : o.vol;
    const atk = o.attack === undefined ? 0.004 : o.attack;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + atk);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    osc.connect(gain);
    gain.connect(o.bus || master);
    osc.start(t0);
    osc.stop(t0 + o.dur + 0.02);
  }

  function noise(o) {
    if (!ctx) return;
    const t0 = o.when !== undefined ? o.when : ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = o.filter || 'bandpass';
    filter.frequency.setValueAtTime(o.freq || 1200, t0);
    if (o.to) filter.frequency.exponentialRampToValueAtTime(o.to, t0 + o.dur);
    filter.Q.value = o.q === undefined ? 0.8 : o.q;
    const gain = ctx.createGain();
    const vol = o.vol === undefined ? 0.18 : o.vol;
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(o.bus || master);
    src.start(t0);
    src.stop(t0 + o.dur + 0.02);
  }

  const MUSIC = {
    // original bouncy loop in C major — no borrowed melody
    lead: [
      76, 76, 79, 76, 81, 79, 76, 74,
      72, 72, 76, 72, 77, 76, 72, 71,
      69, 69, 72, 69, 74, 72, 69, 67,
      71, 71, 74, 71, 76, 74, 71, 67,
      76, 79, 81, 79, 74, 76, 77, 76,
      72, 76, 77, 76, 69, 72, 74, 72,
    ],
    bass: [
      48, 48, 55, 48, 48, 55, 48, 55,
      45, 45, 52, 45, 45, 52, 45, 52,
      41, 41, 48, 41, 41, 48, 41, 48,
      43, 43, 50, 43, 43, 50, 43, 50,
      48, 48, 55, 48, 45, 45, 52, 45,
      41, 41, 48, 41, 43, 43, 50, 43,
    ],
  };

  function scheduleMusic() {
    if (!ctx || !musicOn) return;
    const now = ctx.currentTime;
    const sixteenth = 60 / 152 / 4;
    while (nextTime < now + 0.18) {
      const i = step % 64;
      const m = MUSIC.lead[i % MUSIC.lead.length];
      const b = MUSIC.bass[i % MUSIC.bass.length];
      const leadOn = i % 2 === 0 || i % 8 === 3;
      if (leadOn) tone({ freq: midi(m), dur: 0.11, type: 'square', vol: 0.07, when: nextTime, bus: musicBus });
      if (i % 4 === 0) tone({ freq: midi(b), dur: 0.17, type: 'triangle', vol: 0.11, when: nextTime, bus: musicBus });
      if (i % 4 === 2) tone({ freq: midi(b + 12), dur: 0.08, type: 'triangle', vol: 0.045, when: nextTime, bus: musicBus });
      if (i % 8 === 0) tone({ freq: 58, to: 42, dur: 0.1, type: 'sine', vol: 0.16, when: nextTime, bus: musicBus });
      if (i % 8 === 4) noise({ dur: 0.1, vol: 0.05, freq: 2400, when: nextTime, bus: musicBus });
      if (i % 2 === 1) noise({ dur: 0.035, vol: 0.018, freq: 7000, when: nextTime, bus: musicBus });
      nextTime += sixteenth;
      step++;
    }
  }

  return {
    init() { ensure(); },
    startMusic() {
      if (!ensure() || !ctx) return;
      if (musicOn) return;
      musicOn = true;
      step = 0;
      nextTime = ctx.currentTime + 0.08;
      if (timer) clearInterval(timer);
      timer = setInterval(scheduleMusic, 40);
      scheduleMusic();
    },
    stopMusic() {
      musicOn = false;
      if (timer) { clearInterval(timer); timer = null; }
    },
    setMuted(v) {
      muted = v;
      if (master && ctx) master.gain.setTargetAtTime(v ? 0 : 0.5, ctx.currentTime, 0.02);
    },
    toggleMute() { this.setMuted(!muted); return muted; },
    get muted() { return muted; },
    status() { return { state: ctx ? ctx.state : 'none', musicOn, muted }; },
    jump() { ensure(); tone({ freq: 300, to: 720, dur: 0.16, type: 'square', vol: 0.12 }); },
    coin() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      tone({ freq: 988, dur: 0.07, type: 'square', vol: 0.13, when: t });
      tone({ freq: 1319, dur: 0.22, type: 'square', vol: 0.12, when: t + 0.07 });
      tone({ freq: 1976, dur: 0.16, type: 'triangle', vol: 0.05, when: t + 0.07 });
    },
    bump() {
      ensure();
      tone({ freq: 150, to: 80, dur: 0.11, type: 'square', vol: 0.16 });
      noise({ dur: 0.08, vol: 0.1, freq: 420, to: 200 });
    },
    stomp() {
      ensure();
      tone({ freq: 340, to: 90, dur: 0.18, type: 'triangle', vol: 0.2 });
      noise({ dur: 0.12, vol: 0.12, freq: 900, to: 200 });
    },
    brick() {
      ensure();
      noise({ dur: 0.22, vol: 0.22, freq: 1600, to: 260, q: 0.6 });
      tone({ freq: 110, to: 48, dur: 0.2, type: 'square', vol: 0.13 });
    },
    land() { ensure(); noise({ dur: 0.05, vol: 0.05, freq: 300 }); },
    checkpoint() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      tone({ freq: 784, dur: 0.1, type: 'square', vol: 0.1, when: t });
      tone({ freq: 1175, dur: 0.16, type: 'square', vol: 0.1, when: t + 0.1 });
      tone({ freq: 1568, dur: 0.22, type: 'square', vol: 0.08, when: t + 0.22 });
    },
    death() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      const seq = [660, 590, 520, 440, 330];
      seq.forEach((f, i) => tone({ freq: f, dur: 0.16, type: 'square', vol: 0.13, when: t + i * 0.13 }));
      tone({ freq: 150, to: 60, dur: 0.7, type: 'triangle', vol: 0.12, when: t + 0.6 });
      this.stopMusic();
    },
    fanfare() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      const seq = [523, 659, 784, 1047, 784, 1047, 1319];
      seq.forEach((f, i) => {
        tone({ freq: f, dur: i === seq.length - 1 ? 0.9 : 0.16, type: 'square', vol: 0.1, when: t + i * 0.14 });
        tone({ freq: f / 2, dur: i === seq.length - 1 ? 0.9 : 0.16, type: 'triangle', vol: 0.07, when: t + i * 0.14 });
      });
      this.stopMusic();
    },
    timeup() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      [880, 740, 620, 500].forEach((f, i) => tone({ freq: f, dur: 0.14, type: 'square', vol: 0.12, when: t + i * 0.14 }));
    },
  };
})();

/* =====================================================================
   WORLD — course 1-1, built from primitives and canvas textures
   ===================================================================== */
const world = new THREE.Group();
scene.add(world);

let blocks = [];
let coins = [];
let enemies = [];
let checkpoints = [];
let flag = null;
let signBoard = null;
const FLAG_X = 100.5;

function addCollider(minX, minY, minZ, maxX, maxY, maxZ, extra) {
  const c = { min: new V3(minX, minY, minZ), max: new V3(maxX, maxY, maxZ) };
  if (extra) Object.assign(c, extra);
  colliders.push(c);
  return c;
}

function addGround(x0, x1, z0, z1, topY = 0, h = 3.4) {
  const w = x1 - x0, d = z1 - z0;
  const grassMat = new THREE.MeshLambertMaterial({ map: tiled(TEX.grass, Math.max(1, w / 4), Math.max(1, d / 4)) });
  const dirtX = new THREE.MeshLambertMaterial({ map: tiled(TEX.dirt, Math.max(1, d / 4), Math.max(1, h / 4)) });
  const dirtZ = new THREE.MeshLambertMaterial({ map: tiled(TEX.dirt, Math.max(1, w / 4), Math.max(1, h / 4)) });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [dirtX, dirtX, grassMat, MAT.dirt, dirtZ, dirtZ]);
  mesh.position.set((x0 + x1) / 2, topY - h / 2, (z0 + z1) / 2);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  world.add(mesh);
  addCollider(x0, topY - h, z0, x1, topY, z1);
  return mesh;
}

function makeBlockMesh(kind) {
  let mat = kind === 'brick' ? MAT.brick : kind === 'question' ? MAT.question : MAT.used;
  if (kind === 'question') {
    mat = [MAT.question, MAT.question, MAT.question, MAT.questionUnder, MAT.question, MAT.question];
  }
  const mesh = new THREE.Mesh(GEO.box, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function addBlock(x, y, z, kind, opts = {}) {
  const mesh = makeBlockMesh(kind);
  mesh.position.set(x, y, z);
  world.add(mesh);
  const b = {
    mesh, baseY: y, kind, used: kind === 'used', alive: true,
    bump: 0, coinsLeft: opts.coinsLeft || 0, bob: Math.random() * TAU,
  };
  b.collider = addCollider(x - 0.5, y - 0.5, z - 0.5, x + 0.5, y + 0.5, z + 0.5, { block: b });
  blocks.push(b);
  return b;
}

function addPipe(x, z, h, r = 0.9) {
  const g = new THREE.Group();
  const bodyH = h - 0.32;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, bodyH, 24, 1, false), MAT.pipe);
  body.position.y = bodyH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.11, r + 0.11, 0.34, 24, 1, false), MAT.pipe);
  rim.position.y = h - 0.17;
  rim.castShadow = true;
  rim.receiveShadow = true;
  g.add(rim);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(r - 0.04, 24), MAT.pipeDark);
  cap.rotation.x = -Math.PI / 2;
  cap.position.y = h - 0.004;
  g.add(cap);
  g.position.set(x, 0, z);
  world.add(g);
  addCollider(x - r * 0.95, 0, z - r * 0.95, x + r * 0.95, h, z + r * 0.95);
  return g;
}

function makeCoinMesh() {
  const grp = new THREE.Group();
  const disc = new THREE.Mesh(GEO.coin, MAT.coin);
  disc.rotation.x = Math.PI / 2;
  disc.castShadow = true;
  grp.add(disc);
  const rim = new THREE.Mesh(GEO.coinRim, MAT.coinRim);
  rim.position.z = 0.045;
  grp.add(rim);
  return grp;
}

function addCoin(x, y, z, opts = {}) {
  const g = makeCoinMesh();
  g.position.set(x, y, z);
  world.add(g);
  const c = { g, x, y, z, baseY: y, phase: Math.random() * TAU, alive: true, pop: !!opts.pop, vy: opts.vy || 0, t: 0 };
  coins.push(c);
  return c;
}

function popCoin(x, y, z) {
  const c = addCoin(x, y, z, { pop: true, vy: 8.2 });
  c.g.scale.setScalar(0.75);
  return c;
}

function addGoomba(x, z, minX, maxX, y = 0, dir = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(GEO.sphere, MAT.goomba);
  body.scale.set(0.46, 0.4, 0.44);
  body.position.y = 0.46;
  body.castShadow = true;
  g.add(body);
  const browL = new THREE.Mesh(GEO.box, MAT.goombaDark);
  browL.scale.set(0.19, 0.05, 0.05);
  browL.position.set(-0.17, 0.68, 0.36);
  browL.rotation.z = 0.35;
  g.add(browL);
  const browR = browL.clone();
  browR.position.x = 0.17;
  browR.rotation.z = -0.35;
  g.add(browR);
  const feet = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(GEO.sphereLow, MAT.white);
    eye.scale.setScalar(0.105);
    eye.position.set(s * 0.17, 0.57, 0.35);
    eye.castShadow = false;
    g.add(eye);
    const pupil = new THREE.Mesh(GEO.sphereLow, MAT.black);
    pupil.scale.setScalar(0.055);
    pupil.position.set(s * 0.19, 0.56, 0.43);
    g.add(pupil);
    const foot = new THREE.Mesh(GEO.box, MAT.goombaDark);
    foot.scale.set(0.26, 0.15, 0.36);
    foot.position.set(s * 0.2, 0.08, 0);
    foot.castShadow = true;
    g.add(foot);
    feet.push(foot);
  }
  g.position.set(x, y, z);
  g.rotation.y = Math.PI / 2;
  world.add(g);
  const e = {
    g, x, z, y, minX, maxX, dir, alive: true, dying: 0, speed: 1.7 + Math.random() * 0.5,
    phase: Math.random() * TAU, feet,
  };
  enemies.push(e);
  return e;
}

function addCheckpoint(x, z, index) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), MAT.pole);
  pole.position.y = 1.2;
  pole.castShadow = true;
  g.add(pole);
  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.68),
    new THREE.MeshLambertMaterial({ color: 0xc7d0d6, side: THREE.DoubleSide })
  );
  cloth.position.set(0.58, 2.0, 0);
  g.add(cloth);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.16, 10), MAT.pole);
  base.position.y = 0.08;
  g.add(base);
  g.position.set(x, 0, z);
  world.add(g);
  checkpoints.push({ x, z, taken: false, cloth, index, baseY: 0 });
}

function addFlagpole() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 8.4, 12), MAT.pole);
  pole.position.y = 4.2;
  pole.castShadow = true;
  g.add(pole);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), MAT.poleBall);
  ball.position.y = 8.5;
  ball.castShadow = true;
  g.add(ball);
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.62, 1.5), MAT.used);
  base.position.y = 0.31;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);
  const flagMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.2), MAT.flag);
  flagMesh.rotation.y = Math.PI / 2;
  flagMesh.position.set(0, 7.1, 1.0);
  g.add(flagMesh);
  g.position.set(FLAG_X, 0, 0);
  world.add(g);
  addCollider(FLAG_X - 0.75, 0, -0.75, FLAG_X + 0.75, 0.62, 0.75);
  flag = { group: g, cloth: flagMesh, x: FLAG_X, z: 0, y: 7.1, down: 0, won: false };
}

function addCastle() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(9, 7, 7), MAT.castle);
  body.position.set(0, 3.5, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  // door
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.7, 2.6), MAT.castleDark);
  door.position.set(-4.56, 1.35, 0);
  g.add(door);
  const arch = new THREE.Mesh(new THREE.CircleGeometry(1.3, 22, 0, Math.PI), MAT.castleDark);
  arch.rotation.y = -Math.PI / 2;
  arch.position.set(-4.56, 2.7, 0);
  g.add(arch);
  // windows
  for (const z of [-2.2, 2.2]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.1, 0.8), MAT.castleDark);
    win.position.set(-4.56, 5.0, z);
    g.add(win);
  }
  // battlements
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1.3), MAT.castle);
    b.position.set(-4.1 + i * 2.05, 7.55, -2.9);
    b.castShadow = true;
    g.add(b);
    const b2 = b.clone();
    b2.position.z = 2.9;
    g.add(b2);
  }
  // towers
  for (const z of [-3.6, 3.6]) {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.4, 8.4, 12), MAT.castle);
    tower.position.set(0.4, 4.2, z);
    tower.castShadow = true;
    g.add(tower);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.9, 12), new THREE.MeshLambertMaterial({ color: 0xb53a2b }));
    roof.position.set(0.4, 9.35, z);
    roof.castShadow = true;
    g.add(roof);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 6), MAT.pole);
    pole.position.set(0.4, 10.9, z);
    g.add(pole);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), new THREE.MeshLambertMaterial({ color: 0xe0362a, side: THREE.DoubleSide }));
    cloth.position.set(0.85, 11.2, z);
    g.add(cloth);
  }
  g.position.set(117.0, 0, 0);
  world.add(g);
}

function addSign() {
  const g = new THREE.Group();
  for (const z of [-0.62, 0.62]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.9, 6), MAT.trunk);
    post.position.set(0, 0.95, z);
    post.castShadow = true;
    g.add(post);
  }
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 1.9), MAT.wood);
  board.position.set(0, 1.75, 0);
  board.castShadow = true;
  g.add(board);
  g.position.set(2.2, 0, 3.1);
  g.rotation.y = -Math.PI / 2;
  world.add(g);
  signBoard = g;
}

function addGoalCoins() {
  // little arc of coins above the stairs, and a welcoming line at the start
  addCoin(4.2, 2.5, 2.6);
  addCoin(5.0, 2.5, 2.6);
  for (let i = 0; i < 4; i++) addCoin(89 + i * 1.6, 1.9 + i * 1.05, 1.6);
}

function buildLevel() {
  blocks = [];
  coins = [];
  enemies = [];
  checkpoints = [];
  colliders.length = 0;
  flag = null;

  addGround(-6, 20, -10, 10, 0);
  addGround(23.5, 43, -10, 10, 0);
  addGround(46.8, 66, -10, 10, 0);
  addGround(69.5, 126, -10, 10, 0);
  addGround(27, 34, -4, 4, 2.2);

  addSign();

  // section A
  addBlock(6.5, 2.55, 0, 'question');
  addBlock(10, 2.55, 0, 'brick');
  addBlock(11, 2.55, 0, 'brick');
  addBlock(12, 2.55, 0, 'question');
  addCoin(10.5, 4.3, 0);
  addCoin(11.5, 4.3, 0);
  addCoin(12.0, 4.3, 0);
  addPipe(15.0, 0, 2.25, 0.82);
  addGoomba(18.6, -2.6, 17.4, 20);
  addCoin(20.9, 1.7, 0);
  addCoin(21.8, 2.2, 0);
  addCoin(22.7, 1.7, 0);
  addCheckpoint(24.6, 3.0, 0);

  // section B — plateau

  addCoin(28.4, 4.9, 0);
  addCoin(30.2, 4.9, 0);
  addCoin(32.0, 4.9, 0);
  addBlock(30.6, 4.8, 0, 'question');
  addGoomba(29.5, 2.5, 27.6, 33.4, 2.2);
  addGoomba(32.6, -2.5, 27.6, 33.4, 2.2);
  addPipe(37.5, 6.2, 2.0, 0.95);
  addGoomba(39.4, -2.4, 38, 41);
  addCoin(43.7, 2.0, 0);
  addCoin(44.6, 2.7, 0);
  addCoin(45.5, 2.9, 0);
  addCoin(46.3, 2.2, 0);
  addCheckpoint(47.6, 3.0, 1);
  addGoomba(52.2, 0, 49.5, 54.0, 0, -1).speed = 0.65;

  // section C — blocks and pipes
  addBlock(50, 0.5, 2.8, 'brick');
  addBlock(50, 1.5, 2.8, 'brick');
  addGoomba(52.6, -2.4, 51.2, 54.2);
  addBlock(54, 2.55, 0, 'question');
  addBlock(55, 2.55, 0, 'brick');
  addBlock(56, 2.55, 0, 'question');
  addCoin(55, 4.3, 0);
  addCoin(54, 4.3, -2.0);
  addCoin(56, 4.3, 2.0);
  addGoomba(58.6, 2.4, 57.2, 60);
  addPipe(60.5, 0, 2.1, 0.82);
  addBlock(63, 2.55, 0, 'brick', { coinsLeft: 2 });
  addBlock(64, 2.55, 0, 'brick');
  addCoin(63.5, 4.3, 0);
  addCoin(64.5, 4.3, 0);
  addCoin(66.7, 1.9, 0);
  addCoin(67.5, 2.5, 0);
  addCoin(68.3, 2.5, 0);
  addCoin(69.1, 1.9, 0);
  addCheckpoint(70.6, 3.0, 2);

  // section D — enemy row and staircase
  addGoomba(74.0, -2.2, 72.5, 76);
  addGoomba(77.1, -3.2, 76, 79.2);
  addGoomba(80.6, 2.4, 79.4, 82.2);
  addPipe(83, 0, 2.3, 0.86);
  addCoin(83, 3.25, 0);

  for (let i = 0; i < 8; i++) {
    const h = (i + 1) * 0.55;
    const x = 88.5 + i;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, h, 3), MAT.brick);
    mesh.position.set(x, h / 2, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    world.add(mesh);
    addCollider(x - 0.5, 0, -1.5, x + 0.5, h, 1.5, { stair: true });
  }
  addGoalCoins();
  addFlagpole();
  addCastle();

  // a couple of tall decorative pipes off the critical path
  addPipe(34.5, 6.6, 3.1, 0.95);
  addPipe(57.2, -6.4, 2.7, 0.9);
}

/* =====================================================================
   PARTICLES & FLOATING TEXT
   ===================================================================== */
const PART_CAP = 170;
const parts = [];
for (let i = 0; i < PART_CAP; i++) {
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(GEO.particle, mat);
  mesh.visible = false;
  mesh.frustumCulled = false;
  scene.add(mesh);
  parts.push({ mesh, vel: new V3(), spin: new V3(), life: 0, max: 1, grav: 20, size: 0.1 });
}
let partCursor = 0;

function spawnParticles(pos, count, opts = {}) {
  const color = opts.color || 0xffffff;
  for (let i = 0; i < count; i++) {
    const p = parts[partCursor++ % PART_CAP];
    const a = Math.random() * TAU;
    const up = opts.up === undefined ? 3 : opts.up;
    const speed = (opts.speed || 3) * (0.4 + Math.random() * 0.9);
    p.mesh.position.set(pos.x + (Math.random() - 0.5) * (opts.spread || 0.3), pos.y + (Math.random() - 0.5) * (opts.spread || 0.3), pos.z + (Math.random() - 0.5) * (opts.spread || 0.3));
    p.vel.set(Math.cos(a) * speed, up * (0.4 + Math.random()), Math.sin(a) * speed);
    p.spin.set(Math.random() * 9, Math.random() * 9, Math.random() * 9);
    p.life = p.max = (opts.life || 0.7) * (0.6 + Math.random() * 0.7);
    p.grav = opts.grav === undefined ? 22 : opts.grav;
    p.size = (opts.size || 0.11) * (0.6 + Math.random() * 0.9);
    p.mesh.scale.setScalar(p.size);
    p.mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    p.mesh.material.color.setHex(color);
    p.mesh.material.opacity = 1;
    p.mesh.visible = true;
  }
}

function updateParticles(dt) {
  for (const p of parts) {
    if (!p.mesh.visible) continue;
    p.life -= dt;
    if (p.life <= 0) { p.mesh.visible = false; continue; }
    p.vel.y -= p.grav * dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    p.mesh.rotation.x += p.spin.x * dt;
    p.mesh.rotation.y += p.spin.y * dt;
    p.mesh.rotation.z += p.spin.z * dt;
    const k = p.life / p.max;
    p.mesh.material.opacity = Math.min(1, k * 1.6);
    p.mesh.scale.setScalar(p.size * (0.5 + k * 0.7));
  }
}

const TEXT_CACHE = new Map();
const texts = [];
for (let i = 0; i < 14; i++) {
  const mat = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.visible = false;
  sp.scale.set(1.5, 0.75, 1);
  sp.renderOrder = 20;
  scene.add(sp);
  texts.push({ sp, life: 0, max: 1, vel: 0, active: false });
}
let textCursor = 0;

function textTexture(str, color) {
  const key = str + '|' + color;
  if (TEXT_CACHE.has(key)) return TEXT_CACHE.get(key);
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.font = "900 78px ui-monospace, Menlo, monospace";
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 14;
  g.strokeStyle = 'rgba(20,10,4,.9)';
  g.strokeText(str, 128, 66);
  g.fillStyle = color;
  g.fillText(str, 128, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  TEXT_CACHE.set(key, tex);
  return tex;
}

function spawnText(pos, str, color = '#ffe066') {
  const t = texts[textCursor++ % texts.length];
  t.sp.material.map = textTexture(str, color);
  t.sp.material.needsUpdate = true;
  t.sp.position.copy(pos);
  t.sp.visible = true;
  t.sp.material.opacity = 1;
  t.life = t.max = 0.95;
  t.vel = 2.6;
  t.active = true;
}

function updateTexts(dt) {
  for (const t of texts) {
    if (!t.active) continue;
    t.life -= dt;
    if (t.life <= 0) { t.active = false; t.sp.visible = false; continue; }
    t.vel = damp(t.vel, 0.35, 4, dt);
    t.sp.position.y += t.vel * dt;
    const k = t.life / t.max;
    t.sp.material.opacity = Math.min(1, k * 2.2);
    t.sp.scale.setScalar(1.35 + (1 - k) * 0.35);
  }
}

/* =====================================================================
   PLAYER, PHYSICS, RULES
   ===================================================================== */
const GRAVITY = 34;
const JUMP_V = 14.6;
const WALK_SPEED = 6.2;
const RUN_SPEED = 9.6;
const PH = 1.8;        // body height
const PR = 0.34;       // body radius
const EYE = 1.62;      // eye height above feet
const FIXED = 1 / 120;

const player = {
  pos: new V3(1.6, 0.01, 0),
  vel: new V3(),
  yaw: -Math.PI / 2,
  pitch: 0.02,
  onGround: true,
  coyote: 0,
  jumpBuf: 0,
  bob: 0,
  landDip: 0,
  invuln: 0,
  combo: 0,
  comboT: 0,
  airTime: 0,
};

const game = {
  state: 'title',
  started: false,
  elapsed: 0,
  playTime: 0,
  frame: 0,
  score: 0,
  coinCount: 0,
  lives: 3,
  time: 300,
  checkpoint: { x: 1.6, z: 0 },
  deathT: 0,
  deathKind: 'hit',
  winT: 0,
  cleared: false,
  timeBonus: 0,
  shake: 0,
  flash: 0,
  toastT: 0,
  paused: false,
  autoDone: false,
};

const keys = Object.create(null);
const ctl = { fwd: 0, side: 0, jump: false, run: false };
let jumpWasDown = false;
let hadLock = false;
let dragging = false;

/* ---------- helpers ---------- */
function playerOverlaps(c) {
  return (
    player.pos.x + PR > c.min.x && player.pos.x - PR < c.max.x &&
    player.pos.y + PH > c.min.y && player.pos.y < c.max.y &&
    player.pos.z + PR > c.min.z && player.pos.z - PR < c.max.z
  );
}
function anyOverlap() {
  for (const c of colliders) if (playerOverlaps(c)) return true;
  return false;
}
function groundProbe() {
  const feet = player.pos.y;
  const r = PR * 0.88;
  for (const c of colliders) {
    if (
      player.pos.x + r > c.min.x && player.pos.x - r < c.max.x &&
      player.pos.z + r > c.min.z && player.pos.z - r < c.max.z &&
      Math.abs(c.max.y - feet) < 0.055
    ) return true;
  }
  return false;
}

function moveAxis(axis, delta) {
  if (Math.abs(delta) < 1e-9) return;
  player.pos[axis] += delta;
  const half = axis === 'y' ? 0 : PR;
  for (let pass = 0; pass < 4; pass++) {
    let hit = null;
    for (const c of colliders) {
      if (playerOverlaps(c)) { hit = c; break; }
    }
    if (!hit) break;
    if (axis === 'y') {
      if (delta > 0) {
        player.pos.y = hit.min.y - PH - 1e-4;
        if (hit.block) bumpBlock(hit.block);
        if (player.vel.y > 0.5) game.shake = Math.max(game.shake, 0.08);
        player.vel.y = 0;
      } else {
        player.pos.y = hit.max.y + 1e-4;
        if (player.vel.y < -8) {
          player.landDip = Math.min(0.16, -player.vel.y * 0.008);
          game.shake = Math.max(game.shake, 0.05);
          Sfx.land();
          spawnParticles({ x: player.pos.x, y: player.pos.y + 0.05, z: player.pos.z }, 7, {
            color: 0xf4ead2, speed: 2.2, up: 1.2, grav: 8, life: 0.4, size: 0.09,
          });
        }
        player.vel.y = 0;
        player.onGround = true;
      }
    } else {
      // low-step assist: walk up stairs and small blocks
      const rise = hit.max.y - player.pos.y;
      if (player.onGround && rise > 0.02 && rise <= 0.62) {
        const oldY = player.pos.y;
        player.pos.y = hit.max.y + 0.003;
        if (!anyOverlap()) {
          player.vel[axis] *= 0.6;
          return;
        }
        player.pos.y = oldY;
      }
      if (delta > 0) player.pos[axis] = hit.min[axis] - half - 1e-4;
      else player.pos[axis] = hit.max[axis] + half + 1e-4;
      player.vel[axis] = 0;
    }
  }
}

/* ---------- scoring / toast / fx ---------- */
function addScore(n) {
  game.score += n;
}
let toastTimer = 0;
function toast(msg, ms = 1300) {
  const el = $('toast');
  el.textContent = msg;
  el.style.opacity = '1';
  game.toastT = ms / 1000;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').style.opacity = '0'; }, ms);
}
function flashScreen(v) {
  game.flash = Math.max(game.flash, v);
}

/* ---------- blocks ---------- */
function bumpBlock(b) {
  if (!b.alive) return;
  b.bump = 1;
  const pos = { x: b.mesh.position.x, y: b.mesh.position.y + 0.62, z: b.mesh.position.z };
  if (b.kind === 'question' && !b.used) {
    b.used = true;
    b.mesh.material = MAT.used;
    game.coinCount++;
    addScore(200);
    popCoin(b.mesh.position.x, b.mesh.position.y + 0.85, b.mesh.position.z);
    spawnText({ x: b.mesh.position.x, y: b.mesh.position.y - 0.55, z: b.mesh.position.z }, '+200', '#ffe066');
    spawnParticles(pos, 10, { color: 0xffd23f, speed: 2.4, up: 2.4, grav: 9, life: 0.55, size: 0.09 });
    spawnParticles({ x: b.mesh.position.x, y: b.mesh.position.y - 0.9, z: b.mesh.position.z }, 12, {
      color: 0xffe27a, speed: 1.4, up: -1.2, grav: 6, life: 0.8, size: 0.08, spread: 0.8,
    });
    Sfx.coin();
  } else if (b.kind === 'brick') {
    if (b.coinsLeft > 0) {
      b.coinsLeft--;
      game.coinCount++;
      addScore(200);
      popCoin(b.mesh.position.x, b.mesh.position.y + 0.85, b.mesh.position.z);
      spawnText(pos, '+200', '#ffe066');
      Sfx.coin();
    } else {
      breakBrick(b);
    }
  } else {
    Sfx.bump();
    spawnParticles(pos, 5, { color: 0xe8dcc0, speed: 1.2, up: 1.4, grav: 7, life: 0.35, size: 0.07 });
  }
}

function breakBrick(b) {
  b.alive = false;
  b.mesh.visible = false;
  const i = colliders.indexOf(b.collider);
  if (i >= 0) colliders.splice(i, 1);
  game.shake = Math.max(game.shake, 0.26);
  addScore(50);
  spawnParticles({ x: b.mesh.position.x, y: b.mesh.position.y, z: b.mesh.position.z }, 9, {
    color: 0xb9522b, speed: 3.6, up: 4.4, grav: 26, life: 1.0, size: 0.2, spread: 0.55,
  });
  spawnParticles({ x: b.mesh.position.x, y: b.mesh.position.y, z: b.mesh.position.z }, 4, {
    color: 0x6e2614, speed: 2.2, up: 2.6, grav: 22, life: 0.7, size: 0.14, spread: 0.4,
  });
  spawnText({ x: b.mesh.position.x, y: b.mesh.position.y + 0.8, z: b.mesh.position.z }, '+50', '#ffd9a0');
  spawnParticles({ x: b.mesh.position.x, y: b.mesh.position.y - 0.9, z: b.mesh.position.z }, 10, {
    color: 0xb9522b, speed: 2.2, up: 1.4, grav: 18, life: 0.7, size: 0.12, spread: 0.7,
  });
  Sfx.brick();
}

/* ---------- coins ---------- */
function collectCoin(c) {
  c.alive = false;
  world.remove(c.g);
  game.coinCount++;
  addScore(100);
  spawnText({ x: c.g.position.x, y: c.g.position.y + 0.3, z: c.g.position.z }, '+100', '#ffe066');
  spawnParticles({ x: c.g.position.x, y: c.g.position.y, z: c.g.position.z }, 8, {
    color: 0xffd23f, speed: 2.1, up: 2.0, grav: 8, life: 0.5, size: 0.09,
  });
  Sfx.coin();
}

/* ---------- enemies ---------- */
function stompEnemy(e) {
  e.alive = false;
  e.dying = 0.001;
  e.g.scale.y = 0.22;
  e.g.position.y = e.y + 0.02;
  player.vel.y = 11.6;
  player.onGround = false;
  player.coyote = 0;
  player.combo = Math.min(player.combo + 1, 5);
  player.comboT = 2.4;
  const pts = [100, 200, 400, 800, 1000][player.combo - 1];
  addScore(pts);
  spawnText({ x: e.x, y: e.y + 1.0, z: e.z }, '+' + pts, '#ffe066');
  spawnParticles({ x: e.x, y: e.y + 0.35, z: e.z }, 9, {
    color: 0x8a5a34, speed: 2.2, up: 2.2, grav: 12, life: 0.5, size: 0.1,
  });
  game.shake = Math.max(game.shake, 0.16);
  if (auto) auto.events.push({ t: +game.playTime.toFixed(2), act: 'stomp', x: +e.x.toFixed(2), pts });
  Sfx.stomp();
}

function hurt(kind = 'hit') {
  if (game.state !== 'playing' || player.invuln > 0) return;
  game.lives--;
  if (auto) auto.events.push({ t: +game.playTime.toFixed(2), act: 'hurt', kind, x: +player.pos.x.toFixed(2), z: +player.pos.z.toFixed(2) });
  game.state = 'dying';
  game.deathT = 0;
  game.deathKind = kind;
  player.vel.set(0, 0, 0);
  Sfx.death();
  flashScreen(1);
  game.shake = 0.35;
  if (kind === 'time') game.lives = 0;
}

function respawn() {
  const cp = game.checkpoint;
  player.pos.set(cp.x, 0.15, cp.z);
  player.vel.set(0, 0, 0);
  player.yaw = -Math.PI / 2;
  player.pitch = 0.02;
  player.invuln = 2.2;
  player.combo = 0;
  game.state = 'playing';
  game.deathT = 0;
  $('fade').style.opacity = '0';
  Sfx.startMusic();
  toast('LIVES ' + game.lives);
}

function gameOver() {
  game.state = 'gameover';
  $('ov-score').textContent = String(game.score).padStart(6, '0');
  $('ov-coins').textContent = String(game.coinCount).padStart(2, '0');
  $('over').classList.remove('hidden');
  $('fade').style.opacity = '0';
  Sfx.stopMusic();
}

function winLevel() {
  if (game.state !== 'playing') return;
  game.state = 'win';
  game.winT = 0;
  game.cleared = false;
  flag.won = true;
  player.pos.x = FLAG_X - 0.55;
  player.pos.z = 0;
  player.vel.set(0, 0, 0);
  player.yaw = -Math.PI / 2;
  player.pitch = 0.12;
  game.timeBonus = Math.floor(Math.max(0, game.time)) * 10;
  game.winCam = { x: player.pos.x, y: player.pos.y + EYE, z: player.pos.z, yaw: player.yaw, pitch: player.pitch };
  if (auto) auto.events.push({ t: +game.playTime.toFixed(2), act: 'win', x: +player.pos.x.toFixed(2) });
  Sfx.fanfare();
  toast('COURSE CLEAR!');
}

function showClear() {
  game.cleared = true;
  game.score += game.timeBonus;
  $('cl-score').textContent = String(game.score - game.timeBonus).padStart(6, '0');
  $('cl-coins').textContent = String(game.coinCount).padStart(2, '0');
  $('cl-time').textContent = String(game.timeBonus).padStart(4, '0');
  $('cl-total').textContent = String(game.score).padStart(6, '0');
  $('clear').classList.remove('hidden');
}

/* ---------- level reset / start ---------- */
function clearWorld() {
  for (const c of [...world.children]) world.remove(c);
}

function resetPlayer() {
  player.pos.set(1.6, 0.01, 0);
  player.vel.set(0, 0, 0);
  player.yaw = -Math.PI / 2;
  player.pitch = 0.02;
  player.onGround = true;
  player.coyote = 0;
  player.jumpBuf = 0;
  player.bob = 0;
  player.landDip = 0;
  player.invuln = 1.2;
  player.combo = 0;
  player.comboT = 0;
}

function resetGame() {
  game.score = 0;
  game.coinCount = 0;
  game.lives = 3;
  game.time = 300;
  game.checkpoint = { x: 1.6, z: 0 };
  game.deathT = 0;
  game.winT = 0;
  game.cleared = false;
  game.timeBonus = 0;
  game.shake = 0;
  game.flash = 0;
  game.autoDone = false;
  game.playTime = 0;
  if (auto) { auto.reset(); }
  resetPlayer();
  for (const p of parts) { p.life = 0; p.mesh.visible = false; }
  for (const t of texts) { t.active = false; t.sp.visible = false; }
  $('fade').style.opacity = '0';
  $('toast').style.opacity = '0';
}

function startGame() {
  if (game.started) return;
  game.started = true;
  game.state = 'playing';
  $('title').classList.add('hidden');
  Sfx.init();
  Sfx.startMusic();
  requestLock();
  toast('WORLD 1-1 · GO!');
  player.invuln = 0.8;
}

function restart() {
  $('over').classList.add('hidden');
  $('clear').classList.add('hidden');
  $('pause').classList.add('hidden');
  clearWorld();
  buildLevel();
  resetGame();
  game.state = 'playing';
  game.started = true;
  $('title').classList.add('hidden');
  $('fade').style.opacity = '0';
  Sfx.startMusic();
  requestLock();
  toast('WORLD 1-1 · GO!');
}

function pauseGame() {
  if (game.state !== 'playing' || CAPTURE) return;
  game.state = 'paused';
  $('pause').classList.remove('hidden');
}
function resumeGame() {
  if (game.state !== 'paused') return;
  game.state = 'playing';
  $('pause').classList.add('hidden');
  requestLock();
}
function requestLock() {
  if (CAPTURE) return;
  try {
    const p = canvas.requestPointerLock ? canvas.requestPointerLock() : null;
    if (p && p.catch) p.catch(() => showFallback());
  } catch (e) { showFallback(); }
}
function showFallback() {
  $('fallback').style.display = 'block';
}

/* ---------- input ---------- */
addEventListener('keydown', (e) => {
  const c = e.code;
  if (c === 'Space' || c.startsWith('Arrow')) e.preventDefault();
  keys[c] = true;
  if (e.repeat) return;
  if (c === 'KeyM') { const m = Sfx.toggleMute(); toast(m ? 'SOUND OFF' : 'SOUND ON'); }
  if (c === 'Space' && game.state === 'playing') player.jumpBuf = 0.15;
  if (c === 'KeyR' && (game.state === 'gameover' || game.state === 'win' || game.state === 'clear')) restart();
  if ((c === 'Enter' || c === 'Space') && game.state === 'title') startGame();
  if (c === 'Escape' && game.state === 'playing') pauseGame();
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

document.addEventListener('mousemove', (e) => {
  if (document.pointerLockElement !== canvas && !dragging) return;
  if (game.state !== 'playing' && game.state !== 'win') return;
  const sens = 0.00215;
  player.yaw -= e.movementX * sens;
  player.pitch = clamp(player.pitch - e.movementY * sens, -1.45, 1.45);
});
canvas.addEventListener('mousedown', () => {
  if (game.state === 'playing' && !document.pointerLockElement) {
    dragging = true;
    requestLock();
  }
});
addEventListener('mouseup', () => { dragging = false; });

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === canvas;
  if (locked) {
    hadLock = true;
    $('fallback').style.display = 'none';
  } else if (hadLock && game.state === 'playing' && !CAPTURE) {
    pauseGame();
  }
});
document.addEventListener('pointerlockerror', showFallback);

function gatherInput() {
  if (AUTO_MODE && auto && auto.active) return auto.ctl;
  let f = 0, s = 0;
  if (keys.KeyW || keys.ArrowUp) f += 1;
  if (keys.KeyS || keys.ArrowDown) f -= 1;
  if (keys.KeyD || keys.ArrowRight) s += 1;
  if (keys.KeyA || keys.ArrowLeft) s -= 1;
  ctl.fwd = clamp(f, -1, 1);
  ctl.side = clamp(s, -1, 1);
  ctl.run = !!(keys.ShiftLeft || keys.ShiftRight);
  ctl.jump = !!keys.Space;
  return ctl;
}

/* ---------- player tick ---------- */
function tickPlayer(dt) {
  const c = gatherInput();
  const fwdX = -Math.sin(player.yaw), fwdZ = -Math.cos(player.yaw);
  const rightX = Math.cos(player.yaw), rightZ = -Math.sin(player.yaw);
  let wx = fwdX * c.fwd + rightX * c.side;
  let wz = fwdZ * c.fwd + rightZ * c.side;
  const mag = Math.hypot(wx, wz);
  if (mag > 1) { wx /= mag; wz /= mag; }
  const wish = Math.min(1, mag);
  const speed = (c.run ? RUN_SPEED : WALK_SPEED) * wish;
  const targetX = wx * speed;
  const targetZ = wz * speed;
  const rate = player.onGround ? (wish > 0.01 ? 17 : 21) : 5.2;
  player.vel.x = damp(player.vel.x, targetX, rate, dt);
  player.vel.z = damp(player.vel.z, targetZ, rate, dt);

  if (c.jump && !jumpWasDown) player.jumpBuf = 0.15;
  jumpWasDown = c.jump;
  player.jumpBuf = Math.max(0, player.jumpBuf - dt);

  if (player.onGround) player.coyote = 0.11;
  else player.coyote = Math.max(0, player.coyote - dt);

  if (player.jumpBuf > 0 && (player.onGround || player.coyote > 0)) {
    player.vel.y = JUMP_V;
    player.onGround = false;
    player.coyote = 0;
    player.jumpBuf = 0;
    Sfx.jump();
    spawnParticles({ x: player.pos.x, y: player.pos.y + 0.04, z: player.pos.z }, 5, {
      color: 0xf6eedb, speed: 1.6, up: 0.8, grav: 6, life: 0.35, size: 0.08,
    });
  }

  player.airTime = player.onGround ? 0 : player.airTime + dt;
  if (!c.jump && player.airTime > 0.12 && player.vel.y > 6.2) player.vel.y = 6.2;
  player.vel.y = Math.max(-42, player.vel.y - GRAVITY * dt);

  moveAxis('x', player.vel.x * dt);
  moveAxis('z', player.vel.z * dt);
  player.onGround = false;
  moveAxis('y', player.vel.y * dt);
  if (!player.onGround) player.onGround = groundProbe();

  if (player.onGround && player.vel.y < 0) player.vel.y = 0;
  player.invuln = Math.max(0, player.invuln - dt);
  player.comboT = Math.max(0, player.comboT - dt);
  if (player.comboT <= 0) player.combo = 0;

  // pickups
  for (const co of coins) {
    if (!co.alive || co.pop) continue;
    const p = co.g.position;
    if (
      Math.abs(p.x - player.pos.x) < PR + 0.4 &&
      Math.abs(p.z - player.pos.z) < PR + 0.4 &&
      p.y > player.pos.y - 0.35 && p.y < player.pos.y + PH + 0.35
    ) collectCoin(co);
  }

  // checkpoints
  for (const cp of checkpoints) {
    if (!cp.taken && player.pos.x > cp.x - 0.2) {
      cp.taken = true;
      if (auto) auto.events.push({ t: +game.playTime.toFixed(2), act: 'checkpoint', x: +cp.x.toFixed(1) });
      cp.cloth.material.color.setHex(0x34c759);
      game.checkpoint = { x: cp.x + 0.9, z: 0 };
      toast('CHECKPOINT');
      Sfx.checkpoint();
      spawnParticles({ x: cp.x, y: 2.0, z: cp.z }, 6, { color: 0x6ee87a, speed: 1.4, up: 1.4, grav: 4, life: 0.6, size: 0.08 });
    }
  }

  // enemies
  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = player.pos.x - e.x;
    const dz = player.pos.z - e.z;
    if (Math.abs(dx) < 0.72 && Math.abs(dz) < 0.72) {
      const feet = player.pos.y;
      const vertOverlap = feet < e.y + 1.05 && feet + PH > e.y + 0.02;
      if (vertOverlap) {
        const stomp = player.vel.y < -0.5 && feet > e.y + 0.34;
        if (stomp) stompEnemy(e);
        else hurt('hit');
      }
    }
  }

  // pit
  if (player.pos.y < -7) hurt('pit');

  // flag
  if (!flag.won && Math.abs(player.pos.x - flag.x) < 0.95 && Math.abs(player.pos.z) < 1.05 && player.pos.y < 8) {
    winLevel();
  }

  // timer
  if (game.state === 'playing') {
    game.time -= dt / 0.42;
    if (game.time <= 0) {
      game.time = 0;
      Sfx.timeup();
      hurt('time');
    }
  }
}

/* ---------- world animation ---------- */
function updateWorld(dt) {
  const t = game.elapsed;
  MAT.question.emissiveIntensity = 0.55 + Math.sin(t * 3.4) * 0.3;

  for (const b of blocks) {
    if (!b.alive) continue;
    if (b.bump > 0) {
      b.bump = Math.max(0, b.bump - dt * 5.2);
      b.mesh.position.y = b.baseY + Math.sin(b.bump * Math.PI) * 0.3;
    }
  }

  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i];
    if (!c.alive) { coins.splice(i, 1); continue; }
    c.t += dt;
    if (c.pop) {
      c.vy -= 30 * dt;
      c.g.position.y += c.vy * dt;
      c.g.rotation.y += dt * 20;
      if (c.t > 0.85) { c.alive = false; world.remove(c.g); coins.splice(i, 1); }
    } else {
      c.g.rotation.y += dt * 3.4;
      c.g.position.y = c.baseY + Math.sin(c.t * 2.6 + c.phase) * 0.085;
    }
  }

  for (const e of enemies) {
    if (!e.alive) {
      if (e.dying > 0 && e.dying < 0.55) {
        e.dying += dt;
        e.g.scale.y = Math.max(0.05, 0.22 - e.dying * 0.4);
        if (e.dying >= 0.55) e.g.visible = false;
      }
      continue;
    }
    if (game.state === 'title') continue;
    e.phase += dt * 6.5;
    e.x += e.dir * e.speed * dt;
    if (e.x < e.minX) { e.x = e.minX; e.dir = 1; }
    if (e.x > e.maxX) { e.x = e.maxX; e.dir = -1; }
    e.g.position.set(e.x, e.y + Math.abs(Math.sin(e.phase)) * 0.035, e.z);
    e.g.rotation.y = e.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    if (e.feet) {
      e.feet[0].position.z = Math.sin(e.phase) * 0.09;
      e.feet[1].position.z = -Math.sin(e.phase) * 0.09;
    }
  }

  if (flag) {
    if (flag.won) {
      flag.down = Math.min(1, flag.down + dt * 0.85);
      flag.cloth.position.y = lerp(7.1, 1.35, smooth(flag.down));
    } else {
      flag.cloth.rotation.z = Math.sin(t * 1.5) * 0.03;
    }
  }

  for (const c of clouds) {
    c.g.position.x += c.speed * dt;
    if (c.g.position.x > c.x0 + c.range) c.g.position.x = c.x0 - 60;
  }
}

/* ---------- camera ---------- */
function updateCamera(dt) {
  const speed = Math.hypot(player.vel.x, player.vel.z);
  if (player.onGround && speed > 0.8) player.bob += dt * (6.5 + speed * 0.55);
  const bobAmt = player.onGround ? Math.min(1, speed / WALK_SPEED) : 0;
  const bob = Math.sin(player.bob) * 0.036 * bobAmt;
  player.landDip = damp(player.landDip, 0, 9, dt);

  const eye = EYE + bob - player.landDip;
  let cx = player.pos.x;
  let cy = player.pos.y + eye;
  let cz = player.pos.z;

  if (game.state === 'dying') {
    const k = clamp(game.deathT / 0.9, 0, 1);
    cy = player.pos.y + EYE * (1 - k * 0.72);
  }
  if (game.state === 'win') {
    const k = smooth(clamp(game.winT / 1.2, 0, 1));
    cy = lerp(cy, 1.05, k);
  }

  if (game.shake > 0.002) {
    cx += (Math.random() - 0.5) * game.shake;
    cy += (Math.random() - 0.5) * game.shake;
    cz += (Math.random() - 0.5) * game.shake;
    game.shake = damp(game.shake, 0, 7, dt);
  }

  camera.position.set(cx, cy, cz);

  let roll = -ctl.side * 0.018;
  if (game.state === 'dying') roll += Math.sin(game.deathT * 6) * 0.05;

  camera.rotation.set(player.pitch, player.yaw, roll + Math.sin(player.bob * 0.5) * 0.004 * bobAmt);

  if (game.state === 'win' && game.winCam) {
    const k = smooth(clamp(game.winT / 2.0, 0, 1));
    const tx = FLAG_X - 5.6, ty = 3.15, tz = 3.4;
    camera.position.set(
      lerp(game.winCam.x, tx, k),
      lerp(game.winCam.y, ty, k),
      lerp(game.winCam.z, tz, k)
    );
    const dx = FLAG_X - tx, dy = 4.4 - ty, dz = 0 - tz;
    const targetYaw = Math.atan2(-dx, -dz);
    const targetPitch = Math.atan2(dy, Math.hypot(dx, dz));
    camera.rotation.set(lerp(game.winCam.pitch, targetPitch, k), lerpAngle(game.winCam.yaw, targetYaw, k), 0);
  }

  const fovTarget = ctl.run && speed > WALK_SPEED * 0.9 ? 79 : 74;
  camera.fov = damp(camera.fov, fovTarget, 4.5, dt);
  camera.updateProjectionMatrix();

  const sx = Math.round(player.pos.x / 4) * 4;
  const sz = Math.round(player.pos.z / 4) * 4;
  sunLight.position.set(sx + 28, 54, sz + 22);
  sunLight.target.position.set(sx, 0, sz);
}

/* ---------- main tick ---------- */
function tick(dt) {
  game.elapsed += dt;
  game.frame++;

  if (CAPTURE && game.state === 'title' && game.elapsed > 2.35) startGame();

  updateWorld(dt);

  if (game.state === 'playing') {
    game.playTime += dt;
    if (AUTO_MODE && auto) auto.update(dt);
    tickPlayer(dt);
  } else if (game.state === 'dying') {
    game.deathT += dt;
    if (game.deathT > 0.55) $('fade').style.opacity = '1';
    if (game.deathT > 1.45) {
      if (game.lives > 0) respawn();
      else gameOver();
    }
  } else if (game.state === 'win') {
    game.winT += dt;
    // slide down the pole
    player.pos.y = Math.max(0.02, player.pos.y - dt * 4.2);
    if (game.winT > 0.4 && game.winT < 2.6 && Math.random() < dt * 6) {
      spawnParticles({ x: FLAG_X + (Math.random() - 0.5) * 4, y: 8 + Math.random() * 3, z: (Math.random() - 0.5) * 5 }, 7, {
        color: Math.random() < 0.5 ? 0xffd23f : 0xff5a48, speed: 2.6, up: 1.2, grav: 3.5, life: 1.2, size: 0.1,
      });
    }
    if (game.winT > 3.1 && !game.cleared) showClear();
  }

  updateParticles(dt);
  updateTexts(dt);
  updateCamera(dt);
  drawHud(dt);

  if (game.toastT > 0) {
    game.toastT -= dt;
    if (game.toastT <= 0) $('toast').style.opacity = '0';
  }
  game.flash = Math.max(0, game.flash - dt * 2.6);
  $('hit').style.opacity = String(game.flash * 0.9);
}

/* @@TAIL@@ */



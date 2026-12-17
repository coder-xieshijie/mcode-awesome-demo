import * as THREE from 'three';
import { L } from './layout.js';
import { createAssets } from './materials.js';
import { buildStationShell } from './station-shell.js';
import { buildStationProps } from './station-props.js';
import { buildStreetBase, buildBuildings } from './city-buildings.js';
import { buildStreetProps } from './city-props.js';
import { buildTrains } from './trains.js';
import { buildTraffic } from './vehicles.js';
import { buildPeople } from './people.js';
import { createPost } from './post.js';
import { addGlow, clamp, lerp } from './util3d.js';
import { cv, ctexture, rng } from './tex-core.js';

const params = new URLSearchParams(location.search);
const CAPTURE = params.has('capture');
const $ = (id) => document.getElementById(id);
const canvas = $('scene'), loader = $('loader'), loaderText = $('loader-text'), loaderFill = $('loader-fill');
const phaseLabel = $('phase-label'), loopLabel = $('loop-label'), autoHint = $('auto-hint'), pulseEl = document.querySelector('.pulse');
if (params.get('hud') === '0') document.body.classList.add('hud-off');
if (CAPTURE) document.body.classList.add('capture');

const nextFrame = () => new Promise(res => requestAnimationFrame(() => setTimeout(res, 0)));
async function progress(pct, text) { loaderFill.style.width = pct + '%'; loaderText.textContent = text; await nextFrame(); }

function radialTexture(stops) {
  const c = cv(256, 256), x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 4, 128, 128, 126);
  for (const [o, col] of stops) g.addColorStop(o, col);
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return ctexture(c, { repeat: false });
}

function makeEnv(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x05070c);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 20, 12), new THREE.MeshBasicMaterial({ color: 0x0a111d, side: THREE.BackSide })));
  const panel = (w, h, d, col, mul, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(mul) })); m.position.set(x, y, z); s.add(m); };
  panel(26, .8, 3.2, 0xffb05a, 4.2, 0, 10, 1);
  panel(1.2, 9, 22, 0x53a9ff, 2.8, -12, 3, 0);
  panel(1.2, 7, 9, 0xff4f9f, 2.4, 12, 2, 3);
  panel(18, .6, 18, 0x223452, 1.6, 0, -8, 0);
  panel(8, 2.4, 1, 0xffd9a0, 3.2, 4, 4, -12);
  const rt = pm.fromScene(s, .035);
  pm.dispose();
  return rt.texture;
}

function makeDome() {
  const geo = new THREE.SphereGeometry(190, 36, 22);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {},
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec3 vDir;
      float hash(vec3 p){ p = fract(p * .3183099 + vec3(.1, .2, .3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y * .5 + .5;
        vec3 col = mix(vec3(.012, .018, .032), vec3(.034, .056, .095), smoothstep(.32, .68, h));
        col = mix(col, vec3(.018, .026, .046), smoothstep(.62, .98, h));
        // soft studio glow pools around the block
        float g1 = pow(max(0.0, dot(d, normalize(vec3(.35, .22, .9)))), 7.0);
        float g2 = pow(max(0.0, dot(d, normalize(vec3(-.5, .25, -.8)))), 8.0);
        float g3 = pow(max(0.0, dot(d, normalize(vec3(.8, .1, -.4)))), 9.0);
        col += vec3(.10, .055, .03) * g1 * .85;
        col += vec3(.025, .055, .10) * g2 * .8;
        col += vec3(.06, .025, .09) * g3 * .5;
        // horizon haze band
        col += vec3(.03, .05, .085) * exp(-pow((d.y - .02) * 7.0, 2.0)) * .45;
        // sparse dust specks
        float st = step(.9975, hash(floor(d * 260.0)));
        col += vec3(.5, .6, .8) * st * .25 * smoothstep(-.05, .35, d.y);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const m = new THREE.Mesh(geo, mat); m.renderOrder = -10; return m;
}

async function boot() {
  await progress(6, 'Surveying the block…');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  const forcedDpr = parseFloat(params.get('dpr') || '');
  const dprCap = CAPTURE ? 1 : 1.65;
  const dpr = clamp(Number.isFinite(forcedDpr) ? forcedDpr : (window.devicePixelRatio || 1), .75, dprCap);
  renderer.setPixelRatio(dpr); renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .98;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070c);
  scene.fog = new THREE.FogExp2(0x060912, .0052);
  scene.add(makeDome());
  scene.environment = makeEnv(renderer); scene.environmentIntensity = .62;

  const camera = new THREE.PerspectiveCamera(31, window.innerWidth / window.innerHeight, .5, 420);

  // floating glow pool under the block
  const poolTex = radialTexture([[0, 'rgba(120,165,235,.58)'], [.38, 'rgba(65,105,190,.26)'], [.72, 'rgba(28,48,100,.08)'], [1, 'rgba(0,0,0,0)']]);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(96, 82), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, -18.4, 2.0); scene.add(pool);
  const poolWarmTex = radialTexture([[0, 'rgba(255,170,95,.22)'], [.5, 'rgba(255,140,80,.08)'], [1, 'rgba(0,0,0,0)']]);
  const poolWarm = new THREE.Mesh(new THREE.PlaneGeometry(54, 46), new THREE.MeshBasicMaterial({ map: poolWarmTex, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  poolWarm.rotation.x = -Math.PI / 2; poolWarm.position.set(2, -18.0, -4); scene.add(poolWarm);

  // ----- lights -----
  scene.add(new THREE.HemisphereLight(0x6e8cc4, 0x1a130e, .34));
  const moon = new THREE.DirectionalLight(0xa9c5ff, 1.12);
  moon.position.set(-28, 46, 30); moon.target.position.set(0, -3, 0); moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048); moon.shadow.camera.left = -40; moon.shadow.camera.right = 40; moon.shadow.camera.top = 40; moon.shadow.camera.bottom = -30;
  moon.shadow.camera.near = 5; moon.shadow.camera.far = 130; moon.shadow.bias = -.0005; moon.shadow.normalBias = .05; moon.shadow.radius = 2.5;
  scene.add(moon, moon.target);
  const rim = new THREE.DirectionalLight(0xff9a5c, .2); rim.position.set(24, 8, 40); scene.add(rim);
  const backFill = new THREE.DirectionalLight(0x7398d8, 1.15); backFill.position.set(-10, 9, -34); backFill.target.position.set(0, -5, 0); scene.add(backFill, backFill.target);
  const leftFill = new THREE.DirectionalLight(0xff9a5c, .95); leftFill.position.set(-42, 2, 8); leftFill.target.position.set(0, -5, 2); scene.add(leftFill, leftFill.target);
  const pl = (x, y, z, color, intensity, dist, decay = 1.85) => { const l = new THREE.PointLight(color, intensity, dist, decay); l.position.set(x, y, z); scene.add(l); return l; };
  // warm street pools
  pl(-19.5, 4.9, -3.9, 0xffb060, 34, 17, 1.9); pl(-6.8, 4.9, -3.9, 0xffad5b, 42, 17, 1.9); pl(6.2, 4.9, -3.9, 0xffb164, 38, 17, 1.9); pl(19.2, 4.9, -3.5, 0xffaa58, 32, 16, 1.9);
  // shop glow accents
  pl(-13.6, 2.0, -5.6, 0xff9550, 13, 7, 1.9); pl(8.2, 2.0, -5.6, 0x7fffd4, 9, 7, 1.9); pl(20.2, 2.0, -5.6, 0xff5c9c, 11, 7, 1.9);
  // concourse cool pools
  pl(-11.5, -1.35, 5.8, 0xd0ecff, 11, 12, 1.65); pl(0.8, -1.35, 5.9, 0xd6f0ff, 10, 12, 1.65); pl(13.8, -1.45, 5.8, 0xcdeaff, 10, 12, 1.65);
  // platform pools (kept high and back from the train to avoid metallic hotspots)
  pl(-11.3, -2.55, 11.72, 0xd8efff, 16, 14, 1.65); pl(1.4, -2.5, 11.75, 0xe8f4ff, 17, 14, 1.65); pl(8.6, -2.6, 11.72, 0xd4edff, 15, 13, 1.65);
  // entry bay & Line 2
  pl(10.5, -.55, 5.6, 0xa9e2ff, 6, 7, 1.9); pl(-2.2, -9.45, 10.2, 0xb47dff, 10, 8, 2.0);

  await progress(15, 'Mixing concrete, soil and neon…');
  const { T, M } = createAssets();
  await progress(28, 'Cutting the earth open…');
  const shell = buildStationShell(scene, T, M);
  await progress(40, 'Installing escalators and fare gates…');
  const props = buildStationProps(scene, T, M);
  await progress(52, 'Raising the street…');
  const street = buildStreetBase(scene, T, M);
  const buildings = buildBuildings(scene, T, M);
  await progress(63, 'Lighting the storefronts…');
  const streetProps = buildStreetProps(scene, T, M);
  await progress(74, 'Rolling trains into the tunnel…');
  const trains = buildTrains(scene, T, M);
  await progress(82, 'Planning night traffic…');
  const traffic = buildTraffic(scene, T, M);
  await progress(90, 'Scheduling commuters…');
  const people = buildPeople(scene);
  await progress(95, 'Polishing the lens…');

  // floating dust motes
  const dustTex = radialTexture([[0, 'rgba(255,255,255,.9)'], [.35, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]);
  function dust(n, cx, cy, cz, sx, sy, sz, color, size, opacity, seed) {
    const r = rng(seed), pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = cx + (r() - .5) * sx; pos[i * 3 + 1] = cy + (r() - .5) * sy; pos[i * 3 + 2] = cz + (r() - .5) * sz; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dustTex, color, size, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    scene.add(p); return p;
  }
  const dustWarm = dust(90, 0, 4.8, -3.2, 46, 5.5, 9, 0xffcf9a, .08, .42, 5);
  const dustCool = dust(70, 0, -3.5, 7.5, 38, 6, 8, 0xbfe6ff, .065, .34, 8);

  const post = createPost(renderer, scene, camera);
  window.addEventListener('resize', () => {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false); post.composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
    post.grade.uniforms.uRes.value.set(w, h);
  });

  // ----- camera rig -----
  const _look = new THREE.Vector3();
  const cam = {
    theta: parseFloat(params.get('theta') ?? L.CAM_THETA), phi: parseFloat(params.get('phi') ?? L.CAM_PHI), radius: parseFloat(params.get('r') ?? L.CAM_RADIUS),
    target: new THREE.Vector3(parseFloat(params.get('tx') ?? L.CAM_TARGET[0]), parseFloat(params.get('ty') ?? L.CAM_TARGET[1]), parseFloat(params.get('tz') ?? L.CAM_TARGET[2])), vTheta: 0, vPhi: 0, idle: 99, autoBlend: 1, autoSpeed: (Math.PI * 2) / 116,
  };
  let autoPaused = CAPTURE;
  function updateCamera(dt) {
    const interacting = pointers.size > 0;
    if (!autoPaused && !interacting && !anim) { cam.idle += dt; } else if (interacting) cam.idle = 0;
    const wantAuto = (!autoPaused && !interacting && !anim && cam.idle > 4.0) ? 1 : 0;
    cam.autoBlend += (wantAuto - cam.autoBlend) * Math.min(1, dt * 1.5);
    if (!interacting && !anim && !autoPaused) {
      if (cam.autoBlend > .001) cam.theta += cam.autoSpeed * cam.autoBlend * dt;
      cam.theta += cam.vTheta; cam.phi += cam.vPhi;
      const damp = Math.pow(.87, dt * 60); cam.vTheta *= damp; cam.vPhi *= damp;
    }
    cam.phi = clamp(cam.phi, .1, 1.22);
    cam.radius = clamp(cam.radius, 42, 112);
    const aspect = camera.aspect;
    // Portrait phones: frame the station core instead of trying to squeeze the whole 50 m block into a narrow screen.
    const portrait = aspect < .8;
    const fit = portrait ? 1.34 : aspect < 1.32 ? Math.min(1.8, Math.pow(1.32 / aspect, .62)) : 1;
    const r = cam.radius * fit;
    const ct = Math.cos(cam.phi), st = Math.sin(cam.phi);
    const look = _look.set(cam.target.x - (portrait ? 1.9 : 0), cam.target.y - (portrait ? .15 : 0), cam.target.z - (portrait ? .2 : 0));
    camera.position.set(look.x + r * ct * Math.sin(cam.theta), look.y + r * st, look.z + r * ct * Math.cos(cam.theta));
    camera.lookAt(look);
    autoHint.classList.toggle('idle', cam.autoBlend > .5);
    autoHint.textContent = cam.autoBlend > .5 ? 'Auto-orbit active' : 'Auto-orbit resumes after 4s idle';
  }

  // ----- pointer / touch / wheel controls -----
  const pointers = new Map();
  let lastPinch = 0, dragDist = 0, lastMid = null; let anim = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (anim) return;
    try { canvas.setPointerCapture?.(e.pointerId); } catch (err) { /* synthetic touch */ }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    cam.idle = 0; cam.autoBlend = 0; cam.vTheta = 0; cam.vPhi = 0; dragDist = 0;
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; lastPinch = Math.hypot(a.x - b.x, a.y - b.y); }
    canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId); const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    cam.idle = 0; cam.autoBlend = 0;
    if (pointers.size === 1) {
      cam.theta -= dx * .0052; cam.phi -= dy * .0042;
      cam.vTheta = -dx * .0052 * .26; cam.vPhi = -dy * .0042 * .26; dragDist += Math.abs(dx) + Math.abs(dy);
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()]; const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastPinch > 0) cam.radius *= lastPinch / Math.max(10, dist);
      lastPinch = dist; dragDist += 10;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      if (lastMid) { cam.theta -= (mx - lastMid.x) * .0035; cam.phi -= (my - lastMid.y) * .003; }
      lastMid = { x: mx, y: my };
    }
  });
  function endPointer(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) { lastPinch = 0; lastMid = null; }
    if (pointers.size === 0) { canvas.classList.remove('dragging'); cam.idle = 0; }
  }
  canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer); canvas.addEventListener('lostpointercapture', endPointer);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault(); if (anim) return;
    cam.radius *= Math.exp(clamp(e.deltaY, -130, 130) * .00085); cam.idle = 0; cam.autoBlend = 0;
  }, { passive: false });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // ----- simulation assembly -----
  let simTime = ((parseFloat(params.get('t') || '0') % L.T) + L.T) % L.T;
  let uiState = null, depStatus = 'waiting';
  function applyTime(t, dt) {
    const tr = trains.update(t, dt);
    traffic.update(t);
    const targets = people.update(t);
    props.gateState.targets = targets;
    props.update(dt, t);
    const ph = tr.hero.phase;
    const ds = ph === 'arriving' ? 'arriving' : (ph === 'open' || ph === 'opening') ? 'open' : ph === 'closing' ? 'closing' : ph === 'departing' ? 'departing' : 'waiting';
    props.updateDeparture(ds);
    uiState = tr;
  }
  applyTime(simTime, 1 / 60);
  updateCamera(0);

  let hudAcc = 0;
  function updateHud(dt) {
    hudAcc += dt;
    if (hudAcc < .08) return; hudAcc = 0;
    const ph = uiState.hero.phase;
    const label = ph === 'arriving' ? 'TRAIN 07 · APPROACHING' : (ph === 'open' || ph === 'opening') ? 'TRAIN 07 · DOORS OPEN' : ph === 'closing' ? 'TRAIN 07 · DOORS CLOSING' : ph === 'closed' ? 'TRAIN 07 · READY TO DEPART' : ph === 'departing' ? 'TRAIN 07 · DEPARTING' : 'TRAIN 07 · IN TUNNEL';
    if (phaseLabel.textContent !== label) phaseLabel.textContent = label;
    pulseEl.classList.toggle('cold', ph === 'open' || ph === 'opening');
    loopLabel.textContent = 'LOOP ' + simTime.toFixed(1).padStart(4, '0') + ' / 48.0';
  }

  // initial render
  applyTime(simTime, 0); updateCamera(0); updateHud(1);
  post.composer.render();

  let lastNow = performance.now(), running = true;
  let lastT = simTime;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, Math.max(.0001, (now - lastNow) / 1000)); lastNow = now;
    if (!CAPTURE) simTime = (simTime + dt) % L.T;
    if (!CAPTURE || true) { applyTime(simTime, dt); updateCamera(dt); }
    updateHud(dt);
    post.grade.uniforms.uTime.value = now / 1000;
    renderer.info.reset(); post.composer.render();
  }
  requestAnimationFrame(frame);

  // scene stats
  let meshCount = 0, instCount = 0; scene.traverse(o => { if (o.isInstancedMesh) instCount++; else if (o.isMesh) meshCount++; });
  const api = {
    ready: false, L,
    get time() { return simTime; },
    setTime(t, dt = 1 / 30) {
      lastT = simTime; simTime = ((t % L.T) + L.T) % L.T; applyTime(simTime, dt); updateCamera(0); updateHud(1);
      post.grade.uniforms.uTime.value = simTime; post.composer.render();
    },
    setCamera(o = {}) { if (o.theta !== undefined) cam.theta = o.theta; if (o.phi !== undefined) cam.phi = o.phi; if (o.radius !== undefined) cam.radius = o.radius; if (o.target) cam.target.fromArray(o.target); cam.vTheta = 0; cam.vPhi = 0; updateCamera(0); },
    getCamera() { return { theta: cam.theta, phi: cam.phi, radius: cam.radius, target: cam.target.toArray(), idle: cam.idle, autoBlend: cam.autoBlend, autoPaused, position: camera.position.toArray() }; },
    pauseAuto() { autoPaused = true; cam.autoBlend = 0; },
    resumeAuto(resetIdle = true) { autoPaused = false; if (resetIdle) { cam.idle = 0; cam.autoBlend = 0; } },
    setInputIdle(sec) { cam.idle = sec; },
    playAnim(o) { anim = o || { theta0: cam.theta, phi0: cam.phi, r0: cam.radius, t0: performance.now() }; },
    stopAnim() { anim = null; },
    render() { post.composer.render(); },
    stats() {
      return {
        simTime, camera: api.getCamera(), hero: uiState.hero, line2: uiState.line2, people: people.getStats(),
        traffic: { ...traffic.stats, active: traffic.vehicles.filter(v => v.model.visible).length },
        gates: { targets: props.gateState.targets.slice(), open: props.gates.lanes.map(l => +l.open.toFixed(2)) },
        meshCount, instancedCount: instCount, lights: countLights(), drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
        dpr, size: [renderer.domElement.width, renderer.domElement.height],
      };
    },
    project(x, y, z) { const v = new THREE.Vector3(x, y, z).project(camera); return { x: (v.x * .5 + .5) * window.innerWidth, y: (-v.y * .5 + .5) * window.innerHeight, z: v.z }; },
    modules: { scene, camera, renderer, post, shell, props, street, buildings, streetProps, trains, traffic, people, cam },
  };
  function countLights() { let total = 0, point = 0; scene.traverse(o => { if (o.isLight) { total++; if (o.isPointLight) point++; } }); return { total, point }; }
  api.statsLights = countLights;
  window.__diorama = api;

  // finish loading
  await progress(100, 'Welcome to Central Station.');
  updateHud(1); post.composer.render();
  setTimeout(() => { loader.classList.add('done'); }, 420);
  setTimeout(() => { api.ready = true; }, 500);
}

boot().catch(err => {
  console.error(err); window.__dioramaError = String(err && err.stack || err);
  if (loaderText) loaderText.textContent = 'Initialisation failed: ' + (err && err.message ? err.message : err);
  if (loaderFill) loaderFill.style.background = '#ff5c48';
});

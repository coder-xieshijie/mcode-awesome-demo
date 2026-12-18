import * as THREE from 'three';
import { L } from './layout.js';
import { cv, ctex, createTextures } from './textures.js';
import { createMaterials } from './materials.js';
import { buildStation } from './station.js';
import { buildProps } from './props.js';
import { buildCity } from './city.js';
import { buildStreetProps } from './street-props.js';
import { buildTrains } from './trains.js';
import { buildTraffic } from './traffic.js';
import { buildPeople } from './people.js';
import { createPost } from './post.js';
import { clamp, lerp, rng } from './util.js';

const params = new URLSearchParams(location.search);
const CAPTURE = params.has('capture');
const $ = (id) => document.getElementById(id);
const canvas = $('scene'), loader = $('loader'), loaderText = $('loader-text'), loaderFill = $('loader-fill');
const phaseLabel = $('phase-label'), loopLabel = $('loop-label'), autoHint = $('auto-hint'), pulseEl = $('pulse');
if (params.get('hud') === '0') document.body.classList.add('hud-off');
if (CAPTURE) document.body.classList.add('capture');
const nextFrame = () => new Promise(res => requestAnimationFrame(() => setTimeout(res, 0)));
async function progress(pct, text) { loaderFill.style.width = pct + '%'; loaderText.textContent = text; await nextFrame(); }

function radialTexture(stops) {
  const c = cv(256, 256), x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 4, 128, 128, 126);
  for (const [o, col] of stops) g.addColorStop(o, col);
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return ctex(c, { clamp: true, linear: true, aniso: 1 });
}

function makeDome() {
  const geo = new THREE.SphereGeometry(240, 40, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTime: { value: 0 } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec3 vDir;
      float hash(vec3 p){ p = fract(p * .3183099 + vec3(.11, .29, .47)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y * .5 + .5;
        vec3 col = mix(vec3(.008, .014, .028), vec3(.026, .046, .082), smoothstep(.34, .72, h));
        col = mix(col, vec3(.012, .019, .034), smoothstep(.66, .99, h));
        // soft studio pools behind the diorama
        col += vec3(.10, .055, .028) * pow(max(0.0, dot(d, normalize(vec3(.45, .18, .85)))), 8.0) * .9;
        col += vec3(.020, .055, .11) * pow(max(0.0, dot(d, normalize(vec3(-.55, .22, -.75)))), 8.0) * .7;
        col += vec3(.09, .030, .075) * pow(max(0.0, dot(d, normalize(vec3(.82, .22, -.45)))), 10.0) * .55;
        // horizon haze and dim floor bounce
        col += vec3(.035, .05, .08) * exp(-pow((d.y - .01) * 8.0, 2.0)) * .4;
        col += vec3(.010, .016, .026) * smoothstep(.0, -.4, d.y);
        // sparse dust / stars
        float st = step(.9982, hash(floor(d * 300.0)));
        col += vec3(.45, .58, .8) * st * .35 * smoothstep(-.03, .45, d.y);
        gl_FragColor = vec4(col, 1.0);
      }`
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = -10; mesh.frustumCulled = false; return mesh;
}

function makeEnv(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene(); s.background = new THREE.Color(0x04070d);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 20, 12), new THREE.MeshBasicMaterial({ color: 0x0a1220, side: THREE.BackSide })));
  const panel = (w, h, d, col, mul, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(mul) })); m.position.set(x, y, z); s.add(m); };
  panel(28, .7, 3.2, 0xffb15d, 4.4, 0, 11, 1);
  panel(1.1, 9, 24, 0x4a9cf5, 2.8, -12, 3, 0);
  panel(1.1, 7, 10, 0xff4f9d, 2.3, 12, 2, 3);
  panel(22, .6, 22, 0x1e314e, 1.6, 0, -9, 0);
  panel(9, 2.6, 1, 0xffd7a0, 3.4, 5, 4, -13);
  const rt = pm.fromScene(s, .035); pm.dispose(); return rt.texture;
}

async function boot() {
  await progress(5, 'Reading the night skyline…');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  const forcedDpr = parseFloat(params.get('dpr') || '');
  const dprCap = CAPTURE ? 1 : 1.65;
  const dpr = clamp(Number.isFinite(forcedDpr) ? forcedDpr : (window.devicePixelRatio || 1), .75, dprCap);
  renderer.setPixelRatio(dpr); renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04070d);
  scene.fog = new THREE.FogExp2(0x050912, .0048);
  const dome = makeDome(); scene.add(dome);
  scene.environment = makeEnv(renderer); scene.environmentIntensity = .58;
  const camera = new THREE.PerspectiveCamera(31, window.innerWidth / window.innerHeight, .1, 500);

  // ---------------- far atmosphere ----------------
  const poolTex = radialTexture([[0, 'rgba(115,165,245,.62)'], [.34, 'rgba(62,103,193,.26)'], [.7, 'rgba(27,47,103,.08)'], [1, 'rgba(0,0,0,0)']]);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(94, 78), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, -17.5, 2.0); scene.add(pool);
  const poolWarmTex = radialTexture([[0, 'rgba(255,170,95,.22)'], [.5, 'rgba(255,140,80,.08)'], [1, 'rgba(0,0,0,0)']]);
  const poolWarm = new THREE.Mesh(new THREE.PlaneGeometry(56, 46), new THREE.MeshBasicMaterial({ map: poolWarmTex, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  poolWarm.rotation.x = -Math.PI / 2; poolWarm.position.set(2, -17.15, -4); scene.add(poolWarm);

  // ---------------- global lights ----------------
  scene.add(new THREE.HemisphereLight(0x5678b2, 0x1a120d, .58));
  const moon = new THREE.DirectionalLight(0xa8c3ff, 1.28);
  moon.position.set(-28, 44, 26); moon.target.position.set(0, -4, 0); moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -34, right: 34, top: 40, bottom: -26, near: 5, far: 115 });
  moon.shadow.camera.updateProjectionMatrix();
  moon.shadow.bias = -.00045; moon.shadow.normalBias = .055;
  scene.add(moon, moon.target);
  const fill = new THREE.DirectionalLight(0x6c95d6, .88); fill.position.set(16, 10, -30); fill.target.position.set(0, -4, 0); scene.add(fill, fill.target);
  const warmRim = new THREE.DirectionalLight(0xff9c60, .28); warmRim.position.set(-36, 4, 20); warmRim.target.position.set(0, -4, 2); scene.add(warmRim, warmRim.target);
  const frontFill = new THREE.DirectionalLight(0x9dbde4, .46); frontFill.position.set(14, 7, 46); frontFill.target.position.set(0, -6, 6); scene.add(frontFill, frontFill.target);
  const backWarm = new THREE.DirectionalLight(0xff9c60, .32); backWarm.position.set(-28, 6, -28); backWarm.target.position.set(0, -4, -6); scene.add(backWarm, backWarm.target);
  const frontFillR = new THREE.DirectionalLight(0x8fb0dc, .62); frontFillR.position.set(42, 14, 24); frontFillR.target.position.set(0, -6, 4); scene.add(frontFillR, frontFillR.target);
  const point = (x, y, z, color, intensity, distance = 16, decay = 1.85) => { const l = new THREE.PointLight(color, intensity, distance, decay); l.position.set(x, y, z); scene.add(l); return l; };
  // warm storefront spill
  point(-20.2, 3.2, -6.25, 0xff9852, 11, 10, 1.9);
  point(-10.8, 3.1, -6.1, 0xff4f9d, 9, 9, 1.9);
  point(-2.0, 3.1, -6.2, 0xffbe6b, 9, 9, 1.9);
  point(6.8, 3.2, -6.2, 0x75ffe6, 8.5, 9, 1.9);
  point(16.6, 3.1, -6.2, 0xff5fae, 8.5, 9, 1.9);
  // cool ticket hall
  point(-10.5, -1.7, 4.7, 0xd3eeff, 17, 14, 1.75);
  point(-16.2, -1.7, 5.3, 0xcfeaff, 11, 11, 1.8);
  point(3.0, -1.65, 4.2, 0xd7f2ff, 16, 15, 1.75);
  point(14.2, -1.6, 5.0, 0xc9e9ff, 10, 11, 1.8);
  // platform
  point(-8.2, -4.15, 11.15, 0xd9f0ff, 16, 13, 1.8);
  point(5.0, -4.15, 11.15, 0xdff3ff, 15, 13, 1.8);
  // line 2
  point(-4.0, -9.35, 10.2, 0xb58cff, 10, 10, 1.9);

  await progress(13, 'Cutting through brick, clay and bedrock…');
  const T = createTextures(); const M = createMaterials(T);
  await progress(22, 'Excavating the station box…');
  const station = buildStation(scene, T, M);
  await progress(35, 'Installing escalators, gates and departure boards…');
  const props = buildProps(scene, T, M);
  await progress(48, 'Raising the city and lighting its shopfronts…');
  const city = buildCity(scene, T, M);
  await progress(58, 'Hanging street lamps and traffic signals…');
  const streetProps = buildStreetProps(scene, T, M);
  for (const spec of streetProps.lights) point(spec.x, spec.y, spec.z, spec.color, Math.round(spec.intensity * .64), spec.distance, spec.decay);
  await progress(68, 'Sending the first train out of the tunnel…');
  const trains = buildTrains(scene, T, M);
  await progress(78, 'Simulating lane traffic and red lights…');
  const traffic = buildTraffic(scene, T, M);
  await progress(88, 'Waking the commuters…');
  const people = buildPeople(scene);
  await progress(94, 'Polishing the lens…');

  // drift of dust in the light
  const dustTex = T.glow;
  function dust(n, cx, cy, cz, sx, sy, sz, color, size, opacity, seed) {
    const r = rng(seed), pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = cx + (r() - .5) * sx; pos[i * 3 + 1] = cy + (r() - .5) * sy; pos[i * 3 + 2] = cz + (r() - .5) * sz; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dustTex, color, size, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false }));
    scene.add(p); return p;
  }
  const dustWarm = dust(120, 0, 5.3, -3.4, 46, 5.4, 8, 0xffcf9a, .085, .38, 5);
  const dustCool = dust(90, -1, -3.0, 7.4, 34, 6.0, 8, 0xc1e8ff, .065, .3, 8);
  const dustDeep = dust(50, -4, -9.4, 9.8, 8.5, 2.2, 4.5, 0xc9a8ff, .06, .35, 12);

  const post = createPost(renderer, scene, camera);
  post.grade.uniforms.uRes.value.set(window.innerWidth, window.innerHeight);

  // ---------------- pre-warm stateful gate animation so the loop joins cleanly ----------------
  for (let tt = 0; tt < L.T; tt += 1 / 30) {
    const ti = trains.update(tt); const ps = people.update(tt); props.update(1 / 30, tt, ti.main, ps.gateTargets); streetProps.update(tt);
  }

  // ---------------- camera rig ----------------
  const _look = new THREE.Vector3();
  const DEFAULT_CAM = { theta: L.CAM_THETA, phi: L.CAM_PHI, radius: L.CAM_RADIUS, target: L.CAM_TARGET.slice() };
  const cam = {
    theta: parseFloat(params.get('theta') ?? L.CAM_THETA), phi: parseFloat(params.get('phi') ?? L.CAM_PHI), radius: parseFloat(params.get('r') ?? L.CAM_RADIUS),
    target: new THREE.Vector3(parseFloat(params.get('tx') ?? L.CAM_TARGET[0]), parseFloat(params.get('ty') ?? L.CAM_TARGET[1]), parseFloat(params.get('tz') ?? L.CAM_TARGET[2])),
    vTheta: 0, vPhi: 0, idle: 99, autoBlend: 1, autoSpeed: (Math.PI * 2) / 124,
  };
  let autoPaused = CAPTURE;
  const AUTO_DELAY = 4.0;
  function updateCamera(dt) {
    const interacting = pointers.size > 0;
    if (!autoPaused && !interacting) cam.idle += dt;
    if (interacting) { cam.idle = 0; cam.autoBlend = 0; }
    const wantAuto = (!autoPaused && !interacting && cam.idle > AUTO_DELAY) ? 1 : 0;
    cam.autoBlend += (wantAuto - cam.autoBlend) * Math.min(1, dt * 1.4);
    if (!interacting) {
      cam.theta += cam.vTheta; cam.phi += cam.vPhi;
      const damp = Math.pow(.87, dt * 60); cam.vTheta *= damp; cam.vPhi *= damp;
      if (!autoPaused && cam.autoBlend > .001) cam.theta += cam.autoSpeed * cam.autoBlend * dt;
    }
    cam.phi = clamp(cam.phi, .06, 1.36);
    cam.radius = clamp(cam.radius, 33, 122);
    const aspect = camera.aspect;
    const portrait = aspect < .82;
    const fit = portrait ? 1.36 : aspect < 1.3 ? Math.min(1.75, Math.pow(1.3 / aspect, .6)) : 1;
    const radius = cam.radius * fit;
    const ct = Math.cos(cam.phi), st = Math.sin(cam.phi);
    const look = _look.set(cam.target.x - (portrait ? .8 : 0), cam.target.y - (portrait ? .25 : 0), cam.target.z - (portrait ? .15 : 0));
    camera.position.set(look.x + radius * ct * Math.sin(cam.theta), look.y + radius * st, look.z + radius * ct * Math.cos(cam.theta));
    camera.lookAt(look);
    autoHint.classList.toggle('live', cam.autoBlend > .5);
    const txt = cam.autoBlend > .5 ? 'Auto-orbit active' : 'Auto-orbit resumes after 4s idle';
    if (autoHint.textContent !== txt) autoHint.textContent = txt;
  }

  // ---------------- pointer, wheel and touch controls ----------------
  const pointers = new Map();
  let lastPinch = 0, lastMid = null;
  const ORBIT = .0052, TILT = .0042;
  canvas.addEventListener('pointerdown', (e) => {
    try { canvas.setPointerCapture?.(e.pointerId); } catch (err) { /* synthetic pointer */ }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    cam.idle = 0; cam.autoBlend = 0; cam.vTheta = 0; cam.vPhi = 0;
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; lastPinch = Math.hypot(a.x - b.x, a.y - b.y); lastMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
    canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId);
    const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    cam.idle = 0; cam.autoBlend = 0;
    if (pointers.size === 1) {
      cam.theta -= dx * ORBIT; cam.phi -= dy * TILT;
      cam.vTheta = -dx * ORBIT * .24; cam.vPhi = -dy * TILT * .24;
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastPinch > 0) cam.radius *= lastPinch / Math.max(10, dist);
      lastPinch = dist;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      if (lastMid) { cam.theta -= (mx - lastMid.x) * .0033; cam.phi -= (my - lastMid.y) * .0028; }
      lastMid = { x: mx, y: my };
    }
  });
  function endPointer(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) { lastPinch = 0; lastMid = null; }
    if (pointers.size === 0) { cam.idle = 0; canvas.classList.remove('dragging'); }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('lostpointercapture', endPointer);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault(); cam.radius *= Math.exp(clamp(e.deltaY, -140, 140) * .0009);
    cam.idle = 0; cam.autoBlend = 0;
  }, { passive: false });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('dblclick', () => {
    cam.theta = DEFAULT_CAM.theta; cam.phi = DEFAULT_CAM.phi; cam.radius = DEFAULT_CAM.radius; cam.target.fromArray(DEFAULT_CAM.target); cam.vTheta = cam.vPhi = 0; cam.idle = 0; cam.autoBlend = 0;
  });
  window.addEventListener('resize', () => {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false); post.resize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  });

  // ---------------- simulation assembly ----------------
  let simTime = params.get('t') !== null ? ((parseFloat(params.get('t')) % L.T) + L.T) % L.T : 7.5;
  let uiState = null, phase = 'arriving';
  function applyTime(t, dt) {
    const ti = trains.update(t).main;
    traffic.update(t);
    const ps = people.update(t);
    props.update(dt, t, ti, ps.gateTargets);
    streetProps.update(t);
    dome.material.uniforms.uTime.value = t;
    const ph = ti.phase;
    phase = ph === 'opening' ? 'open' : ph;
    uiState = { main: ti, line2: trains.state.l2, people: ps };
  }
  applyTime(simTime, 0);
  updateCamera(0);

  const PHASE_LABEL = {
    arriving: 'LINE 1 · TRAIN ARRIVING', stopped: 'LINE 1 · AT PLATFORM', opening: 'LINE 1 · DOORS OPENING', open: 'LINE 1 · DOORS OPEN',
    closing: 'LINE 1 · DOORS CLOSING', closed: 'LINE 1 · READY TO DEPART', departing: 'LINE 1 · DEPARTING', tunnel: 'LINE 1 · IN TUNNEL',
  };
  let hudAcc = 1;
  function updateHud(dt) {
    hudAcc += dt; if (hudAcc < .07) return; hudAcc = 0;
    const label = PHASE_LABEL[phase] || 'LINE 1 · NIGHT SERVICE';
    if (phaseLabel.textContent !== label) phaseLabel.textContent = label;
    pulseEl.classList.toggle('cold', phase === 'open' || phase === 'opening' || phase === 'closing');
    pulseEl.classList.toggle('amber', phase === 'arriving' || phase === 'stopped' || phase === 'departing');
    const loopTxt = 'LOOP ' + simTime.toFixed(1).padStart(4, '0') + ' / 48.0';
    if (loopLabel.textContent !== loopTxt) loopLabel.textContent = loopTxt;
  }

  applyTime(simTime, 0); updateCamera(0); updateHud(1);
  post.composer.render();

  let lastNow = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, Math.max(.0001, (now - lastNow) / 1000)); lastNow = now;
    if (!CAPTURE) {
      simTime += dt; if (simTime >= L.T) simTime -= L.T;
      applyTime(simTime, dt);
    } else {
      // time is frozen, but let gate paddles and UI settle
      applyTime(simTime, dt);
    }
    updateCamera(dt);
    updateHud(dt);
    post.grade.uniforms.uTime.value = CAPTURE ? simTime : now / 1000;
    renderer.info.reset(); post.composer.render();
  }
  requestAnimationFrame(frame);

  // collect stats
  let meshCount = 0, instCount = 0, lightCount = 0, pointCount = 0;
  scene.traverse(o => { if (o.isInstancedMesh) instCount++; else if (o.isMesh) meshCount++; if (o.isLight) { lightCount++; if (o.isPointLight) pointCount++; } });
  const api = {
    ready: false, L,
    get time() { return simTime; },
    setTime(t, dt = 1 / 30) {
      simTime = ((t % L.T) + L.T) % L.T; applyTime(simTime, dt); updateCamera(0); updateHud(1); post.grade.uniforms.uTime.value = simTime; post.composer.render();
    },
    setCamera(o = {}) {
      if (o.theta !== undefined) cam.theta = o.theta; if (o.phi !== undefined) cam.phi = o.phi; if (o.radius !== undefined) cam.radius = o.radius;
      if (o.target) cam.target.fromArray(o.target);
      cam.vTheta = 0; cam.vPhi = 0; updateCamera(0); post.composer.render();
    },
    getCamera() { return { theta: cam.theta, phi: cam.phi, radius: cam.radius, target: cam.target.toArray(), idle: cam.idle, autoBlend: cam.autoBlend, autoPaused, position: camera.position.toArray() }; },
    pauseAuto() { autoPaused = true; cam.autoBlend = 0; cam.vTheta = 0; cam.vPhi = 0; },
    resumeAuto(resetIdle = true) { autoPaused = false; if (resetIdle) { cam.idle = 0; cam.autoBlend = 0; } },
    setInputIdle(sec) { cam.idle = sec; },
    resetCamera() { cam.theta = DEFAULT_CAM.theta; cam.phi = DEFAULT_CAM.phi; cam.radius = DEFAULT_CAM.radius; cam.target.fromArray(DEFAULT_CAM.target); cam.vTheta = cam.vPhi = 0; cam.idle = 0; cam.autoBlend = 0; },
    render() { post.grade.uniforms.uTime.value = CAPTURE ? simTime : performance.now() / 1000; renderer.info.reset(); post.composer.render(); },
    sampleLoop(t) {
      const ti = trains.update(t);
      const ppl = people.sampleAt(t);
      const tau = ((t % L.CYCLE) + L.CYCLE) % L.CYCLE;
      const cars = traffic.vehicles.map(v => +v.sim.sample(tau)[v.vi].toFixed(4));
      return { main: ti.main, line2: ti.l2, people: ppl, traffic: cars };
    },
    stats() {
      const p = uiState.people;
      return {
        simTime, phase, camera: api.getCamera(),
        main: uiState.main, line2: uiState.line2,
        people: { total: p.total, active: p.active, boarder: p.boarder, alighter: p.alighter, stroller: p.stroller, crosser: p.crosser, busWaiter: p.busWaiter, lower: p.lower, concourse: p.concourse, gates: p.gateTargets.slice() },
        traffic: { vehicles: traffic.vehicles.length, visible: traffic.vehicles.filter(v => v.group.visible).length },
        gates: props.gates.lanes.map(l => +l.open.toFixed(2)),
        meshCount, instancedCount: instCount, lights: { total: lightCount, point: pointCount },
        drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, dpr, size: [renderer.domElement.width, renderer.domElement.height],
      };
    },
    project(x, y, z) { const v = new THREE.Vector3(x, y, z).project(camera); return { x: (v.x * .5 + .5) * window.innerWidth, y: (-v.y * .5 + .5) * window.innerHeight, z: v.z }; },
    modules: { scene, camera, renderer, post, station, props, city, streetProps, trains, traffic, people, cam },
  };
  window.__diorama = api;

  await progress(100, 'The city holds its breath…');
  applyTime(simTime, 0); updateHud(1); post.composer.render();
  setTimeout(() => loader.classList.add('done'), 380);
  setTimeout(() => { api.ready = true; }, 450);
}

boot().catch(err => {
  console.error(err);
  window.__dioramaError = String(err && err.stack || err);
  if (loaderText) loaderText.textContent = 'Initialisation failed: ' + (err && err.message ? err.message : err);
  if (loaderFill) loaderFill.style.background = '#ff5b48';
});

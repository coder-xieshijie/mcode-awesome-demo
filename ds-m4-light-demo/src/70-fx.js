/* =============================== effects ================================ */
function initRain() {
  const COUNT = 2600;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(COUNT * 2 * 3);
  const seed = new Float32Array(COUNT * 2);
  const tip = new Float32Array(COUNT * 2);
  const R = 62, H = 38;
  for (let i = 0; i < COUNT; i++) {
    const x = rand(-R, R);
    const z = rand(-R, R);
    const y = rand(0, H);
    const s = rng();
    for (let k = 0; k < 2; k++) {
      const j = i * 2 + k;
      pos[j * 3] = x; pos[j * 3 + 1] = y; pos[j * 3 + 2] = z;
      seed[j] = s;
      tip[j] = k;
    }
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  geo.setAttribute("aTip", new THREE.BufferAttribute(tip, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: G.uniforms.time,
      uRain: { value: 0.5 },
      uWind: { value: 0.5 },
      uColor: { value: new THREE.Color(0xdfe6e6) }
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      attribute float aTip;
      uniform float uTime, uWind;
      varying float vFade;
      varying float vSeed;
      void main() {
        vec3 p = position;
        float speed = 17.0 + fract(aSeed * 13.7) * 17.0;
        float y = mod(p.y - uTime * speed, 38.0);
        p.y = y - 4.0;
        p.x += (y - 19.0) * (0.10 + uWind * 0.26);
        vec3 c = vec3(0.34 + uWind * 0.5, -1.0, 0.08);
        p += c * aTip * (0.75 + fract(aSeed * 3.1) * 1.2);
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vec4 mv = viewMatrix * wp;
        vFade = smoothstep(70.0, 6.0, length(mv.xyz));
        vSeed = aSeed;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uRain;
      uniform vec3 uColor;
      varying float vFade;
      varying float vSeed;
      void main() {
        float a = uRain * vFade * (0.22 + 0.38 * fract(vSeed * 7.3));
        if (a < 0.004) discard;
        gl_FragColor = vec4(uColor, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending
  });

  const rain = new THREE.LineSegments(geo, mat);
  rain.name = "rain";
  rain.frustumCulled = false;
  rain.renderOrder = 6;
  G.scene.add(rain);
  G.rain = rain;
}

function updateRain(dt, t) {
  if (!G.rain) return;
  const cam = G.camera;
  G.rain.position.set(cam.position.x, 0, cam.position.z);
  const target = 0.34 + G.storm * 0.16;
  G.rain.material.uniforms.uRain.value = damp(G.rain.material.uniforms.uRain.value, target, 2.2, dt);
  G.rain.material.uniforms.uWind.value = 0.35 + Math.sin(t * 0.4) * 0.25 + G.storm * 0.06;
}

/* ------------------------------- lightning -------------------------------- */
const LIGHTNING_VERTS = 220;

function initLightning() {
  const geo = new THREE.BufferGeometry();
  const arr = new Float32Array(LIGHTNING_VERTS * 3);
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  geo.setDrawRange(0, 0);
  const mat = new THREE.LineBasicMaterial({ color: 0xf4eddb, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const line = new THREE.LineSegments(geo, mat);
  line.frustumCulled = false;
  line.renderOrder = 7;
  G.scene.add(line);

  G.lightning = {
    line, geo, arr, mat,
    timer: 6.5,
    flash: 0,
    flashPhase: 0,
    active: 0,
    origin: new THREE.Vector3(),
    resize() {}
  };
}

function strikeLightning() {
  const L = G.lightning;
  const arr = L.arr;
  let n = 0;
  const pushSeg = (x1, y1, z1, x2, y2, z2) => {
    if (n + 6 > arr.length) return;
    arr[n++] = x1; arr[n++] = y1; arr[n++] = z1;
    arr[n++] = x2; arr[n++] = y2; arr[n++] = z2;
  };

  const baseX = rand(-70, 90);
  const baseZ = rand(-120, -70);
  const topY = rand(44, 62);
  let x = baseX, y = topY, z = baseZ;
  const stepX = rand(-3.5, 3.5);
  const stepY = -topY / 6;
  const pts = [[x, y, z]];
  for (let i = 0; i < 6; i++) {
    x += stepX + rand(-3, 3);
    y += stepY;
    z += rand(-2.5, 2.5);
    pts.push([x, y, z]);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    // a little zig-zag inside each span
    const mx = (a[0] + b[0]) / 2 + rand(-2.4, 2.4);
    const my = (a[1] + b[1]) / 2 + rand(-1.4, 1.4);
    const mz = (a[2] + b[2]) / 2 + rand(-1.2, 1.2);
    pushSeg(a[0], a[1], a[2], mx, my, mz);
    pushSeg(mx, my, mz, b[0], b[1], b[2]);
  }
  // branches
  for (let b = 0; b < 2; b++) {
    const start = pts[2 + b];
    let bx = start[0], by = start[1], bz = start[2];
    for (let i = 0; i < 3; i++) {
      const nx = bx + rand(-9, 9), ny = by - rand(4, 9), nz = bz + rand(-5, 5);
      pushSeg(bx, by, bz, nx, ny, nz);
      bx = nx; by = ny; bz = nz;
    }
  }
  L.geo.attributes.position.needsUpdate = true;
  L.geo.setDrawRange(0, n / 3);
  L.flash = 1;
  L.active = 1;
  G.uniforms.flash.value = 1;
  // thunder without sound: the sky lights up and the moon flickers
}

function updateLightning(dt, t) {
  const L = G.lightning;
  if (!L) return;
  const playing = G.state === "playing";
  const interval = playing ? Math.max(2.6, 13.0 - G.storm * 1.7) : 7.5;
  L.timer -= dt;
  if (L.timer <= 0) {
    if (playing || G.state === "title") strikeLightning();
    L.timer = interval * rand(0.65, 1.3);
  }

  L.flash = Math.max(0, L.flash - dt * (2.1 + 2.4 * (1 - L.flash)));
  const flick = L.flash > 0 ? (0.55 + 0.45 * Math.sin(t * 47.0)) : 0;
  const f = clamp(L.flash * flick, 0, 1);

  G.uniforms.flash.value = f;
  L.mat.opacity = clamp(L.flash * 1.6, 0, 1);
  L.active = L.flash > 0.02 ? 1 : 0;

  G.lights.moonLight.intensity = 1.15 + f * 1.6;
  G.lights.hemi.intensity = 1.15 + f * 1.2;

  const flashEl = G.flashEl;
  if (flashEl) flashEl.style.opacity = String(f * 0.10);
}

/* -------------------------------- camera ---------------------------------- */
function initCameraRig() {
  G.cameraRig = {
    shake: 0,
    intro: 0,
    introPos: new THREE.Vector3(18, 24, 56),
    introLook: new THREE.Vector3(-2, 13, -6),
    base: CAM.pos.clone(),
    look: CAM.look.clone()
  };
  G.camera.position.copy(G.cameraRig.introPos);
  G.camera.lookAt(G.cameraRig.introLook);
}

function kickCamera(amount) {
  if (G.cameraRig) G.cameraRig.shake = Math.min(1.4, G.cameraRig.shake + amount);
}

function updateCamera(dt, t) {
  const rig = G.cameraRig;
  const cam = G.camera;
  const mouse = G.mouse;

  rig.intro = clamp(rig.intro + dt / 1.0, 0, 1);
  const ease = 1 - Math.pow(1 - clamp((G.introT || 0) / 3.2, 0, 1), 3);

  const driftX = Math.sin(t * 0.055) * 2.6 + Math.sin(t * 0.021) * 1.4;
  const driftY = Math.sin(t * 0.083 + 1.2) * 0.85;
  const parX = (mouse.x - 0.5) * 5.0;
  const parY = -(mouse.y - 0.5) * 2.6;

  const target = new THREE.Vector3(
    rig.base.x + driftX + parX,
    rig.base.y + driftY + parY,
    rig.base.z + Math.sin(t * 0.037) * 2.0
  );
  const look = new THREE.Vector3(
    rig.look.x + (mouse.x - 0.5) * 2.2,
    rig.look.y - (mouse.y - 0.5) * 1.2,
    rig.look.z
  );

  if (ease < 1) {
    cam.position.lerpVectors(rig.introPos, target, ease);
    const l = new THREE.Vector3().lerpVectors(rig.introLook, look, ease);
    cam.lookAt(l);
  } else {
    cam.position.lerp(target, 1 - Math.exp(-2.4 * dt));
    cam.lookAt(look);
  }

  // wreck shake
  if (rig.shake > 0.001) {
    const s = rig.shake;
    cam.position.x += Math.sin(t * 63.0) * 0.22 * s;
    cam.position.y += Math.sin(t * 51.0 + 1.3) * 0.18 * s;
    look.x += Math.sin(t * 44.0) * 0.3 * s;
    rig.shake = Math.max(0, rig.shake - dt * 1.35);
  }

  // storm swell makes the frame breathe
  const surge = (G.storm - 1) * 0.12;
  cam.position.y += Math.sin(t * 0.9) * 0.06 * surge;

  if (G.sky) G.sky.position.copy(cam.position);
}

function updateFx(dt, t) {
  updateRain(dt, t);
  updateLightning(dt, t);
  updateCamera(dt, t);
  updateCoast(t);
  updateCrests(t, dt);
  if (G.uniforms) G.uniforms.time.value = t;
}

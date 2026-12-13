/* ============================== core ===================================== */
const CAM = {
  pos: new THREE.Vector3(4, 7.2, 38),
  look: new THREE.Vector3(-6, 8, -10),
  fov: 52,
  near: 0.4,
  far: 700
};

let RENDER_SCALE = Math.min(window.devicePixelRatio || 1, 1.6);
const MAX_RENDER_SCALE = Math.min(window.devicePixelRatio || 1, 2);

function initCore() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x2a4257, 0.0058);
  scene.background = new THREE.Color(0x21384d);

  const camera = new THREE.PerspectiveCamera(CAM.fov, window.innerWidth / window.innerHeight, CAM.near, CAM.far);
  camera.position.copy(CAM.pos);
  camera.lookAt(CAM.look);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
    stencil: false,
    alpha: false
  });
  renderer.setPixelRatio(RENDER_SCALE);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.info.autoReset = false;
  renderer.domElement.setAttribute("aria-label", "Last Light, a 3D lighthouse game rendered in a woodblock style");
  document.getElementById("app").appendChild(renderer.domElement);

  /* ---- lights ---------------------------------------------------------- */
  const hemi = new THREE.HemisphereLight(0x6c8ba4, 0x0c1826, 1.15);
  scene.add(hemi);

  const moonDir = new THREE.Vector3(-0.42, 0.34, -1).normalize();
  const moonLight = new THREE.DirectionalLight(0xc3d4e1, 1.15);
  moonLight.position.copy(moonDir.clone().multiplyScalar(80));
  scene.add(moonLight);

  const fill = new THREE.AmbientLight(0x33546f, 0.30);
  scene.add(fill);

  const lampLight = new THREE.SpotLight(C.lamp, 46, 120, 0.235, 0.72, 1.0);
  lampLight.position.copy(WORLD.lampPos);
  lampLight.target.position.copy(WORLD.lampPos).add(new THREE.Vector3(-40, -6, -20));
  scene.add(lampLight);
  scene.add(lampLight.target);

  const lampPoint = new THREE.PointLight(C.lamp, 9, 26, 1.6);
  lampPoint.position.copy(WORLD.lampPos);
  scene.add(lampPoint);

  /* ---- post: paper grain + ink vignette (multiply pass) ---------------- */
  const grainTex = new THREE.CanvasTexture(paperGrainCanvas(256));
  grainTex.wrapS = grainTex.wrapT = THREE.RepeatWrapping;
  grainTex.generateMipmaps = false;
  grainTex.minFilter = THREE.LinearFilter;
  grainTex.magFilter = THREE.LinearFilter;

  const postScene = new THREE.Scene();
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postMat = new THREE.ShaderMaterial({
    uniforms: {
      uGrain: { value: grainTex },
      uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uTime: { value: 0 },
      uVeil: { value: 0.05 },
      uVignette: { value: 0.34 },
      uPaper: { value: new THREE.Color(0.945, 0.906, 0.827) },
      uInk: { value: new THREE.Color(0.16, 0.22, 0.30) }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uGrain;
      uniform vec2 uRes;
      uniform float uTime;
      uniform float uVeil;
      uniform float uVignette;
      uniform vec3 uPaper;
      uniform vec3 uInk;
      varying vec2 vUv;

      float hash(float n) { return fract(sin(n) * 43758.5453); }

      void main() {
        vec2 px = vUv * uRes;
        float boil = floor(uTime * 9.0);
        vec2 jitter = vec2(hash(boil), hash(boil + 7.3)) * 41.0;
        vec3 grain = texture2D(uGrain, (px + jitter) / 256.0).rgb;

        // paper veil: lifts the blacks the way ink sits on washi
        float veil = uVeil;

        // grain flecks, dark and light, printed into the paper
        float fleck = smoothstep(0.62, 1.0, grain.r) * 0.055;

        // cool ink falling off at the edges
        vec2 q = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 1.15;
        float r = length(q);
        float vig = smoothstep(0.34, 1.02, r) * uVignette;

        // a slow wash so the paper is never perfectly even
        float wash = (sin(px.x * 0.0031 + sin(px.y * 0.0027) * 2.2) * 0.5 + 0.5) * 0.012;

        float alpha = clamp(veil + fleck + vig + wash, 0.0, 0.85);
        vec3 c = mix(uPaper, uInk, clamp(vig / max(uVignette, 0.001), 0.0, 1.0));
        gl_FragColor = vec4(c, alpha);
      }
    `,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NormalBlending
  });
  const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
  postQuad.renderOrder = 100;
  postQuad.frustumCulled = false;
  postScene.add(postQuad);

  /* ---- shared uniform block ------------------------------------------- */
  const U = {
    time: { value: 0 },
    storm: { value: 0 },
    flash: { value: 0 },
    lampPos: { value: WORLD.lampPos.clone() },
    beamDir: { value: new THREE.Vector3(0, 0, -1) },
    lampOn: { value: 1 },
    fogColor: { value: new THREE.Color(0x101d30) },
    fogDensity: { value: 0.0068 }
  };

  G.scene = scene;
  G.camera = camera;
  G.renderer = renderer;
  G.lights = { hemi, moonLight, fill, lampLight, lampPoint };
  G.post = { scene: postScene, camera: postCam, mat: postMat, quad: postQuad };
  G.uniforms = U;
  G.renderScale = RENDER_SCALE;

  window.addEventListener("resize", onResize);
  return scene;
}

function onResize() {
  if (!G.renderer) return;
  const w = window.innerWidth, h = window.innerHeight;
  G.camera.aspect = w / h;
  G.camera.updateProjectionMatrix();
  G.renderer.setPixelRatio(RENDER_SCALE);
  G.renderer.setSize(w, h);
  if (G.post) G.post.mat.uniforms.uRes.value.set(w, h);
  if (G.lightning && G.lightning.resize) G.lightning.resize();
}

function setRenderScale(v) {
  const next = clamp(v, 0.75, MAX_RENDER_SCALE);
  if (Math.abs(next - RENDER_SCALE) < 0.01) return;
  RENDER_SCALE = next;
  G.renderScale = next;
  G.renderer.setPixelRatio(next);
  G.renderer.setSize(window.innerWidth, window.innerHeight);
}

function renderFrame() {
  const r = G.renderer;
  r.info.reset();
  G.camera.updateMatrixWorld();
  r.setRenderTarget(null);
  r.render(G.scene, G.camera);
  r.autoClear = false;
  r.render(G.post.scene, G.post.camera);
  r.autoClear = true;
  G.frameStats = {
    calls: r.info.render.calls,
    triangles: r.info.render.triangles,
    lines: r.info.render.lines,
    points: r.info.render.points
  };
}

/** Ink outline helper: back-face hull, slightly inflated. */
function makeInkMaterial(thickness = 0.045) {
  return new THREE.ShaderMaterial({
    uniforms: { uThick: { value: thickness }, uColor: { value: new THREE.Color(C.ink) } },
    vertexShader: /* glsl */ `
      uniform float uThick;
      void main() {
        vec3 p = position + normal * uThick;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() { gl_FragColor = vec4(uColor, 1.0); }
    `,
    side: THREE.BackSide
  });
}

function addOutline(mesh, thickness = 0.09) {
  const o = new THREE.Mesh(mesh.geometry, makeInkMaterial(thickness));
  o.name = "ink";
  o.raycast = () => {};
  mesh.add(o);
  return o;
}

/** Toon material with a 4-step ramp. */
let TOON_RAMP = null;
function toonRamp() {
  if (TOON_RAMP) return TOON_RAMP;
  const data = new Uint8Array([142, 142, 142, 255, 180, 180, 180, 255, 219, 219, 219, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  TOON_RAMP = tex;
  return tex;
}

function toonMat(opts = {}) {
  const m = new THREE.MeshToonMaterial({
    color: opts.color !== undefined ? opts.color : C.paper,
    gradientMap: toonRamp(),
    transparent: !!opts.transparent,
    opacity: opts.opacity !== undefined ? opts.opacity : 1,
    side: opts.side || THREE.FrontSide,
    map: opts.map || null,
    vertexColors: !!opts.vertexColors,
    emissive: opts.emissive !== undefined ? opts.emissive : 0x000000,
    emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 1,
  
    depthWrite: opts.depthWrite !== undefined ? opts.depthWrite : true
  });
  if (opts.fog !== undefined) m.fog = opts.fog;
  return m;
}

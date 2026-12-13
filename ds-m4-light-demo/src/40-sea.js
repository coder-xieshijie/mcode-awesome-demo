/* =============================== sea ==================================== */
const WAVES = [
  { dx: 0.94, dz: 0.34, amp: 0.62, len: 34, spd: 0.55 },
  { dx: -0.52, dz: 0.85, amp: 0.34, len: 19, spd: 0.80 },
  { dx: 0.72, dz: -0.69, amp: 0.16, len: 11, spd: 1.15 },
  { dx: 0.20, dz: 0.98, amp: 0.08, len: 6.5, spd: 1.50 }
];

/** CPU mirror of the ocean vertex shader, used for buoyancy. */
function seaHeight(x, z, t, storm) {
  const tt = t === undefined ? G.time : t;
  const s = storm === undefined ? G.storm : storm;
  const ampScale = 0.72 + 0.62 * s;
  let h = 0;
  for (let i = 0; i < WAVES.length; i++) {
    const w = WAVES[i];
    const k = TAU / w.len;
    h += w.amp * ampScale * Math.sin((w.dx * x + w.dz * z) * k + tt * w.spd);
  }
  h += (0.10 + 0.10 * s) * Math.sin(x * 0.75 + tt * 1.7) * Math.sin(z * 0.62 - tt * 1.25);
  return h;
}

function seaGeometry(size, segs) {
  const geo = new THREE.BufferGeometry();
  const n = segs + 1;
  const pos = new Float32Array(n * n * 3);
  const uv = new Float32Array(n * n * 2);
  let p = 0, q = 0;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = (i / segs - 0.5) * size;
      const z = (j / segs - 0.5) * size;
      pos[p++] = x; pos[p++] = 0; pos[p++] = z;
      uv[q++] = i / segs; uv[q++] = j / segs;
    }
  }
  const idx = new Uint32Array(segs * segs * 6);
  let k = 0;
  for (let j = 0; j < segs; j++) {
    for (let i = 0; i < segs; i++) {
      const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
      idx[k++] = a; idx[k++] = c; idx[k++] = b;
      idx[k++] = b; idx[k++] = c; idx[k++] = d;
    }
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();
  return geo;
}

/** Hand-cut foam: a tile of brush strokes, used as the water's white line-work. */
function foamTexture(size = 512) {
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  g.clearRect(0, 0, size, size);
  g.lineCap = "round";
  const stroke = (x, y, r, a0, a1, w, alpha) => {
    g.strokeStyle = "rgba(255,255,255," + alpha + ")";
    g.lineWidth = w;
    g.beginPath();
    g.arc(x, y, r, a0, a1);
    g.stroke();
  };
  // long arcs: the carved ribs of a wave
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 12 + Math.random() * 150;
    const a0 = Math.random() * Math.PI * 2;
    const span = 0.5 + Math.random() * 2.2;
    stroke(x, y, r, a0, a0 + span, 1.2 + Math.random() * 4.5, 0.10 + Math.random() * 0.3);
  }
  // short claw strokes: the fingers of foam
  g.lineCap = "round";
  for (let i = 0; i < 210; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 4 + Math.random() * 26;
    const ang = Math.random() * Math.PI * 2;
    g.strokeStyle = "rgba(255,255,255," + (0.12 + Math.random() * 0.4) + ")";
    g.lineWidth = 1 + Math.random() * 2.6;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.stroke();
  }
  // scattered flecks
  for (let i = 0; i < 700; i++) {
    g.fillStyle = "rgba(255,255,255," + (0.05 + Math.random() * 0.25) + ")";
    const r = Math.random() * 1.7;
    g.beginPath();
    g.arc(Math.random() * size, Math.random() * size, r, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}

function initSea() {
  const size = 560, segs = 220;
  const geo = seaGeometry(size, segs);
  geo.translate(0, 0, -40);

  const wArr = WAVES.map((w) => new THREE.Vector4(w.dx, w.dz, w.amp, w.len));
  const spdArr = new THREE.Vector4(WAVES[0].spd, WAVES[1].spd, WAVES[2].spd, WAVES[3].spd);

  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    {
      uTime: { value: 0 },
      uStorm: { value: 1 },
      uFlash: { value: 0 },
      uW: { value: wArr },
      uSpd: { value: spdArr },
      uDeep: { value: srgb(0x0a1d33) },
      uMid: { value: srgb(0x153a5c) },
      uHigh: { value: srgb(0x2a5c82) },
      uFoam: { value: srgb(0xece5d1) },
      uFogColor: { value: srgb(0x2a4257) },
      uFogDensity: { value: 0.0068 },
      uFoamTex: { value: null },
      uShore: { value: [
        new THREE.Vector4(WORLD.islandCenter.x, WORLD.islandCenter.z, WORLD.islandRadius - 2.0, 1.0),
        new THREE.Vector4(WORLD.harborMouth.x, WORLD.harborMouth.z, 9.0, 0.55),
        new THREE.Vector4(WORLD.pierRoot.x, WORLD.pierRoot.z, 13.0, 0.7)
      ] }
    }
  ]);
  uniforms.uFoamTex.value = foamTexture(512);
  uniforms.uTime = G.uniforms.time;
  uniforms.uStorm = G.uniforms.storm;
  uniforms.uFlash = G.uniforms.flash;

  const mat = new THREE.ShaderMaterial({
    uniforms,
    fog: false,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uStorm;
      uniform vec4 uW[4];
      uniform vec4 uSpd;
      varying vec3 vWorld;
      varying float vHeight;
      varying vec3 vNormalW;

      const float TAU = 6.28318530718;

      vec3 waveInfo(vec2 p, float t, float s) {
        float h = 0.0;
        float dx = 0.0;
        float dz = 0.0;
        float ampScale = 0.72 + 0.62 * s;
        for (int i = 0; i < 4; i++) {
          vec4 w = uW[i];
          float spd = (i == 0) ? uSpd.x : (i == 1) ? uSpd.y : (i == 2) ? uSpd.z : uSpd.w;
          float k = TAU / w.w;
          float amp = w.z * ampScale;
          float ph = dot(w.xy, p) * k + t * spd;
          h += amp * sin(ph);
          float c = amp * cos(ph) * k;
          dx += c * w.x;
          dz += c * w.y;
        }
        float chop = 0.10 + 0.10 * s;
        h += chop * sin(p.x * 0.75 + t * 1.7) * sin(p.y * 0.62 - t * 1.25);
        return vec3(h, dx, dz);
      }

      void main() {
        vec3 p = position;
        vec3 info = waveInfo(p.xz, uTime, uStorm);
        p.y = info.x;
        vNormalW = normalize(vec3(-info.y, 1.0, -info.z));
        vHeight = info.x;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uStorm, uFlash;
      uniform vec3 uDeep, uMid, uHigh, uFoam, uFogColor;
      uniform float uFogDensity;
      uniform vec4 uShore[3];
      uniform sampler2D uFoamTex;
      varying vec3 vWorld;
      varying float vHeight;
      varying vec3 vNormalW;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 19.19);
        return fract(p.x * p.y);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i), b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float s = 0.0, a = 0.5;
        for (int i = 0; i < 3; i++) { s += a * vnoise(p); p *= 2.07; a *= 0.5; }
        return s;
      }

      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(cameraPosition - vWorld);
        float amp = (0.72 + 0.62 * uStorm) * 1.2;
        vec2 wp = vWorld.xz;
        float dist = length(cameraPosition - vWorld);

        // four flat steps: water carved into a block, not a gradient
        float lam = clamp(dot(N, normalize(vec3(-0.30, 0.82, -0.50))) * 0.5 + 0.5, 0.0, 1.0);
        float band = floor(lam * 4.0 + 0.35) / 4.0;
        vec3 c = mix(uDeep, uMid, smoothstep(0.05, 0.55, band));
        c = mix(c, uHigh, smoothstep(0.55, 0.98, band));

        float n1 = fbm(wp * 0.10 + vec2(uTime * 0.03, -uTime * 0.02));

        // cut lines, thin and following the swell (the chisel marks)
        float linePhase = (wp.x * 0.46 + wp.y * 0.24) * 7.0 + n1 * 11.0 + uTime * 0.55;
        float thin = smoothstep(0.93, 1.0, sin(linePhase));
        c = mix(c, uHigh * 1.55, thin * 0.30 * (1.0 - band * 0.6));

        // seigaiha: faint overlapping wave scallops printed on the near water
        vec2 q = wp * 0.62;
        float row = floor(q.y);
        vec2 cellId = vec2(floor(q.x + mod(row, 2.0) * 0.5), row);
        vec2 local = q - cellId;
        float sd = length(local - vec2(0.5, 0.02));
        float scallop = smoothstep(0.40, 0.44, sd) * (1.0 - smoothstep(0.44, 0.48, sd));
        float scallop2 = smoothstep(0.27, 0.31, sd) * (1.0 - smoothstep(0.31, 0.35, sd));
        float nearFade = 1.0 - smoothstep(35.0, 95.0, dist);
        c = mix(c, uHigh * 1.35, (scallop * 0.5 + scallop2 * 0.3) * 0.16 * nearFade);

        // foam: brush strokes printed on the water, only where the swell breaks
        float crest = smoothstep(0.60, 0.95, vHeight / max(amp, 0.001));
        float foamA = texture2D(uFoamTex, wp * 0.047 + vec2(uTime * 0.006, uTime * 0.002)).a;
        float foamB = texture2D(uFoamTex, wp * 0.019 - vec2(uTime * 0.003, -uTime * 0.004)).a;
        float foamMask = max(foamA, foamB * 0.85);
        c = mix(c, uFoam, crest * smoothstep(0.10, 0.55, foamMask));
        // a thin line of white on the steepest faces
        float steep = smoothstep(0.62, 0.9, 1.0 - N.y);
        c = mix(c, uFoam, steep * smoothstep(0.3, 0.7, foamA) * 0.5);
        // the print itself: a faint fibre of white everywhere
        c = mix(c, uHigh * 1.30, smoothstep(0.40, 0.92, foamB) * 0.09);

        // ---- shoreline foam ------------------------------------------------
        float shore = 0.0;
        for (int i = 0; i < 3; i++) {
          vec4 s = uShore[i];
          float d = length(vWorld.xz - s.xy) - s.z;
          float ring = smoothstep(4.6, -1.4, d) * s.w;
          float wobble = 0.55 + 0.45 * sin(d * 2.1 - uTime * 1.5 + float(i) * 2.0);
          shore = max(shore, ring * wobble);
        }
        c = mix(c, uFoam, shore * smoothstep(0.12, 0.62, foamA));

        // ---- moon glitter --------------------------------------------------
        vec3 L = normalize(vec3(-0.10, 0.34, -1.0));
        vec3 H = normalize(L + V);
        float glint = smoothstep(0.62, 0.85, dot(N, H));
        c += uFoam * glint * 0.10;

        // ---- lightning -----------------------------------------------------
        c += vec3(0.16, 0.20, 0.26) * uFlash * (0.12 + band * 0.30);

        // ---- fog -----------------------------------------------------------
        float f = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
        c = mix(c, uFogColor, clamp(f, 0.0, 1.0));

        gl_FragColor = vec4(c, 1.0);
      }
    `
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = "sea";
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  G.scene.add(mesh);
  G.sea = mesh;

  const puddleGeo = new THREE.PlaneGeometry(2, 2);
  puddleGeo.rotateX(-Math.PI / 2);
  const puddle = new THREE.Mesh(puddleGeo, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0 }));
  puddle.visible = false;
  G.scene.add(puddle);

  initCrests();
}

/* -------------------------- curling wave crests -------------------------- */
/**
 * A breaking wave as a carved silhouette: the claw is drawn as a closed shape
 * in the XY plane and extruded through the water, then a cream tube is laid
 * along the lip. Read from the front it is the ukiyo-e wave; from the side it
 * still has a body, so it never looks like a decal.
 */
function clawShape(w, h) {
  // a crescent, not a hill: the sheet rises, hooks over, and leaves a hollow
  // under the lip where the light comes through
  const s = new THREE.Shape();
  s.moveTo(-0.08 * w, -0.55 * h);
  s.bezierCurveTo(0.00 * w, -0.05 * h, 0.06 * w, 0.34 * h, 0.18 * w, 0.58 * h);
  s.bezierCurveTo(0.30 * w, 0.82 * h, 0.44 * w, 0.96 * h, 0.58 * w, 0.99 * h);
  s.bezierCurveTo(0.72 * w, 1.02 * h, 0.82 * w, 0.94 * h, 0.86 * w, 0.80 * h);
  s.bezierCurveTo(0.89 * w, 0.70 * h, 0.85 * w, 0.63 * h, 0.77 * w, 0.62 * h);
  s.lineTo(0.74 * w, 0.70 * h);
  s.bezierCurveTo(0.64 * w, 0.72 * h, 0.56 * w, 0.62 * h, 0.52 * w, 0.46 * h);
  s.bezierCurveTo(0.46 * w, 0.24 * h, 0.40 * w, -0.12 * h, 0.38 * w, -0.55 * h);
  s.closePath();
  return s;
}

function crestGeometry(w, h, depth) {
  const geo = new THREE.ExtrudeGeometry(clawShape(w, h), {
    depth,
    bevelEnabled: true,
    bevelSize: 0.16,
    bevelThickness: 0.16,
    bevelSegments: 2,
    curveSegments: 14
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeBoundingBox();
  const c = geo.boundingBox.getCenter(new THREE.Vector3());
  geo.translate(-c.x, 0, 0);
  return geo;
}

function crestLip(w, h, depth) {
  const pts = [
    [0.16, 0.48], [0.30, 0.78], [0.46, 0.96], [0.60, 1.00], [0.74, 0.92], [0.83, 0.78]
  ].map(([u, v]) => new THREE.Vector3((u - 0.47) * w, v * h, depth * 0.5 + 0.05));
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 26, Math.max(0.14, h * 0.055), 6, false);
}

function initCrests() {
  const bodyMat = toonMat({ color: 0x17405f, side: THREE.DoubleSide });
  const foamMat = toonMat({ color: 0xefe8d4, side: THREE.DoubleSide, emissive: 0x1a1a16 });

  const group = new THREE.Group();
  group.name = "crests";
  const defs = [
    { x: -30, z: -24, w: 16, h: 5.2, d: 6.0, rot: 0.42 },
    { x: 30, z: -34, w: 16, h: 5.4, d: 6.0, rot: -0.36 },
    { x: -4, z: -46, w: 15, h: 4.4, d: 5.5, rot: 0.18 }
  ];
  const crests = [];
  defs.forEach((d, i) => {
    const g = new THREE.Group();
    g.position.set(d.x, 0, d.z);
    g.rotation.y = d.rot;
    const body = new THREE.Mesh(crestGeometry(d.w, d.h, d.d), bodyMat);
    addOutline(body, 0.10);
    g.add(body);
    const lip = new THREE.Mesh(crestLip(d.w, d.h, d.d), foamMat);
    g.add(lip);
    // foam fingers hanging off the lip
    for (let k = 0; k < 4; k++) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.18 + k * 0.03, 0.5 + k * 0.25, 4), foamMat);
      f.position.set((0.55 + k * 0.07) * d.w - 0.47 * d.w, (0.97 - k * 0.06) * d.h, d.d * 0.5);
      f.rotation.z = 0.2 + k * 0.1;
      g.add(f);
    }
    g.userData = { base: d, phase: i * 1.7 };
    group.add(g);
    crests.push(g);
  });
  G.scene.add(group);
  G.crests = crests;
}

function updateCrests(t, dt) {
  if (!G.crests) return;
  const amp = 0.7 + 0.1 * G.storm;
  for (const c of G.crests) {
    const d = c.userData;
    const h = seaHeight(c.position.x, c.position.z, t);
    c.position.y = h + 0.15;
    c.rotation.z = Math.sin(t * 0.7 + d.phase) * 0.03 * amp;
    c.rotation.x = Math.sin(t * 0.55 + d.phase * 1.3) * 0.02 * amp;
  }
}

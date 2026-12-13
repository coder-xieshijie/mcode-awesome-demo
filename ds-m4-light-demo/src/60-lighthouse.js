/* ============================ lighthouse ================================ */
const ISLAND_TOP = 2.6;
const TOWER_H = 11.2;

function lampWorldPosition() {
  return new THREE.Vector3(WORLD.islandCenter.x, ISLAND_TOP + TOWER_H + 0.9, WORLD.islandCenter.z);
}

function initLighthouse() {
  const paperMat = toonMat({ color: 0xf4eeda });
  const paperWarm = toonMat({ color: 0xf7f1de });
  const vermilionMat = toonMat({ color: C.vermilion });
  const inkMat = new THREE.MeshBasicMaterial({ color: 0x0a121c, side: THREE.BackSide });
  const stoneMat = toonMat({ color: 0x22344a, flatShading: true });
  const ironMat = toonMat({ color: 0x14202e });

  const tower = new THREE.Group();
  tower.position.set(WORLD.islandCenter.x, ISLAND_TOP, WORLD.islandCenter.z);
  G.scene.add(tower);
  G.tower = tower;

  // plinth
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.85, 1.0, 14), stoneMat);
  plinth.position.y = 0.5;
  addOutline(plinth, 0.14);
  tower.add(plinth);

  // stacked bands (crisp woodblock edges instead of a gradient)
  const bands = [
    { y0: 1.0, y1: 5.4, r0: 2.32, r1: 2.02, mat: paperMat },
    { y0: 5.4, y1: 6.5, r0: 2.02, r1: 1.95, mat: vermilionMat },
    { y0: 6.5, y1: 10.2, r0: 1.95, r1: 1.72, mat: paperWarm },
    { y0: 10.2, y1: 11.2, r0: 1.72, r1: 1.66, mat: vermilionMat }
  ];
  for (const b of bands) {
    const h = b.y1 - b.y0;
    const geo = new THREE.CylinderGeometry(b.r1, b.r0, h, 14, 1, false);
    const m = new THREE.Mesh(geo, b.mat);
    m.position.y = (b.y0 + b.y1) / 2;
    addOutline(m, 0.10);
    tower.add(m);
  }

  // gallery deck
  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(2.32, 2.32, 0.28, 16), ironMat);
  gallery.position.y = TOWER_H + 0.14;
  addOutline(gallery, 0.05);
  tower.add(gallery);
  const railGeo = new THREE.TorusGeometry(2.16, 0.05, 5, 20);
  railGeo.rotateX(Math.PI / 2);
  const rail = new THREE.Mesh(railGeo, ironMat);
  rail.position.y = TOWER_H + 0.95;
  tower.add(rail);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 4), ironMat);
    post.position.set(Math.cos(a) * 2.16, TOWER_H + 0.5, Math.sin(a) * 2.16);
    tower.add(post);
  }

  // lantern room: dark frame + glass
  const glassMat = new THREE.MeshBasicMaterial({ color: 0xffe2ab, transparent: true, opacity: 0.30, depthWrite: false });
  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.18, 12), ironMat);
  lanternBase.position.y = TOWER_H + 0.37;
  tower.add(lanternBase);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 1.9, 12, 1, true), glassMat);
  glass.position.y = TOWER_H + 1.4;
  tower.add(glass);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.075, 1.9, 0.075), ironMat);
    mull.position.set(Math.cos(a) * 1.5, TOWER_H + 1.4, Math.sin(a) * 1.5);
    tower.add(mull);
  }

  // roof
  const roofGeo = new THREE.ConeGeometry(2.02, 1.55, 8, 1);
  const roof = new THREE.Mesh(roofGeo, toonMat({ color: 0x14243a, flatShading: true }));
  roof.position.y = TOWER_H + 2.95;
  addOutline(roof, 0.06);
  tower.add(roof);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), vermilionMat);
  finial.position.y = TOWER_H + 3.82;
  tower.add(finial);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 4), ironMat);
  rod.position.y = TOWER_H + 4.3;
  tower.add(rod);

  /* ---- the lamp ------------------------------------------------------- */
  const lamp = new THREE.Group();
  const lampY = TOWER_H + 1.35;
  lamp.position.set(0, lampY, 0);
  tower.add(lamp);

  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff2d4 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), bulbMat);
  lamp.add(bulb);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe3ae, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false }));
  lamp.add(core);
  const lampGlow = glowSprite(7.5, 0xffe9c4, 0.75);
  lamp.add(lampGlow);
  const lampGlow2 = glowSprite(17, 0xffd79a, 0.22);
  lamp.add(lampGlow2);

  // rotating reflector panel behind the lamp
  const reflector = new THREE.Group();
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.5, 0.12), toonMat({ color: 0xb9ad94 }));
  panel.position.z = -0.55;
  reflector.add(panel);
  lamp.add(reflector);

  WORLD.lampPos.copy(tower.position).add(new THREE.Vector3(0, lampY, 0));
  G.uniforms.lampPos.value.copy(WORLD.lampPos);
  G.lights.lampLight.position.copy(WORLD.lampPos);
  G.lights.lampPoint.position.copy(WORLD.lampPos);

  /* ---- stone lantern on the island ------------------------------------ */
  const toro = new THREE.Group();
  toro.position.set(WORLD.islandCenter.x - 7.2, ISLAND_TOP + 0.4, WORLD.islandCenter.z + 2.4);
  toro.rotation.y = 0.9;
  G.scene.add(toro);
  const toroBase = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.8, 0.5, 6), stoneMat);
  toroBase.position.y = 0.25;
  toro.add(toroBase);
  const toroPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.5, 6), stoneMat);
  toroPillar.position.y = 1.2;
  toro.add(toroPillar);
  const toroBox = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
  toroBox.position.y = 2.15;
  toro.add(toroBox);
  const toroCap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.55, 6), stoneMat);
  toroCap.position.y = 2.78;
  toro.add(toroCap);
  const toroGlow = glowSprite(3.4, 0xffc98a, 0.4);
  toroGlow.position.y = 2.15;
  toro.add(toroGlow);
  G.toroGlow = toroGlow;

  /* ---- the beam -------------------------------------------------------- */
  initBeam(lamp);
}

function initBeam(lamp) {
  const LENGTH = 74;
  const RADIUS = 16.2;
  const geo = new THREE.CylinderGeometry(0.35, RADIUS, LENGTH, 48, 12, true);
  geo.translate(0, -LENGTH / 2, 0);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: G.uniforms.time,
      uStorm: G.uniforms.storm,
      uPower: { value: 1 },
      uLength: { value: LENGTH },
      uColor: { value: new THREE.Color(0xffe9c2) },
      uOpacity: { value: 0.24 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vView;
      varying vec3 vPos;
      void main() {
        vUv = uv;
        vN = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vPos = wp.xyz;
        vView = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uPower, uLength, uOpacity, uStorm;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vView;
      varying vec3 vPos;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }

      void main() {
        float along = 1.0 - vUv.y;              // 0 at the lamp, 1 at the far end
        float grazing = 1.0 - abs(dot(normalize(vN), normalize(vView)));
        float shaft = pow(clamp(grazing, 0.0, 1.0), 1.35);

        float start = smoothstep(0.0, 0.055, along);
        float endFade = smoothstep(1.0, 0.72, along);
        float sideways = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);

        float streak = 0.70 + 0.42 * noise(vec2(vUv.x * 26.0, along * 4.0 - uTime * 1.15));
        float pulse = 0.92 + 0.08 * sin(uTime * 7.3);

        float a = shaft * start * endFade * streak * pulse * uOpacity * uPower;
        a *= 1.0 - 0.35 * uStorm * along;
        vec3 c = uColor * (0.85 + 0.35 * along);
        gl_FragColor = vec4(c * a * 1.7, 1.0);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });

  const beam = new THREE.Mesh(geo, mat);
  beam.name = "beam";
  beam.frustumCulled = false;
  beam.renderOrder = 4;
  const beamGroup = new THREE.Group();
  beamGroup.position.copy(WORLD.lampPos);
  beamGroup.rotation.order = "YXZ";
  beamGroup.add(beam);
  G.scene.add(beamGroup);

  // a hot core inside the cone
  const coreGeo = new THREE.CylinderGeometry(0.2, 4.2, LENGTH * 0.8, 24, 6, true);
  coreGeo.translate(0, -LENGTH * 0.4, 0);
  coreGeo.rotateX(-Math.PI / 2);
  const coreMat = mat.clone();
  coreMat.uniforms = THREE.UniformsUtils.clone(mat.uniforms);
  coreMat.uniforms.uTime = G.uniforms.time;
  coreMat.uniforms.uStorm = G.uniforms.storm;
  coreMat.uniforms.uOpacity.value = 0.16;
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.frustumCulled = false;
  coreMesh.renderOrder = 5;
  beamGroup.add(coreMesh);

  // light spilling on the swell
  const spillGeo = new THREE.CircleGeometry(1, 40);
  spillGeo.rotateX(-Math.PI / 2);
  const spillMat = new THREE.ShaderMaterial({
    uniforms: { uTime: G.uniforms.time, uPower: { value: 1 }, uColor: { value: new THREE.Color(0xffeccb) } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uPower;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float a = smoothstep(1.0, 0.0, d);
        a = pow(a, 2.2);
        float ripple = 0.7 + 0.3 * sin(d * 22.0 - uTime * 2.0);
        a *= ripple * uPower * 0.34;
        gl_FragColor = vec4(uColor * a, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const spill = new THREE.Mesh(spillGeo, spillMat);
  spill.renderOrder = 3;
  G.scene.add(spill);

  G.beamGroup = beamGroup;
  G.beamMesh = beam;
  G.beamMat = mat;
  G.beamCoreMat = coreMat;
  G.spill = spill;

  G.beam = Object.assign(G.beam, {
    angle: Math.PI - 0.25,
    targetAngle: Math.PI - 0.25,
    tilt: 0.16,
    targetTilt: 0.16,
    power: 1
  });
  G.beamGroup.rotation.y = G.beam.angle;
  G.beamGroup.rotation.x = G.beam.tilt;
}

function updateBeam(dt, t) {
  const b = G.beam;
  const playing = G.state === "playing";
  const mx = playing ? G.mouse.x : 0.5 + Math.sin(t * 0.19) * 0.30;
  const my = playing ? G.mouse.y : 0.45 + Math.sin(t * 0.27) * 0.12;

  b.targetAngle = Math.PI + (mx - 0.5) * 3.4;
  b.targetTilt = 0.135 + (my - 0.5) * 0.11;

  const smooth = playing ? 9.5 : 2.2;
  b.angle += angleDelta(b.angle, b.targetAngle) * (1 - Math.exp(-smooth * dt));
  b.tilt = damp(b.tilt, b.targetTilt, 4, dt);

  G.beamGroup.rotation.y = b.angle;
  G.beamGroup.rotation.x = b.tilt;

  // oil-starved flicker
  const oilFrac = G.oil / WORLD.oilMax;
  const flicker = G.state === "over" ? 0 : (oilFrac < 0.22 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 17.0) * Math.sin(t * 3.1)) : 1);
  const on = G.state === "over" ? 0 : 1;
  b.power = on * flicker * (0.55 + 0.45 * smoothstep(0, 0.25, oilFrac) + 0.25);

  if (G.beamMat) {
    G.beamMat.uniforms.uPower.value = b.power;
    G.beamCoreMat.uniforms.uPower.value = b.power;
    G.spill.material.uniforms.uPower.value = b.power;
  }

  // spot light follows the cone
  const dir = beamDirection(b.angle, b.tilt);
  G.lights.lampLight.target.position.copy(WORLD.lampPos).addScaledVector(dir, 42);
  G.lights.lampLight.target.updateMatrixWorld();
  G.lights.lampLight.intensity = 52 * b.power;
  G.lights.lampPoint.intensity = 8 * b.power;

  // spill sits where the cone meets the swell
  const hitDist = 26;
  const sx = WORLD.lampPos.x + dir.x * hitDist;
  const sz = WORLD.lampPos.z + dir.z * hitDist;
  const sy = seaHeight(sx, sz, t, G.storm) + 0.9;
  G.spill.position.set(sx, sy, sz);
  G.spill.scale.set(10, 1, 22);
  G.spill.rotation.y = Math.atan2(dir.x, dir.z);
}

function beamDirection(angle, tilt) {
  const ct = Math.cos(tilt);
  return new THREE.Vector3(Math.sin(angle) * ct, -Math.sin(tilt), Math.cos(angle) * ct);
}

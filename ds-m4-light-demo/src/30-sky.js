/* =============================== sky ==================================== */
const SKY = {
  dir: new THREE.Vector3(-0.10, 0.34, -1).normalize(),
  top: srgb(0x0b1a2c),
  horizon: srgb(0x27405a),
  haze: srgb(0x5a7184),
  moon: srgb(0xf6edd8)
};

function initSky() {
  const geo = new THREE.SphereGeometry(420, 40, 24);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTop: { value: SKY.top },
      uHorizon: { value: SKY.horizon },
      uHaze: { value: SKY.haze },
      uMoonCol: { value: SKY.moon },
      uMoonDir: { value: SKY.dir },
      uTime: G.uniforms.time,
      uStorm: G.uniforms.storm,
      uFlash: G.uniforms.flash
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop, uHorizon, uHaze, uMoonCol, uMoonDir;
      uniform float uTime, uStorm, uFlash;
      varying vec3 vDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 345.45));
        p += dot(p, p + 34.345);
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
        for (int i = 0; i < 4; i++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; }
        return s;
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uTop, pow(h, 0.55));

        // pale storm haze sitting on the horizon
        col = mix(col, uHaze, smoothstep(0.22, -0.04, d.y) * 0.62);

        // woodblock cloud bands, projected on a dome-ish plane
        vec2 cp = d.xz / (abs(d.y) + 0.22);
        float t = uTime * 0.012;
        float n = fbm(cp * 1.15 + vec2(t * 1.6, t * 0.4));
        n += 0.22 * vnoise(cp * 3.1 - vec2(t * 2.2, 0.0));
        // quantise into carved plates
        float plate = floor(n * 6.0) / 6.0;
        float cover = smoothstep(0.42, 0.60, n + uStorm * 0.045) * smoothstep(0.015, 0.26, d.y);
        vec3 cloudCol = mix(vec3(0.055, 0.088, 0.132), vec3(0.115, 0.165, 0.220), plate);
        cloudCol = mix(cloudCol, vec3(0.215, 0.280, 0.330), smoothstep(0.72, 0.95, plate) * 0.7);
        col = mix(col, cloudCol, cover * 0.93);
        // contour lines: the chisel passes between plates
        float iso = abs(fract(n * 5.0) - 0.5) * 2.0;
        float contour = smoothstep(0.90, 0.995, iso) * smoothstep(0.25, 0.6, cover);
        col = mix(col, vec3(0.26, 0.34, 0.40), contour * 0.18);

        // a torn hole in the storm where the moon sits
        float md = dot(d, normalize(uMoonDir));
        float disc = smoothstep(0.99930, 0.99965, md);
        float halo = pow(clamp(md, 0.0, 1.0), 900.0) * 0.35 + pow(clamp(md, 0.0, 1.0), 40.0) * 0.045;
        float hole = smoothstep(0.55, 0.86, 1.0 - cover);
        vec3 moon = uMoonCol * (disc * 1.35 + halo);
        col += moon * mix(0.28, 1.0, hole) * (1.0 - uStorm * 0.05);

        // lightning lights the cloud deck from inside
        col += vec3(0.30, 0.36, 0.46) * uFlash * (0.06 + cover * 0.30);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false
  });
  const dome = new THREE.Mesh(geo, mat);
  dome.name = "sky";
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  G.scene.add(dome);
  G.sky = dome;

}

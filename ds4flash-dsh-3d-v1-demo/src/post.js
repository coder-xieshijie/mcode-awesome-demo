import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uVignette: { value: .9 },
    uGrain: { value: .024 },
    uAberration: { value: .0018 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes;
    uniform float uVignette; uniform float uGrain; uniform float uAberration;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
    void main(){
      vec2 c = vUv - .5;
      float r2 = dot(c, c);
      vec2 uv = .5 + c * (1.0 - r2 * .012);
      vec2 ab = c * uAberration * (1.0 + r2 * 2.0);
      vec3 col;
      col.r = texture2D(tDiffuse, uv + ab).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - ab).b;
      // gentle cool-shadow / warm-highlight split tone
      float l = dot(col, vec3(.2126, .7152, .0722));
      col = mix(col * vec3(.93, .98, 1.09), col * vec3(1.04, 1.0, .95), smoothstep(.08, .72, l));
      // vignette
      float v = smoothstep(1.08, .26, length(c * vec2(1.08, 1.0)));
      col *= mix(1.0, mix(.55, 1.0, v), uVignette);
      // subtle film grain, stronger in the shadows
      float g = hash(gl_FragCoord.xy * .7 + fract(uTime) * 91.7) - .5;
      col += g * uGrain * (1.0 - .35 * smoothstep(.25, .9, l));
      // soft shoulder so the bright neon does not clip hard
      col = col / (1.0 + max(vec3(0.0), col - 1.0) * .35);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `,
};

export function createPost(renderer, scene, camera) {
  const w = window.innerWidth, h = window.innerHeight;
  const target = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), .30, .55, .88);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader);
  grade.uniforms.uRes.value.set(w, h);
  composer.addPass(grade);
  function resize(w, h) {
    composer.setSize(w, h);
    bloom.setSize(w, h);
    grade.uniforms.uRes.value.set(w, h);
  }
  return { composer, bloom, grade, resize };
}

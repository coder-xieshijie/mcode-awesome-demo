import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uGrain: { value: .042 }, uVignette: { value: .52 }, uRes: { value: new THREE.Vector2(1600, 900) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uGrain, uVignette; uniform vec2 uRes; varying vec2 vUv;
    float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    void main(){
      vec2 uv = vUv;
      vec2 d0 = uv - .5;
      float r2 = dot(d0, d0);
      // very subtle chromatic fringe toward the corners
      vec2 ca = d0 * r2 * 0.008;
      vec3 c;
      c.r = texture2D(tDiffuse, uv + ca).r;
      c.g = texture2D(tDiffuse, uv).g;
      c.b = texture2D(tDiffuse, uv - ca).b;
      float l = dot(c, vec3(.2126, .7152, .0722));
      vec3 shadowTint = vec3(-.010, .006, .026);
      vec3 highTint = vec3(.028, .010, -.016);
      c += mix(shadowTint, highTint, smoothstep(.12, .78, l)) * .6;
      c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, 1.07);
      c = (c - .5) * 1.035 + .5;
      float vig = 1.0 - smoothstep(.34, .96, length(d0 * vec2(1.0, .92))) * uVignette;
      c *= vig;
      float n = hash(vUv * uRes + fract(uTime) * 97.13) - .5;
      c += n * uGrain * (1.0 - l * .55);
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }
  `
};

export function createPost(renderer, scene, camera) {
  const size = renderer.getSize(new THREE.Vector2());
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(renderer.getPixelRatio());
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), .3, .52, .88);
  composer.addPass(bloom);
  const output = new OutputPass();
  composer.addPass(output);
  const grade = new ShaderPass(GradeShader);
  composer.addPass(grade);
  composer.setSize(size.x, size.y);
  return { composer, bloom, grade, renderPass, output };
}

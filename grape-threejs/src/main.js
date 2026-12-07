// 葡萄 · three.js：加载 Blender 烘焙好的 glb；光照模型、灯光、后期和交互都在这里。
// 网址参数可以覆盖画质参数，例如 ?exposure=1.2&ao=0.8；?capture 进入逐帧录屏模式。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const query = new URLSearchParams(location.search);
const CAPTURE = query.has('capture');
const num = (k, d) => (query.has(k) ? parseFloat(query.get(k)) : d);

const FPS = 24;            // 下落动画按 Blender 的 24 fps 导出
const LAST = 88;           // 最后一帧
const PLAY_SPEED = 0.6;    // 重放时放慢到 0.6 倍
const PR = Math.min(window.devicePixelRatio || 1, 2);

// 画质参数：灯光强度按 Blender 场景的物理量换算，各项权重是对 Blender 成片校准的结果（见 README「光照怎么对上成片」），
// 都可以用网址参数覆盖
const Q = {
  exposure: num('exposure', 1.0),
  key: num('key', 498.6),          // 主光：2000 W、直径 0.8 的圆盘在 7.3 处的照度 9.36，换算成坎德拉
  back: num('back', 3.25),         // 背光：400 W、直径 4 的圆盘在 5.17 处的照度
  env: num('env', 0.25),           // 环境 HDR 强度（Blender 世界强度 0.25）
  wall: num('wall', 0.48),         // 背景墙照到葡萄上的亮度（自发光 0.4 加上反射的主光）
  envRot: num('envrot', Math.PI),   // 环境 HDR 绕竖直轴的转角：Blender 和 three.js 的贴图方位不同
  // 主光和背光各自的权重：漫反射、亮面的次表面反射、背光面的次表面透射、半透的腔体发光、玻璃折射
  keyDiff: num('keydiff', 0.066), keySssBack: num('keysssb', 0.133), keySssFwd: num('keysssf', 0.017), keyTrans: num('keytrans', 1.17),
  backDiff: num('backdiff', 0.078), backSssBack: num('backsssb', 0.132), backSssFwd: num('backsssf', 0.15), backTrans: num('backtrans', 1.04), backGlass: num('backglass', 0.10),
  // 环境光（天空和背景墙）的权重：朝前的漫反射和次表面反射、从背后穿过来的腔体发光和次表面透射、环境反射
  envDiff: num('envdiff', 0.247), envSss: num('envsss', 0.102), envTrans: num('envtrans', 0.060), envFwd: num('envfwd', 0.060), envSpec: num('envspec', 0.68),
  spec: num('spec', 0.3),          // 高光：原理化 BSDF 在混合里只占 0.3
  roughMin: num('rough', 0.14),   // 粗糙度下限：主光是直径 0.8 的圆盘，点光源要这个粗糙度才能照出同样大的光斑
  attR: num('attr', 0.283),        // 光每穿过一颗葡萄，红光剩下的比例（0.49 × T²）
  attC: num('attc', 0.0288),       // 同上，绿光和蓝光
  // 环境光的多次散射补光：天空和背景墙各分半透色（T）和基础色（A）两个幅度
  giWorldT: num('giworldT', 0.12), giWorldA: num('giworldA', 0.086),
  giWallT: num('giwallT', 0.12), giWallA: num('giwallA', 0),
  ao: num('ao', 0.5),              // 环境遮蔽强度
  aoRadius: num('aoradius', 0.5),
  bloom: num('bloom', 0.0),
  bth: num('bth', 6.0),
};

// ---------------------------------------------------------------- 渲染器、相机、后期
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;          // 色调映射在最后一道 Filmic LUT 里做
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(13.588, innerWidth / innerHeight, 0.5, 200);   // 85 mm 镜头在 16:9 下的垂直视角
const TARGET = new THREE.Vector3(0, 0.45, 0);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 4;
controls.maxDistance = 40;
controls.autoRotateSpeed = 0.7;
controls.target.copy(TARGET);

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth * PR, innerHeight * PR, {
  type: THREE.HalfFloatType, samples: 4,
}));
composer.setPixelRatio(PR);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, innerWidth * PR, innerHeight * PR);
gtao.updateGtaoMaterial({
  radius: Q.aoRadius, distanceExponent: 1.5, thickness: 1.2, scale: 1.2, samples: 16,
  distanceFallOff: 1, screenSpaceRadius: false,
});
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
gtao.blendIntensity = Q.ao;
composer.addPass(gtao);
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth * PR, innerHeight * PR), Q.bloom, 0.5, Q.bth);
if (Q.bloom > 0) composer.addPass(bloom);

// 最后一道：Blender 的 Filmic + 中高对比度（tools/bake_view_lut.py 烘出的 3D LUT）
const FilmicShader = {
  uniforms: {
    tDiffuse: { value: null }, uLut: { value: null },
    uLog2Min: { value: -8 }, uLog2Max: { value: 4 }, uSize: { value: 49 }, uExposure: { value: Q.exposure },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    precision highp sampler3D;
    uniform sampler2D tDiffuse;
    uniform sampler3D uLut;
    uniform float uLog2Min;
    uniform float uLog2Max;
    uniform float uSize;
    uniform float uExposure;
    varying vec2 vUv;
    void main() {
      vec3 c = max(texture2D(tDiffuse, vUv).rgb * uExposure, vec3(0.0));
      vec3 uvw = (clamp(log2(max(c, vec3(1e-7))), uLog2Min, uLog2Max) - uLog2Min) / (uLog2Max - uLog2Min);
      uvw = uvw * ((uSize - 1.0) / uSize) + 0.5 / uSize;
      vec3 outc = texture(uLut, uvw).rgb * clamp(c / exp2(uLog2Min), 0.0, 1.0);    // 低于 LUT 下限的值淡到黑
      gl_FragColor = vec4(outc, 1.0);
    }`,
};
const filmic = new ShaderPass(FilmicShader);
composer.addPass(filmic);

// ---------------------------------------------------------------- 加载
const manager = new THREE.LoadingManager();
const loadingEl = document.getElementById('loading');
manager.onLoad = () => { loadingEl.style.display = 'none'; };
const [gltf, hdr, soft, lutJson] = await Promise.all([
  new GLTFLoader(manager).loadAsync('./assets/grape.glb'),
  new HDRLoader(manager).loadAsync('./assets/sunset.hdr'),
  new THREE.TextureLoader(manager).loadAsync('./assets/grape_color_soft.png'),
  fetch('./assets/filmic_lut.json').then((r) => r.json()),
]);
hdr.mapping = THREE.EquirectangularReflectionMapping;
soft.flipY = false;                          // 和 glb 里的贴图用同一套 UV
soft.colorSpace = THREE.SRGBColorSpace;

const lutBytes = Uint8Array.from(atob(lutJson.data), (c) => c.charCodeAt(0));
const lutTex = new THREE.Data3DTexture(lutBytes, lutJson.size, lutJson.size, lutJson.size);
lutTex.format = THREE.RGBAFormat;
lutTex.type = THREE.UnsignedByteType;
lutTex.minFilter = lutTex.magFilter = THREE.LinearFilter;
lutTex.wrapS = lutTex.wrapT = lutTex.wrapR = THREE.ClampToEdgeWrapping;
lutTex.unpackAlignment = 1;
lutTex.needsUpdate = true;
filmic.uniforms.uLut.value = lutTex;
filmic.uniforms.uLog2Min.value = lutJson.log2min;
filmic.uniforms.uLog2Max.value = lutJson.log2max;
filmic.uniforms.uSize.value = lutJson.size;
scene.background = new THREE.Color().setRGB(lutJson.bg[0], lutJson.bg[1], lutJson.bg[2]);   // 镜头里的背景墙

const root = gltf.scene;
scene.add(root);
const grapes = [];
const others = {};
root.traverse((o) => {
  if (!o.isMesh) return;
  if (o.name.startsWith('葡萄')) grapes.push(o); else others[o.name] = o;
});
const stem = others['枝干'];
const cup = others['杯托'];
if (others['背景']) others['背景'].removeFromParent();     // 背景墙不直接入镜，只进环境反射
grapes.sort((a, b) => a.name.localeCompare(b.name));

// 教程里葡萄分离后应用了全部变换，物体原点不在球心；球心和半径从网格包围盒取
let grapeRadius = 0;
for (const g of grapes) {
  g.geometry.computeBoundingBox();
  const bb = g.geometry.boundingBox;
  g.userData.center = bb.getCenter(new THREE.Vector3());
  g.userData.radius = (bb.max.x - bb.min.x + bb.max.y - bb.min.y + bb.max.z - bb.min.z) / 6;
  grapeRadius += g.userData.radius / grapes.length;
}

// 下落动画：每颗葡萄一条位移、一条旋转轨道，自己按帧取值（摘下的葡萄就不受它驱动了）
for (const clip of gltf.animations) {
  for (const tr of clip.tracks) {
    const dot = tr.name.lastIndexOf('.');
    const name = tr.name.slice(0, dot);
    const prop = tr.name.slice(dot + 1);
    if (!name.startsWith('葡萄') || (prop !== 'position' && prop !== 'quaternion')) continue;
    const g = root.getObjectByName(name);
    if (!g) continue;
    g.userData.anim = g.userData.anim || {};
    g.userData.anim[prop] = tr.createInterpolant();
  }
}

let frame = LAST;
let grapesDirty = true;
function applyFrame(f) {
  const t = f / FPS;
  for (const g of grapes) {
    if (g.userData.plucked) continue;
    const a = g.userData.anim;
    if (!a) continue;
    if (a.position) g.position.fromArray(a.position.evaluate(t));
    if (a.quaternion) g.quaternion.fromArray(a.quaternion.evaluate(t));
  }
  grapesDirty = true;
}
applyFrame(LAST);

// 相机目标、地面高度按最终形态的包围盒定
const box = new THREE.Box3();
for (const g of grapes) box.expandByObject(g);
box.expandByObject(stem);
TARGET.set(0, (box.min.y + box.max.y) / 2, 0);
controls.target.copy(TARGET);
const FLOOR_Y = box.min.y - 0.02;

function setCamera(azDeg, elDeg, dist) {
  const az = THREE.MathUtils.degToRad(azDeg), el = THREE.MathUtils.degToRad(elDeg);
  camera.position.set(
    TARGET.x + Math.sin(az) * Math.cos(el) * dist,
    TARGET.y + Math.sin(el) * dist,
    TARGET.z + Math.cos(az) * Math.cos(el) * dist);
  camera.lookAt(TARGET);
}
setCamera(0, 1.5, 14.3);

// ---------------------------------------------------------------- 葡萄的球心
// 着色器要算「光照到这一点要穿过几颗葡萄」，所以每帧把 54 颗葡萄的球心和半径传进去，在着色器里按球求交。
const grapeSpheres = grapes.map((g) => new THREE.Vector4(0, 0, 0, g.userData.radius));
const tmpV = new THREE.Vector3();
function updateGrapeSpheres() {
  grapesDirty = false;
  for (let i = 0; i < grapes.length; i++) {
    const g = grapes[i];
    g.updateWorldMatrix(true, false);
    tmpV.copy(g.userData.center).applyMatrix4(g.matrixWorld);
    grapeSpheres[i].set(tmpV.x, tmpV.y, tmpV.z, g.userData.radius);
  }
}

// ---------------------------------------------------------------- 环境光：HDR + 背景墙和地面（只进环境反射）
const envScene = new THREE.Scene();
envScene.background = hdr;
const wallMat = new THREE.MeshBasicMaterial({ color: 0xe4cee7, side: THREE.DoubleSide });
const wall = new THREE.Mesh(new THREE.PlaneGeometry(57, 57), wallMat);
wall.position.set(0, 0, -28.55);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(57, 57), wallMat);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -28.55;
// 地面和背墙之间的圆角（Blender 里倒角 0.7379 × 28.552）
const corner = new THREE.Mesh(
  new THREE.CylinderGeometry(21.07, 21.07, 57, 24, 1, true, Math.PI, Math.PI / 2), wallMat);
corner.rotation.z = Math.PI / 2;
corner.position.set(0, -28.55 + 21.07, -28.55 + 21.07);
envScene.add(wall, floor, corner);
const pmrem = new THREE.PMREMGenerator(renderer);
let envTarget = null;
function rebuildEnv() {
  envScene.backgroundIntensity = Q.env;
  envScene.backgroundRotation.y = Q.envRot;        // Blender 里环境贴图的中心朝 -X，three.js 朝 +X，要转半圈
  wallMat.color.set(0xe4cee7).multiplyScalar(Q.wall);
  const next = pmrem.fromScene(envScene, 0, 0.1, 200);
  if (envTarget) envTarget.dispose();
  envTarget = next;
  scene.environment = next.texture;
}
rebuildEnv();

// ---------------------------------------------------------------- 灯光（位置和功率照搬 Blender 场景）
const key = new THREE.SpotLight(0xffffff, Q.key, 0, 0.75, 0.6, 2);
key.position.set(TARGET.x + 3.5, TARGET.y + 4.0, TARGET.z + 5.0);
key.target.position.copy(TARGET);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.near = 3;
key.shadow.camera.far = 16;
key.shadow.bias = -0.0006;
key.shadow.normalBias = 0;                 // 阴影贴图只用于高光，存的是背面，不需要法线偏移
const back = new THREE.DirectionalLight(0xffffff, Q.back);
back.position.set(TARGET.x - 2.5, TARGET.y - 0.5, TARGET.z - 4.5);
back.target.position.copy(TARGET);
back.castShadow = true;
back.shadow.mapSize.set(2048, 2048);
Object.assign(back.shadow.camera, { left: -3.5, right: 3.5, top: 5.5, bottom: -3.5, near: 0.5, far: 10 });
back.shadow.bias = -0.0008;
back.shadow.normalBias = 0;
scene.add(key, key.target, back, back.target);

// ---------------------------------------------------------------- 材质
const srcGrape = grapes[0].material;
const maxAniso = renderer.capabilities.getMaxAnisotropy();
for (const t of [srcGrape.map, srcGrape.roughnessMap, srcGrape.normalMap, soft]) if (t) t.anisotropy = maxAniso;

const transColor = new THREE.Color(0xe28787);     // 教程里的半透颜色
transColor.multiply(transColor);                  // 光进出葡萄各穿过一次
const grapeUniforms = {
  uSoftMap: { value: soft },
  uGrapes: { value: grapeSpheres },
  uGrapeR: { value: grapeRadius },
  uGrapeAtt: { value: new THREE.Vector3(Q.attR, Q.attC, Q.attC) },
  uTransColor: { value: transColor },
  uWKey: { value: new THREE.Vector4(Q.keyDiff, Q.keySssBack, Q.keySssFwd, Q.keyTrans) },
  uWBack: { value: new THREE.Vector4(Q.backDiff, Q.backSssBack, Q.backSssFwd, Q.backTrans) },
  uWGlass: { value: Q.backGlass },
  uWEnv: { value: new THREE.Vector4(Q.envDiff, Q.envSss, Q.envTrans, Q.envFwd) },
  uEnvSpec: { value: Q.envSpec },
  uRoughMin: { value: Q.roughMin },
  uGiT: { value: new THREE.Vector2(Q.giWorldT, Q.giWallT) },
  uGiA: { value: new THREE.Vector2(Q.giWorldA, Q.giWallA) },
};

// Blender 里葡萄是 0.3 份原理化 BSDF（其中 0.63 是次表面散射、0.3 是透射）加 0.7 份半透节点，three.js 没有对应项。
// 在灯光循环里补上五部分，各项的形状和常数是用单颗葡萄在 Cycles 里实测出来的（见 README）：
//   普通漫反射、次表面在亮面的反射、次表面穿过整颗葡萄从背光面透出、半透的腔体发光、玻璃折射。
// 前两项乘上「光到这一点要穿过别的葡萄」的衰减，后三项乘上「光到整颗葡萄要穿过别的葡萄」的衰减；
// 阴影贴图只留给高光。
const RE_DIRECT = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
const LIGHT_INFO = {
  pointLight: 'getPointLightInfo( pointLight, geometryPosition, directLight );',
  spotLight: 'getSpotLightInfo( spotLight, geometryPosition, directLight );',
  directionalLight: 'getDirectionalLightInfo( directionalLight, directLight );',
};
function hookLight(name, tag, glass) {
  return `
  {
    vec3 sShadowed = directLight.color;
    ` + LIGHT_INFO[name] + `
    float sNL = dot( geometryNormal, directLight.direction );
    vec3 sL = grapeWorldDir( directLight.direction );
    vec3 sP = grapeWorldPos( geometryPosition );
    vec3 sC = sP - grapeWorldDir( geometryNormal ) * uGrapeR;                          // 近似球心
    vec3 sAttP = grapeTransmittance( sP, sL, 2.0 * uGrapeR * max( - sNL, 0.0 ) + 0.08 );   // 照到这一点要穿过别的葡萄
    vec3 sAttC = grapeTransmittance( sC, sL, uGrapeR + 0.08 );                         // 照到整颗葡萄要穿过别的葡萄
    float sMu = max( - sNL, 0.0 );
    sDiff` + tag + ` += max( sNL, 0.0 ) * directLight.color * sAttP;
    sSSSBack` + tag + ` += max( sNL, 0.0 ) * directLight.color * sAttP;
    sSSSFwd` + tag + ` += ( SSS_FWD_A + SSS_FWD_B * ( 1.0 - sMu ) ) * smoothstep( 0.0, 0.4, sMu ) * directLight.color * sAttC;
    sTrans` + tag + ` += directLight.color * sAttC;
    ` + (glass ? '    sGlass' + tag + ' += smoothstep( 0.1, 0.5, sMu ) * directLight.color * sAttC;\n' : '') + `
    directLight.color = sShadowed;
  }
  ` + RE_DIRECT;
}
// 片段里 RE_Direct 出现四次，依次在点光源、聚光灯、太阳光、平行光的循环里；按位置切开再拼回去
const lightParts = THREE.ShaderChunk.lights_fragment_begin.split(RE_DIRECT);
if (lightParts.length !== 5) {
  console.error('three.js 的灯光着色器片段和预期不一致，葡萄会没有漫反射');
}
const lightsChunk = lightParts[0] + hookLight('pointLight', 'Pt', false) + lightParts[1] + hookLight('spotLight', 'Key', false)
  + lightParts[2] + RE_DIRECT + lightParts[3] + hookLight('directionalLight', 'Back', true) + lightParts[4];
const GRAPE_PARS = `
  #include <common>
  #define GRAPE_COUNT ${grapes.length}
  uniform sampler2D uSoftMap;
  uniform vec4 uGrapes[ GRAPE_COUNT ];      // xyz 球心，w 半径
  uniform float uGrapeR;
  uniform vec3 uGrapeAtt;
  uniform vec3 uTransColor;
  uniform vec4 uWKey;      // 主光：漫反射、亮面次表面、背光面次表面、腔体
  uniform vec4 uWBack;     // 背光：同上
  uniform float uWGlass;  // 背光的玻璃折射
  uniform vec2 uGiT;       // 环境光的补光：天空、背景墙（半透色）
  uniform vec2 uGiA;       // 同上（基础色）
  uniform vec4 uWEnv;      // 环境光：朝前的漫反射、朝前的次表面、从背后的腔体、从背后的次表面
  uniform float uEnvSpec;  // 环境反射
  uniform float uRoughMin;
  // 下面几个常数是单颗葡萄在 Cycles 里的实测值，单位是「每单位照度、相对朗伯」
  const vec3 SSS_BACK_TINT = vec3( 0.205, 0.30, 0.667 );    // 亮面的次表面反射：比朗伯弱，蓝光最集中
  const vec3 SSS_FWD_A = vec3( 1.056, 0.983, 0.665 );       // 背光面的次表面透射，随背光程度变化
  const vec3 SSS_FWD_B = vec3( 1.327, 1.282, 1.133 );
  const vec3 CAVITY = vec3( 0.0898, 0.00913, 0.00913 );     // 半透的腔体发光
  const vec3 CAVITY_ENV = vec3( 0.283, 0.0288, 0.0288 );    // 环境光从背后照来时的腔体发光
  const vec3 SSS_FWD_ENV = vec3( 1.5, 1.4, 1.05 );          // 环境光从背后照来时的次表面透射
  vec3 grapeWorldPos( vec3 viewPos ) { return ( ( vec4( viewPos, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz; }
  vec3 grapeWorldDir( vec3 viewDir ) { return normalize( viewDir * mat3( viewMatrix ) ); }
  // 从 wP 沿 wDir 出发，累加穿过的葡萄（按球算弦长）；start 是起点偏移，用来跳过自己这颗
  float grapeDepth( vec3 wP, vec3 wDir, float start ) {
    float len = 0.0;
    for ( int i = 0; i < GRAPE_COUNT; i ++ ) {
      vec3 oc = uGrapes[ i ].xyz - wP;
      float tca = dot( oc, wDir );
      float d2 = dot( oc, oc ) - tca * tca;
      float r2 = uGrapes[ i ].w * uGrapes[ i ].w;
      if ( tca > 0.0 && d2 < r2 ) {
        float thc = sqrt( r2 - d2 );
        len += max( 0.0, tca + thc - max( tca - thc, start ) );
      }
    }
    return len / ( 2.0 * uGrapeR );            // 单位：穿过几颗葡萄
  }
  vec3 grapeTransmittance( vec3 wP, vec3 wDir, float start ) {
    return pow( uGrapeAtt, vec3( grapeDepth( wP, wDir, start ) ) );
  }
`;
const GRAPE_LIGHTS_BEGIN = `
  vec3 sDiffKey = vec3( 0.0 ); vec3 sSSSBackKey = vec3( 0.0 ); vec3 sSSSFwdKey = vec3( 0.0 ); vec3 sTransKey = vec3( 0.0 );
  vec3 sDiffBack = vec3( 0.0 ); vec3 sSSSBackBack = vec3( 0.0 ); vec3 sSSSFwdBack = vec3( 0.0 ); vec3 sTransBack = vec3( 0.0 ); vec3 sGlassBack = vec3( 0.0 );
  vec3 sDiffPt = vec3( 0.0 ); vec3 sSSSBackPt = vec3( 0.0 ); vec3 sSSSFwdPt = vec3( 0.0 ); vec3 sTransPt = vec3( 0.0 );
` + lightsChunk;
const GRAPE_LIGHTS_END = `
  #include <lights_fragment_end>
  {
    vec3 sAlbedo = sampledDiffuseColor.rgb;
    vec3 sSoft = texture2D( uSoftMap, vMapUv ).rgb;
    reflectedLight.directDiffuse += ( sAlbedo * ( sDiffKey * uWKey.x + sDiffBack * uWBack.x )
      + sSoft * ( ( sSSSBackKey * uWKey.y + sSSSBackBack * uWBack.y ) * SSS_BACK_TINT + sSSSFwdKey * uWKey.z + sSSSFwdBack * uWBack.z )
      + ( sTransKey * uWKey.w + sTransBack * uWBack.w ) * CAVITY
      + sGlassBack * uWGlass ) * RECIPROCAL_PI;
    #if defined( USE_ENVMAP ) && defined( RE_IndirectDiffuse )
      vec3 sWP = grapeWorldPos( geometryPosition );
      vec3 sWN = grapeWorldDir( geometryNormal );
      float sOut = grapeDepth( sWP, sWN, 0.08 );                          // 朝外：被别的葡萄挡住多少
      float sIn = grapeDepth( sWP, - sWN, 2.0 * uGrapeR + 0.08 );         // 朝里：背后的光要穿过多少
      vec3 sEnvF = getIBLIrradiance( geometryNormal ) * pow( uGrapeAtt, vec3( sOut ) );
      vec3 sEnvB = getIBLIrradiance( - geometryNormal ) * pow( uGrapeAtt, vec3( sIn ) );
      reflectedLight.indirectDiffuse += ( sEnvF * ( sAlbedo * uWEnv.x + sSoft * SSS_BACK_TINT * uWEnv.y )
        + sEnvB * ( CAVITY_ENV * uWEnv.z + sSoft * SSS_FWD_ENV * uWEnv.w ) ) * RECIPROCAL_PI;
      reflectedLight.indirectSpecular *= uEnvSpec;
    #endif
    // 环境光的多次散射补光：Cycles 里被照亮的葡萄会把光漫射给周围的葡萄，这里给一个常数
    reflectedLight.indirectDiffuse += ( uTransColor * ( uGiT.x + uGiT.y ) + sSoft * ( uGiA.x + uGiA.y ) ) * RECIPROCAL_PI;
  }
`;

function makeGrapeMaterial(hover) {
  const m = new THREE.MeshPhysicalMaterial({
    map: srcGrape.map,
    roughnessMap: srcGrape.roughnessMap,
    normalMap: srcGrape.normalMap,
    color: 0x000000,             // 漫反射全部由上面的自定义项提供
    roughness: 1.0,              // 乘粗糙度贴图：Blender 里是 0（镜面）到 1 的斑块
    metalness: 0,
    ior: 1.5,
    specularIntensity: Q.spec,
    side: THREE.FrontSide,
  });
  if (hover) m.emissive.set(0x4a1020);
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, grapeUniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', GRAPE_PARS)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = max( roughnessFactor, uRoughMin );')
      .replace('#include <lights_fragment_begin>', GRAPE_LIGHTS_BEGIN)
      .replace('#include <lights_fragment_end>', GRAPE_LIGHTS_END);
  };
  m.customProgramCacheKey = () => 'grape-lighting';
  return m;
}
const grapeMat = makeGrapeMaterial(false);
const hoverMat = makeGrapeMaterial(true);
for (const g of grapes) {
  g.material = grapeMat;
  g.castShadow = true;
  g.receiveShadow = true;
}

const srcStem = stem.material;
for (const t of [srcStem.map, srcStem.normalMap]) if (t) t.anisotropy = maxAniso;
stem.material = new THREE.MeshStandardMaterial({
  map: srcStem.map, normalMap: srcStem.normalMap, roughness: 0.5, metalness: 0, side: THREE.FrontSide,
});
stem.castShadow = true;
stem.receiveShadow = true;

// 杯托：只在「杯托透视」或重放时出现，半透明；只画背面，葡萄不会被它盖住
const cupMat = new THREE.MeshPhysicalMaterial({
  color: 0x9fb0c8, roughness: 0.35, metalness: 0, transparent: true, opacity: 0,
  depthWrite: false, side: THREE.BackSide,
});
cup.material = cupMat;
cup.castShadow = false;
cup.visible = false;

// 摘葡萄时出现的托盘和落影
const plateTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,255,255,0.9)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
const plate = new THREE.Mesh(new THREE.CircleGeometry(2.4, 64),
  new THREE.MeshBasicMaterial({ map: plateTex, transparent: true, opacity: 0, depthWrite: false }));
plate.rotation.x = -Math.PI / 2;
plate.position.y = FLOOR_Y;
const shadowCatcher = new THREE.Mesh(new THREE.CircleGeometry(2.4, 64), new THREE.ShadowMaterial({ opacity: 0.2 }));
shadowCatcher.rotation.x = -Math.PI / 2;
shadowCatcher.position.y = FLOOR_Y + 0.002;
shadowCatcher.receiveShadow = true;
scene.add(plate, shadowCatcher);
let plateAlpha = 0;

// 杯托、托盘、落影是半透明的，不参与环境遮蔽
const aoHidden = [cup, plate, shadowCatcher];
const overrideVisibility = gtao._overrideVisibility.bind(gtao);
gtao._overrideVisibility = () => {
  overrideVisibility();
  for (const o of aoHidden) { o.userData.aoVisible = o.visible; o.visible = false; }
};
const restoreVisibility = gtao._restoreVisibility.bind(gtao);
gtao._restoreVisibility = () => {
  restoreVisibility();
  for (const o of aoHidden) o.visible = o.userData.aoVisible;
};

// ---------------------------------------------------------------- 状态
let playing = false;
let cupOn = false;
let cupAlpha = 0;
let hovered = null;
let pluckedCount = 0;
let seed = 20261207;
const rand = () => {                       // 固定种子，录屏可复现
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const ui = {
  play: document.getElementById('play'),
  time: document.getElementById('time'),
  frame: document.getElementById('frame'),
  cup: document.getElementById('cup'),
  spin: document.getElementById('spin'),
  reset: document.getElementById('reset'),
  caption: document.getElementById('caption'),
};

function setHovered(g) {
  if (hovered === g) return;
  if (hovered && !hovered.userData.plucked) hovered.material = grapeMat;
  hovered = g;
  if (g) g.material = hoverMat;
  canvas.style.cursor = g ? 'pointer' : 'grab';
}
function pluck(g) {
  if (!g || g.userData.plucked) return;
  if (hovered === g) setHovered(null);
  g.updateWorldMatrix(true, false);
  g.userData.plucked = true;
  g.userData.rest = false;
  g.userData.pos = g.userData.center.clone().applyMatrix4(g.matrixWorld);       // 球心
  const side = pluckedCount++ % 2 ? 1 : -1;                                             // 左右交替落下
  g.userData.vel = new THREE.Vector3(side * (0.9 + rand() * 0.7), 1.0 + rand() * 0.5, -0.15 + rand() * 0.3);   // 往旁边弹开，落在托盘上
  g.userData.ang = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(9);
}
function resetAll() {
  for (const g of grapes) { g.userData.plucked = false; g.userData.rest = false; }
  setHovered(null);
  applyFrame(frame);
}
function stepPlucked(dt) {
  const dq = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (const g of grapes) {
    const u = g.userData;
    if (!u.plucked || u.rest) continue;
    u.vel.y -= 9.81 * dt;
    u.pos.addScaledVector(u.vel, dt);
    dq.setFromEuler(e.set(u.ang.x * dt, u.ang.y * dt, u.ang.z * dt));
    g.quaternion.premultiply(dq);
    if (u.pos.y < FLOOR_Y + u.radius) {
      u.pos.y = FLOOR_Y + u.radius;
      if (Math.abs(u.vel.y) > 0.7) {
        u.vel.y *= -0.36; u.vel.x *= 0.7; u.vel.z *= 0.7; u.ang.multiplyScalar(0.6);
      } else {
        u.vel.y = 0; u.vel.x *= 0.9; u.vel.z *= 0.9; u.ang.multiplyScalar(0.88);
        if (u.vel.lengthSq() < 0.0004) u.rest = true;
      }
    }
    g.position.copy(u.center).applyQuaternion(g.quaternion).negate().add(u.pos);   // 由球心反推物体原点
    grapesDirty = true;
  }
}
function setFrame(f) {
  frame = Math.max(0, Math.min(LAST, f));
  applyFrame(frame);
  ui.time.value = frame;
  ui.frame.textContent = Math.round(frame) + ' / ' + LAST;
}
function setCup(on) { cupOn = on; ui.cup.checked = on; }
function scrub(f) {                     // 拖时间轴：回到下落过程时把杯托显示出来
  setFrame(f);
  setCup(frame < LAST);
}
function setPlaying(on) {
  playing = on;
  ui.play.textContent = on ? '暂停' : '重放下落';
  if (on) { resetAll(); setFrame(0); setCup(true); }
}

ui.play.addEventListener('click', () => { setPlaying(!playing); });
ui.time.addEventListener('input', () => { setPlaying(false); scrub(parseFloat(ui.time.value)); });
ui.cup.addEventListener('change', () => setCup(ui.cup.checked));
ui.spin.addEventListener('change', () => { controls.autoRotate = ui.spin.checked; });
ui.reset.addEventListener('click', () => { setPlaying(false); resetAll(); setFrame(LAST); setCup(false); });
controls.autoRotate = ui.spin.checked;

// 悬停和点击
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = null;
function pick(ev) {
  const r = canvas.getBoundingClientRect();
  pointer.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(grapes, false);
  return hits.length ? hits[0].object : null;
}
canvas.addEventListener('pointermove', (ev) => { if (!CAPTURE) setHovered(pick(ev)); });
canvas.addEventListener('pointerdown', (ev) => { downPos = [ev.clientX, ev.clientY]; });
canvas.addEventListener('pointerup', (ev) => {
  if (!downPos || CAPTURE) return;
  if (Math.hypot(ev.clientX - downPos[0], ev.clientY - downPos[1]) < 5) {
    const g = pick(ev);
    if (g) pluck(g);
  }
  downPos = null;
});

// ---------------------------------------------------------------- 画质参数
function applyQ(patch) {
  const envChanged = 'env' in patch || 'wall' in patch || 'envRot' in patch;
  Object.assign(Q, patch);
  key.intensity = Q.key;
  back.intensity = Q.back;
  grapeUniforms.uGrapeAtt.value.set(Q.attR, Q.attC, Q.attC);
  grapeUniforms.uWKey.value.set(Q.keyDiff, Q.keySssBack, Q.keySssFwd, Q.keyTrans);
  grapeUniforms.uWBack.value.set(Q.backDiff, Q.backSssBack, Q.backSssFwd, Q.backTrans);
  grapeUniforms.uWGlass.value = Q.backGlass;
  grapeUniforms.uWEnv.value.set(Q.envDiff, Q.envSss, Q.envTrans, Q.envFwd);
  grapeUniforms.uEnvSpec.value = Q.envSpec;
  grapeUniforms.uRoughMin.value = Q.roughMin;
  grapeUniforms.uGiT.value.set(Q.giWorldT, Q.giWallT);
  grapeUniforms.uGiA.value.set(Q.giWorldA, Q.giWallA);
  grapeMat.specularIntensity = Q.spec;
  hoverMat.specularIntensity = Q.spec;
  gtao.blendIntensity = Q.ao;
  gtao.updateGtaoMaterial({ radius: Q.aoRadius });
  bloom.strength = Q.bloom;
  bloom.threshold = Q.bth;
  filmic.uniforms.uExposure.value = Q.exposure;
  if (envChanged) rebuildEnv();
}

// 读回场景线性辐射（不做后期和色调映射），2×2 平均后以 base64 的 Float32 RGBA 返回，行序自下而上
function readLinear() {
  const w = Math.floor(innerWidth / 2) * 2, h = Math.floor(innerHeight / 2) * 2;
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType });
  const prev = renderer.getRenderTarget();
  renderer.setRenderTarget(rt);
  renderer.render(scene, camera);
  const buf = new Float32Array(w * h * 4);
  renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf);
  renderer.setRenderTarget(prev);
  rt.dispose();
  const hw = w / 2, hh = h / 2;
  const out = new Float32Array(hw * hh * 4);
  for (let y = 0; y < hh; y++) {
    for (let x = 0; x < hw; x++) {
      const o = (y * hw + x) * 4;
      for (let c = 0; c < 3; c++) {
        const i = ((y * 2) * w + x * 2) * 4 + c;
        out[o + c] = 0.25 * (buf[i] + buf[i + 4] + buf[i + w * 4] + buf[i + w * 4 + 4]);
      }
      out[o + 3] = 1;
    }
  }
  const bytes = new Uint8Array(out.buffer);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return { w: hw, h: hh, data: btoa(s) };
}

// ---------------------------------------------------------------- 每帧
function update(dt) {
  if (playing) {
    setFrame(frame + dt * FPS * PLAY_SPEED);
    if (frame >= LAST) { setPlaying(false); setCup(false); }     // 落定后隐藏杯托，和教程一致
  }
  stepPlucked(dt);
  if (grapesDirty) updateGrapeSpheres();
  const anyPlucked = grapes.some((g) => g.userData.plucked);
  plateAlpha += ((anyPlucked ? 1 : 0) - plateAlpha) * Math.min(1, dt * 5);
  plate.material.opacity = plateAlpha * 0.5;
  plate.visible = shadowCatcher.visible = plateAlpha > 0.01;
  cupAlpha += ((cupOn ? 1 : 0) - cupAlpha) * Math.min(1, dt * 6);
  cupMat.opacity = cupAlpha * 0.3;
  cup.visible = cupAlpha > 0.01;
  controls.update();
}
function render() { composer.render(); }

function onResize() {
  renderer.setSize(innerWidth, innerHeight);
  composer.setPixelRatio(PR);
  composer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', onResize);

// 录屏接口：逐帧调用 step(i)，其余动作由脚本通过这些函数摆出来
window.__demo = {
  grapes: grapes.map((g) => g.name),
  target: TARGET.toArray(),
  floorY: FLOOR_Y,
  grapeRadius,
  setFrame, setCup, setPlaying, pluck, resetAll, setCamera, scrub,
  hover: (name) => setHovered(name ? root.getObjectByName(name) : null),
  spin: (on) => { controls.autoRotate = on; ui.spin.checked = on; },
  caption: (text) => { ui.caption.textContent = text || ''; ui.caption.style.display = text ? 'block' : 'none'; },
  step: (i) => { update(1 / 30); render(); return i; },
  project: (name) => {             // 某颗葡萄在屏幕上的位置（给录屏脚本移动鼠标用）
    const g = root.getObjectByName(name);
    const p = g.userData.center.clone().applyMatrix4(g.matrixWorld).project(camera);
    return [(p.x * 0.5 + 0.5) * innerWidth, (-p.y * 0.5 + 0.5) * innerHeight];
  },
  pickAt: (x, y) => {               // 屏幕某点上是哪颗葡萄
    const r = canvas.getBoundingClientRect();
    pointer.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(grapes, false);
    return hits.length ? hits[0].object.name : null;
  },
  zoom: (dist) => { camera.position.sub(TARGET).setLength(dist).add(TARGET); },
  setQ: applyQ,
  linear: readLinear,
  cam: () => camera.position.toArray(),
  root,
};
window.__demoReady = true;

if (!CAPTURE) {
  const timer = new THREE.Timer();
  renderer.setAnimationLoop((time) => {
    timer.update(time);
    update(Math.min(timer.getDelta(), 0.05));
    render();
  });
} else {
  update(0);
  render();
}

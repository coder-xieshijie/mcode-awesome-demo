import * as THREE from 'three';
import { L } from './layout.js';
import { cv, ctexture } from './tex-core.js';

export function stdMat(opts = {}) { return new THREE.MeshStandardMaterial(opts); }
export function basicMat(opts = {}) { return new THREE.MeshBasicMaterial(opts); }

export function addBox(parent, w, h, d, mat, x, y, z, opts = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  m.castShadow = opts.cast !== false;
  m.receiveShadow = opts.receive !== false;
  if (opts.name) m.name = opts.name;
  parent.add(m);
  return m;
}
export function addCyl(parent, rTop, rBot, h, mat, x, y, z, opts = {}) {
  const seg = opts.seg || 12;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg, 1, !!opts.open), mat);
  m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  m.castShadow = opts.cast !== false; m.receiveShadow = opts.receive !== false;
  parent.add(m); return m;
}
export function addPlane(parent, w, h, mat, x, y, z, opts = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  m.castShadow = !!opts.cast; m.receiveShadow = opts.receive !== false;
  if (opts.name) m.name = opts.name;
  parent.add(m); return m;
}
export function addSphere(parent, r, mat, x, y, z, opts = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, opts.ws || 16, opts.hs || 12), mat);
  m.position.set(x, y, z); if (opts.sx || opts.sy || opts.sz) m.scale.set(opts.sx || 1, opts.sy || 1, opts.sz || 1);
  m.castShadow = opts.cast !== false; m.receiveShadow = opts.receive !== false; parent.add(m); return m;
}
export function addCapsule(parent, r, len, mat, x, y, z, opts = {}) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 5, 10), mat);
  m.position.set(x, y, z); if (opts.rx) m.rotation.x = opts.rx; if (opts.ry) m.rotation.y = opts.ry; if (opts.rz) m.rotation.z = opts.rz;
  m.castShadow = opts.cast !== false; m.receiveShadow = opts.receive !== false; parent.add(m); return m;
}

export function glowTexture() {
  const c = cv(128, 128), x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.72)'); g.addColorStop(.45, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return ctexture(c, { repeat: false });
}
export function blobTexture() {
  const c = cv(64, 64), x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(0,0,0,.72)'); g.addColorStop(.55, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return ctexture(c, { repeat: false });
}
let _glowTex = null;
export function addGlow(parent, color, size, x, y, z, opacity = 0.85) {
  if (!_glowTex) _glowTex = glowTexture();
  const mat = new THREE.SpriteMaterial({ map: _glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const s = new THREE.Sprite(mat); s.scale.set(size, size, 1); s.position.set(x, y, z); parent.add(s); return s;
}

// Soil face with world-space vertical slice of the full strata texture.
export function soilFace(parent, { x, y, z, w, h, rotY = 0, tex, yBottom, yTop, repeatX = 1, offsetX = 0 }) {
  const t = tex.clone(); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
  const full = 0.14 - L.Y_BOTTOM;
  t.repeat.set(repeatX, (yTop - yBottom) / full);
  t.offset.set(offsetX, (yBottom - L.Y_BOTTOM) / full);
  t.needsUpdate = true;
  const mat = new THREE.MeshStandardMaterial({ map: t, roughness: .96, metalness: 0.0, color: 0xc9c2ba });
  const m = addPlane(parent, w, h, mat, x, (yTop + yBottom) / 2, z, { ry: rotY, receive: true });
  return m;
}

export function emissivePanel(w, h, map, intensity = 2.2, color = 0xffffff) {
  // HDR-ish glow without relying on physical exposure: Basic material multiplied by intensity.
  return new THREE.MeshBasicMaterial({ map, color: new THREE.Color(color).multiplyScalar(intensity), toneMapped: true });
}

export function rounded(w, h, d, r, seg = 3) {
  // cheap rounded box using three's RoundedBoxGeometry if available through import in caller; fallback box
  return new THREE.BoxGeometry(w, h, d);
}

export function setShadow(obj, cast = true, receive = true) {
  obj.traverse(o => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = receive; } });
  return obj;
}

export function lerp(a, b, t) { return a + (b - a) * t; }
export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
export function smoothstep(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
export function easeInOut(t) { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
export function easeOutCubic(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
export function easeInCubic(t) { t = clamp(t, 0, 1); return t * t * t; }
export function easeOutQuart(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 4); }

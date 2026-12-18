import * as THREE from 'three';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const easeInOut = (t) => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

export function rng(seed = 1) {
  let s = (seed >>> 0) || 1;
  return () => {
    s |= 0; s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (r, arr) => arr[Math.floor(r() * arr.length) % arr.length];

export function cloneTex(tex, rx = 1, ry = 1, ox = 0, oy = 0, rot = 0) {
  const t = tex.clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry); t.offset.set(ox, oy); if (rot) t.rotation = rot;
  t.needsUpdate = true;
  return t;
}
export function texMat(tex, rx = 1, ry = 1, opts = {}) {
  const { color = 0xffffff, rough = .6, metal = .05, emissive = 0x000000, emissiveIntensity = 1, envMapIntensity = 1, side = THREE.FrontSide, transparent = false, opacity = 1 } = opts;
  return new THREE.MeshStandardMaterial({
    map: cloneTex(tex, rx, ry, opts.ox || 0, opts.oy || 0, opts.rot || 0),
    color, roughness: rough, metalness: metal, emissive, emissiveIntensity, envMapIntensity, side, transparent, opacity,
  });
}
export function mesh(geo, mat, x = 0, y = 0, z = 0, opts = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  if (opts.scale) { if (Array.isArray(opts.scale)) m.scale.set(...opts.scale); else m.scale.setScalar(opts.scale); }
  m.castShadow = opts.cast !== false && !opts.receiveOnly;
  m.receiveShadow = opts.receive !== false;
  if (opts.parent) opts.parent.add(m);
  if (opts.name) m.name = opts.name;
  return m;
}
export function box(parent, w, h, d, mat, x, y, z, opts = {}) {
  return mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, { ...opts, parent });
}
export function plane(parent, w, h, mat, x, y, z, opts = {}) {
  return mesh(new THREE.PlaneGeometry(w, h), mat, x, y, z, { ...opts, parent, cast: opts.cast ?? false });
}
export function cyl(parent, rt, rb, h, mat, x, y, z, opts = {}) {
  const seg = opts.seg || 12;
  return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, { ...opts, parent });
}
export function sphere(parent, r, mat, x, y, z, opts = {}) {
  return mesh(new THREE.SphereGeometry(r, opts.ws || 16, opts.hs || 10), mat, x, y, z, { ...opts, parent });
}
export function glow(parent, color, x, y, z, size = .6, opacity = .8, opts = {}) {
  const mat = new THREE.SpriteMaterial({ map: opts.map, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const s = new THREE.Sprite(mat); s.position.set(x, y, z); s.scale.set(size, size, 1); if (opts.parent !== parent) (opts.parent || parent).add(s); else parent.add(s);
  return s;
}
export function glassMat(opts = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: opts.color ?? 0x9ac6d8, roughness: opts.rough ?? .08, metalness: 0, transmission: 0, transparent: true,
    opacity: opts.opacity ?? .18, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.4, clearcoat: 1, clearcoatRoughness: .05,
  });
}
export function tubeCurve(parent, pts, radius, mat, opts = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, opts.seg || Math.max(8, pts.length * 8), radius, opts.radial || 6, false);
  const m = new THREE.Mesh(geo, mat); m.castShadow = !!opts.cast; m.receiveShadow = true; parent.add(m); return m;
}
export function catenary(parent, x0, x1, z, y, sag, mat, steps = 12, opts = {}) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push([lerp(x0, x1, t), y - Math.sin(Math.PI * t) * sag, z]);
  }
  return tubeCurve(parent, pts, opts.radius || .025, mat, { seg: steps * 3, radial: 5 });
}

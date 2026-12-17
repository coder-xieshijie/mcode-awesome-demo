import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { L } from './layout.js';
import { blobTexture, clamp } from './util3d.js';
import { buildAgents } from './people-agents.js';
import { signalState } from './signals.js';

const W = Math.PI * 2 / 48;
export function buildPeople(scene) {
  const root = new THREE.Group(); root.name = 'people'; scene.add(root);
  const agents = buildAgents();
  const N = agents.length;
  const clothMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8, metalness: 0.0 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .68, metalness: 0.0 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .84, metalness: 0.0 });
  const bagMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .56, metalness: .06 });
  const makeI = (geo, mat, count, name) => {
    const im = new THREE.InstancedMesh(geo, mat, count); im.name = name; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false;
    root.add(im); return im;
  };
  const torsoI = makeI(new THREE.CapsuleGeometry(.17, .34, 4, 10), clothMat, N, 'torso');
  const headI = makeI(new THREE.SphereGeometry(.135, 12, 9), skinMat, N, 'head');
  const hairI = makeI(new THREE.SphereGeometry(.145, 12, 7, 0, Math.PI * 2, 0, Math.PI * .56), hairMat, N, 'hair');
  const legI = makeI(new THREE.CapsuleGeometry(.072, .62, 3, 8), clothMat, N * 2, 'legs');
  const armI = makeI(new THREE.CapsuleGeometry(.055, .45, 3, 8), clothMat, N * 2, 'arms');
  const bagI = makeI(new RoundedBoxGeometry(.27, .34, .14, 2, .05), bagMat, N, 'bags');
  const shadowI = makeI(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTexture(), color: 0x000000, transparent: true, opacity: .58, depthWrite: false }), N, 'shadows');

  // instance colours
  const col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const a = agents[i];
    torsoI.setColorAt(i, col.setHex(a.cloth));
    const armCol = col.setHex(a.cloth).multiplyScalar(.82); armI.setColorAt(i * 2, armCol); armI.setColorAt(i * 2 + 1, armCol);
    headI.setColorAt(i, col.setHex(a.skin));
    hairI.setColorAt(i, col.setHex(a.hair));
    const legCol = col.setHex(a.pants); legI.setColorAt(i * 2, legCol); legI.setColorAt(i * 2 + 1, legCol);
    bagI.setColorAt(i, col.setHex(a.bagColor));
  }
  for (const im of [torsoI, headI, hairI, legI, armI, bagI]) im.instanceColor.needsUpdate = true;

  // scratch matrices
  const _root = new THREE.Matrix4(), _local = new THREE.Matrix4(), _local2 = new THREE.Matrix4(), _world = new THREE.Matrix4(), _t = new THREE.Matrix4();
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
  const _shadowQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  function loc(out, px, py, pz, rx, ry, rz, sx = 1, sy = 1, sz = 1) {
    _e.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_e); out.compose(_v.set(px, py, pz), _q, _s.set(sx, sy, sz)); return out;
  }
  function part(inst, idx, local) { _world.multiplyMatrices(_root, local); inst.setMatrixAt(idx, _world); }
  function zeroAgent(i) {
    torsoI.setMatrixAt(i, ZERO); headI.setMatrixAt(i, ZERO); hairI.setMatrixAt(i, ZERO); bagI.setMatrixAt(i, ZERO);
    legI.setMatrixAt(i * 2, ZERO); legI.setMatrixAt(i * 2 + 1, ZERO); armI.setMatrixAt(i * 2, ZERO); armI.setMatrixAt(i * 2 + 1, ZERO); shadowI.setMatrixAt(i, ZERO);
  }

  let visibleCount = 0, walkCount = 0;
  function update(t) {
    const targets = [0, 0, 0, 0];
    let vis = 0, walking = 0;
    for (let i = 0; i < N; i++) {
      const a = agents[i]; const s = a.eval(t);
      if (!s.visible || s.presence <= .001) { zeroAgent(i); continue; }
      vis++;
      if ((a.kind === 'entry' || a.kind === 'exit') && s.u >= a.gateA && s.u <= a.gateB) targets[a.gateLane] = 1;
      const pres = s.presence; const size = a.size * pres;
      const omega = a.omega * Math.PI * 2 / 48; const phase = omega * t + a.phase0;
      const pose = s.pose || 'idle';
      const walkingNow = pose === 'walk'; if (walkingNow) walking++;
      const amp = walkingNow ? .62 : 0;
      const bob = walkingNow ? Math.abs(Math.sin(phase)) * .025 : 0;
      // optional subtle breathing for idle
      const breath = (pose === 'idle') ? Math.sin(t * W * 2 + a.phase0) * .004 : 0;
      loc(_root, s.x, s.y + bob + breath, s.z, 0, s.yaw, 0, size, size, size);
      // torso
      const lean = walkingNow ? .055 : 0;
      loc(_local, 0, 1.13, 0, lean, 0, 0, 1.04, 1.0 + (pose === 'idle' ? Math.sin(t * W * 2 + a.phase0) * .01 : 0), .74); part(torsoI, i, _local);
      // head & hair
      const phone = pose === 'phone';
      const headTilt = phone ? .34 : walkingNow ? .03 : Math.sin(t * W + a.phase0) * .04;
      const headYaw = phone ? Math.sin(t * W * 5 + a.phase0) * .05 : (pose === 'idle' ? Math.sin(t * W * 2 + a.phase0) * .28 : 0);
      loc(_local, 0, 1.6, .012, headTilt + lean * .5, headYaw, 0, .95, 1.07, .95); part(headI, i, _local);
      loc(_local, 0, 1.632, -.012, headTilt * .8 + lean * .5, headYaw, 0, 1.03, 1.0, 1.04); part(hairI, i, _local);
      // legs
      for (let side = -1; side <= 1; side += 2) {
        const sw = (side < 0 ? 0 : Math.PI) + (walkingNow ? 0 : (side < 0 ? .055 : -.055) + Math.sin(t * W + a.phase0) * .015);
        const swing = walkingNow ? amp * Math.sin(phase + (side > 0 ? Math.PI : 0)) : (side < 0 ? -.06 : .06);
        loc(_local, side * .095, .86, 0, swing, 0, 0);
        _local2.makeTranslation(0, -.385, 0); _local.multiply(_local2);
        part(legI, i * 2 + (side > 0 ? 1 : 0), _local);
      }
      // arms
      for (let side = -1; side <= 1; side += 2) {
        let swing, rz = side * .10;
        if (phone && side > 0) { swing = -1.82 + Math.sin(t * W * 7 + a.phase0) * .035; rz = -.3; }
        else if (walkingNow) swing = -amp * .78 * Math.sin(phase + (side > 0 ? 0 : Math.PI));
        else swing = (pose === 'idle' ? Math.sin(t * W + a.phase0 + side) * .045 : 0);
        loc(_local, side * .235, 1.38, 0, swing, 0, rz);
        _local2.makeTranslation(0, -.29, 0); _local.multiply(_local2);
        part(armI, i * 2 + (side > 0 ? 1 : 0), _local);
      }
      // bag on back
      loc(_local, 0, 1.18, -.19, .05, 0, 0, a.hasBag ? 1 : .0001, a.hasBag ? 1 : .0001, a.hasBag ? 1 : .0001); part(bagI, i, _local);
      // shadow
      _e.set(-Math.PI / 2, 0, 0); _q.setFromEuler(_e);
      _world.compose(_v.set(s.x, s.y + .02, s.z), _q, _s.set(.95 * pres, .62 * pres, 1));
      shadowI.setMatrixAt(i, _world);
    }
    torsoI.instanceMatrix.needsUpdate = true; headI.instanceMatrix.needsUpdate = true; hairI.instanceMatrix.needsUpdate = true;
    legI.instanceMatrix.needsUpdate = true; armI.instanceMatrix.needsUpdate = true; bagI.instanceMatrix.needsUpdate = true; shadowI.instanceMatrix.needsUpdate = true;
    visibleCount = vis; walkCount = walking;
    return targets;
  }
  return { group: root, update, agents, getStats: () => ({ total: N, visible: visibleCount, walking: walkCount }) };
}

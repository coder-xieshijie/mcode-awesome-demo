import * as THREE from 'three';
import { texMat, cloneTex } from './util.js';

export function createMaterials(T) {
  const M = {};
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const glow = (color, intensity = 3, rough = .35) => std({ color: 0x050505, emissive: color, emissiveIntensity: intensity, roughness: rough, metalness: 0 });
  M.earth = std({ color: 0x201912, roughness: 1 });
  M.earthLight = std({ color: 0x3a2b20, roughness: 1 });
  M.concrete = texMat(T.concrete, 2, 2, { rough: .86, metal: .02, color: 0x949a9e });
  M.concreteDark = texMat(T.concrete, 2, 2, { rough: .9, metal: .02, color: 0x5c6268 });
  M.concreteCut = texMat(T.concrete, 2.5, 2.5, { rough: .82, metal: .02, color: 0xb5b9bc });
  M.steel = std({ color: 0x9aa3ab, roughness: .3, metalness: .88, envMapIntensity: 1.1 });
  M.steelDark = std({ color: 0x343b42, roughness: .42, metalness: .8, envMapIntensity: .9 });
  M.steelBlack = std({ color: 0x101419, roughness: .45, metalness: .7 });
  M.black = std({ color: 0x050607, roughness: .65, metalness: .2 });
  M.rubber = std({ color: 0x0b0c0e, roughness: .92, metalness: 0 });
  M.yellow = std({ color: 0xe6b23b, roughness: .6, metalness: .05 });
  M.yellowGlow = glow(0xffc651, 1.7);
  M.warmGlow = glow(0xffb35c, 2.1);
  M.warmStrong = glow(0xffd09a, 2.5);
  M.coolGlow = glow(0x92e0f5, 2.1);
  M.coolWhite = glow(0xd4f2ff, 2.6);
  M.cyanGlow = glow(0x55e5ec, 2.3);
  M.purpleGlow = glow(0xa47bff, 2.2);
  M.magentaGlow = glow(0xff4f9f, 2.0);
  M.redGlow = glow(0xff3b2b, 2.1);
  M.greenGlow = glow(0x45ff9e, 2.0);
  M.amberGlow = glow(0xffa53a, 1.9);
  M.whiteGlow = glow(0xffffff, 2.6);
  M.tileWhite = texMat(T.tileWhite, 1, 1, { rough: .28, metal: .12, color: 0xdfe5e9, envMapIntensity: 1.05 });
  M.tilePlatform = texMat(T.tilePlatform, 1, 1, { rough: .3, metal: .12, color: 0xbac3ca, envMapIntensity: 1 });
  M.tileTeal = texMat(T.tileTeal, 1, 1, { rough: .3, metal: .12, color: 0xa7c3c6, envMapIntensity: 1 });
  M.soilTop = texMat(T.soilTop, 1, 1, { rough: 1, metal: 0, color: 0x9b8a76 });
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0x9dd4e4, roughness: .06, metalness: 0, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.5, clearcoat: 1, clearcoatRoughness: .04 });
  M.glassDark = new THREE.MeshPhysicalMaterial({ color: 0x4d8092, roughness: .05, metalness: .1, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.3 });
  M.stripe = texMat(T.pavers, 1, 1, { rough: .9, metal: 0 });
  M.curb = std({ color: 0x70767b, roughness: .9, metalness: .02 });
  M.metalWarm = std({ color: 0x8b5a3c, roughness: .55, metalness: .65 });
  M.metalCopper = std({ color: 0x9b5a38, roughness: .45, metalness: .8 });
  M.paintRed = std({ color: 0xa32f24, roughness: .55, metalness: .1 });
  M.paintOrange = std({ color: 0xd16a22, roughness: .5, metalness: .1 });
  M.pipeBlue = std({ color: 0x2a6a8e, roughness: .45, metalness: .45 });
  M.pipeGreen = std({ color: 0x2f6b4d, roughness: .5, metalness: .35 });
  M.cableBlack = std({ color: 0x111317, roughness: .7, metalness: .15 });
  M.soil = (rx, ry = 1, tint = 0xffffff) => {
    const t = cloneTex(T.soil, rx, ry);
    return std({ map: t, color: tint, roughness: .95, metalness: 0, envMapIntensity: .35 });
  };
  M.soilSide = (rx, ry = 1, tint = 0xffffff) => {
    const t = cloneTex(T.soil, rx, ry);
    return std({ map: t, color: tint, roughness: .95, metalness: 0, envMapIntensity: .35 });
  };
  return M;
}

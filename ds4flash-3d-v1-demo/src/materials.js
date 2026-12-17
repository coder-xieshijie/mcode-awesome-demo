import * as THREE from 'three';
import { makeAsphalt, makeSidewalk, makeWetMask, makeConcourseFloor, makePlatformFloor, makeTactile, makeConcrete, makeTileWall, makeSoil, makeSoilTop } from './tex-core.js';
import { makeBrick, makeStucco, makeWindowTexture, makeNeonSign, makeShopInterior, makePoster, makeSignBoard, makePosterBackdrop, makeStationMural } from './tex-city.js';
import { makeStepTexture, makeEscalatorGlass, makeHandrailTexture, makeTicketMachine, makeVendingTexture, makeRouteSign, makeEscalatorWarning, makeDepartureBoard } from './tex-props.js';

export function createAssets() {
  const T = {
    asphalt: makeAsphalt(),
    sidewalk: makeSidewalk(),
    wetMask: makeWetMask(),
    concourseFloor: makeConcourseFloor(),
    platformFloor: makePlatformFloor(),
    tactile: makeTactile(),
    concrete: makeConcrete(),
    concrete2: makeConcrete(),
    tileWhite: makeTileWall('#e4e8eb', '#9fa8b1'),
    tileCool: makeTileWall('#bfd0db', '#7c8c99'),
    tileCream: makeTileWall('#e8dfcf', '#b3a690'),
    soilFront: makeSoil(101, 1024, 1024),
    soilSide: makeSoil(202, 1024, 1024),
    soilBack: makeSoil(303, 1024, 1024),
    soilTop: makeSoilTop(),
    step: makeStepTexture(),
    escGlass: makeEscalatorGlass(),
    handrail: makeHandrailTexture(),
    ticketMachine: makeTicketMachine(),
    vending: makeVendingTexture(),
    routeSign: makeRouteSign('07  CENTRAL'),
    escWarn: makeEscalatorWarning(),
    mural: makeStationMural(),
    posterBackdrop: makePosterBackdrop(),
  };
  T.brickRed = makeBrick([132, 62, 47], '#463b35', 211);
  T.brickDark = makeBrick([64, 67, 76], '#2d3036', 223);
  T.brickCream = makeBrick([188, 166, 132], '#6d6355', 239);
  T.stuccoTeal = makeStucco([44, 82, 86], 311);
  T.stuccoDusk = makeStucco([86, 64, 78], 317);
  T.stuccoWarm = makeStucco([168, 138, 104], 331);
  T.stuccoSlate = makeStucco([70, 78, 92], 337);

  T.windows = {
    warm: [makeWindowTexture('warm', 1), makeWindowTexture('warm', 2)],
    blinds: [makeWindowTexture('blinds', 3), makeWindowTexture('blinds', 4)],
    cool: [makeWindowTexture('cool', 5)],
    dark: [makeWindowTexture('dark', 6), makeWindowTexture('dark', 7)],
    tv: [makeWindowTexture('tv', 8)],
  };

  // storefront definitions (x centre, width, sign config, interior theme, facade)
  T.shops = [
    { x: -21.2, w: 7.4, name: 'RAMEN', sub: '深夜拉面 · OPEN LATE', color: '#ffb55e', bg: '#1c0d08', theme: 0, signFont: 'wide' },
    { x: -13.6, w: 7.4, name: 'CAFÉ LUNA', sub: 'ESPRESSO · WINE', color: '#ffe0ae', bg: '#14100d', theme: 1, signFont: 'serif' },
    { x: -6.2, w: 7.0, name: 'NIGHT OWL', sub: 'BOOKS & PRINT', color: '#7af0e0', bg: '#07141a', theme: 2, signFont: 'sans' },
    { x: 0.8, w: 6.8, name: 'VINYL', sub: 'RECORDS · TAPES', color: '#ff8ed8', bg: '#120b22', theme: 3, signFont: 'wide' },
    { x: 7.3, w: 6.0, name: 'PHARMACY', sub: '+ OPEN 24H', color: '#8fffd0', bg: '#06150f', theme: 4, signFont: 'sans' },
    { x: 13.5, w: 6.3, name: 'BOULANGERIE', sub: 'BAKERY · PÂTISSERIE', color: '#ffd58f', bg: '#1a1109', theme: 5, signFont: 'serif' },
    { x: 20.2, w: 6.8, name: 'THE BLUE HOUR', sub: 'COCKTAILS · JAZZ', color: '#ff7c9f', bg: '#140910', theme: 6, signFont: 'wide' },
  ];
  T.shopInteriors = T.shops.map((s, i) => makeShopInterior(s.theme, 500 + i * 7));
  T.shopSigns = T.shops.map((s) => makeNeonSign({ text: s.name, sub: s.sub, color: s.color, bg: s.bg, border: s.color, font: s.signFont, w: 512, h: 150, size: s.name.length > 10 ? 54 : s.name.length > 8 ? 62 : 74 }));

  T.posters = [0, 1, 2, 3, 4].map(i => makePoster(i));
  T.boards = {
    platform: makeSignBoard(['PLATFORM 1  ·  CENTRAL LINE', 'TRAINS TO NORTH GATE / 站台 1'], { w: 640, h: 132, accent: '#ffb45e' }),
    exit: makeSignBoard(['EXIT  ·  STREET LEVEL', '出口 · 往中央大街'], { w: 560, h: 128, accent: '#7fd6ff' }),
    tickets: makeSignBoard(['TICKETS  ·  售票'], { w: 512, h: 112, accent: '#7fd6ff' }),
    gate: makeSignBoard(['FARE GATES', '请刷卡进站 · TAP IN'], { w: 560, h: 128, accent: '#8fffb0' }),
    escDown: makeSignBoard(['PLATFORM 1  ↓', 'CENTRAL LINE'], { w: 420, h: 124, accent: '#ffb45e', bg: '#081522' }),
    escUp: makeSignBoard(['EXIT  ↑', 'STREET · TICKET HALL'], { w: 420, h: 124, accent: '#7fd6ff', bg: '#081522' }),
    line2: makeSignBoard(['LINE 2  ·  NIGHT CROSSING', '深層 2 號線 · 22:40'], { w: 560, h: 120, accent: '#d69bff', bg: '#0d0718' }),
    station: makeSignBoard(['CENTRAL  ·  中央站'], { w: 640, h: 130, accent: '#ffb45e', bg: '#0b111a', align: 'center' }),
    trains: makeSignBoard(['TRAINS', 'CENTRAL LINE · PLATFORM 1'], { w: 512, h: 118, accent: '#ffb45e', bg: '#07131f' }),
  };
  T.departure = makeDepartureBoard();

  // ----- materials -----
  const S = (o) => new THREE.MeshStandardMaterial(o);
  const P = (o) => new THREE.MeshPhysicalMaterial(o);
  const B = (o) => new THREE.MeshBasicMaterial(o);
  const M = {
    concrete: S({ map: T.concrete, roughness: .86, metalness: .02, color: 0xd7d9db }),
    concreteDark: S({ map: T.concrete2, roughness: .9, metalness: .02, color: 0x5a6068 }),
    concreteCut: S({ map: T.concrete2, roughness: .82, color: 0xc2c5c7 }),
    asphalt: S({ map: T.asphalt, roughness: .62, metalness: .08, color: 0x9da3ad }),
    sidewalk: S({ map: T.sidewalk, roughness: .78, color: 0xbfc3c7 }),
    steel: S({ color: 0xbcc4cc, roughness: .34, metalness: .82 }),
    steelDark: S({ color: 0x5c646e, roughness: .38, metalness: .8 }),
    metalDark: S({ color: 0x15191f, roughness: .46, metalness: .72 }),
    metalWarm: S({ color: 0x9c7b4d, roughness: .34, metalness: .82 }),
    black: S({ color: 0x07090d, roughness: .82, metalness: .1 }),
    rubber: S({ color: 0x14171b, roughness: .92 }),
    paintWhite: S({ color: 0xd9dde0, roughness: .58, emissive: 0x15171a }),
    paintYellow: S({ color: 0xd6a524, roughness: .56, emissive: 0x2a1e06 }),
    yellow: S({ color: 0xf0bf2e, roughness: .42, metalness: .15, emissive: 0x3a2703 }),
    red: S({ color: 0xb22d2d, roughness: .45 }),
    glass: P({ color: 0xa9d8ff, roughness: .05, metalness: 0.0, transparent: true, opacity: .22, depthWrite: false, envMapIntensity: 1.6 }),
    glassDark: P({ color: 0x0b1a26, roughness: .04, metalness: .1, transparent: true, opacity: .55, envMapIntensity: 1.5 }),
    glassTrain: P({ color: 0x182a3a, roughness: .05, metalness: .25, transparent: true, opacity: .48, envMapIntensity: 1.8 }),
    warmGlow: B({ color: new THREE.Color(0xffb35c).multiplyScalar(2.2), toneMapped: true }),
    warmSoft: B({ color: new THREE.Color(0xffd7a0).multiplyScalar(1.3), toneMapped: true }),
    coolGlow: B({ color: new THREE.Color(0x8fdcff).multiplyScalar(2.2), toneMapped: true }),
    coolWhite: B({ color: new THREE.Color(0xe4f4ff).multiplyScalar(2.6), toneMapped: true }),
    limeGlow: B({ color: new THREE.Color(0x6dffb0).multiplyScalar(2.3), toneMapped: true }),
    redGlow: B({ color: new THREE.Color(0xff3b30).multiplyScalar(2.5), toneMapped: true }),
    greenGlow: B({ color: new THREE.Color(0x37ff9a).multiplyScalar(2.5), toneMapped: true }),
    amberGlow: B({ color: new THREE.Color(0xffb000).multiplyScalar(2.5), toneMapped: true }),
    purpleGlow: B({ color: new THREE.Color(0xc07bff).multiplyScalar(2.2), toneMapped: true }),
    headlight: B({ color: new THREE.Color(0xfff2d8).multiplyScalar(5.0), toneMapped: true }),
    tailRed: B({ color: new THREE.Color(0xff2a1a).multiplyScalar(3.2), toneMapped: true }),
  };
  M.handrail = S({ map: T.handrail, roughness: .6, metalness: .2, color: 0x9da3aa });
  return { T, M };
}

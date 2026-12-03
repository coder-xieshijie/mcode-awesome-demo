// The six towers, each in four tiers: 1, 2, and two level-3 branches.
// Rotating towers (arrow, cannon) are a static base sheet plus a head sheet with 16 directions
// (frames 0-15 idle, 16-31 recoiled). The others are 4-frame idle sheets.
import { join } from "node:path";
import { writeFileSync } from "node:fs";
import { PAL, R, Sheet, Grid, ROOT, canvas, frame, merge, layer, cyl, box, orb, cone, floor, slab, crystal, flame, ink, shadow, rotateGrid, preview, sparkle, hex, mix, WHITE, TAU, Rng } from "./lib.mjs";

const W = 40, H = 52, AX = 20, AY = 46;
const OUT = join(ROOT, "assets", "sprites", "towers");

export const STONE = ["#0d0d14", "#1b1b27", "#2d2d3d", "#434357", "#5e5e76", "#83839c", "#adadc4", "#dadaea"];
const WOOD = PAL.wood, METAL = PAL.metal, GOLD = PAL.gold, ICE = PAL.ice, ARCANE = PAL.arcane, HOLY = PAL.holy, VOLT = PAL.volt;
const COPPER = ["#2a120c", "#5a2814", "#8e4a1e", "#c4772f", "#eaa65a", "#ffd9a0"];
const MARBLE = ["#1a1a24", "#33333f", "#55556a", "#7c7c94", "#a6a6bc", "#d0d0e0", "#f0f0fa", "#ffffff"];
const DEEP = ["#06081c", "#0e1440", "#1a2470", "#2640a8", "#3a6ee0", "#6aa8f8", "#b4e0ff", "#ffffff"];
const CLOTH = { red: PAL.blood, green: PAL.leaf, blue: PAL.water, purple: PAL.arcane, gold: PAL.gold };
const FIRE = [hex("#c9281f"), hex("#f2561d"), hex("#ff8a2a"), hex("#ffc23d"), hex("#fff3a6"), hex("#ffffff")];
const HOLYFIRE = [hex("#c4652e"), hex("#f0a040"), hex("#ffd25e"), hex("#fff0a0"), hex("#fffbe0"), hex("#ffffff")];
const col = (list) => list.map(hex);

/** The stone platform every tower stands on. */
function dais(g, { trim = null, rx = 11, ry = 4, th = 4 } = {}) {
  shadow(g, 0, 1, rx + 2, 3.5, 0.38);
  const L = layer(g);
  slab(L, 0, -th - 1, rx, ry, th, STONE, { t: 0.5, side: 0.28, trim });
  L.outline(ink());
  merge(g, L);
}

/** A pennant on a pole standing at (x, y) (the foot), flag flying to the right. */
function pennant(g, x, y, h, C, wave = 0) {
  g.line(x, y, x, y - h, R(WOOD, 0.5));
  for (let i = 0; i < 6; i++) {
    const drop = Math.floor(i / 2) + (i > 2 && wave ? 1 : 0);
    for (let j = 0; j < 3 - Math.floor(i / 3); j++) g.set(x + 1 + i, y - h + j + drop, R(C, 0.62 - j * 0.12 - i * 0.03));
  }
}

// ── arrow ────────────────────────────────────────────────────────────────────
function arrowBase(tier) {
  const g = canvas(W, H, AX, AY);
  dais(g, { trim: tier === 1 ? null : METAL });
  const wide = tier === "repeater", long = tier === "sniper";
  const deckY = tier === 1 ? -15 : tier === 2 ? -17 : long ? -20 : -18;
  const L = layer(g);
  const post = (px, top, bot, t) => box(L, px, top, px + 1, bot, WOOD, { t, bevel: 0.16 });
  post(-6, deckY + 2, deckY + 7, 0.34);
  post(4, deckY + 2, deckY + 7, 0.34);
  L.line(-7, deckY + 9, 6, deckY + 3, R(WOOD, 0.44));
  L.line(6, deckY + 9, -7, deckY + 3, R(WOOD, 0.3));
  post(-8, deckY + 2, deckY + 10, 0.56);
  post(6, deckY + 2, deckY + 10, 0.56);
  if (tier !== 1) for (const px of [-8, 6]) for (const yy of [deckY + 5, deckY + 8]) { L.set(px, yy, R(METAL, 0.66)); L.set(px + 1, yy, R(METAL, 0.4)); }
  const D = layer(g);
  slab(D, 0, deckY, wide ? 11 : 10, 3.2, 2, WOOD, { t: 0.62, side: 0.38, planks: 4, trim: tier === 2 ? null : GOLD });
  D.outline(ink());
  merge(L, D);
  L.outline(ink());
  merge(g, L);
  if (tier !== 1) {
    const P = layer(g);
    pennant(P, -9, deckY - 1, 10, long ? CLOTH.green : wide ? CLOTH.blue : CLOTH.red);
    P.outline(ink());
    merge(g, P);
  }
  return { g, headY: deckY - 4 };
}

function arrowHead(kind, recoil) {
  const g = new Grid(-14, -14, 28, 28), dx = recoil ? -2 : 0;
  const long = kind === "sniper", dbl = kind === "repeater";
  const back = long ? -11 : dbl ? -8 : -7, front = long ? 8 : 6;
  // stock
  box(g, back + dx, -1, front + dx, 1, WOOD, { t: 0.56, bevel: 0.2 });
  // bow limbs, two pixels thick, bending back
  const limb = (sgn, x0, len) => {
    for (let i = 0; i <= len; i++) {
      const x = Math.round(x0 + dx - i * 0.5), y = sgn * (2 + i);
      g.set(x, y, R(WOOD, 0.74)); g.set(x + 1, y, R(WOOD, 0.48));
      if (i < len) g.set(x + 1, y + sgn, R(WOOD, 0.4));
    }
    g.set(Math.round(x0 + dx - len * 0.5), sgn * (2 + len), R(GOLD, 0.8));
  };
  limb(-1, front - 1, long ? 5 : 4);
  limb(1, front - 1, long ? 5 : 4);
  if (dbl) { limb(-1, front - 4, 3); limb(1, front - 4, 3); }
  // string
  const sy = long ? 7 : 6;
  g.line(front - 3 + dx, -sy, back + 2 + dx, 0, R(WOOD, 0.95));
  g.line(front - 3 + dx, sy, back + 2 + dx, 0, R(WOOD, 0.95));
  // bolt
  const tip = long ? 12 : 9;
  g.line(back + 2 + dx, 0, tip + dx, 0, R(METAL, 0.7));
  g.set(tip + 1 + dx, 0, R(METAL, 1));
  if (long) { box(g, back + 2 + dx, -3, back + 5 + dx, -2, METAL, { t: 0.78 }); g.set(back + 6 + dx, -3, hex("#9be05a")); g.set(back + 6 + dx, -2, hex("#3fae3a")); }
  if (dbl) { g.line(back + 3 + dx, -2, tip - 2 + dx, -2, R(METAL, 0.66)); g.line(back + 3 + dx, 2, tip - 2 + dx, 2, R(METAL, 0.66)); }
  if (kind === 2 || dbl) { g.set(front + dx, -1, R(GOLD, 0.85)); g.set(front + dx, 1, R(GOLD, 0.62)); }
  return g;
}

// ── cannon ───────────────────────────────────────────────────────────────────
function cannonBase(tier) {
  const g = canvas(W, H, AX, AY);
  dais(g, { trim: tier === 1 ? null : METAL, rx: 12 });
  const L = layer(g), top = tier === 1 ? -13 : -15, w = tier === 1 ? 18 : 20;
  cyl(L, 0, top, -5, w, STONE, { t0: 0.32, t1: 0.76, capH: 4 });
  for (let y = top + 3; y < -5; y += 4) for (let x = -w / 2 + 1; x < w / 2; x++) if ((x + y * 3) % 7 !== 0 && L.get(x, y)) L.set(x, y, R(STONE, 0.2));
  if (tier !== 1) for (const yy of [top + 2, -7]) for (let x = -w / 2; x <= w / 2; x++) if (L.get(x, yy)) L.set(x, yy, R(METAL, 0.52 - (x / w) * 0.3));
  L.outline(ink());
  const T = layer(g);
  floor(T, 0, top, w / 2 - 1, 3.6, METAL, { t: 0.48 });
  floor(T, 0, top, w / 2 - 4, 2.2, STONE, { t: 0.2 });
  T.outline(ink());
  merge(g, L);
  merge(g, T);
  if (tier === "napalm") {
    const F = layer(g);
    cyl(F, 10, -9, -4, 6, PAL.blood, { t0: 0.36, t1: 0.82, capH: 1.6 });
    F.set(10, -10, R(METAL, 0.7));
    F.outline(ink());
    merge(g, F);
  }
  if (tier === "mortar") {
    const S = layer(g);
    for (const [x, y] of [[-11, -6], [-9, -7], [9, -7], [11, -6]]) S.ellipse(x, y, 2.4, 1.6, R(PAL.dust, 0.55));
    S.outline(ink());
    merge(g, S);
  }
  return { g, headY: top - 3 };
}

function cannonHead(kind, recoil) {
  const g = new Grid(-14, -14, 28, 28), dx = recoil ? -2 : 0;
  const mortar = kind === "mortar", napalm = kind === "napalm";
  const len = mortar ? 5 : kind === 2 ? 10 : kind === "napalm" ? 9 : 8, rad = mortar ? 3.2 : 2.4;
  const C = napalm ? PAL.blood : METAL;
  box(g, -7 + dx, -3, -1 + dx, 3, WOOD, { t: 0.48, bevel: 0.18 });
  g.shade(-6 + dx, -rad, len + dx, rad, (x, y) => {
    const ny = y / rad;
    if (Math.abs(ny) > 1) return 0;
    const atMuzzle = x > len + dx - 1.5;
    if (atMuzzle) return Math.abs(y) < rad - 1.2 ? R(C, 0.02) : R(C, 0.34);
    let t = 0.66 - ny * 0.3 + (x < -3 + dx ? -0.12 : 0);
    if (x > len + dx - 3) t += 0.12;
    return R(C, t);
  });
  if (mortar) for (const x of [-2, 3]) for (let y = -3; y <= 3; y++) if (g.get(x + dx, y)) g.set(x + dx, y, R(GOLD, 0.7 - y * 0.08));
  if (kind === 2 || napalm) for (let y = -2; y <= 2; y++) if (g.get(1 + dx, y)) g.set(1 + dx, y, R(GOLD, 0.6 - y * 0.1));
  if (napalm) {
    g.set(len + dx + 1, -1, hex("#ffae35")); g.set(len + dx + 2, -1, hex("#ffe27a")); g.set(len + dx + 1, 0, hex("#f2561d"));
    box(g, -6 + dx, -5, -4 + dx, -4, PAL.blood, { t: 0.62 });
  }
  return g;
}

// ── frost ────────────────────────────────────────────────────────────────────
function frostTower(kind, f) {
  const g = canvas(W, H, AX, AY), rng = new Rng(kind.length * 31 + f);
  const deep = kind === "deepfreeze", bliz = kind === "blizzard";
  dais(g, { trim: kind === 1 ? null : METAL });
  const C = deep ? DEEP : ICE;
  const h = kind === 1 ? 15 : kind === 2 ? 19 : bliz ? 26 : 23;
  const L = layer(g);
  crystal(L, -6, -5, h * 0.55, 5, -0.4, C, { t: 0.5 });
  crystal(L, 6, -5, h * 0.5, 5, 0.42, C, { t: 0.5 });
  if (kind !== 1) { crystal(L, -9, -4, h * 0.3, 4, -0.7, C, { t: 0.44 }); crystal(L, 9, -4, h * 0.28, 4, 0.7, C, { t: 0.44 }); }
  L.outline(ink());
  const M = layer(g);
  crystal(M, 0, -5, h, kind === 1 ? 8 : 9, 0, C, { t: 0.62 });
  M.outline(ink());
  merge(g, L);
  merge(g, M);
  if (deep) {
    const I = layer(g);
    for (const yy of [-9, -13]) for (let x = -6; x <= 6; x++) if (Math.abs(x) < 6 - (yy + 9) * 0.1) I.set(x, yy + (x % 2 ? 0 : 0), R(METAL, 0.42 + (x % 2) * 0.16));
    I.outline(ink());
    merge(g, I);
  }
  const glow = (p) => {
    p.glow(0, -5 - h * 0.5, h * 1.1, R(C, 0.6), 0.3);
    // glint travelling along the ridge
    const gy = -5 - h * (0.25 + 0.2 * f);
    sparkle(p, -1, gy, 3 - (f % 2), R(C, 1), R(C, 0.8), 0.9);
    if (bliz) for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + f * 0.5, r = 9 + (i % 3) * 2;
      p.px(Math.round(Math.cos(a) * r), Math.round(-14 + Math.sin(a) * r * 0.45 - ((f + i) % 4)), R(ICE, 0.92));
    }
    if (deep) p.glow(0, -12, 9, R(DEEP, 0.7), 0.5);
  };
  return { g, glow };
}

// ── tesla ────────────────────────────────────────────────────────────────────
function teslaTower(kind, f) {
  const g = canvas(W, H, AX, AY), rng = new Rng(kind.length * 17 + f);
  const emp = kind === "emp", storm = kind === "storm";
  dais(g, { trim: METAL });
  const L = layer(g);
  const C = emp ? col(["#06201e", "#0c3e3a", "#11665e", "#1a9488", "#2cc4b0", "#7ef0dc", "#d6fff4"]) : COPPER;
  const top = kind === 1 ? -18 : kind === 2 ? -21 : -24;
  cyl(L, 0, top + 2, -6, 4, WOOD, { t0: 0.3, t1: 0.6 });
  // coil: stacked rings
  for (let y = top + 2; y < -6; y++) {
    const k = (y - top) % 3, w = (kind === 1 ? 8 : 10) - (k === 2 ? 2 : 0);
    for (let x = -w / 2; x <= w / 2; x++) L.set(x, y, R(C, k === 0 ? 0.82 - x * 0.03 : k === 1 ? 0.56 - x * 0.03 : 0.28));
  }
  if (kind !== 1) for (const sx of [-1, 1]) {
    const px = sx * (storm ? 9 : 7);
    L.line(px, -6, px, top + 6, R(METAL, 0.5));
    L.set(px, top + 5, R(METAL, 0.9)); L.set(px, top + 4, R(METAL, 0.66));
  }
  L.outline(ink());
  merge(g, L);
  const S = layer(g);
  const sr = storm ? 5.2 : 4.2;
  orb(S, 0, top - 1, sr, emp ? col(["#0c2a2c", "#14505a", "#1a8a8c", "#2cc4b0", "#7ef0dc", "#d6fff4", "#ffffff"]) : METAL, { t: 0.5 });
  S.outline(ink());
  merge(g, S);
  if (emp) {
    const E = layer(g);
    for (let x = -9; x <= 9; x++) E.set(x, top - 1 + Math.round(Math.sin((x / 9) * Math.PI) * 2.2 * (f % 2 ? 1 : -1) * 0.3), R(C, 0.9));
    E.outline(ink());
    merge(g, E);
  }
  const glow = (p) => {
    const ec = emp ? hex("#2cc4b0") : hex("#58a6ff");
    p.glow(0, top - 1, 14, ec, 0.34 + (f % 2) * 0.1);
    // arcs from the sphere to the prongs, reseeded every frame
    const prongs = kind === 1 ? [] : [-1, 1].map((s) => [s * (storm ? 9 : 7), top + 5]);
    for (const [tx, ty] of prongs) {
      let x = 0, y = top - 1;
      const n = 7;
      for (let i = 1; i <= n; i++) {
        const nx = (tx * i) / n + rng.range(-1.2, 1.2), ny = top - 1 + ((ty - top + 1) * i) / n + rng.range(-1.2, 1.2);
        p.line(x, y, nx, ny, i % 2 ? hex("#c8f0ff") : hex("#7cc8ff"));
        x = nx; y = ny;
      }
    }
    if (f % 2) sparkle(p, -1, top - 3, 2.5, hex("#ffffff"), ec, 1);
  };
  return { g, glow };
}

// ── arcane ───────────────────────────────────────────────────────────────────
function arcaneTower(kind, f) {
  const g = canvas(W, H, AX, AY);
  const anni = kind === "annihilator", hexw = kind === "hexweaver";
  dais(g, { trim: kind === 1 ? null : ARCANE });
  const L = layer(g);
  cyl(L, 0, -11, -5, 12, STONE, { t0: 0.3, t1: 0.74, capH: 3 });
  L.outline(ink());
  const T = layer(g);
  slab(T, 0, -12, 8, 2.6, 1, STONE, { t: 0.6, side: 0.34 });
  T.outline(ink());
  merge(g, L);
  merge(g, T);
  if (kind !== 1) {
    const P = layer(g);
    for (const sx of [-1, 1]) {
      box(P, sx * 8 - 1, -17, sx * 8, -6, STONE, { t: 0.44, bevel: 0.14 });
      P.set(sx * 8 - (sx < 0 ? 0 : 1), -18, R(ARCANE, 0.8));
    }
    P.outline(ink());
    merge(g, P);
  }
  const bob = [0, -1, 0, 1][f], oy = -21 + bob, C = ARCANE;
  // motes behind the orb
  const motes = kind === 1 ? 1 : anni ? 2 : 3;
  const behind = layer(g), front = layer(g);
  for (let i = 0; i < motes; i++) {
    const a = (i / motes) * TAU + (f / 4) * TAU, mx = Math.round(Math.cos(a) * 10), my = oy + Math.round(Math.sin(a) * 3.2);
    (Math.sin(a) < 0 ? behind : front).set(mx, my, R(C, 0.95));
  }
  merge(g, behind);
  const O = layer(g);
  if (anni) {
    // a faceted diamond with a bright slit
    O.shade(-5, oy - 7, 5, oy + 7, (x, y) => {
      const dy = y - oy, ady = Math.abs(dy), hw = 4.6 * (1 - ady / 7.2), nx = x / Math.max(0.5, hw);
      if (Math.abs(nx) > 1) return 0;
      let k = nx < -0.1 ? 0.8 : 0.46 - nx * 0.1;
      if (dy < 0) k -= 0.05;
      if (Math.abs(nx + 0.1) < 0.22) k = 0.98;
      if (Math.abs(dy) < 1 && Math.abs(nx) < 0.62) k = 1;
      return R(C, k);
    });
  } else {
    orb(O, 0, oy, hexw ? 6 : 5, C, { t: 0.5 });
  }
  O.outline(ink());
  merge(g, O);
  merge(g, front);
  if (hexw) {
    const Hx = layer(g);
    for (let x = -9; x <= 9; x++) Hx.set(x, oy + Math.round(Math.sin((x / 9) * Math.PI) * 3 * (f % 2 ? 1 : -1) * 0.25), R(C, 0.86));
    Hx.outline(ink());
    merge(g, Hx);
  }
  const glow = (p) => {
    p.glow(0, oy, 17, R(C, 0.62), 0.4);
    p.glow(0, oy, 6, R(C, 0.9), 0.5);
    if (f === 1) sparkle(p, 2, oy - 2, 2.5, R(C, 1), R(C, 0.8), 1);
  };
  return { g, glow };
}

// ── shrine ───────────────────────────────────────────────────────────────────
function shrineTower(kind, f) {
  const g = canvas(W, H, AX, AY);
  const hymn = kind === "hymn", guard = kind === "guardian";
  dais(g, { trim: GOLD });
  const L = layer(g);
  const top = kind === 1 ? -15 : -18;
  cyl(L, 0, top, -5, 8, MARBLE, { t0: 0.34, t1: 0.84, capH: 2 });
  for (const yy of [top + 4, top + 8]) for (let x = -4; x <= 4; x++) if (L.get(x, yy)) L.set(x, yy, R(MARBLE, 0.3));
  L.outline(ink());
  const T = layer(g);
  slab(T, 0, top - 1, 6, 2, 1, MARBLE, { t: 0.72, side: 0.44 });
  // golden bowl
  T.shade(-5, top - 4, 5, top - 2, (x, y) => {
    const nx = x / 5, ny = (y - (top - 4)) / 2;
    if (nx * nx + ny * ny > 1) return 0;
    return R(GOLD, 0.7 - nx * 0.2 + (y === top - 4 ? 0.2 : 0));
  });
  T.outline(ink());
  merge(g, L);
  merge(g, T);
  if (kind !== 1) {
    const S = layer(g);
    for (const sx of [-1, 1]) {
      box(S, sx * 9 - (sx < 0 ? 0 : 1), -11, sx * 9 - (sx < 0 ? 0 : 1), -7, MARBLE, { t: 0.7, bevel: 0.1 });
      flame(S, sx * 9 - (sx < 0 ? 0 : 1), -12, 3 + (f % 2), 2, 0, HOLYFIRE);
    }
    S.outline(ink());
    merge(g, S);
  }
  if (hymn) {
    const B = layer(g);
    pennant(B, -9, -5, 17, CLOTH.gold, f % 2);
    B.outline(ink());
    merge(g, B);
  }
  if (guard) {
    const S = layer(g);
    // a shield leaning on the pillar
    S.shade(-5, -13, 5, -5, (x, y) => {
      const nx = x / 5, v = (y + 13) / 8;
      if (Math.abs(nx) > 1 - Math.max(0, v - 0.55) * 1.6) return 0;
      let k = 0.56 - nx * 0.18;
      if (Math.abs(nx) < 0.22 && v > 0.2 && v < 0.72) k = 0.95;
      if (Math.abs(nx) > 0.78) k += 0.2;
      return R(METAL, k);
    });
    S.outline(ink());
    merge(g, S);
  }
  const F = layer(g);
  const fh = (kind === 1 ? 8 : 11) + [0, 1, 0, -1][f];
  flame(F, 0, top - 3, fh, 6, [0, 1, 0, -1][f] * 0.6, HOLYFIRE);
  F.outline(ink());
  merge(g, F);
  const glow = (p) => {
    p.glow(0, top - 7, 20, hex("#ffd25e"), 0.42);
    p.glow(0, top - 6, 7, hex("#fff0a0"), 0.5);
  };
  return { g, glow };
}

// ── sheets ───────────────────────────────────────────────────────────────────
function headSheet(name, draw) {
  const s = new Sheet(name, 28, 28, [14, 14], 16);
  for (const recoil of [0, 1]) for (let d = 0; d < 16; d++) {
    const g = rotateGrid(draw(recoil), (d * TAU) / 16);
    g.outline(ink());
    s.add(frame(g, 28, 28, 14, 14));
  }
  return s;
}

/** Paste a 28x28 head frame centred at (AX, headY) over a W x H tower frame. */
function withHead(base, head, headY) {
  const out = new Uint8ClampedArray(base);
  for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) {
    const si = (y * 28 + x) * 4, a = head[si + 3] / 255, di = ((AY + headY - 14 + y) * W + (AX - 14 + x)) * 4;
    if (a <= 0 || di < 0 || di + 3 >= out.length) continue;
    for (let c = 0; c < 3; c++) out[di + c] = head[si + c] * a + out[di + c] * (1 - a);
    out[di + 3] = Math.max(out[di + 3], head[si + 3]);
  }
  return out;
}

const TIERS = {
  arrow: [1, 2, "repeater", "sniper"],
  cannon: [1, 2, "mortar", "napalm"],
  frost: [1, 2, "blizzard", "deepfreeze"],
  tesla: [1, 2, "storm", "emp"],
  arcane: [1, 2, "annihilator", "hexweaver"],
  shrine: [1, 2, "hymn", "guardian"],
};
const rows = [], meta = {};
for (const [type, tiers] of Object.entries(TIERS)) {
  for (const tier of tiers) {
    const key = `${type}_${tier}`, show = new Sheet(key, W, H, [AX, AY]);
    if (type === "arrow" || type === "cannon") {
      const { g, headY } = (type === "arrow" ? arrowBase : cannonBase)(tier);
      const base = new Sheet(key + "_base", W, H, [AX, AY]);
      base.add(frame(g, W, H, AX, AY));
      base.save(OUT);
      const head = headSheet(key + "_head", (r) => (type === "arrow" ? arrowHead : cannonHead)(tier, r));
      head.save(OUT);
      meta[key] = { base: key + "_base", head: key + "_head", headY };
      for (const d of [0, 2, 5, 8, 12]) show.add(withHead(base.frames[0], head.frames[d], headY));
    } else {
      const fn = { frost: frostTower, tesla: teslaTower, arcane: arcaneTower, shrine: shrineTower }[type];
      const s = new Sheet(key, W, H, [AX, AY]);
      s.fps = 6;
      for (let f = 0; f < 4; f++) {
        const { g, glow } = fn(tier, f);
        s.add(frame(g, W, H, AX, AY, glow));
      }
      s.save(OUT);
      meta[key] = { sheet: key };
      show.frames = s.frames;
    }
    rows.push(show);
  }
}
writeFileSync(join(OUT, "towers.json"), JSON.stringify({ size: [W, H], anchor: [AX, AY], head: [28, 28], towers: meta }, null, 1));
preview(rows, join(ROOT, "build", "towers_preview.png"), { K: 5 });
console.log("towers:", Object.keys(meta).length);

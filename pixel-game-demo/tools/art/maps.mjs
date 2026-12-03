// Map terrain and scenery props. Reads data/maps.json, writes
//   assets/sprites/maps/<id>.png          the baked ground (grass, road, water, flowers, fire ring)
//   assets/sprites/props/<theme>_<name>.png  scenery sprites
//   data/maps.gen.json                    grid, paths in pixels, prop placements (read by the game)
import { join } from "node:path";
import { readFileSync, writeFileSync } from "node:fs";
import { PAL, R, Sheet, ROOT, canvas, frame, merge, layer, box, ink, shadow, preview, hex, mix, Grid } from "./lib.mjs";

const SRC = JSON.parse(readFileSync(join(ROOT, "data", "maps.json"), "utf8"));
const T = SRC.tile, COLS = SRC.cols, ROWS = SRC.rows;
const OUT_MAPS = join(ROOT, "assets", "sprites", "maps"), OUT_PROPS = join(ROOT, "assets", "sprites", "props");

const THEMES = {
  forest: {
    grass: ["#0d1f1a", "#112821", "#16322a", "#1c3d33", "#234a3d", "#2c5847", "#386853"],
    road: ["#16110f", "#241a17", "#342620", "#45342a", "#584435", "#6d5643", "#846a53"],
    water: ["#071222", "#0b1b33", "#11284a", "#183962", "#224d7e", "#31679e"],
    leaf: ["#06110c", "#0b1e14", "#122e1c", "#1a4026", "#255631", "#346f3d", "#4c8e4e", "#78b663"],
    leaf2: ["#0a1208", "#14210e", "#20351a", "#2e4c26", "#416634", "#5a8442", "#7aa654", "#a6cc72"],
    trunk: PAL.wood, rock: ["#0b0b11", "#15151d", "#22222d", "#31313f", "#434352", "#5a5a6c", "#77778a", "#9c9cae"],
    flowers: ["#ffe27a", "#f2f0fa", "#9bdcff", "#ff9ab0"], pebble: "#6f6060",
  },
  frost: {
    grass: ["#1a2233", "#222b40", "#2b354d", "#35415c", "#414f6d", "#4f5f80", "#607296"],
    road: ["#161a28", "#222738", "#30364a", "#40485e", "#525c74", "#66728c", "#7e8aa6"],
    water: ["#0d1c36", "#142a4c", "#1c3c68", "#27528a", "#386eb0", "#5590d0"],
    leaf: ["#08141a", "#0e2228", "#153436", "#1e4844", "#2a5f54", "#3b7a62", "#5a9a78", "#a8d0c0"],
    leaf2: ["#0a1218", "#111e28", "#1a2e3a", "#25424e", "#335a64", "#48767c", "#6c9a9a", "#b4d8d4"],
    trunk: ["#120c0c", "#221616", "#352424", "#4a3434", "#614848", "#7a5e5e", "#967878"], rock: ["#0e1018", "#191c28", "#262b3a", "#363d50", "#4a536a", "#626c86", "#808aa4", "#a6b0c8"],
    flowers: ["#d8f4ff", "#ffffff", "#9bdcff", "#c8b4ff"], pebble: "#6a7490", snow: true,
  },
  swamp: {
    grass: ["#16111f", "#1d1629", "#251c34", "#2e2340", "#382b4d", "#44355c", "#52416d"],
    road: ["#18121a", "#261b24", "#36262e", "#47333a", "#5a4246", "#6e5354", "#846866"],
    water: ["#0b1424", "#101f38", "#172e50", "#20416c", "#2c588c", "#4074ae"],
    leaf: ["#100a16", "#1c1024", "#2c1632", "#401f3e", "#582b46", "#763c4c", "#9c5654", "#c88468"],
    leaf2: ["#0c1008", "#18200e", "#263218", "#384824", "#4f6232", "#6c8040", "#8fa256", "#b8c878"],
    trunk: ["#120a0c", "#221416", "#342022", "#483032", "#5e4244", "#78585a", "#947274"], rock: ["#0d0b12", "#18151f", "#25212e", "#353040", "#484254", "#5f586c", "#7b7488", "#9c94a8"],
    flowers: ["#c684ff", "#f0a8ff", "#a8f06a", "#ff8ab0"], pebble: "#6b5755",
  },
};

const hash2 = (x, y, s) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const vnoise = (x, y, s) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x, y, s) => vnoise(x, y, s) * 0.6 + vnoise(x * 2.1, y * 2.1, s + 7) * 0.28 + vnoise(x * 4.3, y * 4.3, s + 13) * 0.12;

class Img {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set(x, y, c, a = 1) {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    this.d[i] = c & 255; this.d[i + 1] = (c >>> 8) & 255; this.d[i + 2] = (c >>> 16) & 255; this.d[i + 3] = a * 255;
  }
  get(x, y) { const i = (y * this.w + x) * 4; return this.d[i] | (this.d[i + 1] << 8) | (this.d[i + 2] << 16) | (this.d[i + 3] << 24); }
  blend(x, y, c, a) {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    this.d[i] = this.d[i] * (1 - a) + (c & 255) * a; this.d[i + 1] = this.d[i + 1] * (1 - a) + ((c >>> 8) & 255) * a; this.d[i + 2] = this.d[i + 2] * (1 - a) + ((c >>> 16) & 255) * a;
  }
  save(file) { writeFileSync(file, encodePNG(this.w, this.h, this.d)); }
}
const { encodePNG } = await import((await import("node:url")).pathToFileURL(join((await import("./lib.mjs")).findPixelfx(), "tools", "lib", "png.mjs")).href);

/** Expand waypoints into the ordered list of tiles on a path. */
function trace(way) {
  const out = [];
  for (let i = 0; i < way.length - 1; i++) {
    const [x0, y0] = way[i], [x1, y1] = way[i + 1], dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0);
    let x = x0, y = y0;
    while (x !== x1 || y !== y1) { if (!out.length || out[out.length - 1][0] !== x || out[out.length - 1][1] !== y) out.push([x, y]); x += dx; y += dy; }
  }
  out.push(way[way.length - 1]);
  return out;
}

function buildMap(m) {
  const th = THEMES[m.theme], W = COLS * T, H = ROWS * T, seed = m.id.length * 97 + m.id.charCodeAt(0);
  const paths = m.paths.map(trace), camp = paths[0][paths[0].length - 1];
  const type = Array.from({ length: ROWS }, () => Array(COLS).fill("."));
  const props = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const ch = m.mask[y][x];
    if (ch === "#") { type[y][x] = "tree"; props.push({ t: hash2(x, y, seed) < 0.5 ? "tree_a" : "tree_b", x, y }); }
    else if (ch === "o") { type[y][x] = "rock"; props.push({ t: hash2(x, y, seed + 1) < 0.5 ? "rock_a" : "rock_b", x, y }); }
    else if (ch === "b") { type[y][x] = "bush"; props.push({ t: "bush", x, y }); }
    else if (ch === "m") { type[y][x] = "mushroom"; props.push({ t: "mushroom", x, y }); }
    else if (ch === "t") { type[y][x] = "tent"; props.push({ t: "tent", x, y }); }
    else if (ch === "T") { type[y][x] = "torch"; props.push({ t: "torch", x, y }); }
    else if (ch === "~") type[y][x] = "water";
  }
  const onPath = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
  for (const p of paths) for (const [x, y] of p) { onPath[y][x] = true; type[y][x] = "path"; }
  // the fire ring's tiles and the spawn tiles are not buildable either
  const spawns = paths.map((p) => p[0]);
  const blocked = (x, y) => x < 0 || y < 0 || x >= COLS || y >= ROWS || type[y][x] !== ".";
  const buildable = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (type[y][x] === ".") buildable.push([x, y]);

  // ── ground ────────────────────────────────────────────────────────────────
  const img = new Img(W, H), road = new Uint8Array(W * H);
  const M0 = 3, M1 = T - 4;                       // the road is 18 px wide inside its 24 px tile
  for (const p of paths) for (const [cx, cy] of p) {
    const x0 = cx * T, y0 = cy * T;
    for (let y = y0 + M0; y <= y0 + M1; y++) for (let x = x0 + M0; x <= x0 + M1; x++) road[y * W + x] = 1;
    if (onPath[cy]?.[cx + 1]) for (let y = y0 + M0; y <= y0 + M1; y++) for (let x = x0 + M1 + 1; x <= x0 + T - 1; x++) road[y * W + x] = 1;
    if (onPath[cy]?.[cx - 1]) for (let y = y0 + M0; y <= y0 + M1; y++) for (let x = x0; x < x0 + M0; x++) road[y * W + x] = 1;
    if (onPath[cy + 1]?.[cx]) for (let y = y0 + M1 + 1; y <= y0 + T - 1; y++) for (let x = x0 + M0; x <= x0 + M1; x++) road[y * W + x] = 1;
    if (onPath[cy - 1]?.[cx]) for (let y = y0; y < y0 + M0; y++) for (let x = x0 + M0; x <= x0 + M1; x++) road[y * W + x] = 1;
  }
  // wobble the road edge by a pixel so it does not read as a ruler-straight band
  const roadIn = new Uint8Array(W * H), roadOut = new Uint8Array(W * H);
  const chamfer = (arr, want) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      arr[i] = want(i) ? 9 : 0;
      if (!arr[i]) continue;
      if (x > 0) arr[i] = Math.min(arr[i], arr[i - 1] + 1);
      if (y > 0) { arr[i] = Math.min(arr[i], arr[i - W] + 1); if (x > 0) arr[i] = Math.min(arr[i], arr[i - W - 1] + 1); if (x < W - 1) arr[i] = Math.min(arr[i], arr[i - W + 1] + 1); }
    }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x;
      if (!arr[i]) continue;
      if (x < W - 1) arr[i] = Math.min(arr[i], arr[i + 1] + 1);
      if (y < H - 1) { arr[i] = Math.min(arr[i], arr[i + W] + 1); if (x < W - 1) arr[i] = Math.min(arr[i], arr[i + W + 1] + 1); if (x > 0) arr[i] = Math.min(arr[i], arr[i + W - 1] + 1); }
    }
  };
  chamfer(roadIn, (i) => road[i] === 1);
  chamfer(roadOut, (i) => road[i] === 0);
  const roadAt = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, n = vnoise(x / 5, y / 5, seed + 31);
    roadAt[i] = (roadIn[i] >= 2 || (roadIn[i] === 1 && n > 0.34) || (roadOut[i] === 1 && n > 0.74)) ? 1 : 0;
  }
  // water: a rounded blob over the water tiles
  const waterD = new Float32Array(W * H).fill(99);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const tx = Math.floor(x / T), ty = Math.floor(y / T);
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      if (type[ty + oy]?.[tx + ox] !== "water") continue;
      const dx = Math.max(Math.abs(x - (tx + ox) * T - T / 2) - 9, 0), dy = Math.max(Math.abs(y - (ty + oy) * T - T / 2) - 9, 0);
      waterD[y * W + x] = Math.min(waterD[y * W + x], Math.hypot(dx, dy));
    }
  }
  const isRoad = (x, y) => x >= 0 && y >= 0 && x < W && y < H && roadAt[y * W + x] === 1;
  const isWater = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    const i = y * W + x;
    return waterD[i] < 5 + (vnoise(x / 6, y / 6, seed + 41) - 0.5) * 3;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, n = fbm(x / 34, y / 34, seed), fine = hash2(x, y, seed + 3);
    if (isWater(x, y)) {
      const d = waterD[i], edge = !isWater(x - 1, y) || !isWater(x + 1, y) || !isWater(x, y - 1) || !isWater(x, y + 1);
      let t = 0.36 + n * 0.3;
      if (edge) t = 0.12; else if (d > 3.2) t = 0.64;
      if (vnoise(x / 9, y / 3.2, seed + 5) > 0.78 && !edge) t += 0.26;
      img.set(x, y, R(th.water, t));
    } else if (isRoad(x, y)) {
      const edge = !isRoad(x - 1, y) || !isRoad(x + 1, y) || !isRoad(x, y - 1) || !isRoad(x, y + 1);
      const near = !isRoad(x - 2, y) || !isRoad(x + 2, y) || !isRoad(x, y - 2) || !isRoad(x, y + 2);
      // cobbles: staggered 7x5 cells, one stone per cell, mortar between
      const row = Math.floor(y / 6), sx = x + (row % 2 ? 4 : 0), col2 = Math.floor(sx / 9), h = hash2(col2, row, seed + 51);
      const inX = ((sx % 9) + 9) % 9, inY = ((y % 6) + 6) % 6;
      const mortar = inX === 8 || inY === 5 || h < 0.1;
      let t = mortar ? 0.2 : 0.42 + h * 0.14;
      if (!mortar && (inX === 0 || inY === 0)) t += 0.1;
      if (!mortar && (inX === 7 || inY === 4)) t -= 0.08;
      if (edge) t = 0.1; else if (near) t -= 0.08;
      if (fine > 0.975 && !edge) t += 0.2;
      img.set(x, y, R(th.road, t));
    } else {
      let t = 0.3 + n * 0.42;
      if (isRoad(x - 1, y) || isRoad(x + 1, y) || isRoad(x, y - 1) || isRoad(x, y + 1)) t -= 0.14;
      if (isWater(x - 1, y) || isWater(x + 1, y) || isWater(x, y - 1) || isWater(x, y + 1)) t -= 0.18;
      if (fine > 0.94) t += 0.12;
      img.set(x, y, R(th.grass, t));
    }
  }
  // grass tufts and flowers on free ground
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (type[y][x] !== "." && type[y][x] !== "tree" && type[y][x] !== "bush" && type[y][x] !== "rock") continue;
    const k = hash2(x, y, seed + 11);
    const n = type[y][x] === "." ? 2 + Math.floor(k * 3) : 1;
    for (let i = 0; i < n; i++) {
      const px = x * T + 3 + Math.floor(hash2(x * 7 + i, y, seed + 12) * (T - 6)), py = y * T + 4 + Math.floor(hash2(x, y * 7 + i, seed + 13) * (T - 8));
      if (isRoad(px, py) || isWater(px, py)) continue;
      const c = R(th.grass, 0.86), d = R(th.grass, 0.12);
      img.set(px, py, c); img.set(px + 1, py - 1, c); img.set(px + 2, py, d);
      if (i === 0 && k > 0.62) img.set(px + 1, py - 2, hex(th.flowers[Math.floor(hash2(x, y, seed + 14) * th.flowers.length)]));
    }
  }
  // fire ring round the camp, scorched ground at each spawn
  const ccx = camp[0] * T + T / 2, ccy = camp[1] * T + T / 2;
  for (let y = -10; y <= 10; y++) for (let x = -16; x <= 16; x++) {
    const d = Math.hypot(x / 16, y / 10);
    if (d < 1) img.blend(ccx + x, ccy + y, R(th.road, 0.34), 0.55 * (1 - d * d));
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3, sx = Math.round(ccx + Math.cos(a) * 13), sy = Math.round(ccy + Math.sin(a) * 6.5);
    for (let dy = 0; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) img.set(sx + dx, sy + dy, R(th.rock, dy === 0 ? 0.78 : dy === 1 ? 0.5 : 0.2));
    img.set(sx - 1, sy, R(th.rock, 0.95));
  }
  for (const [sx, sy] of spawns) {
    const px = sx * T + T / 2, py = sy * T + T / 2;
    for (let y = -9; y <= 9; y++) for (let x = -14; x <= 14; x++) {
      const d = Math.hypot(x / 14, y / 9);
      if (d < 1) img.blend(px + x, py + y, hex("#0a0614"), 0.62 * (1 - d * d));
    }
  }
  mkdirp(OUT_MAPS);
  img.save(join(OUT_MAPS, m.id + ".png"));

  // paths in pixels: tile centres, the first one nudged in from the map edge
  const pixPaths = paths.map((p) => p.map(([x, y], i) => [x * T + T / 2, y * T + T / 2 + (i === 0 ? 0 : 0)]));
  return {
    id: m.id, name: m.name, theme: m.theme, blurb: m.blurb, cols: COLS, rows: ROWS, tile: T,
    paths: pixPaths, spawns: spawns.map(([x, y]) => [x, y]), camp: camp,
    buildable, props: props.map((p) => ({ t: p.t, x: p.x * T + T / 2, y: (p.y + 1) * T - 2 })),
    grid: type.map((r) => r.map((c) => (c === "." ? 0 : c === "path" ? 1 : c === "water" ? 3 : 2))),
  };
}

import { mkdirSync } from "node:fs";
const mkdirp = (d) => mkdirSync(d, { recursive: true });

// ── props ────────────────────────────────────────────────────────────────────
function pine(th, v, snow) {
  const g = canvas(30, 48, 15, 46), s = v * 31 + 5, leaf = v ? th.leaf2 : th.leaf;
  shadow(g, 0, 0, 9, 3, 0.35);
  const K = layer(g);
  box(K, -2, -9, 1, -1, th.trunk, { t: 0.46, bevel: 0.16 });
  K.outline(ink());
  merge(g, K);
  const L = layer(g);
  for (const [by, h, hw] of [[-7, 13, 12], [-16, 12, 10], [-25, 11, 7]]) {
    L.shade(-hw, by - h, hw, by, (x, y) => {
      const vv = (by - y) / h, w = hw * (0.2 + 0.8 * vv), nx = x / w;
      if (Math.abs(nx) > 1) return 0;
      if (vv < 0.1 && ((x + 60) % 4) < 2) return 0;
      let t = 0.5 - nx * 0.26 + vv * 0.12 + (hash2(x, y, s) - 0.5) * 0.12;
      if (vv < 0.16) t -= 0.14;
      if (snow && vv > 0.42 && nx < 0.5 && hash2(x, y, s + 1) > 0.25) return R(["#5a6a8c", "#8a9cc0", "#c0d0e8", "#f0f6ff"], 0.45 + vv * 0.5 - nx * 0.3);
      return R(leaf, t);
    });
  }
  L.outline(ink());
  merge(g, L);
  return g;
}

function roundTree(th, v, snow) {
  const g = canvas(34, 44, 17, 42), s = v * 17 + 9, leaf = v ? th.leaf2 : th.leaf;
  shadow(g, 0, 0, 10, 3.2, 0.35);
  const K = layer(g);
  box(K, -2, -14, 1, -1, th.trunk, { t: 0.46, bevel: 0.16 });
  K.line(-2, -8, -5, -12, R(th.trunk, 0.4)); K.line(1, -9, 4, -13, R(th.trunk, 0.36));
  K.outline(ink());
  merge(g, K);
  const balls = [[0, -24, 10], [-8, -20, 7], [8, -20, 7], [-4, -30, 7], [5, -29, 6]];
  const L = layer(g);
  L.shade(-16, -38, 16, -12, (x, y) => {
    let d = 9;
    for (const [bx, by, br] of balls) d = Math.min(d, Math.hypot(x - bx, y - by) / br);
    if (d > 1) return 0;
    let t = 0.5 - x * 0.022 - (y + 24) * 0.026 + (hash2(x, y, s) - 0.5) * 0.14;
    if (d > 0.8) t -= 0.12;
    if (snow && t > 0.5 && hash2(x, y, s + 2) > 0.35) return R(["#5a6a8c", "#8a9cc0", "#c0d0e8", "#f0f6ff"], 0.5 + t * 0.4);
    return R(leaf, t);
  });
  L.outline(ink());
  merge(g, L);
  return g;
}

function rock(th, big) {
  const w = big ? 22 : 14, h = big ? 16 : 11, g = canvas(w + 4, h + 4, (w + 4) / 2, h + 2), s = big ? 3 : 8;
  shadow(g, 0, 0, w / 2, 2.6, 0.35);
  const L = layer(g);
  L.shade(-w / 2, -h + 2, w / 2, 0, (x, y) => {
    const nx = x / (w / 2), ny = (y + h / 2) / (h / 2), d = nx * nx + ny * ny * 1.15;
    if (d > 1 - (hash2(x >> 1, y >> 1, s) - 0.5) * 0.3) return 0;
    if (y > -1) return 0;
    let t = 0.5 - nx * 0.2 - ny * 0.24;
    if (Math.abs(nx + 0.25) < 0.3 && ny < -0.1) t += 0.2;
    return R(th.rock, t + (hash2(x, y, s + 1) - 0.5) * 0.08);
  });
  L.outline(ink());
  merge(g, L);
  return g;
}

function bush(th) {
  const g = canvas(22, 16, 11, 14);
  shadow(g, 0, 0, 8, 2.4, 0.32);
  const L = layer(g), balls = [[0, -5, 5], [-5, -4, 4], [5, -4, 4], [0, -8, 4]];
  L.shade(-10, -13, 10, 0, (x, y) => {
    let d = 9;
    for (const [bx, by, br] of balls) d = Math.min(d, Math.hypot(x - bx, y - by) / br);
    if (d > 1 || y > -1) return 0;
    return R(th.leaf2, 0.5 - x * 0.03 - (y + 6) * 0.04 + (hash2(x, y, 4) - 0.5) * 0.14);
  });
  L.outline(ink());
  merge(g, L);
  return g;
}

function mushroom(th) {
  const g = canvas(14, 16, 7, 14);
  shadow(g, 0, 0, 5, 2, 0.3);
  const L = layer(g), glow = ["#1a1030", "#3a1a5a", "#6a2c9a", "#9a48ec", "#c684ff", "#ecc8ff", "#ffffff"];
  box(L, -1, -6, 1, -1, ["#2a2430", "#5a4e5e", "#9a8e98", "#d8ccd0", "#f6eeee"], { t: 0.6, bevel: 0.14 });
  L.shade(-5, -11, 5, -5, (x, y) => {
    const nx = x / 5, ny = (y + 5) / 5.5;
    if (nx * nx + ny * ny > 1 || y > -5.5) return 0;
    let t = 0.55 - nx * 0.2 - ny * 0.2;
    if (hash2(x, y, 6) > 0.82) t = 1;
    return R(glow, t);
  });
  L.outline(ink());
  merge(g, L);
  return g;
}

function tent(th) {
  const g = canvas(38, 32, 19, 30), cloth = ["#1c1610", "#33281c", "#4f3f2c", "#6e5a40", "#927a58", "#b89f78", "#dcc8a2"];
  shadow(g, 0, 0, 16, 3.5, 0.36);
  const L = layer(g);
  L.shade(-15, -20, 15, -1, (x, y) => {
    const v = (y + 20) / 19, hw = 15 * v, nx = x / Math.max(0.5, hw);
    if (Math.abs(nx) > 1 || v < 0 || v > 1) return 0;
    if (Math.abs(nx) < 0.2 && v > 0.42) return R(cloth, 0.04 + (v < 0.6 ? 0.06 : 0));   // the dark doorway
    let t = 0.52 - nx * 0.22 - v * 0.06;
    if (Math.abs(nx) > 0.86) t += 0.14;
    return R(cloth, t);
  });
  L.line(0, -22, 0, -20, R(th.trunk, 0.6));
  L.line(0, -22, 5, -19, R(th.trunk, 0.5));
  L.outline(ink());
  merge(g, L);
  return g;
}

const propSheets = {};
for (const [name, th] of Object.entries(THEMES)) {
  const defs = {
    tree_a: () => roundTree(th, 0, th.snow), tree_b: () => pine(th, 0, th.snow), tree_c: () => roundTree(th, 1, th.snow), tree_d: () => pine(th, 1, th.snow),
    rock_a: () => rock(th, true), rock_b: () => rock(th, false), bush: () => bush(th), mushroom: () => mushroom(th), tent: () => tent(th),
  };
  for (const [k, fn] of Object.entries(defs)) {
    const g = fn(), s = new Sheet(`${name}_${k}`, g.w, g.h, [-g.x0, -g.y0]);
    const glow = k === "mushroom" ? (p) => p.glow(0, -8, 12, hex("#9a48ec"), 0.45) : null;
    s.add(frame(g, g.w, g.h, -g.x0, -g.y0, glow));
    s.save(OUT_PROPS);
    propSheets[`${name}_${k}`] = s;
  }
}
const show = [];
for (const k of ["forest_tree_a", "forest_tree_b", "forest_tree_c", "forest_tree_d", "forest_rock_a", "forest_rock_b", "forest_bush", "forest_mushroom", "forest_tent",
  "frost_tree_a", "frost_tree_b", "frost_tree_c", "frost_tree_d", "frost_rock_a", "frost_bush", "frost_mushroom", "frost_tent",
  "swamp_tree_a", "swamp_tree_b", "swamp_tree_c", "swamp_tree_d", "swamp_rock_a", "swamp_bush", "swamp_mushroom", "swamp_tent"]) show.push(propSheets[k]);
preview(show, join(ROOT, "build", "props_preview.png"), { K: 4 });

const gen = { tile: T, cols: COLS, rows: ROWS, maps: SRC.maps.map(buildMap) };
writeFileSync(join(ROOT, "data", "maps.gen.json"), JSON.stringify(gen));
console.log("maps:", gen.maps.map((m) => `${m.id} ${m.buildable.length} buildable, path ${m.paths[0].length} tiles`).join(" | "));

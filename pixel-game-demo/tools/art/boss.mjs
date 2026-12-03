// The boss: 蚀火之王, a hooded wraith with a crown of dark flame and an ember where its heart was.
// Two palettes: shadow (wave 10) and blood (wave 20). 4-frame idle, 6 fps.
import { join } from "node:path";
import { PAL, R, Sheet, ROOT, canvas, frame, merge, layer, orb, flame, ink, shadow, preview, hex, mix, TAU } from "./lib.mjs";

const OUT = join(ROOT, "assets", "sprites", "enemies");
const W = 60, H = 68, AX = 30, AY = 64;

const TONES = {
  shadow: {
    cloak: ["#050308", "#0c0914", "#150f24", "#201636", "#2e1f4c", "#402b66", "#5a3c88", "#7c56b0"],
    trim: ["#0c0e14", "#1c2230", "#2e3648", "#4a5468", "#6e7a90", "#9aa6ba", "#d0d8e6"],
    crown: [hex("#1c1230"), hex("#2c1a4a"), hex("#432468"), hex("#5e3290"), hex("#8048b8"), hex("#c8a0f0"), hex("#ffffff")],
    eye: hex("#ff8a2a"), eyeHi: hex("#fff3a6"),
  },
  blood: {
    cloak: ["#080306", "#14070c", "#220c14", "#34121c", "#4a1a26", "#662432", "#88323e", "#b04c50"],
    trim: ["#140c06", "#2e1a0c", "#4a2c14", "#86520c", "#c48412", "#f0b424", "#ffe066"],
    crown: [hex("#3a0a14"), hex("#6a101c"), hex("#a01824"), hex("#d42a30"), hex("#ff5a50"), hex("#ffb07a"), hex("#ffffff")],
    eye: hex("#ffd23c"), eyeHi: hex("#ffffff"),
  },
};
const EMBER = [hex("#8a1f17"), hex("#c9281f"), hex("#f2561d"), hex("#ff8a2a"), hex("#ffc23d"), hex("#fff3a6"), hex("#ffffff")];
const BONE = ["#1a1814", "#3a352c", "#5e5648", "#8a806c", "#b8ad96", "#e4dcc8", "#fffaf0"];

function boss(tone, f) {
  const C = TONES[tone], g = canvas(W, H, AX, AY), bob = [0, -1, 0, 1][f], sway = [0, 1, 0, -1][f];
  shadow(g, 0, 0, 20, 4.5, 0.42);
  // crown of dark flame, behind the hood
  const F = layer(g);
  for (const [x, h, w] of [[-6, 9, 4], [0, 13, 5], [6, 9, 4]]) flame(F, x, -50 + bob, h + (f % 2 ? 1 : 0) + (x === 0 ? 0 : (f === 1 ? 1 : 0)), w, sway * 0.5, C.crown);
  F.outline(ink());
  merge(g, F);
  // cloak
  const L = layer(g), top = -44 + bob;
  L.shade(-22, top, 22, -1, (x, y) => {
    const v = (y - top) / (40 - bob), hw = 7 + 15 * Math.pow(Math.max(0, v), 0.75), nx = x / hw;
    if (Math.abs(nx) > 1) return 0;
    if (v > 0.9 && ((x + 60 + sway) % 6) < 3) return 0;                 // tattered hem
    let t = 0.34 - nx * 0.2 - v * 0.06;
    if ((x + 80) % 7 === 0 && v > 0.15) t -= 0.1;                        // folds
    if (Math.abs(nx) > 0.86) t -= 0.1;
    return R(C.cloak, t);
  });
  L.outline(ink());
  merge(g, L);
  // pauldrons
  const P = layer(g);
  for (const sx of [-1, 1]) {
    P.shade(sx * 14 - 7, top - 5, sx * 14 + 7, top + 5, (x, y) => {
      const nx = (x - sx * 14) / 7, ny = (y - top) / 4.6, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let t = 0.5 - nx * sx * 0.2 - ny * 0.24;
      if (d > 0.7) t += 0.12;
      return R(C.trim, t);
    });
    P.line(sx * 11, top + 1, sx * 17, top - 1, R(EMBER, 3));
  }
  P.outline(ink());
  merge(g, P);
  // hood
  const Hd = layer(g);
  Hd.shade(-10, top - 16, 10, top + 4, (x, y) => {
    const v = (y - (top - 16)) / 20, hw = 9 * Math.pow(Math.max(0, v), 0.55), nx = x / Math.max(0.5, hw);
    if (Math.abs(nx) > 1) return 0;
    let t = 0.42 - nx * 0.22;
    if (v > 0.5 && Math.abs(nx) < 0.62 && ((y - top + 16) / 20) < 0.92) return R(C.cloak, 0.02);    // the void inside the hood
    return R(C.cloak, t);
  });
  Hd.outline(ink());
  merge(g, Hd);
  // eyes
  const E = layer(g);
  for (const sx of [-1, 1]) { E.set(sx * 3 - (sx < 0 ? 1 : 0), top - 4, C.eyeHi); E.set(sx * 3 + (sx < 0 ? 0 : 1), top - 4, C.eye); E.set(sx * 3 - (sx < 0 ? 1 : 0), top - 3, C.eye); }
  merge(g, E);
  // ember heart with cracks
  const K = layer(g);
  for (const [dx, dy, n] of [[-3, -2, 5], [3, 1, 6], [1, -3, 4], [-2, 3, 5]]) K.line(0, top + 18, dx * n, top + 18 + dy * n, R(EMBER, 2 + (n % 2)));
  orb(K, 0, top + 18, 4.2, EMBER.slice(1), { t: 0.6 });
  K.outline(ink());
  merge(g, K);
  // claws
  const Cl = layer(g);
  for (const sx of [-1, 1]) {
    const hx = sx * 19, hy = top + 20 + (sx > 0 ? sway : -sway);
    for (let i = -1; i <= 1; i++) Cl.line(hx, hy, hx + sx * 3 + i, hy + 5 + Math.abs(i), R(BONE, 4 - Math.abs(i)));
    Cl.set(hx, hy, R(BONE, 3));
  }
  Cl.outline(ink());
  merge(g, Cl);
  const glow = (p) => {
    p.glow(0, top + 18, 15, EMBER[3], 0.5);
    p.glow(0, top + 18, 6, EMBER[5], 0.6);
    p.glow(-3, top - 4, 5, C.eye, 0.8); p.glow(3, top - 4, 5, C.eye, 0.8);
    p.glow(0, top - 20, 14, C.crown[4], 0.3);
  };
  return { g, glow };
}

const rows = [];
for (const tone of Object.keys(TONES)) {
  const s = new Sheet("boss_" + tone, W, H, [AX, AY]);
  s.fps = 6;
  for (let f = 0; f < 4; f++) { const { g, glow } = boss(tone, f); s.add(frame(g, W, H, AX, AY, glow)); }
  s.save(OUT);
  rows.push(s);
}
preview(rows, join(ROOT, "build", "boss_preview.png"), { K: 4 });
console.log("boss written");

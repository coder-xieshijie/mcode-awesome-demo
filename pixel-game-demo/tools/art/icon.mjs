import { join } from "node:path";
import { readFileSync, writeFileSync } from "node:fs";
import { ROOT, hex } from "./lib.mjs";
const OUT = join(ROOT, "assets", "sprites", "ui");
const atlas = JSON.parse(readFileSync(join(OUT, "ui.json"), "utf8"));
const { encodePNG } = await import((await import("node:url")).pathToFileURL(join((await import("./lib.mjs")).findPixelfx(), "tools", "lib", "png.mjs")).href);
// a 64x64 icon: night rounded square with the flame icon at 5x
const N = 64, img = new Uint8ClampedArray(N * N * 4);
const rows = ["....K....", "...K4K...", "..K45K...", ".K4564K..", ".K4665K..", "K456654K.", "K35653K..", ".K3553K..", "..KKKK..."];
const pal = { K: hex("#0a0b12"), 1: hex("#8a1f17"), 2: hex("#c9281f"), 3: hex("#f2561d"), 4: hex("#ff8a2a"), 5: hex("#ffc23d"), 6: hex("#fff3a6") };
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const i = (y * N + x) * 4, d = Math.min(x, y, N - 1 - x, N - 1 - y);
  const c = d < 2 ? hex("#0a0b12") : d < 4 ? hex("#3d4870") : hex("#161b2c");
  img[i] = c & 255; img[i + 1] = (c >>> 8) & 255; img[i + 2] = (c >>> 16) & 255; img[i + 3] = 255;
}
for (let y = 0; y < 9 * 5; y++) for (let x = 0; x < 9 * 5; x++) {
  const ch = rows[Math.floor(y / 5)][Math.floor(x / 5)];
  if (ch === ".") continue;
  const c = pal[ch], i = ((y + 9) * N + x + 9) * 4;
  img[i] = c & 255; img[i + 1] = (c >>> 8) & 255; img[i + 2] = (c >>> 16) & 255;
}
writeFileSync(join(OUT, "icon.png"), encodePNG(N, N, img));
console.log("icon written");

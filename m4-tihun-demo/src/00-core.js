/* 全片共用的常量、随机数、颜色、曲线与小工具。 */
'use strict';

const W = 1280, H = 720, FPS = 30;
const N_SCENES = 20, SCENE_DUR = 3.0, TOTAL = N_SCENES * SCENE_DUR;
const TRANS = 0.8;        // 一道画框扫过屏幕的时长（秒）
const BAR_LEAD = 0.475;   // 画框比场景起点早多久入画：它在场景起点那一刻正好越过鹈鹕
const V = 250;            // 世界向左滚动的速度（像素/秒）
const WW = 2260;          // 每幅世界层的宽度
const GY = 600;           // 地面线
const PX = 520;           // 鹈鹕两轮中点在屏幕上的 x
const BAR_W = 46;         // 画框立柱的宽度
const SCENES = [];        // 二十幅画，按顺序由各场景文件登记
const TAU = Math.PI * 2;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ---------- 随机数：自带种子，不依赖 p5 的全局状态 ---------- */
function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rr = (R, a, b) => a + (b - a) * R();
const pick = (R, arr) => arr[Math.floor(R() * arr.length) % arr.length];

function hash2(x, y, s = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y = 0, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash2(xi, yi, s), hash2(xi + 1, yi, s), u), lerp(hash2(xi, yi + 1, s), hash2(xi + 1, yi + 1, s), u), v);
}
function fbm(x, y = 0, s = 0, oct = 4) {
  let a = 0.5, f = 1, sum = 0, n = 0;
  for (let i = 0; i < oct; i++) { sum += a * vnoise(x * f, y * f, s + i * 17); n += a; a *= 0.5; f *= 2; }
  return sum / n;
}

/* ---------- 颜色：内部用 [r,g,b]，输出 CSS 字符串 ---------- */
function rgb(c) { return typeof c === 'string' ? hexRgb(c) : c; }
function hexRgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function css(c, a = 1) {
  c = rgb(c);
  return a >= 1 ? 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'
    : 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + clamp(a).toFixed(3) + ')';
}
function mixc(a, b, t) { a = rgb(a); b = rgb(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function shade(c, k) { return k >= 0 ? mixc(c, [255, 255, 255], k) : mixc(c, [0, 0, 0], -k); }
function jitter(c, R, amt = 0.08) { return shade(c, (R() - 0.5) * 2 * amt); }
function tintc(c, k, R, amt = 0.06) { return mixc(c, k, (R() - 0.5) * 2 * amt); }

/* ---------- 曲线 ---------- */
// Catmull-Rom 样条：把控制点加密成折线
function catmull(pts, closed = false, seg = 8) {
  const n = pts.length, out = [];
  const get = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    for (let k = 0; k < seg; k++) {
      const t = k / seg, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  if (!closed) out.push(pts[n - 1].slice(0, 2));
  return out;
}
function ellipsePts(cx, cy, rx, ry, rot = 0, n = 40) {
  const out = [], c = Math.cos(rot), s = Math.sin(rot);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, x = rx * Math.cos(a), y = ry * Math.sin(a);
    out.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return out;
}
// 把一条中心线加粗成闭合轮廓，宽度从 w0 渐变到 w1
function thick(pts, w0, w1 = w0) {
  const n = pts.length, L = [], Rt = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = lerp(w0, w1, n > 1 ? i / (n - 1) : 0) / 2;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
    Rt.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  return L.concat(Rt.reverse());
}
const pathLen = pts => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };
// 两段骨骼的 IK：返回关节位置（bend=1 向前弯，-1 向后弯）
function ik2(a, c, l1, l2, bend = 1) {
  const dx = c[0] - a[0], dy = c[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  return [a[0] + ux * x + uy * h * bend, a[1] + uy * x - ux * h * bend];
}

/* ---------- p5 原生绘制 ---------- */
function nPoly(pts, fillCss, strokeCss, sw) {
  if (fillCss) fill(fillCss); else noFill();
  if (strokeCss) { stroke(strokeCss); strokeWeight(sw || 1); } else noStroke();
  beginShape();
  for (const p of pts) vertex(p[0], p[1]);
  endShape(CLOSE);
}
function nPath(pts, strokeCss, sw, closed) {
  noFill(); stroke(strokeCss); strokeWeight(sw || 1);
  beginShape();
  for (const p of pts) vertex(p[0], p[1]);
  endShape(closed ? CLOSE : undefined);
}
function nDisc(x, y, r, fillCss) { noStroke(); fill(fillCss); circle(x, y, 2 * r); }
function nRing(x, y, r, strokeCss, sw) { noFill(); stroke(strokeCss); strokeWeight(sw || 1); circle(x, y, 2 * r); }
// 竖向渐变：stops = [[位置0..1, 颜色], ...]
function vgrad(x, y, w, h, stops) {
  noStroke();
  const n = Math.max(2, Math.round(h));
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
    const a = stops[k], b = stops[k + 1];
    fill(css(mixc(a[1], b[1], clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])))));
    rect(x, y + i * h / n, w, h / n + 1);
  }
}

/* ---------- p5.brush 封装 ---------- */
function bReset() {
  brush.noStroke(); brush.noFill(); brush.noWash(); brush.noHatch(); brush.noMass(); brush.noField(); brush.noClip();
}
// 笔触：pts 可带第三项压力
function bStroke(pts, name, color, w, curv = 0, closed = false) {
  brush.noFill(); brush.noHatch();
  brush.set(name, css(color), w);
  brush.spline(closed ? pts.concat([pts[0]]) : pts, curv);
}
// 水彩填充
function bFill(pts, color, op = 255, o = {}) {
  brush.noStroke(); brush.noHatch();
  brush.fillBleed(o.bleed ?? 0.04, o.dir || 'out', o.angle ?? null, o.soft ?? 0.25);
  brush.fillTexture(o.tex ?? 0.3, o.border ?? 0.4, o.scatter ?? true, o.split ?? 0.15);
  brush.fill(css(color), op);
  brush.polygon(pts);
  brush.noFill();
}
// 平涂
function bWash(pts, color, op = 255) {
  brush.noStroke(); brush.noHatch();
  brush.wash(css(color), op);
  brush.polygon(pts);
  brush.noWash();
}
// 排线
function bHatch(pts, dist, angle, o) {
  brush.noStroke(); brush.noFill();
  brush.hatch(dist, angle, o);
  brush.polygon(pts);
  brush.noHatch();
}
const rectPts = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const circlePts = (x, y, r, n = 36) => ellipsePts(x, y, r, r, 0, n);

/* ---------- 文字贴图：Canvas 2D 画字，再当纹理贴进 WebGL 场景 ---------- */
function Sprite(w, h) {
  this.w = w; this.h = h;
  this.img = createImage(w, h);
  this.c = this.img.drawingContext;
}
Sprite.prototype.clear = function () { this.c.clearRect(0, 0, this.w, this.h); };
Sprite.prototype.commit = function () { this.img.setModified(true); };
Sprite.prototype.draw = function (x, y, a = 1) {
  if (a <= 0.003) return;
  push(); tint(255, 255 * clamp(a)); image(this.img, x, y); pop();
};
const FONT_SANS = '"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
const FONT_SERIF = '"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif';
const FONT_MONO = 'Menlo,Consolas,"DejaVu Sans Mono",monospace';

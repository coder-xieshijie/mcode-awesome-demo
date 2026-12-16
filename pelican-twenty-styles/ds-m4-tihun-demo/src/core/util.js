/* ---------- 基础工具：随机、噪声、颜色、笔触、纹理 ---------- */
const W = 1920, H = 1080;
const TAU = Math.PI * 2;

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const easeInOut = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const frac = (x) => x - Math.floor(x);

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* 值噪声：给山脊、纸张、颗粒用 */
function hash2(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2246822519);
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
function vnoise(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = smooth(xf), v = smooth(yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s);
  const c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
function fbm(x, y, oct = 4, s = 0) {
  let v = 0, amp = .5, f = 1;
  for (let i = 0; i < oct; i++) { v += amp * vnoise(x * f, y * f, s + i * 17); f *= 2; amp *= .5; }
  return v;
}
function noise1(x, s = 0) { return vnoise(x, 0.5, s); }

/* 颜色 */
function rgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgba(hex, a = 1) { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; }
function mix(h1, h2, t) {
  const a = rgb(h1), b = rgb(h2);
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}
function shade(hex, t) { return t >= 0 ? mix(hex, '#ffffff', t) : mix(hex, '#000000', -t); }

/* 几何 */
function bez(p0, p1, p2, p3, n = 24) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
  return out;
}
const closed = (pts) => pts.concat([pts[0]]);

function poly(ctx, pts, close = true) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
}
function blobPath(rng, cx, cy, rx, ry, n = 22, amp = .12) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU;
    const k = 1 + (rng() - .5) * amp * 2;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return pts;
}
function catmull(pts, seg = 10) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < seg; j++) {
      const t = j / seg, t2 = t * t, t3 = t2 * t;
      out.push([
        .5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/* 变宽的墨线：把折线画成有粗细起伏的带子，接近手绘压感 */
function inkStroke(ctx, pts, o = {}) {
  const w0 = o.w0 ?? 3, w1 = o.w1 ?? w0, color = o.color ?? '#111', alpha = o.alpha ?? 1;
  const jit = o.jitter ?? 0, seed = o.seed ?? 1, taper = o.taper ?? .5;
  const n = pts.length;
  if (n < 2) return;
  const rng = mulberry32(seed);
  const left = [], right = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i], prev = pts[Math.max(0, i - 1)], next = pts[Math.min(n - 1, i + 1)];
    let dx = next[0] - prev[0], dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const u = i / (n - 1);
    let w = lerp(w0, w1, u);
    if (taper > 0) w *= 1 - taper * Math.pow(Math.abs(u - .5) * 2, 3);
    w *= .7 + .6 * noise1(i * .35 + seed, seed);
    const j = (rng() - .5) * jit;
    const nx = -dy, ny = dx;
    left.push([p[0] + nx * (w / 2 + j) + dx * j, p[1] + ny * (w / 2 + j) + dy * j]);
    right.push([p[0] - nx * (w / 2 + j) - dx * j, p[1] - ny * (w / 2 + j) - dy * j]);
  }
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(left[i][0], left[i][1]);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* 沿中心线生成一条渐变宽的带子（脖子、腿、羽毛条） */
function ribbon(pts, w0, w1, opts = {}) {
  const n = pts.length, left = [], right = [];
  const bulge = opts.bulge ?? 0;
  for (let i = 0; i < n; i++) {
    const p = pts[i], prev = pts[Math.max(0, i - 1)], next = pts[Math.min(n - 1, i + 1)];
    let dx = next[0] - prev[0], dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const u = i / (n - 1);
    let w = lerp(w0, w1, u) * (1 + Math.sin(u * Math.PI) * bulge);
    left.push([p[0] - dy * w / 2, p[1] + dx * w / 2]);
    right.push([p[0] + dy * w / 2, p[1] - dx * w / 2]);
  }
  return left.concat(right.reverse());
}

/* 纸/布/石底：底色 + 低频斑 + 纤维颗粒 */
function paper(ctx, w, h, base, o = {}) {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  const seed = o.seed ?? 7, tint = o.tint ?? '#000000', amt = o.amt ?? .09, sc = o.scale ?? 160;
  for (let i = 0; i < (o.blotches ?? 90); i++) {
    const x = hash2(i, 1, seed) * w, y = hash2(i, 2, seed) * h;
    const r = (10 + hash2(i, 3, seed) * 90) * (w / 1920);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(tint, amt * (.4 + hash2(i, 4, seed))));
    g.addColorStop(1, rgba(tint, 0));
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // 细颗粒
  const g = noiseTile(seed, o.grain ?? .05, o.grainColor ?? tint);
  const pat = ctx.createPattern(g, 'repeat');
  ctx.save();
  ctx.globalCompositeOperation = o.blend ?? 'multiply';
  ctx.globalAlpha = o.grainAlpha ?? 1;
  ctx.fillStyle = pat; ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
const _tiles = new Map();
function noiseTile(seed, amt, color) {
  const key = seed + '|' + amt + '|' + color;
  if (_tiles.has(key)) return _tiles.get(key);
  const s = 256, c = document.createElement('canvas'); c.width = c.height = s;
  const x = c.getContext('2d'); const img = x.createImageData(s, s);
  const [r, g, b] = rgb(color);
  for (let i = 0; i < s * s; i++) {
    const v = Math.random();
    const a = Math.abs(v - .5) * 2 * amt * 255;
    img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b;
    img.data[i * 4 + 3] = a;
  }
  x.putImageData(img, 0, 0);
  _tiles.set(key, c);
  return c;
}
function grain(ctx, w, h, amt = .06, color = '#000', alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = ctx.createPattern(noiseTile(11, amt, color), 'repeat');
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
function vignette(ctx, w, h, amt = .35) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .25, w / 2, h / 2, Math.max(w, h) * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${amt})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

/* 文字 */
const FONT = {
  serif: '"Songti SC","STSong","Noto Serif CJK SC",Georgia,serif',
  sans: '"PingFang SC","Hiragino Sans GB","Helvetica Neue",Arial,sans-serif',
  latin: '"Baskerville","Hoefler Text","Times New Roman",serif',
  mono: '"SF Mono","Menlo","DejaVu Sans Mono","Courier New",monospace',
  display: '"Didot","Bodoni 72","Playfair Display",serif',
};
function label(ctx, txt, x, y, o = {}) {
  ctx.save();
  ctx.font = `${o.weight ?? 400} ${o.size ?? 24}px ${o.font ?? FONT.sans}`;
  ctx.fillStyle = o.color ?? '#111';
  ctx.textAlign = o.align ?? 'left';
  ctx.textBaseline = o.baseline ?? 'alphabetic';
  if (o.letterSpacing != null && 'letterSpacing' in ctx) ctx.letterSpacing = o.letterSpacing + 'px';
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  ctx.fillText(txt, x, y);
  ctx.restore();
}
function measure(ctx, txt, o = {}) {
  ctx.save();
  ctx.font = `${o.weight ?? 400} ${o.size ?? 24}px ${o.font ?? FONT.sans}`;
  if (o.letterSpacing != null && 'letterSpacing' in ctx) ctx.letterSpacing = o.letterSpacing + 'px';
  const m = ctx.measureText(txt).width;
  ctx.restore();
  return m;
}

/* 裁剪后用笔触纹理铺形状 */
function fillFrom(ctx, src, pathFn, o = {}) {
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (o.blend) ctx.globalCompositeOperation = o.blend;
  pathFn();
  ctx.clip();
  if (o.offset) ctx.translate(o.offset[0] || 0, o.offset[1] || 0);
  ctx.drawImage(src, 0, 0);
  ctx.restore();
}

/* 半色调网点 */
function halftone(ctx, x, y, w, h, o = {}) {
  const step = o.step ?? 10, ang = (o.angle ?? 45) * Math.PI / 180;
  const c = Math.cos(ang), s = Math.sin(ang);
  ctx.save();
  ctx.fillStyle = o.color ?? '#000';
  for (let j = -h; j < h; j += step) {
    for (let i = -w; i < w; i += step) {
      const px = x + w / 2 + i * c - j * s, py = y + h / 2 + i * s + j * c;
      if (px < x - step || px > x + w + step || py < y - step || py > y + h + step) continue;
      const f = o.density ? o.density(px, py) : 1;
      const r = step * .36 * f;
      if (r > .3) { ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); }
    }
  }
  ctx.restore();
}

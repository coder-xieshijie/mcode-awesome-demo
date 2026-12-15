/* ============================================================
   00 · constants, math, path helpers, film overlay
   ============================================================ */
const W = 1920, H = 1080, DUR = 18.0, FPS = 24;
const TAU = Math.PI * 2;
const INK = '#1a120c';
const D2R = Math.PI / 180;

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const sstep = (t, a, b) => { const x = seg(t, a, b); return x * x * (3 - 2 * x); };
const easeIn2 = x => x * x;
const easeOut2 = x => 1 - (1 - x) * (1 - x);
const easeIn3 = x => x * x * x;
const easeOut3 = x => 1 - Math.pow(1 - x, 3);
const easeInOut3 = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut5 = x => 1 - Math.pow(1 - x, 5);
const easeInOut2 = x => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const easeOutBack = (x, c1 = 1.70158) => { const c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const easeOutElastic = x => (x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (TAU / 3)) + 1);
const q12 = t => Math.floor(t * 12 + 1e-6) / 12;      // anime "on twos" for character poses
const fract = x => x - Math.floor(x);
const pulse = (t, a, b, edge = 0.15) => sstep(t, a, a + edge) * (1 - sstep(t, b - edge, b));
const hash = n => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453123);
const hash2 = (x, y) => fract(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453);

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- colour helpers ---------- */
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgba(hex, a = 1) {
  const [r, g, b] = hexToRgb(hex);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
}
function mixHex(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  const c = A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))));
  return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
}

/* ---------- path tracing ---------- */
function trace(ctx, pts, closed = true, smooth = true, tension = 1) {
  ctx.beginPath();
  const n = pts.length;
  if (n < 2) return;
  if (!smooth || n < 3) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (closed) ctx.closePath();
    return;
  }
  ctx.moveTo(pts[0][0], pts[0][1]);
  const k = tension / 6;
  if (closed) {
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      ctx.bezierCurveTo(
        p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k,
        p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k,
        p2[0], p2[1]);
    }
    ctx.closePath();
  } else {
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, n - 1)];
      ctx.bezierCurveTo(
        p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k,
        p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k,
        p2[0], p2[1]);
    }
  }
}

function pathOf(pts, closed = true, smooth = true, tension = 1) {
  const p = new Path2D();
  const n = pts.length;
  if (n < 2) return p;
  if (!smooth || n < 3) {
    p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) p.lineTo(pts[i][0], pts[i][1]);
    if (closed) p.closePath();
    return p;
  }
  const k = tension / 6;
  p.moveTo(pts[0][0], pts[0][1]);
  if (closed) {
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      p.bezierCurveTo(
        p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k,
        p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k,
        p2[0], p2[1]);
    }
    p.closePath();
  } else {
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, n - 1)];
      p.bezierCurveTo(
        p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k,
        p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k,
        p2[0], p2[1]);
    }
  }
  return p;
}

function fillPts(ctx, pts, fill, opt = {}) {
  const { stroke = null, lw = 7, smooth = true, closed = true, tension = 1 } = opt;
  trace(ctx, pts, closed, smooth, tension);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) {
    ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
  }
}

function strokePts(ctx, pts, color, lw = 5, opt = {}) {
  const { smooth = true, closed = false, tension = 1, alpha = 1, cap = 'round', join = 'round' } = opt;
  ctx.save();
  if (alpha !== 1) ctx.globalAlpha *= alpha;
  trace(ctx, pts, closed, smooth, tension);
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = cap; ctx.lineJoin = join; ctx.stroke();
  ctx.restore();
}

/* filled shape with hard cel shading; shades = [{pts, fill, closed?, smooth?}] */
function cel(ctx, pts, fill, shades = [], opt = {}) {
  const { stroke = INK, lw = 7, smooth = true, closed = true, tension = 1 } = opt;
  ctx.save();
  trace(ctx, pts, closed, smooth, tension);
  ctx.fillStyle = fill; ctx.fill();
  if (shades && shades.length) {
    ctx.save();
    trace(ctx, pts, closed, smooth, tension);
    ctx.clip();
    for (const sh of shades) {
      if (!sh) continue;
      trace(ctx, sh.pts, sh.closed !== false, sh.smooth !== false, sh.tension || 1);
      ctx.fillStyle = sh.fill; ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
  if (stroke) {
    trace(ctx, pts, closed, smooth, tension);
    ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
  }
}

function ellipse(ctx, x, y, rx, ry, fill, stroke = null, lw = 6, rot = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}

function withT(ctx, x, y, sx, sy, rot, fn) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  fn();
  ctx.restore();
}

function mapPts(pts, fn) { return pts.map(p => { const q = fn(p[0], p[1]); return [q[0], q[1]]; }); }
function mirrorPts(pts, cx = 0) { return pts.map(p => [2 * cx - p[0], p[1]]); }
function shiftPts(pts, dx, dy) { return pts.map(p => [p[0] + dx, p[1] + dy]); }

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/* glowing stroke, drawn twice for a hot core */
function glowStroke(ctx, pts, color, lw = 6, blur = 26, opt = {}) {
  const { alpha = 1, smooth = true, closed = false, comp = 'lighter', core = null, tension = 1 } = opt;
  ctx.save();
  ctx.globalCompositeOperation = comp;
  ctx.globalAlpha *= alpha;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.shadowColor = color; ctx.shadowBlur = blur;
  trace(ctx, pts, closed, smooth, tension);
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.stroke();
  ctx.stroke();
  ctx.shadowBlur = 0;
  if (core) { ctx.strokeStyle = core; ctx.lineWidth = Math.max(1.5, lw * 0.42); ctx.stroke(); }
  ctx.restore();
}

function glowCircle(ctx, x, y, r, color, blur = 28, lw = 5, alpha = 1, dash = null) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha *= alpha;
  ctx.shadowColor = color; ctx.shadowBlur = blur;
  ctx.strokeStyle = color; ctx.lineWidth = lw;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.stroke();
  ctx.restore();
}

/* radial flash overlay, additive */
function radialFlash(ctx, x, y, r0, r1, color, alpha = 1, comp = 'lighter') {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = comp;
  ctx.globalAlpha *= alpha;
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r1, y - r1, r1 * 2, r1 * 2);
  ctx.restore();
}

/* formatted text with optional outline */
function drawText(ctx, str, x, y, opt = {}) {
  const { font = '700 48px "PingFang SC", sans-serif', fill = '#fff', stroke = null, lw = 8,
    align = 'center', baseline = 'middle', alpha = 1, spacing = 0, shadow = null, comp = 'source-over' } = opt;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.globalCompositeOperation = comp;
  ctx.font = font; ctx.textAlign = align; ctx.textBaseline = baseline;
  if ('letterSpacing' in ctx) ctx.letterSpacing = spacing + 'px';
  if (shadow) { ctx.shadowColor = shadow.color; ctx.shadowBlur = shadow.blur; ctx.shadowOffsetX = shadow.x || 0; ctx.shadowOffsetY = shadow.y || 0; }
  if (stroke) {
    ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeText(str, x, y);
  }
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
  ctx.restore();
}

/* ============================================================
   film overlay: grain, scratches, vignette, flash frames
   ============================================================ */
const Film = {
  grain: [], vignette: null, frameSeed: 0,
  init() {
    for (let k = 0; k < 6; k++) {
      const c = document.createElement('canvas'); c.width = 480; c.height = 270;
      const x = c.getContext('2d');
      const img = x.createImageData(480, 270);
      const r = rng(900 + k * 37);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = r();
        if (v < 0.5) { img.data[i] = 0; img.data[i + 1] = 0; img.data[i + 2] = 0; img.data[i + 3] = (0.5 - v) * 2 * 150 * r(); }
        else { img.data[i] = 255; img.data[i + 1] = 246; img.data[i + 2] = 225; img.data[i + 3] = (v - 0.5) * 2 * 130 * r(); }
      }
      x.putImageData(img, 0, 0);
      this.grain.push(c);
    }
    const v = document.createElement('canvas'); v.width = W; v.height = H;
    const vx = v.getContext('2d');
    const g = vx.createRadialGradient(W / 2, H * 0.48, H * 0.32, W / 2, H / 2, H * 0.82);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.72, 'rgba(8,5,2,0.16)'); g.addColorStop(1, 'rgba(6,3,1,0.62)');
    vx.fillStyle = g; vx.fillRect(0, 0, W, H);
    this.vignette = v;
  },
  draw(ctx, t) {
    const frame = Math.round(t * FPS);
    const r = rng(5000 + frame * 13);
    // soft grain
    const g = this.grain[frame % this.grain.length];
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.38;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(g, -8, -8, W + 16, H + 16);
    ctx.restore();
    // dust specks
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const x = r() * W, y = r() * H, s = 0.8 + r() * 2.2;
      const dark = r() < 0.5;
      ctx.globalAlpha = 0.16 + r() * 0.25;
      ctx.fillStyle = dark ? '#0a0705' : '#fff3dc';
      ctx.beginPath(); ctx.ellipse(x, y, s * 1.6, s, r() * 3, 0, TAU); ctx.fill();
    }
    // occasional hairline scratch
    if (hash(frame * 3.1) > 0.72) {
      const sx = 80 + hash(frame * 1.7) * (W - 160);
      ctx.globalAlpha = 0.18 + hash(frame) * 0.12;
      ctx.strokeStyle = '#ffe9c8'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(sx, 0); ctx.quadraticCurveTo(sx + (r() - 0.5) * 8, H / 2, sx + (r() - 0.5) * 5, H); ctx.stroke();
    }
    ctx.restore();
    // vignette
    ctx.save(); ctx.drawImage(this.vignette, 0, 0); ctx.restore();
    // subtle flicker
    const fl = 0.025 * Math.sin(t * 37.0) + 0.015 * Math.sin(t * 91.0);
    ctx.save();
    ctx.globalAlpha = Math.max(0, fl);
    ctx.fillStyle = fl > 0 ? '#fff2d8' : '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
};

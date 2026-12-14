/* 画框之间 · 核心
   时间轴、数学、颜色、几何、场景注册、文字层。
   画面用 p5.js + p5.brush，配乐用 Web Audio；这个文件不画画，只准备画布之外的东西。 */
(function () {
  const T = (window.T = {
    W: 1280,
    H: 720,
    FPS: 30,
    INTRO: 1.25,        // 片头：2 拍
    SCENE: 2.5,         // 19 幅画，各 4 拍（96 BPM）
    LAST: 11.25,        // 第 20 幅（代码编辑器）：18 拍
    N: 20,
    scenes: [],
    time: 0,
    errors: [],
  });
  T.DUR = T.INTRO + (T.N - 1) * T.SCENE + T.LAST;   // 60.0

  // ---------- 数学 ----------
  T.lerp = (a, b, t) => a + (b - a) * t;
  T.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  T.mod = (a, n) => ((a % n) + n) % n;
  T.smooth = (t) => { t = T.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  T.easeOut = (t) => 1 - Math.pow(1 - T.clamp(t, 0, 1), 3);
  T.easeIn = (t) => Math.pow(T.clamp(t, 0, 1), 3);
  T.easeInOut = (t) => {
    t = T.clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  T.step = (t, a, b) => T.smooth((t - a) / Math.max(1e-6, b - a));
  T.rng = (seed) => {
    let s = (seed >>> 0) || 1;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let x = s;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  };
  T.hash = (...ns) => {
    let h = 2166136261;
    for (const n of ns) { h ^= (n | 0) + 0x9e3779b9; h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  T.noise1 = (x, seed) => {
    const i = Math.floor(x), f = x - i;
    const a = T.rng(T.hash(i, seed))(), b = T.rng(T.hash(i + 1, seed))();
    const u = f * f * (3 - 2 * f);
    return a + (b - a) * u;
  };
  T.noise2 = (x, y, seed) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const v = (i, j) => T.rng(T.hash(xi + i, yi + j, seed))();
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    return T.lerp(T.lerp(v(0, 0), v(1, 0), u), T.lerp(v(0, 1), v(1, 1), u), w);
  };
  T.pick = (arr, r) => arr[Math.floor(T.clamp(r, 0, 0.999999) * arr.length)];

  // ---------- 颜色 ----------
  T.rgb = (hex) => {
    if (Array.isArray(hex)) return hex;
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  T.rgba = (hex, a) => { const c = T.rgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
  T.mix = (a, b, t, asCss) => {
    const A = T.rgb(a), B = T.rgb(b);
    const c = [Math.round(T.lerp(A[0], B[0], t)), Math.round(T.lerp(A[1], B[1], t)), Math.round(T.lerp(A[2], B[2], t))];
    return asCss === false ? c : '#' + c.map((v) => T.clamp(v, 0, 255).toString(16).padStart(2, '0')).join('');
  };
  T.shade = (hex, k) => (k >= 0 ? T.mix(hex, '#ffffff', k) : T.mix(hex, '#000000', -k));

  // ---------- 几何 ----------
  T.poly = (pts, close) => {
    if (!pts || pts.length < 2) return;
    beginShape();
    for (let i = 0; i < pts.length; i++) vertex(pts[i][0], pts[i][1]);
    if (close !== false) endShape(CLOSE); else endShape();
  };
  T.fillPoly = (pts, color) => {
    if (!pts || pts.length < 3) return;
    fill(color); noStroke(); T.poly(pts, true);
  };
  T.strokePoly = (pts, color, w, close) => {
    if (!pts || pts.length < 2) return;
    noFill(); stroke(color); strokeWeight(w == null ? 2 : w); T.poly(pts, close !== false);
  };
  T.ellipsePts = (cx, cy, rx, ry, n, rot) => {
    n = n || 40; rot = rot || 0;
    const out = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      out.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return out;
  };
  T.circlePts = (cx, cy, r, n) => T.ellipsePts(cx, cy, r, r, n || 40, 0);
  T.arcPts = (cx, cy, rx, ry, a0, a1, n) => {
    const out = [];
    for (let i = 0; i <= (n || 24); i++) {
      const a = T.lerp(a0, a1, i / (n || 24));
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  };
  T.ribbon = (pts, widths) => {
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
      const nx = -dy, ny = dx;
      let w;
      if (Array.isArray(widths)) {
        w = widths.length === 2 ? T.lerp(widths[0], widths[1], i / Math.max(1, pts.length - 1))
          : widths[Math.min(i, widths.length - 1)];
      } else w = widths;
      L.push([p[0] + nx * w, p[1] + ny * w]);
      R.push([p[0] - nx * w, p[1] - ny * w]);
    }
    return L.concat(R.reverse());
  };
  T.pointInPoly = (x, y, pts) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  };
  T.bbox = (pts) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
  };
  T.distToSeg = (px, py, ax, ay, bx, by) => {
    let vx = bx - ax, vy = by - ay;
    let l2 = vx * vx + vy * vy;
    if (!l2) return Math.hypot(px - ax, py - ay);
    let t = T.clamp(((px - ax) * vx + (py - ay) * vy) / l2, 0, 1);
    return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
  };
  T.distToPolyline = (px, py, pts) => {
    let d = 1e9;
    for (let i = 1; i < pts.length; i++) d = Math.min(d, T.distToSeg(px, py, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]));
    return d;
  };
  T.ik = (hip, foot, l1, l2, forward) => {
    let dx = foot[0] - hip[0], dy = foot[1] - hip[1];
    let d = Math.hypot(dx, dy);
    d = T.clamp(d, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
    const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const sgn = forward === false ? 1 : -1;
    return [hip[0] + ux * a + sgn * (-uy) * h, hip[1] + uy * a + sgn * ux * h];
  };
  T.rot = (pts, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  };
  T.offset = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
  T.scaleAbout = (pts, cx, cy, k) => pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
  T.along = (pts, f) => {
    const all = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); all.push(d); total += d; }
    let want = T.clamp(f, 0, 1) * total;
    for (let i = 0; i < all.length; i++) {
      if (want <= all[i] || i === all.length - 1) {
        const a = pts[i], b = pts[i + 1], u = all[i] ? T.clamp(want / all[i], 0, 1) : 0;
        return [T.lerp(a[0], b[0], u), T.lerp(a[1], b[1], u)];
      }
      want -= all[i];
    }
    return pts[pts.length - 1];
  };
  T.dense = (pts, step) => {
    const out = [];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(1, Math.ceil(d / step));
      for (let j = 0; j < n; j++) out.push([T.lerp(a[0], b[0], j / n), T.lerp(a[1], b[1], j / n)]);
    }
    out.push(pts[pts.length - 1]);
    return out;
  };

  // ---------- 时间轴 ----------
  // 片头 1.25s；第 1–19 幅各 2.5s；第 20 幅（代码编辑器）11.25s。
  T.sceneStart = (i) => T.INTRO + T.clamp(i, 0, T.N - 1) * T.SCENE;
  T.sceneDur = (i) => (i >= T.N - 1 ? T.LAST : T.SCENE);
  T.sceneAt = (t) => {
    if (t < T.INTRO) return { i: -1, u: t, dur: T.INTRO, start: 0, intro: true };
    let i = Math.floor((t - T.INTRO) / T.SCENE);
    if (i >= T.N) i = T.N - 1;
    const start = T.sceneStart(i);
    return { i, u: t - start, dur: T.sceneDur(i), start, intro: false };
  };
  T.reg = (s) => { s.i = T.scenes.length; T.scenes.push(s); return s; };

  // ---------- 文字层（2D canvas） ----------
  const fonts = T.fonts = {
    serif: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Songti SC", "STSong", serif',
    sans: '"Helvetica Neue", Helvetica, Arial, "PingFang SC", "Hiragino Sans GB", sans-serif',
    mono: '"SF Mono", ui-monospace, Menlo, Monaco, Consolas, "PingFang SC", monospace',
    cjkSerif: '"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", serif',
    cjkSans: '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif',
  };

  T.type = {
    init() {
      this.canvas = document.getElementById('type');
      this.canvas.width = T.W; this.canvas.height = T.H;
      this.ctx = this.canvas.getContext('2d');
      this.ctx.textBaseline = 'alphabetic';
      this.ctx.imageSmoothingEnabled = true;
    },
    clear() { this.ctx.clearRect(0, 0, T.W, T.H); },
    font(o) {
      const size = o.size || 16;
      return (o.italic ? 'italic ' : '') + (o.weight || '400') + ' ' + size + 'px ' + (o.font || fonts.sans);
    },
    style(c, o) {
      o = o || {};
      c.save();
      c.globalAlpha = o.alpha == null ? 1 : o.alpha;
      if (o.blend) c.globalCompositeOperation = o.blend;
      if (o.shadow) { c.shadowColor = o.shadow; c.shadowBlur = o.shadowBlur || 6; c.shadowOffsetY = o.shadowY || 2; }
    },
    text(str, x, y, o) {
      const c = this.ctx; o = o || {};
      this.style(c, o);
      c.font = this.font(o);
      c.fillStyle = o.color || '#181410';
      if (o.gradient) {
        const g = c.createLinearGradient(0, y - (o.size || 16) * 1.05, 0, y + (o.size || 16) * 0.25);
        g.addColorStop(0, o.gradient[0]); g.addColorStop(0.52, o.gradient[1]); g.addColorStop(1, o.gradient[2] || o.gradient[0]);
        c.fillStyle = g;
      }
      if (o.letterSpacing != null && 'letterSpacing' in c) c.letterSpacing = o.letterSpacing + 'px';
      c.textAlign = o.align || 'left';
      c.textBaseline = o.baseline || 'alphabetic';
      if (o.rotate) { c.translate(x, y); c.rotate(o.rotate); x = 0; y = 0; }
      if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.strokeW || 2; c.lineJoin = 'round'; c.strokeText(str, x, y); }
      if (o.maxWidth) c.fillText(str, x, y, o.maxWidth); else c.fillText(str, x, y);
      c.restore();
    },
    vertical(str, x, y, o) {
      const c = this.ctx; o = o || {};
      const size = o.size || 20, gap = o.gap || size * 1.08;
      this.style(c, o);
      c.fillStyle = o.color || '#181410';
      c.font = (o.weight || '400') + ' ' + size + 'px ' + (o.font || fonts.cjkSerif);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let i = 0; i < str.length; i++) c.fillText(str[i], x, y + i * gap);
      c.restore();
    },
    line(x1, y1, x2, y2, o) {
      const c = this.ctx; o = o || {};
      this.style(c, o);
      c.strokeStyle = o.color || '#181410'; c.lineWidth = o.w || 1;
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
    },
    rect(x, y, w, h, o) {
      const c = this.ctx; o = o || {};
      this.style(c, o);
      c.fillStyle = o.color || '#181410'; c.fillRect(x, y, w, h); c.restore();
    },
    roundRect(x, y, w, h, r, o) {
      const c = this.ctx; o = o || {};
      this.style(c, o);
      c.fillStyle = o.fill || '#181410';
      if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.w || 1; }
      c.beginPath(); c.roundRect(x, y, w, h, r || 0);
      if (o.fill !== 'none') c.fill();
      if (o.stroke) c.stroke();
      c.restore();
    },
    strokeRect(x, y, w, h, o) {
      const c = this.ctx; o = o || {};
      this.style(c, o);
      c.strokeStyle = o.color || '#181410'; c.lineWidth = o.w || 1; c.strokeRect(x, y, w, h); c.restore();
    },
    circle(x, y, r, o) {
      const c = this.ctx; o = o || {};
      this.style(c, o);
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      if (o.fill) { c.fillStyle = o.fill; c.fill(); }
      if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.w || 1; c.stroke(); }
      c.restore();
    },
  };

  // 像素字（只给 8-bit 的 HUD 用；3×5 点阵，自己写的）
  const GLYPH = {
    '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'],
    '2': ['111', '001', '111', '100', '111'], '3': ['111', '001', '111', '001', '111'],
    '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'],
    '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'],
    '8': ['111', '101', '111', '101', '111'], '9': ['111', '101', '111', '001', '111'],
    'A': ['010', '101', '111', '101', '101'], 'C': ['111', '100', '100', '100', '111'],
    'D': ['110', '101', '101', '101', '110'], 'E': ['111', '100', '111', '100', '111'], 'I': ['111', '010', '010', '010', '111'],
    'L': ['100', '100', '100', '100', '111'], 'M': ['101', '111', '111', '101', '101'],
    'O': ['111', '101', '101', '101', '111'], 'P': ['111', '101', '111', '100', '100'],
    'R': ['111', '101', '111', '101', '101'], 'S': ['111', '100', '111', '001', '111'],
    'T': ['111', '010', '010', '010', '010'], 'W': ['101', '101', '111', '111', '101'],
    'X': ['101', '101', '010', '101', '101'], 'Y': ['101', '101', '010', '010', '010'],
    ':': ['000', '010', '000', '010', '000'], ' ': ['000', '000', '000', '000', '000'],
    '-': ['000', '000', '111', '000', '000'], 'x': ['000', '101', '010', '101', '000'],
  };
  T.pixText = (ctx, str, x, y, cell, color) => {
    ctx.save(); ctx.fillStyle = color;
    for (const ch of str) {
      const g = GLYPH[ch] || GLYPH[ch.toUpperCase()] || GLYPH[' '];
      for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (g[r][c] === '1') ctx.fillRect(x + c * cell, y + r * cell, cell + 0.5, cell + 0.5);
      x += cell * 4;
    }
    ctx.restore();
  };

  // ---------- p5.brush 小工具 ----------
  T.brush = {
    prep() { brush.noFill(); brush.noHatch(); brush.noMass(); },
    line(x1, y1, x2, y2, color, w, name) {
      brush.set(name || 'HB', color, w || 2);
      brush.line(x1, y1, x2, y2);
    },
    poly(pts, color, w, name, close, curve) {
      if (!pts || pts.length < 2) return;
      brush.set(name || 'HB', color, w || 2);
      brush.beginShape(curve == null ? 0.015 : curve);
      for (const p of pts) brush.vertex(p[0], p[1]);
      brush.endShape(close !== false);
    },
    circle(cx, cy, r, color, w, name) {
      T.brush.poly(T.circlePts(cx, cy, r, 28), color, w, name, true);
    },
  };
})();

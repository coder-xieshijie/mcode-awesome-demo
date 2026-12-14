/* 二十道画框 · 核心
   时间轴（100 BPM，60 秒）、确定性随机、颜色、几何、Canvas 2D 绘制小工具、场景注册。
   这个文件不画任何一幅画。 */
(function () {
  const T = (window.T = {});
  T.W = 1280; T.H = 720; T.FPS = 30;
  T.BPM = 100; T.BEAT = 0.6;
  T.INTRO = 1.2;          // 2 拍
  T.SCENE = 2.4;          // 4 拍 × 19 幅
  T.LAST = 13.2;          // 22 拍：代码编辑器
  T.N = 20;
  T.DUR = 60.0;
  T.CLOSE = 0.15;         // 画框合拢
  T.OPEN = 0.36;          // 画框展开
  T.RIG = { x: 505, y: 594, s: 1.0 };

  T.scenes = [];
  T.errors = [];
  T.reg = (s) => { s.i = T.scenes.length; T.scenes.push(s); return s; };

  T.sceneStart = (i) => i === 0 ? T.INTRO : T.INTRO + i * T.SCENE;
  T.sceneDur = (i) => i === T.N - 1 ? T.LAST : T.SCENE;
  T.boundary = (i) => T.sceneStart(i);               // 第 i 幅开始（i=0 是片头之后）
  T.sceneAt = (t) => {
    if (t < T.INTRO) return { i: -1, u: t, dur: T.INTRO, start: 0, intro: true };
    for (let i = T.N - 1; i >= 0; i--) {
      const st = T.sceneStart(i);
      if (t >= st - 1e-9) {
        return { i, u: Math.max(0, t - st), dur: T.sceneDur(i), start: st, intro: false };
      }
    }
    return { i: -1, u: t, dur: T.INTRO, start: 0, intro: true };
  };

  // ---------- 数学 ----------
  T.PI2 = Math.PI * 2;
  T.lerp = (a, b, t) => a + (b - a) * t;
  T.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  T.mod = (a, n) => ((a % n) + n) % n;
  T.smooth = (t) => { t = T.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  T.easeOut = (t) => 1 - Math.pow(1 - T.clamp(t, 0, 1), 3);
  T.easeIn = (t) => Math.pow(T.clamp(t, 0, 1), 3);
  T.easeInOut = (t) => { t = T.clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  T.step = (t, a, b) => T.smooth((t - a) / Math.max(1e-6, b - a));
  T.pulse = (u, a, b, fade) => { fade = fade == null ? 0.03 : fade; return T.smooth((u - a) / fade) * (1 - T.smooth((u - b) / fade)); };
  T.hash = (...ns) => {
    let h = 2166136261;
    for (const n of ns) { h ^= (n | 0) + 0x9e3779b9; h = Math.imul(h ^ (h >>> 16), 2246822519); h ^= h >>> 13; }
    return (h >>> 0) || 1;
  };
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
  T.noise1 = (x, seed) => {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    const a = T.rng(T.hash(i, seed))(), b = T.rng(T.hash(i + 1, seed))();
    return a + (b - a) * u;
  };
  T.noise2 = (x, y, seed) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const v = (i, j) => T.rng(T.hash(xi + i, yi + j, seed))();
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    return T.lerp(T.lerp(v(0, 0), v(1, 0), u), T.lerp(v(0, 1), v(1, 1), u), w);
  };
  T.fbm2 = (x, y, seed, oct) => {
    let s = 0, a = 0.5, f = 1, n = 0;
    for (let i = 0; i < (oct || 4); i++) { s += a * T.noise2(x * f, y * f, seed + i * 17); n += a; a *= 0.5; f *= 2.03; }
    return s / n;
  };
  T.pick = (arr, r) => arr[Math.floor(T.clamp(r, 0, 0.999999) * arr.length)];

  // ---------- 颜色 ----------
  T.rgb = (hex) => {
    if (Array.isArray(hex)) return hex;
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  T.rgba = (hex, a) => { const c = T.rgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? 1 : a) + ')'; };
  T.mix = (a, b, t) => {
    const A = T.rgb(a), B = T.rgb(b);
    const c = [0, 1, 2].map((i) => Math.round(T.lerp(A[i], B[i], T.clamp(t, 0, 1))));
    return '#' + c.map((v) => T.clamp(v, 0, 255).toString(16).padStart(2, '0')).join('');
  };
  T.shade = (hex, k) => k >= 0 ? T.mix(hex, '#ffffff', k) : T.mix(hex, '#000000', -k);
  T.hsl = (h, s, l, a) => 'hsla(' + h + ',' + s + '%,' + l + '%,' + (a == null ? 1 : a) + ')';

  // ---------- 字体 ----------
  T.fonts = {
    serif: 'Georgia, "Times New Roman", "Songti SC", "STSong", serif',
    cjkSerif: '"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", serif',
    sans: '"Helvetica Neue", Helvetica, Arial, "PingFang SC", sans-serif',
    cjkSans: '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif',
    mono: '"SF Mono", ui-monospace, Menlo, Monaco, Consolas, "PingFang SC", monospace',
    display: '"Avenir Next Condensed", "Arial Narrow", "Helvetica Neue", Impact, sans-serif',
    brush: '"Kaiti SC", "STKaiti", "Songti SC", serif',
    didone: '"Didot", "Bodoni 72", "Times New Roman", "Songti SC", serif',
  };
  T.text = (c, str, x, y, o) => {
    o = o || {};
    c.save();
    if (o.alpha != null) c.globalAlpha *= o.alpha;
    c.font = (o.weight || '400') + ' ' + (o.size || 16) + 'px ' + (o.font || T.fonts.sans);
    c.fillStyle = o.color || '#111';
    c.textAlign = o.align || 'left';
    c.textBaseline = o.baseline || 'alphabetic';
    if (o.ls != null) c.letterSpacing = o.ls + 'px';
    if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.strokeW || 1.5; c.lineJoin = 'round'; c.strokeText(str, x, y); }
    if (o.shadow) { c.shadowColor = o.shadow.color; c.shadowBlur = o.shadow.blur || 6; c.shadowOffsetX = o.shadow.x || 0; c.shadowOffsetY = o.shadow.y || 0; }
    c.fillText(str, x, y);
    c.restore();
  };
  T.measure = (c, str, o) => {
    o = o || {};
    c.save();
    c.font = (o.weight || '400') + ' ' + (o.size || 16) + 'px ' + (o.font || T.fonts.sans);
    if (o.ls != null) c.letterSpacing = o.ls + 'px';
    const w = c.measureText(str).width;
    c.restore();
    return w;
  };

  // ---------- Canvas 2D 几何 ----------
  T.newCanvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w || T.W; cv.height = h || T.H; return cv; };
  T.rr = (c, x, y, w, h, r) => {
    r = Math.min(typeof r === 'number' ? r : 0, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r);
    c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r);
    c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r);
    c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r);
    c.closePath();
  };
  T.polyPath = (c, pts, close) => {
    if (!pts || !pts.length) return;
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    if (close !== false) c.closePath();
  };
  T.smoothPath = (c, pts, close, tension) => {
    // Catmull-Rom -> Bezier，点很多时比直接 lineTo 更顺滑
    if (!pts || pts.length < 2) return;
    tension = tension == null ? 0.5 : tension;
    const n = pts.length;
    const P = (i) => close ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    const last = close ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const k = tension / 3 * 2;
      c.bezierCurveTo(
        p1[0] + (p2[0] - p0[0]) * k / 2, p1[1] + (p2[1] - p0[1]) * k / 2,
        p2[0] - (p3[0] - p1[0]) * k / 2, p2[1] - (p3[1] - p1[1]) * k / 2,
        p2[0], p2[1]
      );
    }
    if (close) c.closePath();
  };
  T.fill = (c, pts, color, smooth) => {
    if (!pts || pts.length < 2) return;
    if (smooth) T.smoothPath(c, pts, true, smooth === true ? 0.5 : smooth); else T.polyPath(c, pts, true);
    c.fillStyle = color; c.fill();
  };
  T.stroke = (c, pts, color, w, close, smooth) => {
    if (!pts || pts.length < 2) return;
    if (smooth) T.smoothPath(c, pts, close !== false, smooth === true ? 0.5 : smooth); else T.polyPath(c, pts, close !== false);
    c.strokeStyle = color; c.lineWidth = w == null ? 2 : w; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
  };
  T.line = (c, x1, y1, x2, y2, color, w, dash) => {
    c.save(); c.strokeStyle = color; c.lineWidth = w == null ? 1 : w; c.lineCap = 'round';
    if (dash) c.setLineDash(dash);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
  };
  T.ellipsePts = (cx, cy, rx, ry, n, rot) => {
    const out = [], c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    for (let i = 0; i < (n || 28); i++) {
      const a = i / (n || 28) * T.PI2, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      out.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return out;
  };
  T.arcPts = (cx, cy, rx, ry, a0, a1, n) => {
    const out = [];
    for (let i = 0; i <= (n || 24); i++) {
      const a = T.lerp(a0, a1, i / (n || 24));
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  };
  T.bezier = (p0, p1, p2, p3, n) => {
    const out = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      out.push([
        u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      ]);
    }
    return out;
  };
  T.catmull = (pts, steps, closed) => {
    steps = steps || 8;
    const n = pts.length, out = [];
    const P = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      for (let j = 0; j < steps; j++) {
        const t = j / steps, t2 = t * t, t3 = t2 * t;
        out.push([
          0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
        ]);
      }
    }
    if (!closed) out.push(pts[n - 1].slice());
    return out;
  };
  T.ribbonPts = (center, widths) => {
    const L = [], R = [], n = center.length;
    for (let i = 0; i < n; i++) {
      const a = center[Math.max(0, i - 1)], b = center[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
      const w = (Array.isArray(widths) ? T.lerp(widths[0], widths[1], i / Math.max(1, n - 1)) : widths) / 2;
      L.push([center[i][0] - dy * w, center[i][1] + dx * w]);
      R.push([center[i][0] + dy * w, center[i][1] - dx * w]);
    }
    return L.concat(R.reverse());
  };
  T.inPoly = (x, y, pts) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  };
  T.xf = (pts, fn) => pts.map((p) => fn(p[0], p[1], p));

  // ---------- 纹理 ----------
  T.grain = (c, w, h, seed, n, alpha, light, dark, maxR) => {
    const R = T.rng(seed);
    for (let i = 0; i < n; i++) {
      const x = R() * w, y = R() * h, r = 0.4 + R() * (maxR || 1.6);
      c.fillStyle = R() < 0.5 ? T.rgba(light || '#ffffff', alpha * R()) : T.rgba(dark || '#000000', alpha * R());
      c.beginPath(); c.arc(x, y, r, 0, T.PI2); c.fill();
    }
  };
  T.vignette = (c, w, h, strength, color) => {
    const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.72);
    g.addColorStop(0, T.rgba(color || '#000000', 0));
    g.addColorStop(1, T.rgba(color || '#000000', strength == null ? 0.35 : strength));
    c.save(); c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore();
  };
  T.staticLayer = (drawFn) => {
    const cv = T.newCanvas(T.W, T.H);
    const c = cv.getContext('2d');
    drawFn(c);
    return cv;
  };
  T.rotatePt = (x, y, cx, cy, a) => {
    const co = Math.cos(a), si = Math.sin(a), dx = x - cx, dy = y - cy;
    return [cx + dx * co - dy * si, cy + dx * si + dy * co];
  };

  // ---------- 5×7 像素字（给 8-bit 场景） ----------
  const PF = {
    A: ['01110','10001','10001','11111','10001','10001','10001'], B: ['11110','10001','10001','11110','10001','10001','11110'],
    C: ['01111','10000','10000','10000','10000','10000','01111'], D: ['11110','10001','10001','10001','10001','10001','11110'],
    E: ['11111','10000','10000','11110','10000','10000','11111'], F: ['11111','10000','10000','11110','10000','10000','10000'],
    G: ['01111','10000','10000','10011','10001','10001','01111'], H: ['10001','10001','10001','11111','10001','10001','10001'],
    I: ['11111','00100','00100','00100','00100','00100','11111'], J: ['00111','00010','00010','00010','00010','10010','01100'],
    K: ['10001','10010','10100','11000','10100','10010','10001'], L: ['10000','10000','10000','10000','10000','10000','11111'],
    M: ['10001','11011','10101','10101','10001','10001','10001'], N: ['10001','11001','10101','10011','10001','10001','10001'],
    O: ['01110','10001','10001','10001','10001','10001','01110'], P: ['11110','10001','10001','11110','10000','10000','10000'],
    Q: ['01110','10001','10001','10001','10101','10010','01101'], R: ['11110','10001','10001','11110','10100','10010','10001'],
    S: ['01111','10000','10000','01110','00001','00001','11110'], T: ['11111','00100','00100','00100','00100','00100','00100'],
    U: ['10001','10001','10001','10001','10001','10001','01110'], V: ['10001','10001','10001','10001','10001','01010','00100'],
    W: ['10001','10001','10001','10101','10101','11011','10001'], X: ['10001','10001','01010','00100','01010','10001','10001'],
    Y: ['10001','10001','01010','00100','00100','00100','00100'], Z: ['11111','00001','00010','00100','01000','10000','11111'],
    '0': ['01110','10001','10011','10101','11001','10001','01110'], '1': ['00100','01100','00100','00100','00100','00100','01110'],
    '2': ['01110','10001','00001','00110','01000','10000','11111'], '3': ['11110','00001','00001','01110','00001','00001','11110'],
    '4': ['00010','00110','01010','10010','11111','00010','00010'], '5': ['11111','10000','11110','00001','00001','10001','01110'],
    '6': ['01110','10000','10000','11110','10001','10001','01110'], '7': ['11111','00001','00010','00100','01000','01000','01000'],
    '8': ['01110','10001','10001','01110','10001','10001','01110'], '9': ['01110','10001','10001','01111','00001','00001','01110'],
    ' ': ['00000','00000','00000','00000','00000','00000','00000'], '-': ['00000','00000','00000','11111','00000','00000','00000'],
    '.': ['00000','00000','00000','00000','00000','01100','01100'], ':': ['00000','01100','01100','00000','01100','01100','00000'],
    '!': ['00100','00100','00100','00100','00100','00000','00100'], '/': ['00001','00010','00010','00100','01000','01000','10000'],
    'x': ['00000','00000','10001','01010','00100','01010','10001'], '?': ['01110','10001','00001','00110','00100','00000','00100'],
    '>': ['10000','01000','00100','00010','00100','01000','10000'], '<': ['00001','00010','00100','01000','00100','00010','00001'],
    '+': ['00000','00100','00100','11111','00100','00100','00000'], '*': ['00000','00100','10101','01110','10101','00100','00000'],
    '#': ['01010','01010','11111','01010','11111','01010','01010'], '$': ['00100','01111','10100','01110','00101','11110','00100'],
  };
  T.pixelText = (c, str, x, y, px, color, align) => {
    px = px || 2;
    const chars = String(str).split('');
    const w = chars.length * 6 * px - px;
    let sx = x;
    if (align === 'center') sx = x - w / 2; else if (align === 'right') sx = x - w;
    c.fillStyle = color;
    chars.forEach((ch, i) => {
      const g = PF[ch] || PF[ch.toUpperCase()] || PF[' '];
      for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++) {
        if (g[r][q] === '1') c.fillRect(Math.round(sx + (i * 6 + q) * px), Math.round(y + r * px), px, px);
      }
    });
    return w;
  };


  // ---------- p5.brush 队列（场景把要叠加的笔触排进来，成片引擎在图像之后统一画） ----------
  T.brushQ = [];
  T.addBrush = (pts, color, w, name, close, smooth) => {
    T.brushQ.push({ pts, color, w: w == null ? 0.8 : w, name: name || '2B', close: !!close, smooth: smooth !== false });
  };
  T.brushLine = (x1, y1, x2, y2, color, w, name) => T.addBrush([[x1, y1], [x2, y2]], color, w, name, false, false);
  T.brushArc = (cx, cy, rx, ry, a0, a1, color, w, name, n) => T.addBrush(T.arcPts(cx, cy, rx, ry, a0, a1, n || 20), color, w, name, false, true);

  // 场景首次绘制前构建静态缓存
  T.prep = (s) => {
    if (s._ready) return;
    if (s.init) {
      try { s.init(); } catch (e) { console.error('scene init ' + s.id, e); T.errors.push('init ' + s.id + ': ' + e); }
    }
    s._ready = true;
  };
})();

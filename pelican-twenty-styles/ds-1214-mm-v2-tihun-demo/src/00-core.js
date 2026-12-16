/* 二十帧 · 一只白鹈鹕 — 核心工具
   时间轴、数学、颜色、几何、场景注册、笔刷封装、2D 文字层与像素字。 */
(function () {
  const T = (window.T = {
    W: 1280, H: 720, FPS: 30,
    INTRO: 1.25, SCENE: 2.5, LAST: 11.25, N: 19,
    scenes: [], time: 0, errors: [], ready: false,
  });
  T.DUR = T.INTRO + T.N * T.SCENE + T.LAST; // 60.0

  // ---------- 数学 ----------
  T.lerp = (a, b, t) => a + (b - a) * t;
  T.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  T.mod = (a, n) => ((a % n) + n) % n;
  T.smooth = (t) => { t = T.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  T.easeOut = (t) => 1 - Math.pow(1 - T.clamp(t, 0, 1), 3);
  T.easeIn = (t) => Math.pow(T.clamp(t, 0, 1), 3);
  T.easeInOut = (t) => { t = T.clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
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
    if (h.length === 8) h = h.slice(0, 6);
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  T.rgba = (hex, a) => { const c = T.rgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
  T.hex = (c) => '#' + c.map((v) => T.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  T.mix = (a, b, t) => {
    const A = T.rgb(a), B = T.rgb(b);
    return T.hex([T.lerp(A[0], B[0], t), T.lerp(A[1], B[1], t), T.lerp(A[2], B[2], t)]);
  };
  T.mixA = (a, b, t, al) => { const m = T.rgb(T.mix(a, b, t)); return 'rgba(' + m[0] + ',' + m[1] + ',' + m[2] + ',' + al + ')'; };
  T.shade = (hex, k) => { // k>0 提亮，k<0 压暗
    const c = T.rgb(hex);
    if (k >= 0) return T.hex(c.map((v) => v + (255 - v) * k));
    return T.hex(c.map((v) => v * (1 + k)));
  };

  // ---------- 几何 ----------
  T.circlePts = (cx, cy, r, n = 36, rot = 0) => {
    const a = [];
    for (let i = 0; i < n; i++) { const th = rot + i / n * Math.PI * 2; a.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r]); }
    return a;
  };
  T.ellipsePts = (cx, cy, rx, ry, n = 36, rot = 0) => {
    const a = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const th = i / n * Math.PI * 2, x = Math.cos(th) * rx, y = Math.sin(th) * ry;
      a.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return a;
  };
  // Catmull-Rom 平滑
  T.smoothOpen = (pts, seg = 8, k = 0.5) => {
    const out = [], n = pts.length;
    if (n < 2) return pts.slice();
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      for (let j = 0; j < seg; j++) {
        const t = j / seg, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        out.push([x, y]);
      }
    }
    out.push(pts[n - 1].slice());
    return out;
  };
  T.smoothClosed = (pts, seg = 6) => {
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      for (let j = 0; j < seg; j++) {
        const t = j / seg, t2 = t * t, t3 = t2 * t;
        out.push([
          0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
        ]);
      }
    }
    return out;
  };
  T.ribbon = (center, w0, w1) => { // 沿中心线生成变宽闭合带
    const n = center.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = center[Math.max(0, i - 1)], b = center[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const w = T.lerp(w0, w1, i / Math.max(1, n - 1)) * 0.5;
      L.push([center[i][0] - dy * w, center[i][1] + dx * w]);
      R.push([center[i][0] + dy * w, center[i][1] - dx * w]);
    }
    return L.concat(R.reverse());
  };
  T.bbox = (pts) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  };
  T.pointInPoly = (x, y, pts) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  };
  T.centroid = (pts) => {
    let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; }
    return [x / pts.length, y / pts.length];
  };
  T.rotPt = (x, y, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy;
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  };
  T.scalePt = (x, y, cx, cy, k) => [cx + (x - cx) * k, cy + (y - cy) * k];
  T.wobble = (pts, amp, seed, freq = 0.02) => pts.map((p) => [p[0] + (T.noise2(p[1] * freq, p[0] * freq * 0.3, seed) - 0.5) * 2 * amp, p[1] + (T.noise2(p[0] * freq, p[1] * freq * 0.3 + 9, seed) - 0.5) * 2 * amp]);

  // ---------- 场景注册 ----------
  // def: { id, key, zh, en, era, draw(p, lt, u, gt, scene) , over(ctx, lt, u, gt, scene) }
  T.scene = (def) => { def.index = T.scenes.length; T.scenes.push(def); return def; };

  // ---------- p5 基础绘制 ----------
  T.poly = (p, pts, close = true) => {
    p.beginShape();
    for (const q of pts) p.vertex(q[0], q[1]);
    if (close) p.endShape(p.CLOSE); else p.endShape();
  };
  T.line = (p, pts) => { p.beginShape(); for (const q of pts) p.vertex(q[0], q[1]); p.endShape(); };
  T.fillPoly = (p, pts, fill, stroke, sw = 0) => {
    if (fill == null) p.noFill(); else p.fill(fill);
    if (stroke == null || sw <= 0) p.noStroke(); else { p.stroke(stroke); p.strokeWeight(sw); }
    T.poly(p, pts, true);
  };
  T.linePath = (p, pts, stroke, sw = 2, close = false) => {
    p.noFill(); p.stroke(stroke); p.strokeWeight(sw);
    T.poly(p, pts, close);
  };
  T.rect = (p, x, y, w, h, fill, stroke, sw = 0) => {
    if (fill == null) p.noFill(); else p.fill(fill);
    if (stroke == null || sw <= 0) p.noStroke(); else { p.stroke(stroke); p.strokeWeight(sw); }
    p.rect(x, y, w, h);
  };
  T.circle = (p, x, y, r, fill, stroke, sw = 0) => {
    if (fill == null) p.noFill(); else p.fill(fill);
    if (stroke == null || sw <= 0) p.noStroke(); else { p.stroke(stroke); p.strokeWeight(sw); }
    p.ellipse(x, y, r * 2, r * 2);
  };
  T.ring = (p, x, y, r, stroke, sw, fill = null) => T.circle(p, x, y, r, fill, stroke, sw);

  // 分段线（用于手绘感 / 波形）
  T.arc = (p, cx, cy, r, a0, a1, steps = 24) => {
    const pts = [];
    for (let i = 0; i <= steps; i++) { const a = T.lerp(a0, a1, i / steps); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return pts;
  };

  // 统一按 rig 形状表上色
  T.paint = (p, rig, spec, opts = {}) => {
    p.push();
    if (opts.fillOnly) p.noStroke();
    let idx = 0;
    for (const sh of rig.list) {
      const st = spec[sh.g + '.' + sh.sub] || spec[sh.g] || spec[sh.sub] || spec._default;
      if (!st) { idx++; continue; }
      const fill = typeof st.fill === 'function' ? st.fill(sh, idx) : st.fill;
      const stroke = typeof st.stroke === 'function' ? st.stroke(sh, idx) : st.stroke;
      const sw = typeof st.sw === 'function' ? st.sw(sh, idx) : st.sw;
      if (sh.t === 'poly') {
        if (fill == null && (stroke == null || !sw)) { idx++; continue; }
        if (fill != null) p.fill(fill); else p.noFill();
        if (stroke != null && sw) { p.stroke(stroke); p.strokeWeight(sw); } else p.noStroke();
        T.poly(p, sh.pts, sh.closed !== false);
      } else if (sh.t === 'line') {
        p.noFill();
        if (stroke != null && sw) { p.stroke(stroke); p.strokeWeight(sw); T.poly(p, sh.pts, false); }
      } else if (sh.t === 'circle') {
        if (fill == null && (stroke == null || !sw)) { idx++; continue; }
        if (fill != null) p.fill(fill); else p.noFill();
        if (stroke != null && sw) { p.stroke(stroke); p.strokeWeight(sw); } else p.noStroke();
        p.ellipse(sh.x, sh.y, sh.r * 2, sh.r * 2);
      }
      idx++;
    }
    p.pop();
  };

  // ---------- p5.brush 封装 ----------
  T.bReset = () => { brush.noFill(); brush.noStroke(); brush.noHatch(); brush.noMass(); };
  T.bLine = (x1, y1, x2, y2, color, w = 1, name = 'HB') => {
    brush.noFill(); brush.set(name, color, w); brush.line(x1, y1, x2, y2);
  };
  T.bCurve = (pts, color, w = 1, name = 'HB', close = false, curve = 0.02) => {
    if (!pts || pts.length < 2) return;
    brush.noFill(); brush.set(name, color, w);
    brush.beginShape(curve);
    for (const q of pts) brush.vertex(q[0], q[1]);
    brush.endShape(close);
  };
  T.bCircle = (cx, cy, r, color, w = 1, name = 'HB', n = 26) => T.bCurve(T.circlePts(cx, cy, r, n), color, w, name, true);
  T.bFill = (pts, color, opacity = 140, bleed = 0.06, soft = 0.5) => {
    brush.noStroke(); brush.noHatch(); brush.noMass();
    brush.fill(color, opacity);
    brush.fillBleed(bleed, 'out', null, soft);
    brush.polygon(pts.map((q) => ({ x: q[0], y: q[1] })));
  };
  T.bWash = (pts, color, opacity = 110) => {
    brush.noFill(); brush.noStroke(); brush.noHatch(); brush.noMass();
    brush.wash(color, opacity);
    brush.polygon(pts.map((q) => ({ x: q[0], y: q[1] })));
  };

  // ---------- 2D 文字层（在 p5 画布之上） ----------
  T.type = {
    canvas: null, ctx: null,
    init() { this.canvas = document.getElementById('type'); this.ctx = this.canvas.getContext('2d'); },
    clear() { this.ctx.clearRect(0, 0, T.W, T.H); },
  };
  T.FONT_SERIF = '"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", Georgia, serif';
  T.FONT_SANS = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", Helvetica, Arial, sans-serif';
  T.FONT_MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Courier New", monospace';
  T.text = (ctx, str, x, y, size, color, opts = {}) => {
    ctx.save();
    ctx.font = (opts.italic ? 'italic ' : '') + (opts.weight || 400) + ' ' + size + 'px ' + (opts.font || T.FONT_SANS);
    ctx.fillStyle = color;
    ctx.textAlign = opts.align || 'left';
    ctx.textBaseline = opts.baseline || 'alphabetic';
    if (opts.spacing != null && 'letterSpacing' in ctx) ctx.letterSpacing = opts.spacing + 'px';
    if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
    if (opts.stroke) { ctx.strokeStyle = opts.stroke; ctx.lineWidth = opts.strokeW || 3; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); }
    ctx.fillText(str, x, y);
    ctx.restore();
  };
  T.vtext = (ctx, str, x, y, size, color, gap = 1.15, opts = {}) => {
    let yy = y;
    for (const ch of str) {
      T.text(ctx, ch, x, yy, size, color, Object.assign({ align: 'center', baseline: 'top', font: T.FONT_SERIF }, opts));
      yy += size * gap;
    }
    return yy;
  };
  T.rr = (ctx, x, y, w, h, r) => {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  };

  // 5x7 像素字（8-bit HUD 与编辑器小字）
  const GLYPH = {
    'A': ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
    'B': ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
    'C': ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
    'D': ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
    'E': ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
    'F': ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
    'G': ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
    'H': ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
    'I': ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
    'J': ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
    'K': ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
    'L': ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
    'M': ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
    'N': ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
    'O': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    'P': ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
    'Q': ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
    'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    'S': ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
    'T': ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
    'U': ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
    'V': ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
    'W': ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
    'X': ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
    'Y': ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
    'Z': ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
    '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
    '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
    '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
    '4': ['10010', '10010', '10010', '11111', '00010', '00010', '00010'],
    '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
    '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
    '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
    '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
    '.': ['00000', '00000', '00000', '00000', '00000', '00110', '00110'],
    ':': ['00000', '00110', '00110', '00000', '00110', '00110', '00000'],
    '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
    '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
    '/': ['00001', '00001', '00010', '00100', '01000', '10000', '10000'],
    'x': ['00000', '10001', '01010', '00100', '01010', '10001', '00000'],
    '>': ['01000', '00100', '00010', '00001', '00010', '00100', '01000'],
    '<': ['00010', '00100', '01000', '10000', '01000', '00100', '00010'],
    '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
    ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
    '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
    '*': ['00000', '10101', '01110', '11111', '01110', '10101', '00000'],
    ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  };
  T.pixText = (ctx, str, x, y, cell, color, shadow) => {
    ctx.save();
    if (shadow) {
      ctx.fillStyle = shadow;
      for (const ch of String(str)) {
        const g = GLYPH[ch] || GLYPH[ch.toUpperCase()] || GLYPH[' '];
        for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r][c] === '1') ctx.fillRect(x + c * cell + cell, y + r * cell + cell, cell + 0.5, cell + 0.5);
        x += cell * 6;
      }
      x -= String(str).length * cell * 6;
    }
    ctx.fillStyle = color;
    for (const ch of String(str)) {
      const g = GLYPH[ch] || GLYPH[ch.toUpperCase()] || GLYPH[' '];
      for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r][c] === '1') ctx.fillRect(x + c * cell, y + r * cell, cell + 0.5, cell + 0.5);
      x += cell * 6;
    }
    ctx.restore();
  };
  T.pixWidth = (str, cell) => String(str).length * cell * 6 - cell;
})();

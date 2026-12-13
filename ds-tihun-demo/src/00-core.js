/* 二十种画法 · 核心：时间轴、字幕层、转场、数学与颜色工具
   画面全部由 p5.js + p5.brush 现场绘制；文字画在叠在上层的 2D canvas 上（p5 2 的 WEBGL 文字需要字体文件）。 */
(function () {
  const T = (window.T = {
    W: 1600, H: 900,
    SCENE: 2.8,          // 每个画风 2.8 秒
    DUR: 60,             // 成片总长
    N: 20,
    scenes: [],
    t: 0,
    fps: 30,
    errors: [],
  });

  // ---------- 数学 ----------
  T.lerp = (a, b, t) => a + (b - a) * t;
  T.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  T.mod = (a, n) => ((a % n) + n) % n;
  T.smooth = (t) => { t = T.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  T.easeOut = (t) => 1 - Math.pow(1 - T.clamp(t, 0, 1), 3);
  T.easeIn = (t) => Math.pow(T.clamp(t, 0, 1), 3);
  T.easeInOut = (t) => { t = T.clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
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

  // ---------- 颜色 ----------
  T.rgb = (hex) => {
    if (Array.isArray(hex)) return hex;
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  T.rgba = (hex, a) => { const c = T.rgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
  T.mix = (a, b, t, hexOut) => {
    const A = T.rgb(a), B = T.rgb(b);
    const c = [Math.round(T.lerp(A[0], B[0], t)), Math.round(T.lerp(A[1], B[1], t)), Math.round(T.lerp(A[2], B[2], t))];
    return hexOut === false ? c : '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  };
  T.shade = (hex, k) => (k >= 0 ? T.mix(hex, '#ffffff', k) : T.mix(hex, '#000000', -k));

  // ---------- 几何 ----------
  T.poly = (pts, close) => {
    beginShape();
    for (let i = 0; i < pts.length; i++) vertex(pts[i][0], pts[i][1]);
    if (close === false) endShape(); else endShape(CLOSE);
  };
  T.fillPoly = (pts, color) => { if (!pts || pts.length < 3) return; fill(color); noStroke(); T.poly(pts, true); };
  T.strokePoly = (pts, color, w, close) => {
    if (!pts || pts.length < 2) return;
    noFill(); stroke(color); strokeWeight(w); T.poly(pts, close !== false);
  };
  T.circlePts = (cx, cy, r, n, phase) => {
    n = n || 24; phase = phase || 0;
    const out = [];
    for (let i = 0; i < n; i++) { const a = phase + (i / n) * Math.PI * 2; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return out;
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
  // 沿中线的带子（围巾、车架、脖子）
  T.ribbon = (pts, widths) => {
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
      const nx = -dy, ny = dx;
      let w;
      if (Array.isArray(widths)) w = widths.length === 2 ? T.lerp(widths[0], widths[1], i / Math.max(1, pts.length - 1)) : widths[Math.min(i, widths.length - 1)];
      else w = widths;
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

  // ---------- 场景注册 ----------
  T.reg = (s) => {
    s.i = T.scenes.length;
    s.index = s.i;
    T.scenes.push(s);
    return s;
  };
  T.sceneAt = (t) => {
    const i = T.clamp(Math.floor(t / T.SCENE), 0, T.N - 1);
    const start = i * T.SCENE;
    const dur = i === T.N - 1 ? T.DUR - start : T.SCENE;
    return { i, u: t - start, dur, start };
  };

  // ---------- 字幕层（2D canvas） ----------
  const fonts = T.fonts = {
    serif: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Songti SC", "STSong", serif',
    sans: '"Helvetica Neue", Helvetica, Arial, "PingFang SC", "Hiragino Sans GB", sans-serif',
    mono: '"SF Mono", ui-monospace, Menlo, Consolas, "PingFang SC", monospace',
    cjkSerif: '"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", serif',
    cjkSans: '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif',
  };
  T.fonts = fonts;

  T.type = {
    init() {
      this.canvas = document.getElementById('type');
      this.canvas.width = T.W; this.canvas.height = T.H;
      this.ctx = this.canvas.getContext('2d');
      this.ctx.textBaseline = 'alphabetic';
    },
    clear() { this.ctx.clearRect(0, 0, T.W, T.H); },
    text(str, x, y, o) {
      const c = this.ctx; o = o || {};
      const size = o.size || 16;
      c.save();
      c.globalAlpha = o.alpha == null ? 1 : o.alpha;
      c.fillStyle = o.color || '#181410';
      if (o.gradient) {
        const g = c.createLinearGradient(0, y - size * 1.1, 0, y + size * 0.2);
        g.addColorStop(0, o.gradient[0]); g.addColorStop(0.52, o.gradient[1]); g.addColorStop(1, o.gradient[2] || o.gradient[0]);
        c.fillStyle = g;
      }
      c.font = (o.italic ? 'italic ' : '') + (o.weight || '400') + ' ' + size + 'px ' + (o.font || fonts.sans);
      if (o.letterSpacing != null && 'letterSpacing' in c) c.letterSpacing = o.letterSpacing + 'px';
      c.textAlign = o.align || 'left';
      c.textBaseline = o.baseline || 'alphabetic';
      if (o.rotate) { c.translate(x, y); c.rotate(o.rotate); x = 0; y = 0; }
      if (o.maxWidth) c.fillText(str, x, y, o.maxWidth); else c.fillText(str, x, y);
      c.restore();
    },
    vertical(str, x, y, o) {
      const c = this.ctx; o = o || {};
      const size = o.size || 20, gap = o.gap || size * 1.06;
      c.save();
      c.globalAlpha = o.alpha == null ? 1 : o.alpha;
      c.fillStyle = o.color || '#181410';
      c.font = (o.weight || '400') + ' ' + size + 'px ' + (o.font || fonts.cjkSerif);
      c.textAlign = 'center';
      for (let i = 0; i < str.length; i++) c.fillText(str[i], x, y + i * gap);
      c.restore();
    },
    line(x1, y1, x2, y2, o) {
      const c = this.ctx; o = o || {};
      c.save();
      c.globalAlpha = o.alpha == null ? 1 : o.alpha;
      c.strokeStyle = o.color || '#181410';
      c.lineWidth = o.w || 1;
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      c.restore();
    },
    rect(x, y, w, h, o) {
      const c = this.ctx; o = o || {};
      c.save();
      c.globalAlpha = o.alpha == null ? 1 : o.alpha;
      c.fillStyle = o.color || '#181410';
      c.fillRect(x, y, w, h);
      c.restore();
    },
    strokeRect(x, y, w, h, o) {
      const c = this.ctx; o = o || {};
      c.save();
      c.globalAlpha = o.alpha == null ? 1 : o.alpha;
      c.strokeStyle = o.color || '#181410';
      c.lineWidth = o.w || 1;
      c.strokeRect(x, y, w, h);
      c.restore();
    },
  };

  // ---------- 字幕、片头 ----------
  T.caption = (i, u, dur, s) => {
    const c = T.type, ink = s.ink || '#1b1712', soft = s.inkSoft || T.rgba(ink, 0.62);
    let a = T.smooth((u - 0.06) / 0.3);
    const hold = s.captionHold || Math.min(dur, 2.4);
    a *= 1 - T.smooth((u - hold) / 0.24);
    if (a <= 0.001) return;
    const x = 66, y = T.H - 58;
    // 进度刻度
    for (let k = 0; k < T.N; k++) {
      const tx = T.W - 66 - (T.N - 1 - k) * 13;
      c.rect(tx, T.H - 84, k === i ? 3 : 2, k === i ? 14 : 8, { color: k === i ? ink : soft, alpha: a * (k === i ? 1 : 0.55) });
    }
    c.text(String(i + 1).padStart(2, '0'), x, y, { size: 12, font: fonts.mono, color: soft, alpha: a, letterSpacing: 2 });
    c.rect(x + 26, y - 16, 1, 20, { color: soft, alpha: a * 0.6 });
    c.text(s.zh, x + 38, y - 1, { size: 24, font: fonts.cjkSerif, color: ink, alpha: a, letterSpacing: 1.5 });
    c.text(s.name, x, y + 24, { size: 11.5, font: fonts.mono, color: soft, alpha: a, letterSpacing: 2.6 });
  };

  T.titleCard = (t) => {
    // 片头：一张纸，画框，标题；1.25s 起纸从左边滑走
    const cover = t < 1.25 ? 1 : 1 - T.smooth((t - 1.25) / 0.5);
    if (cover <= 0.002) return;
    T.type.rect(0, 0, T.W * cover + 2, T.H, { color: '#efe7d7' });
    if (cover > 0.95) {
      T.type.strokeRect(54, 54, T.W - 108, T.H - 108, { color: 'rgba(40,32,22,0.5)', w: 1 });
      T.type.strokeRect(62, 62, T.W - 124, T.H - 124, { color: 'rgba(40,32,22,0.5)', w: 1 });
    }
    if (cover < 0.95) return;
    const a = T.smooth((t - 0.12) / 0.5);
    const x = 128, y = 316;
    T.type.text('TWENTY STYLES', x, y, { size: 82, font: fonts.serif, color: '#1d1811', alpha: a, letterSpacing: 10 });
    T.type.text('ONE PELICAN', x, y + 92, { size: 82, font: fonts.serif, color: '#1d1811', alpha: a, letterSpacing: 10, italic: true });
    T.type.line(x + 2, y + 128, x + 470, y + 128, { color: 'rgba(29,24,17,0.35)', alpha: a });
    T.type.text('一只白鹈鹕，穿过二十幅画', x + 2, y + 176, { size: 26, font: fonts.cjkSerif, color: '#2a2318', alpha: a, letterSpacing: 4 });
    T.type.text('60 SECONDS · 20 PAINTINGS · 1 BICYCLE', x + 2, y + 212, { size: 12, font: fonts.mono, color: 'rgba(29,24,17,0.62)', alpha: a, letterSpacing: 3.2 });
  };

  T.endCard = (t) => {
    // 最后 1.4 秒：纸面收尾
    const a = T.smooth((t - 58.55) / 0.7);
    if (a <= 0) return;
    T.type.rect(0, 0, T.W, T.H, { color: '#efe7d7', alpha: a });
    T.type.text('0 hand-drawn images · 0 recorded audio', T.W / 2, T.H / 2 - 8, {
      size: 22, font: fonts.serif, color: '#241d13', alpha: a * 0.92, align: 'center', letterSpacing: 2,
    });
    T.type.text('一只白鹈鹕 · 二十种画法 · 1800 FRAMES OF CODE', T.W / 2, T.H / 2 + 34, {
      size: 11.5, font: fonts.mono, color: 'rgba(36,29,19,0.6)', alpha: a * 0.92, align: 'center', letterSpacing: 3,
    });
  };

  // ---------- 转场：画框边缘扫过 ----------
  T.passBar = (p, s) => {
    const e = T.easeInOut(p);
    const x = -260 + (T.W + 520) * e;
    const w = 190;
    T.type.rect(x - w - 26, 0, 30, T.H, { color: 'rgba(20,14,8,0.18)' });
    T.type.rect(x - w, 0, w, T.H, { color: s.frameColor || s.paper || '#efe7d7' });
    T.type.line(x - w + 7, 0, x - w + 7, T.H, { color: T.rgba(s.frameInk || '#2a2118', 0.55), w: 2 });
    T.type.line(x - 7, 0, x - 7, T.H, { color: T.rgba(s.frameInk || '#2a2118', 0.55), w: 2 });
    T.type.line(x - w + 20, 0, x - w + 20, T.H, { color: T.rgba(s.frameInk || '#2a2118', 0.22), w: 1 });
    T.type.line(x, 0, x, T.H, { color: 'rgba(255,248,232,0.85)', w: 3 });
  };

  // ---------- 颗粒 ----------
  T.makeGrain = () => {
    const g = createGraphics(420, 420);
    g.pixelDensity(1);
    g.clear();
    const rnd = T.rng(0xC0FFEE);
    for (let i = 0; i < 26000; i++) {
      const x = rnd() * 420, y = rnd() * 420, a = rnd();
      g.noStroke();
      g.fill(rnd() < 0.5 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.10)');
      g.rect(x, y, 1 + a * 1.2, 1 + a * 1.2);
    }
    return g;
  };
  T.grainOverlay = (alpha) => {
    if (!T.grain) return;
    push();
    tint(255, alpha);
    image(T.grain, 0, 0, T.W, T.H);
    noTint();
    pop();
  };

  // ---------- 场景公共：舞台 ----------
  T.stage = (s, u, t) => {
    // 返回骑手在该场景里的屏幕位置与缩放
    const st = s.stage || {};
    const enter = s.i === 0 ? T.smooth((u - 0.45) / 0.75) : 1;
    return {
      x: (st.x == null ? T.W * 0.43 : st.x) - (1 - enter) * 320,
      y: st.y == null ? T.H * 0.735 : st.y,
      scale: st.scale == null ? 1.02 : st.scale,
      speed: st.speed == null ? 250 : st.speed,
      ground: st.ground == null ? T.H * 0.735 : st.ground,
    };
  };

  // 常用简单笔触封装（p5.brush 的权重在 1600 宽画布上要放大）
  T.bLine = (x1, y1, x2, y2, o) => {
    o = o || {};
    brush.set(o.brush || 'HB', o.color || '#222', o.w || 6);
    brush.line(x1, y1, x2, y2);
  };
  T.bPoly = (pts, o) => {
    o = o || {};
    brush.set(o.brush || 'HB', o.color || '#222', o.w || 5);
    if (o.closed !== false) brush.beginShape(o.curve == null ? 0.02 : o.curve);
    else brush.beginShape(o.curve == null ? 0.02 : o.curve);
    for (const p of pts) brush.vertex(p[0], p[1]);
    brush.endShape(o.closed !== false);
  };


  // 带纹理的描边（p5.brush）：用于岩画、墨线、粉笔等
  T.bStroke = (pts, color, w, closed, brushName) => {
    if (!pts || pts.length < 2) return;
    brush.noFill(); brush.noHatch(); brush.noMass();
    brush.set(brushName || 'crayon', color, w);
    brush.beginShape(0.01);
    for (let i = 0; i < pts.length; i++) brush.vertex(pts[i][0], pts[i][1]);
    brush.endShape(closed !== false);
  };
  T.jitter = (pts, amp, seed) => {
    const r = T.rng(seed);
    return pts.map((p) => [p[0] + (r() - 0.5) * amp, p[1] + (r() - 0.5) * amp]);
  };


  // 用 p5.brush 给整套骨架落一遍线；part.w 的轮胎改用细笔
  T.inkRig = function (rig, o) {
    o = o || {};
    if (o.colors) T.paintRig(rig, o.colors, {});
    brush.noFill(); brush.noHatch(); brush.noMass();
    const name = o.brush || 'HB', ink = o.ink || '#221c16';
    for (const part of rig.parts) {
      if (part.lines) {
        brush.set(name, ink, o.spokeW == null ? 0.35 : o.spokeW);
        for (const pts of part.lines) {
          brush.beginShape(0.01);
          for (const q of pts) brush.vertex(q[0], q[1]);
          brush.endShape(false);
        }
      } else {
        brush.set(name, ink, part.w ? (o.tireW == null ? 0.75 : o.tireW) : (o.w == null ? 0.8 : o.w));
        brush.beginShape(0.02);
        for (const q of part.pts) brush.vertex(q[0], q[1]);
        brush.endShape(part.closed !== false);
      }
    }
  };


  T.samplePoly = (pts, n, rnd) => {
    const bb = T.bbox(pts), out = [];
    let guard = 0;
    while (out.length < n && guard < n * 40) {
      guard++;
      const x = T.lerp(bb.x0, bb.x1, rnd()), y = T.lerp(bb.y0, bb.y1, rnd());
      if (T.pointInPoly(x, y, pts)) out.push([x, y]);
    }
    return out;
  };
  T.warp = (pts, fn) => pts.map((p) => fn(p[0], p[1]));

  T.ok = function () { T.ready = true; };
})();

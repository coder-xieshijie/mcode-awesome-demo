/* 第二十幕：代码编辑器 + 真实 SVG DOM 预览
   左侧逐行打出 SVG 源码，右侧 <svg> 里的路径按行以 stroke-dashoffset 逐笔画出。 */
(function () {
  const T = window.T, W = T.W, H = T.H;
  const NS = 'http://www.w3.org/2000/svg';
  const LINES = [
    '<svg viewBox="0 0 560 540" xmlns="http://www.w3.org/2000/svg">',
    '  <rect width="560" height="540" fill="#f4efe2"/>',
    '  <g id="pelican" fill="none" stroke-linecap="round">',
    '    <g id="wheel-rear" stroke="#1c232d"> <!-- 后轮 -->',
    '      <circle cx="154" cy="414" r="72" stroke-width="7"/>',
    '      <circle cx="154" cy="414" r="58" stroke="#9aa3ad"/>',
    '      <path d="M154 414 L154 472 M154 414 L 98 390 M…"/>',
    '      <circle cx="154" cy="414" r="9" fill="#6c7682"/>',
    '    </g>',
    '    <g id="frame" stroke="#17898a" stroke-width="10"> <!-- 车架 -->',
    '      <path d="M154 414 L270 414 L252 298 M154 414 L334 332 …"/>',
    '      <path d="M226 282 C240 270 262 276 268 288 Z" fill="#4a3324"/>',
    '    </g>',
    '    <g id="mech" stroke="#3c4652"> <!-- 曲柄 车把 双腿 -->',
    '      <path id="legs" d="M256 264 L274 320 L266 386 M…"/>',
    '    </g>',
    '    <g fill="#fbf7ec" stroke="#1c1a17"> <!-- 鹈鹕 -->',
    '      <path id="tail" d="M346 140 L300 120 L316 144 Z"/>',
    '      <path id="body" d="M358 168 C392 150 380 108 330 106 …"/>',
    '      <path id="neck" d="M324 150 C…"/>',
    '      <circle id="head" cx="366" cy="72" r="32"/>',
    '      <path id="wing" fill="#dbe4ee" d="M306 152 C…"/>',
    '      <path id="pouch" fill="#f7c04a" d="M370 104 C…"/>',
    '      <path id="beak" fill="#f6a21b" d="M386 66 C…"/>',
    '      <circle id="eye" cx="372" cy="74" r="9" fill="#ffd85a"/>',
    '      <path id="scarf" fill="#e23a3a" d="M300 128 C…"/>',
    '    </g>',
    '    <g id="wheel-front" stroke="#1c232d"> <!-- 前轮 -->',
    '      <path d="M410 414 L… M…"/><circle cx="410" cy="414" r="9" fill="#6c7682"/>',
    '    </g>',
    '  </g></svg>',
  ];
  const LINE_OF = {
    'wheelRear.tire': 4, 'wheelRear.rim': 5, 'wheelRear.spoke': 6, 'wheelRear.hub': 7,
    'frame.tube': 10, 'frame.saddle': 11,
    'crank.ring': 13, 'crank.arm': 13, 'crank.pedal': 13, 'handlebar.bar': 13,
    'legFar.thigh': 14, 'legFar.shin': 14, 'legFar.foot': 14, 'legNear.thigh': 14, 'legNear.shin': 14, 'legNear.foot': 14,
    'tail.feather': 17, 'body.body': 18, 'neck.neck': 19, 'head.skull': 20, 'head.crest': 20,
    'wing.wing': 21, 'wing.feather': 21, 'pouch.pouch': 22, 'beak.upper': 23, 'beak.line': 23,
    'eye.ring': 24, 'eye.ball': 24, 'eye.glint': 24,
    'scarf.ribbon': 25, 'scarf.knot': 25,
    'wheelFront.tire': 27, 'wheelFront.rim': 27, 'wheelFront.spoke': 28, 'wheelFront.hub': 28,
  };
  const STY = {
    'body.body': { fill: '#fbf7ec', stroke: '#1c1a17', sw: 2.8 },
    'tail.feather': { fill: '#ece5d5', stroke: '#1c1a17', sw: 2.6 },
    'neck.neck': { fill: '#fbf7ec', stroke: '#1c1a17', sw: 2.6 },
    'head.skull': { fill: '#fbf7ec', stroke: '#1c1a17', sw: 2.6 },
    'head.crest': { fill: '#ece5d5', stroke: '#1c1a17', sw: 2.4 },
    'eye.ring': { fill: '#ffd85a', stroke: '#1c1a17', sw: 1.7 },
    'eye.ball': { fill: '#1c1a17', stroke: null, sw: 0 },
    'eye.glint': { fill: '#ffffff', stroke: null, sw: 0 },
    'pouch.pouch': { fill: '#f7c04a', stroke: '#1c1a17', sw: 2.6 },
    'beak.upper': { fill: '#f6a21b', stroke: '#1c1a17', sw: 2.6 },
    'beak.line': { fill: null, stroke: '#8a4b08', sw: 1.5 },
    'wing.wing': { fill: '#dbe4ee', stroke: '#1c1a17', sw: 2.6 },
    'wing.feather': { fill: null, stroke: '#5b6778', sw: 1.6 },
    'legFar.thigh': { fill: '#d97b0a', stroke: '#1c1a17', sw: 2.2 },
    'legFar.shin': { fill: '#d97b0a', stroke: '#1c1a17', sw: 2.0 },
    'legFar.foot': { fill: '#e8931c', stroke: '#1c1a17', sw: 2.0 },
    'legNear.thigh': { fill: '#f08a1c', stroke: '#1c1a17', sw: 2.2 },
    'legNear.shin': { fill: '#f08a1c', stroke: '#1c1a17', sw: 2.0 },
    'legNear.foot': { fill: '#f6a21b', stroke: '#1c1a17', sw: 2.0 },
    'wheelRear.tire': { fill: null, stroke: '#20242b', sw: 3.8 },
    'wheelRear.rim': { fill: null, stroke: '#9aa3ad', sw: 2.0 },
    'wheelRear.spoke': { fill: null, stroke: '#6c7682', sw: 1.4 },
    'wheelRear.hub': { fill: '#6c7682', stroke: '#20242b', sw: 1.3 },
    'wheelFront.tire': { fill: null, stroke: '#20242b', sw: 3.8 },
    'wheelFront.rim': { fill: null, stroke: '#9aa3ad', sw: 2.0 },
    'wheelFront.spoke': { fill: null, stroke: '#6c7682', sw: 1.4 },
    'wheelFront.hub': { fill: '#6c7682', stroke: '#20242b', sw: 1.3 },
    'frame.tube': { fill: null, stroke: '#17898a', sw: 4.2 },
    'frame.saddle': { fill: '#4a3324', stroke: '#1c1a17', sw: 2.0 },
    'crank.ring': { fill: null, stroke: '#3c4652', sw: 2.1 },
    'crank.arm': { fill: null, stroke: '#3c4652', sw: 2.6 },
    'crank.pedal': { fill: '#2b313a', stroke: '#1c1a17', sw: 1.3 },
    'handlebar.bar': { fill: null, stroke: '#3c4652', sw: 3.2 },
    'scarf.ribbon': { fill: '#e23a3a', stroke: '#1c1a17', sw: 2.0 },
    'scarf.knot': { fill: '#e23a3a', stroke: '#1c1a17', sw: 2.0 },
  };
  let items = [], starts = [], ends = [], wrap = null, svg = null, measured = false, T0 = 0.55, T1 = 7.95;

  function buildLines() {
    // 每行时长按字数分配，总时长锁在 7.4 秒
    const weights = LINES.map((s) => 8 + s.length);
    const total = weights.reduce((a, b) => a + b, 0);
    let t = T0;
    starts = []; ends = [];
    for (let i = 0; i < LINES.length; i++) {
      const d = (T1 - T0) * weights[i] / total;
      starts.push(t); t += d; ends.push(t);
    }
  }

  function ptsD(pts, close) {
    let d = '';
    for (let i = 0; i < pts.length; i++) d += (i ? ' L' : 'M') + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1);
    if (close) d += ' Z';
    return d;
  }

  function measure() {
    if (measured || !svg) return;
    wrap.style.display = 'block'; wrap.style.visibility = 'hidden';
    for (const it of items) {
      let len = 0;
      try { len = it.el.getTotalLength(); } catch (e) { len = 0; }
      if (!len || !isFinite(len)) len = it.fallback || 120;
      it.len = len;
      it.el.style.strokeDasharray = len.toFixed(1) + ' ' + len.toFixed(1);
      it.el.style.strokeDashoffset = len.toFixed(1);
      if (it.hasFill) it.el.style.fillOpacity = '0';
      it.el.style.opacity = '0';
    }
    wrap.style.visibility = 'visible';
    measured = true;
  }

  T.editor = {
    init() {
      wrap = document.getElementById('liveWrap');
      svg = document.getElementById('liveSvg');
      buildLines();
      // 静态纸面
      const paper = document.createElementNS(NS, 'g');
      const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
      paper.appendChild(mk('rect', { x: 0, y: 0, width: 560, height: 540, fill: '#f4efe2' }));
      for (let gx = 40; gx <= 520; gx += 40) for (let gy = 40; gy <= 500; gy += 40) paper.appendChild(mk('circle', { cx: gx, cy: gy, r: 0.9, fill: '#ddd2bd' }));
      paper.appendChild(mk('ellipse', { cx: 284, cy: 489, rx: 170, ry: 7, fill: '#e6dcc8' }));
      paper.appendChild(mk('line', { x1: 54, y1: 487, x2: 506, y2: 487, stroke: '#d8cdb8', 'stroke-width': 2, 'stroke-linecap': 'round' }));
      svg.appendChild(paper);
      const pel = mk('g', { id: 'pelican', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      svg.appendChild(pel);
      // 固定的骨架姿态（与视频帧率无关）
      const pose = { x: 278, y: 486, s: 2.0, wheel: 0.42, crank: 0.7, bob: 0, lean: 0, open: 0, flutter: 0.4 };
      const rig = T.rig(pose);
      const ordCount = {};
      for (const sh of rig.list) {
        const key = sh.g + '.' + sh.sub;
        const st = STY[key] || STY[sh.g];
        const line = LINE_OF[key] != null ? LINE_OF[key] : LINE_OF[sh.g];
        if (!st || line == null) continue;
        let d, fallback = 0, closedPoly = false;
        if (sh.t === 'circle') {
          if (/glint/.test(sh.sub)) continue;
          const pts = T.circlePts(sh.x, sh.y, sh.r, 24);
          d = ptsD(pts, true); fallback = 2 * Math.PI * sh.r; closedPoly = true;
        } else if (sh.t === 'line' || sh.closed === false) {
          d = ptsD(sh.pts, false);
          for (let i = 0; i < sh.pts.length - 1; i++) fallback += Math.hypot(sh.pts[i + 1][0] - sh.pts[i][0], sh.pts[i + 1][1] - sh.pts[i][1]);
        } else {
          d = ptsD(sh.pts, true);
          for (let i = 0; i < sh.pts.length; i++) { const a = sh.pts[i], b = sh.pts[(i + 1) % sh.pts.length]; fallback += Math.hypot(b[0] - a[0], b[1] - a[1]); }
          closedPoly = true;
        }
        const hasFill = st.fill != null && !(sh.t === 'line' || sh.closed === false);
        const el = mk('path', {
          d, fill: hasFill ? st.fill : 'none', stroke: st.stroke || 'none', 'stroke-width': st.sw || 2,
          'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'data-line': line, 'data-group': key,
        });
        pel.appendChild(el);
        const ord = ordCount[line] || 0; ordCount[line] = ord + 1;
        items.push({ el, line, ord, hasFill, len: 0, fallback });
      }
    },
    drawP5(p) {
      p.background('#0c1016');
    },
    setVisible(vis) {
      if (!wrap) return;
      if (vis && !measured) measure();
      wrap.style.display = vis ? 'block' : 'none';
    },
    drawOver(ctx, lt, t) {
      const cur = this._state(lt);
      // 顶部标题栏
      ctx.fillStyle = '#0f141c'; ctx.fillRect(0, 0, W, 36);
      ctx.fillStyle = '#121924'; ctx.fillRect(0, 0, W, 1);
      const dots = [['#ff5f57', 20], ['#febc2e', 38], ['#28c840', 56]];
      for (const [c, x] of dots) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, 18, 5.4, 0, 6.3); ctx.fill(); }
      T.text(ctx, 'pelican.svg — mcode-studio', 640, 22.5, 12.5, '#8b98a8', { align: 'center', font: T.FONT_SANS, weight: 600 });
      T.text(ctx, 'SVG  ·  UTF-8', 1256, 22.5, 11.5, '#5f6d7d', { align: 'right', font: T.FONT_MONO });
      // 标签栏
      ctx.fillStyle = '#0b1016'; ctx.fillRect(0, 36, W, 30);
      ctx.fillStyle = '#1c2530'; ctx.fillRect(0, 65, W, 1);
      ctx.fillStyle = '#0d1117'; ctx.fillRect(0, 36, 168, 30);
      ctx.fillStyle = '#f6a21b'; ctx.fillRect(0, 36, 168, 2);
      ctx.fillStyle = '#f6a21b'; ctx.fillRect(16, 47, 9, 9); ctx.fillStyle = '#0d1117'; ctx.fillRect(18.5, 49.5, 4, 4);
      T.text(ctx, 'pelican.svg', 34, 55, 12.5, '#e6edf3', { font: T.FONT_MONO, weight: 700 });
      T.text(ctx, '✕', 154, 55, 10, '#5f6d7d', { font: T.FONT_MONO, align: 'center' });
      T.text(ctx, 'sketch.js', 190, 55, 12.5, '#6b7a8c', { font: T.FONT_MONO });
      T.text(ctx, 'score.wav', 292, 55, 12.5, '#6b7a8c', { font: T.FONT_MONO });
      // 编辑器底
      ctx.fillStyle = '#0d1117'; ctx.fillRect(0, 66, 692, 632);
      ctx.fillStyle = '#0b0f15'; ctx.fillRect(0, 66, 54, 632);
      ctx.fillStyle = '#1e2935'; ctx.fillRect(691, 66, 1, 654);
      // 活动行
      const lineH = 19.6, y0 = 82, codeX = 66;
      const act = cur.cursorLine;
      ctx.fillStyle = 'rgba(110,150,200,.09)';
      ctx.fillRect(54, y0 + act * lineH - 14, 637, lineH + 1);
      // 行号 + 代码
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 68, 691, 628); ctx.clip();
      ctx.font = '12.5px ' + T.FONT_MONO;
      ctx.textBaseline = 'alphabetic';
      for (let i = 0; i < LINES.length; i++) {
        const y = y0 + i * lineH;
        const visible = cur.vis[i];
        if (visible < 0) continue;
        T.text(ctx, String(i + 1), 42, y, 11.5, i === act ? '#9fb0c3' : '#3f4d5e', { align: 'right', font: T.FONT_MONO });
        if (visible > 0 || i <= act) drawTokens(ctx, LINES[i], codeX, y, visible);
        if (i === act) {
          // 光标
          const part = LINES[i].slice(0, Math.max(0, visible));
          const cw = ctx.measureText(part).width;
          const blink = (T.mod(t * 2.2, 1) < 0.62) || (cur.typing);
          if (blink) { ctx.fillStyle = '#f6c177'; ctx.fillRect(codeX + cw + 0.5, y - 11.5, 1.8, 14.5); }
        }
      }
      ctx.restore();
      // 状态栏
      ctx.fillStyle = '#0f141c'; ctx.fillRect(0, 698, W, 22);
      ctx.fillStyle = '#1e2935'; ctx.fillRect(0, 698, W, 1);
      T.text(ctx, '⎇ main    pelican.svg    SVG    Ln ' + (cur.cursorLine + 1) + ', Col ' + (cur.vis[cur.cursorLine] > 0 ? cur.vis[cur.cursorLine] : 1), 14, 713, 11, '#6b7a8c', { font: T.FONT_MONO });
      T.text(ctx, cur.done ? '✓ 0 张手绘图  ·  0 秒录音' : '● 输入中…', 668, 713, 11, cur.done ? '#7ee787' : '#f6c177', { align: 'right', font: T.FONT_MONO, weight: 700 });
      // 右侧预览面板（SVG 卡片本身是 DOM 元素 #liveWrap）
      ctx.fillStyle = 'rgba(255,255,255,.10)';
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1.5;
      T.rr(ctx, 711, 123, 532, 517, 9); ctx.stroke();
      // 预览头
      T.text(ctx, 'PREVIEW', 722, 96, 11, '#6b7a8c', { font: T.FONT_SANS, weight: 700, spacing: 3 });
      ctx.fillStyle = '#182230'; T.rr(ctx, 798, 78, 116, 24, 6); ctx.fill();
      T.text(ctx, 'pelican.svg', 810, 94.5, 12, '#c9d1d9', { font: T.FONT_MONO, weight: 700 });
      ctx.fillStyle = '#7ee787'; ctx.beginPath(); ctx.arc(1162, 90, 4, 0, 6.3); ctx.fill();
      T.text(ctx, cur.done ? 'RENDERED' : 'LIVE', 1172, 94, 11, cur.done ? '#7ee787' : '#8b98a8', { font: T.FONT_MONO, weight: 700, spacing: 2 });
      T.text(ctx, '0 hand-drawn images  ·  0 s recorded audio', 977, 664, 11.5, '#8b98a8', { align: 'center', font: T.FONT_MONO });
      T.text(ctx, 'p5.js  ·  p5.brush  ·  Web Audio', 977, 682, 10.5, '#5f6d7d', { align: 'center', font: T.FONT_MONO, spacing: 1 });
      // 同步 SVG 路径显现
      if (!measured) measure();
      const allDone = lt > ends[ends.length - 1] + 0.5;
      for (const it of items) {
        const p = allDone ? 1 : T.clamp((lt - ends[it.line] - it.ord * 0.03) / 0.36, 0, 1);
        if (it._p === p) continue;
        it._p = p;
        it.el.style.opacity = p <= 0 ? '0' : '1';
        if (p <= 0) continue;
        const e = T.easeOut(p);
        it.el.style.strokeDashoffset = (it.len * (1 - e)).toFixed(1);
        if (it.hasFill) it.el.style.fillOpacity = T.smooth(T.clamp((p - 0.5) / 0.5, 0, 1)).toFixed(3);
      }
    },
    _state(lt) {
      const vis = [], n = LINES.length;
      let cursorLine = n - 1, cursorChars = 0, typing = false, done = true;
      for (let i = 0; i < n; i++) {
        const s = starts[i], e = ends[i], len = LINES[i].length;
        if (lt >= e) vis.push(len);
        else if (lt <= s) { vis.push(-1); if (done) { cursorLine = i; cursorChars = 0; done = false; typing = false; } }
        else {
          const k = Math.floor((lt - s) / (e - s) * len);
          vis.push(k);
          cursorLine = i; cursorChars = k; typing = true; done = false;
        }
      }
      // 把光标停在当前（或最后已完成）的可见行上
      if (lt > ends[n - 1]) { cursorLine = n - 1; cursorChars = LINES[n - 1].length; typing = false; }
      // 可见字数：当前行按敲出的字数，后续行 -1
      const visOut = [];
      for (let i = 0; i < n; i++) {
        const s = starts[i], e = ends[i], len = LINES[i].length;
        if (lt >= e) visOut.push(len);
        else if (lt <= s) visOut.push(-1);
        else visOut.push(Math.floor((lt - s) / (e - s) * len));
      }
      // 当前行索引：正在输入的行，否则最后一行已完成行
      let act = n - 1;
      if (lt < ends[n - 1]) { act = n - 1; for (let i = 0; i < n; i++) if (lt < ends[i]) { act = i; break; } }
      const isDone = lt > ends[n - 1] + 0.35;
      return { vis: visOut, cursorLine: act, cursorChars, typing, done: isDone };
    },
  };

  const TOKEN_RE = /(<!--.*?-->|<\/?[a-zA-Z][\w-]*|\/?>|"[^"]*"|#[0-9a-fA-F]{3,8}|\b\d+(?:\.\d+)?\b|[a-zA-Z-]+(?==)|[={}()\/])/g;
  function drawTokens(ctx, text, x, y, maxChars) {
    if (maxChars <= 0) return;
    let used = 0, last = 0, m;
    const put = (str, col) => {
      if (!str || used >= maxChars) return;
      if (used + str.length > maxChars) str = str.slice(0, maxChars - used);
      ctx.fillStyle = col; ctx.fillText(str, x, y);
      x += ctx.measureText(str).width; used += str.length;
    };
    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(text)) && used < maxChars) {
      if (m.index > last) put(text.slice(last, m.index), '#c9d1d9');
      const s = m[0];
      let col = '#c9d1d9';
      if (s.startsWith('<!--')) col = '#6f8296';
      else if (s.startsWith('<')) col = '#7ee787';
      else if (s === '>' || s === '/>') col = '#7ee787';
      else if (s.startsWith('"')) col = '#a5d6ff';
      else if (s.startsWith('#')) col = '#ffa657';
      else if (/^\d/.test(s)) col = '#f2cc60';
      else if (s.endsWith('=')) col = '#79c0ff';
      else col = '#8b949e';
      put(s, col);
      last = m.index + s.length;
    }
    if (used < maxChars && last < text.length) put(text.slice(last), '#c9d1d9');
  }
})();

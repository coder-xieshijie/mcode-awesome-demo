/* 20 代码编辑器：左侧逐行打出 SVG 源码，右侧是真实的 <svg> DOM，
   每打出一行，对应的那一组路径就用 stroke-dashoffset 一笔笔画出来；写完后颜色淡入。 */
(function () {
  const T = window.T, W = T.W, H = T.H;
  const NS = 'http://www.w3.org/2000/svg';
  const TYPE_START = 0.85, FILL_DUR = 0.9, LINE_H = 19, CODE_X = 58, CODE_Y0 = 86;
  const SX = 250, SY = 431, SC = 1.03;
  const TX = (x) => SX + (x - 505) * SC, TY = (y) => SY + (y - 594) * SC;
  const TRANSFORM = (p) => [TX(p[0]), TY(p[1])];
  const round = (v) => Math.round(v * 10) / 10;
  function pathD(pts, close) {
    if (!pts || !pts.length) return '';
    let d = 'M' + round(pts[0][0]) + ' ' + round(pts[0][1]);
    for (let i = 1; i < pts.length; i++) d += 'L' + round(pts[i][0]) + ' ' + round(pts[i][1]);
    if (close !== false) d += 'Z';
    return d;
  }
  function circ(cx, cy, r, n) {
    return TRANSFORM_PTS(T.ellipsePts(cx, cy, r, r, n || 28, 0));
  }
  function TRANSFORM_PTS(pts) { return pts.map(TRANSFORM); }
  function arcRaw(cx, cy, rx, ry, a0, a1, n) { return TRANSFORM_PTS(T.arcPts(cx, cy, rx, ry, a0, a1, n || 24)); }

  // ---------- 源码行 ----------
  const LINES = [
    { s: '<!-- pelican.svg · 20 frames, zero hand-drawn images -->' },
    { s: '<svg viewBox="0 0 500 450" xmlns="http://www.w3.org/2000/svg">' },
    { s: '  <g id="wheels" fill="none" stroke="#1e1b18" stroke-width="8">' },
    { s: '    <path d="M… two rims, 24 spokes, 2 hubs …"/>', g: 'gWheels' },
    { s: '  </g>' },
    { s: '  <g id="frame" fill="none" stroke="#2f6f73" stroke-width="7">' },
    { s: '    <path d="M… tubes, fork, bars, chainring …"/>', g: 'gFrame' },
    { s: '  </g>' },
    { s: '  <g id="basket" stroke="#1e1b18" stroke-width="5">' },
    { s: '    <path d="M… wicker basket + one fish …"/>', g: 'gBasket' },
    { s: '  </g>' },
    { s: '  <g id="legs" fill="#f08b23" stroke="#1e1b18" stroke-width="6">' },
    { s: '    <path d="M… hip → knee → pedal, twice …"/>', g: 'gLegs' },
    { s: '  </g>' },
    { s: '  <g id="body" fill="#faf6ec" stroke="#1e1b18" stroke-width="6">' },
    { s: '    <path d="M… tail feathers + round belly …"/>', g: 'gTailBody' },
    { s: '  </g>' },
    { s: '  <g id="wing" fill="#faf6ec" stroke="#1e1b18" stroke-width="6">' },
    { s: '    <path d="M… folded wing, black primaries …"/>', g: 'gWing' },
    { s: '  </g>' },
    { s: '  <g id="scarf" fill="#d6452b" stroke="#1e1b18" stroke-width="5">' },
    { s: '    <path d="M… two ribbons + one knot …"/>', g: 'gScarf' },
    { s: '  </g>' },
    { s: '  <g id="neck" fill="#faf6ec" stroke="#1e1b18" stroke-width="6">' },
    { s: '    <path d="M… s-curved neck + crown + head …"/>', g: 'gNeckHead' },
    { s: '  </g>' },
    { s: '  <g id="pouch+bill" stroke="#1e1b18" stroke-width="6">' },
    { s: '    <path d="M… yellow pouch + long orange bill …"/>', g: 'gBillPouch' },
    { s: '  </g>' },
    { s: '  <path id="eye" d="M… pupil + glint …" fill="#1e1b18"/>', g: 'gEye' },
    { s: '</svg>' },
  ];

  // ---------- 语法着色 ----------
  const COL = { str: '#ce9178', tag: '#569cd6', attr: '#9cdcfe', punc: '#808080', plain: '#d4d4d4', comment: '#6a9955', num: '#b5cea8' };
  const tokenCache = [];
  function tokensFor(i) { return tokenCache[i] || (tokenCache[i] = tokenize(LINES[i].s)); }
  function tokenize(s) {
    if (s.trim().startsWith('<!--')) return [{ t: s, c: COL.comment }];
    const out = []; const re = /("(?:[^"\\]|\\.)*")|(<\/?[a-zA-Z0-9+:-]+|\/?>)|([a-zA-Z_:][\w:.-]*(?==))|(\s+)|([^\s"'<>]+)/g;
    let m;
    while ((m = re.exec(s))) {
      if (m[1]) out.push({ t: m[1], c: COL.str });
      else if (m[2]) out.push({ t: m[2], c: COL.tag });
      else if (m[3]) out.push({ t: m[3], c: COL.attr });
      else if (m[4]) out.push({ t: m[4], c: COL.plain });
      else {
        const w = m[5];
        if (/^[0-9.]+$/.test(w)) out.push({ t: w, c: COL.num });
        else if (/^[=/]+$/.test(w)) out.push({ t: w, c: COL.punc });
        else out.push({ t: w, c: COL.plain });
      }
    }
    return out;
  }

  const E = (T.editor = {
    END_U: 11.0,
    groups: {}, groupOfEl: [], schedule: [], typeEnd: 0, fillStart: 0, fillEnd: 0,
    built: false, visible: false, fillA: -1, lastP: {},
  });

  // ---------- 构建真实 SVG DOM ----------
  E.build = function () {
    if (this.built) return;
    const svg = document.getElementById('svgArt');
    if (!svg) return;
    svg.innerHTML = '';
    this.groups = {};
    const ids = ['gWheels', 'gFrame', 'gBasket', 'gLegs', 'gTailBody', 'gWing', 'gScarf', 'gNeckHead', 'gBillPouch', 'gEye'];
    for (const id of ids) {
      const g = document.createElementNS(NS, 'g'); g.setAttribute('id', id); svg.appendChild(g);
      this.groups[id] = []; this.domGroups = this.domGroups || {}; this.domGroups[id] = g;
    }
    const add = (gid, pts, o) => {
      o = o || {};
      const d = pathD(pts, o.close !== false);
      if (!d) return;
      const el = document.createElementNS(NS, 'path');
      el.setAttribute('d', d);
      const hasFill = !!o.fill && o.fill !== 'none';
      const hasStroke = !!o.stroke;
      el.setAttribute('fill', hasFill ? o.fill : 'none');
      if (hasStroke) {
        el.setAttribute('stroke', o.stroke); el.setAttribute('stroke-width', String(o.sw || 2)); el.setAttribute('pathLength', '1');
        el.setAttribute('stroke-linecap', 'round'); el.setAttribute('stroke-linejoin', 'round');
        if (o.dash) el.setAttribute('stroke-dasharray', o.dash);
      } else el.setAttribute('stroke', 'none');
      el.setAttribute('fill-opacity', '0');
      el.style.strokeDasharray = '1'; el.style.strokeDashoffset = '1';
      this.groups[gid].push({ el, hasFill, hasStroke });
      this.domGroups[gid].appendChild(el);
    };

    // 用固定相位摆一个好看的姿势
    const R = T.Rig.makeAt(0.72, {});
    const S = R.s, B = R.bike, K = '#1e1b18';
    const line = (gid, pts, stroke, sw, o) => add(gid, TRANSFORM_PTS(pts), Object.assign({ stroke, sw: sw * S }, o || {}));

    // ---- 车轮 ----
    for (const wh of B.wheels) {
      add('gWheels', circ(wh.c[0], wh.c[1], wh.r, 40), { stroke: K, sw: 9.2 * S });
      add('gWheels', circ(wh.c[0], wh.c[1], wh.r - 4 * S, 40), { stroke: '#cfc7b7', sw: 3.2 * S });
      for (const sp of wh.spokes) line('gWheels', sp, 'rgba(40,36,32,.62)', 1.5);
      add('gWheels', circ(wh.c[0], wh.c[1], 7.5 * S, 20), { fill: '#4a443c', stroke: '#cfc7b7', sw: 2 * S });
      add('gWheels', circ(wh.c[0], wh.c[1], 2.4 * S, 12), { fill: '#1e1b18' });
    }
    // ---- 车架、车把、座、牙盘 ----
    const under = (pts, w) => line('gFrame', pts, K, w + 3.4);
    // 后下叉和座管先画
    for (const t of B.tubes) {
      under([t.a, t.b], t.w / S);
      const col = t.kind === 'head' ? '#225458' : t.kind === 'fork' ? '#2f6f73' : '#2f6f73';
      line('gFrame', [t.a, t.b], col, t.w / S);
    }
    under(B.fork.pts, B.fork.w / S); line('gFrame', B.fork.pts, '#2f6f73', B.fork.w / S);
    // 挡泥板
    for (const wh of B.wheels) add('gFrame', arcRaw(wh.c[0], wh.c[1], wh.r + 7 * S, wh.r + 7 * S, Math.PI * 1.06, Math.PI * 1.94, 22), { stroke: '#225458', sw: 6 * S, close: false });
    for (const ch of B.chain) line('gFrame', ch, '#3b3630', 2.2);
    add('gFrame', circ(B.chainring.c[0], B.chainring.c[1], B.chainring.r, 26), { fill: '#225458', stroke: K, sw: 2.2 * S });
    add('gFrame', circ(B.chainring.c[0], B.chainring.c[1], B.chainring.r * 0.52, 20), { fill: '#cfc7b7', stroke: K, sw: 1.8 * S });
    add('gFrame', circ(B.cog.c[0], B.cog.c[1], B.cog.r, 20), { fill: '#3b3630' });
    for (const ca of B.crankArms) line('gFrame', [ca.from, ca.to], ca.far ? '#2b2824' : '#3b3630', ca.w / S);
    for (const ca of B.crankArms) line('gFrame', [[ca.pedal[0] - 11 * S, ca.pedal[1] + 2 * S], [ca.pedal[0] + 11 * S, ca.pedal[1] + 2 * S]], '#2b2824', 6.6);
    add('gFrame', TRANSFORM_PTS(B.saddle), { fill: '#6f4526', stroke: K, sw: 2.6 * S });
    under(B.stem.pts, B.stem.w / S); line('gFrame', B.stem.pts, '#3b3630', B.stem.w / S);
    under(B.bar.pts, B.bar.w / S); line('gFrame', B.bar.pts, '#3b3630', B.bar.w / S);
    line('gFrame', [B.bar.pts[B.bar.pts.length - 3], B.bar.pts[B.bar.pts.length - 1]], '#6f4526', 8);

    // ---- 前筐与鱼 ----
    add('gBasket', TRANSFORM_PTS(B.basketPoly), { fill: '#b9864d', stroke: K, sw: 2.8 * S });
    // 筐的编织纹
    for (let i = 1; i <= 4; i++) {
      const k = i / 5, x0 = T.lerp(B.basketPoly[0][0], B.basketPoly[3][0], k), x1 = T.lerp(B.basketPoly[1][0], B.basketPoly[2][0], k);
      line('gBasket', [[x0, B.basketPoly[0][1] + 4], [x1, B.basketPoly[1][1] + 4]], '#7c5329', 1.4);
      line('gBasket', [[x0 - 4, B.basketPoly[3][1] - 6], [x1 + 4, B.basketPoly[2][1] - 6]], '#7c5329', 1.4);
    }
    for (let i = 1; i <= 3; i++) { const k = i / 4, y = T.lerp(-244, -190, k) + 594; line('gBasket', [[98 + 11 * k, y], [188 - 11 * k, y]], '#7c5329', 1.4); }
    const F = B.fish;
    add('gBasket', TRANSFORM_PTS(F.tail), { fill: '#3c6f86', stroke: K, sw: 2.2 * S });
    add('gBasket', TRANSFORM_PTS(F.fin), { fill: '#3c6f86', stroke: K, sw: 2.2 * S });
    add('gBasket', TRANSFORM_PTS(F.body), { fill: '#7fb4c9', stroke: K, sw: 2.4 * S });
    add('gBasket', circ(F.eye[0], F.eye[1], 2.5 * S, 12), { fill: K });
    add('gBasket', circ(F.eye[0] - 0.8 * S, F.eye[1] - 0.8 * S, 0.8 * S, 8), { fill: '#ffffff' });
    add('gBasket', TRANSFORM_PTS(B.basketRim), { fill: '#dcb37b', stroke: K, sw: 2.6 * S });

    // ---- 腿 ----
    for (const l of R.legs) {
      const c1 = l.far ? '#935729' : '#c66b16', c2 = l.far ? '#c66b16' : '#f08b23';
      add('gLegs', TRANSFORM_PTS(l.foot), { fill: c2, stroke: K, sw: 2.4 * S });
      line('gLegs', [l.hip, l.knee, l.ankle], K, 8.2);
      line('gLegs', [l.hip, l.knee, l.ankle], c1, 4.6);
    }

    // ---- 尾羽和身体 ----
    add('gTailBody', TRANSFORM_PTS(R.tail), { fill: '#faf6ec', stroke: K, sw: 3.0 * S });
    add('gTailBody', TRANSFORM_PTS(R.body), { fill: '#faf6ec', stroke: K, sw: 3.0 * S });
    // ---- 翅膀 ----
    add('gWing', TRANSFORM_PTS(R.wing), { fill: '#faf6ec', stroke: K, sw: 2.8 * S });
    add('gWing', TRANSFORM_PTS(R.wingTip), { fill: '#1e1c1a', stroke: K, sw: 2.6 * S });
    for (const f of R.wingFeathers) line('gWing', f, 'rgba(30,27,24,.6)', 1.9, { close: false });
    // ---- 围巾 ----
    add('gScarf', TRANSFORM_PTS(R.scarfTails[0]), { fill: '#a83220', stroke: K, sw: 2.6 * S });
    add('gScarf', TRANSFORM_PTS(R.scarfTails[1]), { fill: '#d6452b', stroke: K, sw: 2.6 * S });
    add('gScarf', TRANSFORM_PTS(R.scarfBand), { fill: '#d6452b', stroke: K, sw: 2.4 * S });
    add('gScarf', circ(R.scarfKnot[0], R.scarfKnot[1], R.scarfKnotR, 18), { fill: '#d6452b', stroke: K, sw: 2.4 * S });
    // ---- 脖子、头冠、头 ----
    add('gNeckHead', TRANSFORM_PTS(R.neck), { fill: '#faf6ec', stroke: K, sw: 3.0 * S });
    for (const cr of R.crest) add('gNeckHead', TRANSFORM_PTS(cr), { fill: '#faf6ec', stroke: K, sw: 2.4 * S });
    add('gNeckHead', TRANSFORM_PTS(R.head), { fill: '#faf6ec', stroke: K, sw: 3.0 * S });
    // ---- 喙囊和上喙 ----
    add('gBillPouch', TRANSFORM_PTS(R.pouch), { fill: '#f9c84b', stroke: K, sw: 3.0 * S });
    line('gBillPouch', R.pouchFold, '#e38f22', 2.2, { close: false });
    line('gBillPouch', R.pouchFold.map((p) => [p[0] + 2 * S, p[1] + 7 * S]), '#ffe6a6', 1.8, { close: false });
    add('gBillPouch', TRANSFORM_PTS(R.bill), { fill: '#f5a425', stroke: K, sw: 3.0 * S });
    add('gBillPouch', TRANSFORM_PTS(R.billTip), { fill: '#e2561f', stroke: K, sw: 2.4 * S });
    line('gBillPouch', R.billLine, '#a8611c', 2.0, { close: false });
    add('gBillPouch', circ(R.bill[0][0] + 22 * S, R.bill[0][1] + 7 * S, 1.4 * S, 8), { fill: K });
    // ---- 眼睛 ----
    add('gEye', circ(R.eye[0], R.eye[1], R.eyeR, 20), { fill: '#1d1a17' });
    add('gEye', circ(R.eye[0] - R.eyeR * 0.3, R.eye[1] - R.eyeR * 0.35, R.eyeR * 0.34, 10), { fill: '#ffffff' });

    // 记录每组由哪一行触发
    for (const id of ids) {
      const rec = { els: this.groups[id], line: -1 };
      this.groups[id] = rec;
    }
    for (let i = 0; i < LINES.length; i++) if (LINES[i].g) this.groups[LINES[i].g].line = i;

    // 打字时间表
    this.schedule = [];
    let acc = TYPE_START;
    for (let i = 0; i < LINES.length; i++) {
      const len = LINES[i].s.length, dur = 0.05 + len * 0.0055;
      this.schedule.push({ start: acc, end: acc + dur, len });
      acc += dur;
    }
    this.typeEnd = acc;
    this.fillStart = acc + 0.1; this.fillEnd = this.fillStart + FILL_DUR;
    this.built = true;
  };

  E.stateAt = function (u) {
    const typed = [];
    let active = -1, ended = true;
    for (let i = 0; i < this.schedule.length; i++) {
      const sc = this.schedule[i];
      if (u >= sc.end) typed.push(sc.len);
      else if (u >= sc.start) { const k = (u - sc.start) / (sc.end - sc.start); typed.push(Math.min(sc.len, Math.floor(k * sc.len))); active = i; ended = false; }
      else { typed.push(0); if (active < 0) active = i; ended = false; }
    }
    if (u >= this.typeEnd) active = LINES.length - 1;
    return { typed, active, done: u >= this.typeEnd };
  };

  E.setVisible = function (vis) {
    if (this.visible === vis) return;
    this.visible = vis;
    const w = document.getElementById('svgWrap');
    if (w) w.style.display = vis ? 'block' : 'none';
  };

  // 每帧同步 SVG 的描线进度和填色
  E.sync = function (u) {
    if (!this.built) this.build();
    const st = this.stateAt(u);
    const fillA = T.smooth((u - this.fillStart) / FILL_DUR);
    for (const id in this.groups) {
      const rec = this.groups[id];
      let p = 0;
      if (rec.line >= 0) {
        const sc = this.schedule[rec.line], n = st.typed[rec.line];
        const frac = n / sc.len;
        p = T.smooth(T.clamp((frac - 0.24) / 0.62, 0, 1));
      }
      if (this.lastP[id] === p && this.fillA === fillA) continue;
      this.lastP[id] = p;
      for (const e of rec.els) {
        if (e.hasStroke) e.el.style.strokeDashoffset = String(Math.round((1 - p) * 1000) / 1000);
        if (e.hasFill) e.el.style.fillOpacity = String(Math.round(fillA * 100) / 100);
      }
    }
    this.fillA = fillA;
    return { st, fillA };
  };

  // 左侧编辑器画面（画在 p5 的离屏 2D 缓冲里）
  // 第 20 幅：代码编辑器
  T.reg({
    id: 'editor', zh: '代码编辑器', en: 'CODE EDITOR', era: '此刻',
    accent: '#7ee787', swatch: '#161b22', caption: false,
    draw(c, u, t, s) { T.editor.draw(c, u, t, s); },
  });

  E.draw = function (c, u, t, s) {
    const st = this.stateAt(u), fillA = T.smooth((u - this.fillStart) / FILL_DUR);
    // 背景
    c.fillStyle = '#0d1117'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#0f141a'; c.fillRect(648, 36, W - 648, 656);
    // 标题栏
    c.fillStyle = '#090c10'; c.fillRect(0, 0, W, 36);
    c.fillStyle = '#21262d'; c.fillRect(0, 36, W, 1);
    for (const [x, col] of [[24, '#ff5f57'], [46, '#febc2e'], [68, '#28c840']]) { c.fillStyle = col; c.beginPath(); c.arc(x, 18, 6, 0, T.PI2); c.fill(); }
    T.text(c, 'pelican.svg — 二十道画框 / Twenty Frames', 640, 23, { font: T.fonts.sans, weight: '500', size: 13, color: '#8b949e', align: 'center' });
    T.text(c, 'SVG · UTF-8 · LF', 1262, 23, { font: T.fonts.mono, size: 11, color: '#6e7681', align: 'right' });
    // 标签栏
    c.fillStyle = '#161b22'; c.fillRect(0, 37, 206, 29);
    c.fillStyle = '#f78166'; c.fillRect(0, 37, 206, 2);
    c.fillStyle = '#ff9f5a'; c.beginPath(); c.arc(22, 55, 4.5, 0, T.PI2); c.fill();
    T.text(c, 'pelican.svg', 36, 59, { font: T.fonts.mono, size: 12.5, color: '#e6edf3' });
    T.text(c, '×', 186, 59, { font: T.fonts.sans, size: 14, color: '#8b949e' });
    T.text(c, 'score.js', 224, 59, { font: T.fonts.mono, size: 12.5, color: '#6e7681' });
    c.fillStyle = '#21262d'; c.fillRect(0, 65, 648, 1);
    // 行号栏
    c.fillStyle = 'rgba(1,4,9,.35)'; c.fillRect(0, 66, 48, 626);
    c.fillStyle = '#21262d'; c.fillRect(48, 66, 1, 626);

    // 代码
    c.save();
    c.font = '500 12px ' + T.fonts.mono;
    c.textBaseline = 'alphabetic';
    for (let i = 0; i < LINES.length; i++) {
      const y = CODE_Y0 + i * LINE_H;
      if (y > 686) break;
      const active = i === st.active && !st.done;
      if (active) { c.fillStyle = 'rgba(110,118,129,.14)'; c.fillRect(48, y - 13, 592, LINE_H); c.fillStyle = '#f78166'; c.fillRect(0, y - 13, 2, LINE_H); }
      const numCol = active ? '#e6edf3' : (st.typed[i] > 0 ? '#8b949e' : '#484f58');
      T.text(c, String(i + 1), 38, y, { font: T.fonts.mono, size: 11, color: numCol, align: 'right' });
      const toks = tokensFor(i);
      let remain = st.typed[i], x = CODE_X;
      const hasTyped = remain > 0 || (st.typed[i] === 0 && !active && i > st.active);
      if (remain <= 0) continue;
      for (const tk of toks) {
        if (remain <= 0) break;
        const part = tk.t.length <= remain ? tk.t : tk.t.slice(0, remain);
        remain -= part.length;
        c.font = '500 12px ' + T.fonts.mono;
        // 注释和字符串颜色不同，其余按 token 颜色
        c.fillStyle = tk.c; c.fillText(part, x, y);
        x += c.measureText(part).width;
      }
      // 正在输入的行：光标
      if (active && i === st.active) {
        const blink = Math.sin(t * 11) > -0.25;
        if (blink) { c.fillStyle = '#e6edf3'; c.fillRect(x + 1, y - 11, 2, 14); }
      }
    }
    c.restore();
    // 写完后在最后一行闪一下完成光标
    if (st.done) {
      const blink = Math.sin(t * 5) > 0;
      if (blink) {
        const li = LINES.length - 1, y = CODE_Y0 + li * LINE_H;
        let x = CODE_X; c.font = '500 12px ' + T.fonts.mono; for (const tk of tokensFor(li)) x += c.measureText(tk.t).width;
        c.fillStyle = '#e6edf3'; c.fillRect(x + 2, y - 11, 2, 14);
      }
    }
    // 右侧预览区的点阵
    c.fillStyle = 'rgba(110,140,170,.16)';
    for (let y = 60; y < 690; y += 24) for (let x = 672; x < W; x += 24) c.fillRect(x, y, 1.6, 1.6);
    c.fillStyle = '#21262d'; c.fillRect(648, 36, 1, 656);

    // 预览卡片
    c.save();
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 36; c.shadowOffsetY = 18;
    c.fillStyle = '#efe5cf'; T.rr(c, 686, 64, 558, 582, 14); c.fill();
    c.restore();
    const cg = c.createLinearGradient(686, 64, 686, 646); cg.addColorStop(0, '#f5eddc'); cg.addColorStop(1, '#e9dcc3');
    c.fillStyle = cg; T.rr(c, 686, 64, 558, 582, 14); c.fill();
    // 纸面斑点
    if (!this.speckles) { const Q = T.rng(707); this.speckles = []; for (let i = 0; i < 220; i++) this.speckles.push([696 + Q() * 538, 74 + Q() * 562, 0.8 + Q() * 1.8, 0.03 + Q() * 0.06, Q() < 0.5]); }
    c.save(); T.rr(c, 686, 64, 558, 582, 14); c.clip();
    for (const sp of this.speckles) { c.fillStyle = sp[4] ? 'rgba(95,70,40,' + sp[3] + ')' : 'rgba(255,252,240,' + (sp[3] * 2.4) + ')'; c.beginPath(); c.arc(sp[0], sp[1], sp[2], 0, T.PI2); c.fill(); }
    c.restore();
    // 卡片描边与阴影高光
    c.strokeStyle = 'rgba(50,38,24,.65)'; c.lineWidth = 1.5; T.rr(c, 686.5, 64.5, 557, 581, 14); c.stroke();
    c.fillStyle = 'rgba(60,46,28,.45)'; c.fillRect(704, 101, 522, 1);
    // 预览卡头部
    c.fillStyle = '#e2561f'; c.beginPath(); c.arc(712, 86, 4.2, 0, T.PI2); c.fill();
    T.text(c, 'pelican.svg', 724, 90, { font: T.fonts.mono, weight: '700', size: 12.5, color: '#3a2e20' });
    T.text(c, 'LIVE SVG PREVIEW', 1226, 90, { font: T.fonts.mono, weight: '600', size: 10, color: '#85725a', align: 'right', ls: 1.6 });
    // 四角的裁切记号
    c.strokeStyle = 'rgba(58,46,32,.45)'; c.lineWidth = 1.4;
    for (const [x, y, sx, sy] of [[704, 112, 1, 1], [1226, 112, -1, 1], [704, 578, 1, -1], [1226, 578, -1, -1]]) { c.beginPath(); c.moveTo(x + sx * 12, y); c.lineTo(x, y); c.lineTo(x, y + sy * 12); c.stroke(); }
    // 底部说明
    T.text(c, '0 images · 0 recorded audio · 100% code', 706, 608, { font: T.fonts.mono, size: 10.5, color: '#6d5c45' });
    const doneAll = st.done && fillA > 0.99;
    T.text(c, doneAll ? '✓ SVG complete · 20 / 20' : (st.done ? 'applying fills…' : 'typing SVG, line ' + String(st.active + 1).padStart(2, '0') + ' / ' + LINES.length), 1224, 608, { font: T.fonts.mono, weight: '600', size: 10.5, color: doneAll ? '#2f7d4a' : '#b05a2a', align: 'right' });
    // 进度条
    c.fillStyle = 'rgba(70,54,34,.18)'; T.rr(c, 706, 620, 518, 4, 2); c.fill();
    c.fillStyle = '#e2561f'; T.rr(c, 706, 620, Math.max(4, 518 * T.clamp((u - TYPE_START) / (this.fillEnd - TYPE_START), 0, 1)), 4, 2); c.fill();
    // 全部写完后，卡片边缘亮一下
    if (doneAll) {
      const gl = 0.5 + 0.5 * Math.sin(t * 3.2);
      c.save(); c.strokeStyle = 'rgba(226,134,60,' + (0.22 + gl * 0.25) + ')'; c.lineWidth = 2.4; T.rr(c, 686, 64, 558, 582, 14); c.stroke(); c.restore();
    }
    // 20 / 20 的角标
    T.text(c, '20', 704, 652, { font: T.fonts.serif, weight: '700', size: 20, color: 'rgba(255,255,255,.10)' });

    // 状态栏
    c.fillStyle = '#090c10'; c.fillRect(0, 692, W, 28);
    c.fillStyle = '#21262d'; c.fillRect(0, 692, W, 1);
    c.fillStyle = '#f78166'; c.fillRect(12, 702, 14, 10);
    T.text(c, 'main', 34, 711, { font: T.fonts.mono, size: 11.5, color: '#c9d1d9' });
    const cur = st.typed[st.active] || 0;
    T.text(c, 'Ln ' + (st.active + 1) + ', Col ' + (cur + 1), 100, 711, { font: T.fonts.mono, size: 11.5, color: '#8b949e' });
    T.text(c, '0 images · 0 audio', 270, 711, { font: T.fonts.mono, size: 11.5, color: '#8b949e' });
    T.text(c, 'SVG · 10 groups · ' + (fillA > 0.99 ? 'complete' : 'drawing') + ' · 20 / 20', 1264, 711, { font: T.fonts.mono, size: 11.5, color: fillA > 0.99 ? '#7ee787' : '#8b949e', align: 'right' });
  };
})();

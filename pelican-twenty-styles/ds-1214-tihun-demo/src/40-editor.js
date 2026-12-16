/* 第 20 幅：代码编辑器。右边是真正被逐行写出来的 SVG，左边是同一组 SVG 的代码。
   代码区里的 d 属性为了排版做了截断；DOM 里的 SVG 是完整路径。 */
(function () {
  const T = window.T, W = T.W, H = T.H;
  const INK = '#172028';
  const PAPER = '#f3ecdc';
  const CODE_X = 78, CODE_Y = 100, LINE_H = 24, FONT_SIZE = 14.5;
  const LINE_START = 0.55, LINE_STEP = 0.205, TYPE_TIME = 0.12;
  const svgWrap = () => document.getElementById('svgWrap');
  const svgEl = () => document.getElementById('svgArt');
  let codeWidth = 8.4;

  function d(pts, close) {
    if (!pts || !pts.length) return '';
    let s = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (let i = 1; i < pts.length; i++) s += ' L' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1);
    return s + (close === false ? '' : ' Z');
  }
  function lines(segs) {
    return segs.map(([a, b]) => 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ' L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1)).join(' ');
  }
  function drawEl(dd, fill, stroke, sw) {
    return '<path class="draw" d="' + dd + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') +
      '" stroke-width="' + (sw || 3) + '" stroke-linejoin="round" stroke-linecap="round" pathLength="1"' +
      (fill && fill !== 'none' ? ' data-fill="1"' : '') + '/>';
  }
  function fadeEl(dd, fill) {
    return '<path class="fade" d="' + dd + '" fill="' + fill + '"/>';
  }
  function curlD(cx, cy, rx, ry, n, phase) {
    const pts = [];
    for (let i = 0; i <= n; i++) { const a = phase + i / n * Math.PI * 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return d(pts, false);
  }

  function buildSvg() {
    const r = T.rig({ x: 230, y: 430, scale: 0.58, bob: 0, nod: 0, crank: 0.85, wheel: 0.65, wave: 1.2, open: 0.15 });
    const body = '#fffaf0', wing = '#e3dbc8', wingShade = '#8b8170', bill = '#e7a23b', tip = '#d18b2f';
    const pouch = '#f0c261', scarf = '#d5523a', leg = '#d68642';
    const frame = '#274b54', tire = '#1f1b16', rim = '#c4b08a', saddle = '#3a2b21';
    const sw = 3.1;
    const parts = [];

    parts.push({ id: 'bg', svg: '<rect class="fade" x="0" y="0" width="460" height="480" fill="' + PAPER + '"/>' });
    parts.push({ id: 'sun', svg: '<circle class="fade" cx="348" cy="96" r="42" fill="#e6ae4f"/>' });
    parts.push({ id: 'hills', svg: fadeEl('M0 378 Q 118 326 238 370 Q 350 406 460 356 L460 480 L0 480 Z', '#cfd2b5') });
    parts.push({ id: 'ground', svg: drawEl('M0 430 H460', null, '#8d7953', 2.4) });
    parts.push({ id: 'tail', svg: drawEl(d(r.tail), '#e5dcc8', INK, sw) });
    parts.push({
      id: 'legFar', svg: drawEl(lines([r.legs[0].thigh, r.legs[0].shank]), null, '#a85e2c', 6) +
        drawEl(d(r.legs[0].footPoly), '#b86a33', INK, 2.4),
    });
    const rimRx = r.bike.wheelR - 4;
    parts.push({
      id: 'wheels', svg:
        '<circle class="draw" cx="' + r.bike.rear[0].toFixed(1) + '" cy="' + r.bike.rear[1].toFixed(1) + '" r="' + rimRx.toFixed(1) + '" fill="none" stroke="' + tire + '" stroke-width="6.5" pathLength="1"/>' +
        '<circle class="draw" cx="' + r.bike.front[0].toFixed(1) + '" cy="' + r.bike.front[1].toFixed(1) + '" r="' + rimRx.toFixed(1) + '" fill="none" stroke="' + tire + '" stroke-width="6.5" pathLength="1"/>' +
        '<circle class="draw" cx="' + r.bike.rear[0].toFixed(1) + '" cy="' + r.bike.rear[1].toFixed(1) + '" r="' + (r.bike.wheelR - 14).toFixed(1) + '" fill="none" stroke="' + rim + '" stroke-width="1.8" pathLength="1"/>' +
        '<circle class="draw" cx="' + r.bike.front[0].toFixed(1) + '" cy="' + r.bike.front[1].toFixed(1) + '" r="' + (r.bike.wheelR - 14).toFixed(1) + '" fill="none" stroke="' + rim + '" stroke-width="1.8" pathLength="1"/>' +
        drawEl(lines(r.bike.spokeLines), null, '#5b5446', 1.15) +
        '<circle class="fade" cx="' + r.bike.rear[0].toFixed(1) + '" cy="' + r.bike.rear[1].toFixed(1) + '" r="4.4" fill="' + tire + '"/>' +
        '<circle class="fade" cx="' + r.bike.front[0].toFixed(1) + '" cy="' + r.bike.front[1].toFixed(1) + '" r="4.4" fill="' + tire + '"/>',
    });
    parts.push({
      id: 'frame', svg:
        drawEl(lines(r.bike.frameLines), null, frame, 4.7) +
        drawEl(d(r.bike.handlebar, false), null, frame, 4.1) +
        drawEl(lines(r.bike.chain), null, '#8a8170', 1.2),
    });
    parts.push({ id: 'saddle', svg: drawEl(d(r.bike.saddle), saddle, INK, 2.3) });
    parts.push({
      id: 'crank', svg:
        '<circle class="draw" cx="' + r.bike.chainring.cx.toFixed(1) + '" cy="' + r.bike.chainring.cy.toFixed(1) + '" r="' + r.bike.chainring.r.toFixed(1) + '" fill="none" stroke="#3b3830" stroke-width="2.6" pathLength="1"/>' +
        drawEl(lines([r.bike.crank.armA, r.bike.crank.armB]), null, '#3b3830', 3.4) +
        '<rect class="fade" x="' + (r.bike.crank.pedalA[0] - 10).toFixed(1) + '" y="' + (r.bike.crank.pedalA[1] - 3).toFixed(1) + '" width="20" height="6" rx="2" fill="#2a2620"/>' +
        '<rect class="fade" x="' + (r.bike.crank.pedalB[0] - 10).toFixed(1) + '" y="' + (r.bike.crank.pedalB[1] - 3).toFixed(1) + '" width="20" height="6" rx="2" fill="#2a2620"/>',
    });
    parts.push({ id: 'body', svg: drawEl(d(r.body), body, INK, sw) });
    parts.push({ id: 'scarf', svg: drawEl(d(r.scarf), scarf, INK, 2.6) });
    const near = r.legs[1];
    parts.push({
      id: 'legNear', svg: drawEl(lines([near.thigh, near.shank]), null, leg, 6.4) +
        drawEl(d(near.footPoly), '#e6a05a', INK, 2.4),
    });
    parts.push({ id: 'neck', svg: drawEl(d(r.neck), body, INK, sw) });
    parts.push({ id: 'wing', svg: drawEl(d(r.wing), wing, INK, sw) + drawEl(lines(r.wingLines), null, wingShade, 1.5) });
    parts.push({ id: 'head', svg: drawEl(d(r.head), body, INK, sw) });
    parts.push({ id: 'pouch', svg: drawEl(d(r.pouch), pouch, INK, sw) + drawEl(lines([[r.bill[0], r.pouch[4]], [r.pouch[4], r.bill[5]]]), null, '#b87738', 1.3) });
    parts.push({ id: 'bill', svg: drawEl(d(r.bill), bill, INK, sw) + drawEl(d([r.bill[4], r.bill[5], r.bill[6], r.bill[7]]), tip, 'none', 0) });
    parts.push({
      id: 'eye', svg:
        '<circle class="fade" cx="' + r.eye.x.toFixed(1) + '" cy="' + r.eye.y.toFixed(1) + '" r="' + (r.eye.r * 1.35).toFixed(1) + '" fill="#fff8e7"/>' +
        '<circle class="fade" cx="' + r.eye.x.toFixed(1) + '" cy="' + r.eye.y.toFixed(1) + '" r="' + (r.eye.r * 0.62).toFixed(1) + '" fill="#1c1813"/>',
    });

    const ab = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
    const code = [
      ['<svg viewBox="0 0 460 480">', null],
      ['  <rect width="460" height="480" fill="' + PAPER + '"/>', 'bg'],
      ['  <circle cx="348" cy="96" r="42" fill="#e6ae4f"/>', 'sun'],
      ['  <path class="hills" d="M0 378Q118 326 238 370T460 356Z" fill="#cfd2b5"/>', 'hills'],
      ['  <path class="ground" d="M0 430H460" stroke="#8d7953"/>', 'ground'],
      ['  <path class="tail" d="' + ab(d(r.tail), 40) + '" fill="#e5dcc8"/>', 'tail'],
      ['  <path class="leg far" d="' + ab(lines([r.legs[0].thigh, r.legs[0].shank]), 36) + '" stroke="#a85e2c"/>', 'legFar'],
      ['  <g class="wheels" fill="none" stroke="' + INK + '">  <circle .../>  <circle .../>', 'wheels'],
      ['  <path class="frame" d="' + ab(lines(r.bike.frameLines), 40) + '" stroke="' + frame + '"/>', 'frame'],
      ['  <path class="saddle" d="' + ab(d(r.bike.saddle), 46) + '" fill="' + saddle + '"/>', 'saddle'],
      ['  <path class="crank" d="' + ab(lines([r.bike.crank.armA, r.bike.crank.armB]), 38) + '" stroke="#3b3830"/>', 'crank'],
      ['  <path class="body" d="' + ab(d(r.body), 38) + '" fill="' + body + '"/>', 'body'],
      ['  <path class="scarf" d="' + ab(d(r.scarf), 42) + '" fill="' + scarf + '"/>', 'scarf'],
      ['  <path class="leg near" d="' + ab(lines([near.thigh, near.shank]), 36) + '" stroke="' + leg + '"/>', 'legNear'],
      ['  <path class="neck" d="' + ab(d(r.neck), 38) + '" fill="' + body + '"/>', 'neck'],
      ['  <path class="wing" d="' + ab(d(r.wing), 38) + '" fill="' + wing + '"/>', 'wing'],
      ['  <path class="head" d="' + ab(d(r.head), 38) + '" fill="' + body + '"/>', 'head'],
      ['  <path class="pouch" d="' + ab(d(r.pouch), 38) + '" fill="' + pouch + '"/>', 'pouch'],
      ['  <path class="bill" d="' + ab(d(r.bill), 38) + '" fill="' + bill + '"/>', 'bill'],
      ['  <circle class="eye" cx="' + r.eye.x.toFixed(0) + '" cy="' + r.eye.y.toFixed(0) + '" r="' + (r.eye.r * 0.7).toFixed(0) + '"/>', 'eye'],
      ['  <!-- 1800 frames · 60 s · 0 images -->', null],
      ['</svg>', null],
    ];
    const maxChars = 64;
    const codeLines = code.map(([s, g]) => ({ code: s.length > maxChars ? s.slice(0, maxChars - 1) + '…' : s, group: g }));
    const lineOfGroup = {};
    codeLines.forEach((l, i) => { if (l.group) lineOfGroup[l.group] = i; });
    // 映射关系中，一个组可能占多行；取第一次出现。
    for (const p of parts) p.line = lineOfGroup[p.id] == null ? 2 : lineOfGroup[p.id];
    svgEl().innerHTML = parts.map((p) => '<g data-part="' + p.id + '">' + p.svg + '</g>').join('');
    const drawn = {};
    for (const p of parts) {
      const g = svgEl().querySelector('[data-part="' + p.id + '"]');
      const draws = Array.from(g.querySelectorAll('.draw'));
      const fades = Array.from(g.querySelectorAll('.fade'));
      for (const el of draws) {
        el.setAttribute('pathLength', '1');
        if (el.dataset.fill) el.style.fillOpacity = '0';
        el.style.strokeDasharray = '1';
        el.style.strokeDashoffset = '1';
      }
      for (const el of fades) el.style.opacity = '0';
      drawn[p.id] = { g, draws, fades };
    }
    this.parts = parts;
    this.drawn = drawn;
    this.codeLines = codeLines;
    this.lineY = (i) => CODE_Y + i * LINE_H;
    // 语法着色的 tokenizer
    this.tokens = codeLines.map((l) => xmlTokens(l.code));
  }

  function xmlTokens(line) {
    const out = [];
    const colors = { comment: '#6b7280', tag: '#7fb4ff', attr: '#e5c07b', string: '#98c379', punct: '#9aa5b1', plain: '#cbd5e1' };
    let i = 0;
    const push = (t, k) => { if (t) out.push({ t, c: colors[k] }); };
    while (i < line.length) {
      if (line.startsWith('<!--', i)) {
        const j = line.indexOf('-->', i);
        const end = j < 0 ? line.length : j + 3;
        push(line.slice(i, end), 'comment'); i = end;
      } else if (line[i] === '"') {
        const j = line.indexOf('"', i + 1);
        const end = j < 0 ? line.length : j + 1;
        push(line.slice(i, end), 'string'); i = end;
      } else if (line[i] === '<') {
        const m = line.slice(i).match(/^<\/?[A-Za-z][\w:-]*/);
        if (m) { push(m[0], 'tag'); i += m[0].length; }
        else { push(line[i], 'punct'); i++; }
      } else if (line.startsWith('/>', i) || line[i] === '>') {
        push(line.startsWith('/>', i) ? '/>' : '>', 'punct'); i += line.startsWith('/>', i) ? 2 : 1;
      } else if (/[A-Za-z_:]/.test(line[i])) {
        const m = line.slice(i).match(/^[A-Za-z_:][\w:.-]*/);
        const name = m[0];
        if (line[i + name.length] === '=') push(name, 'attr'); else push(name, 'plain');
        i += name.length;
      } else {
        let j = i;
        while (j < line.length && !/[<"]/.test(line[j])) j++;
        if (j === i) j++;
        push(line.slice(i, j), 'plain'); i = j;
      }
    }
    return out;
  }

  function setGroupProgress(part, p) {
    const rec = T.editor.drawn && T.editor.drawn[part.id];
    if (!rec) return;
    const fillP = T.smooth((p - 0.55) / 0.4);
    for (const el of rec.draws) {
      el.style.strokeDashoffset = String(1 - p);
      if (el.dataset.fill) el.style.fillOpacity = String(fillP);
    }
    for (const el of rec.fades) el.style.opacity = String(T.smooth(p));
  }

  T.editor = {
    build() {
      if (!svgEl()) return;
      this.buildSvg();
      codeWidth = (() => {
        const c = T.type.ctx;
        c.save(); c.font = '500 ' + FONT_SIZE + 'px ' + T.fonts.mono;
        const w = c.measureText('MMMM').width / 4;
        c.restore(); return w;
      })();
    },
    buildSvg,
    setVisible(on) {
      const wrap = svgWrap();
      if (wrap) wrap.style.display = on ? 'block' : 'none';
    },
    drawP5(u, t) {
      noStroke();
      // 编辑器底色
      fill('#0e1117'); rect(0, 0, W, H);
      fill('#141922'); rect(0, 0, W, 46);
      fill('#0b0e14'); rect(0, 46, 42, H - 46);
      fill('#10131a'); rect(42, 46, 620, H - 46);
      fill('#141923'); rect(662, 46, W - 662, H - 46);
      fill('#0b0d12'); rect(0, H - 28, W, 28);
      stroke('#262c38'); strokeWeight(1); line(0, 46, W, 46); line(42, 46, 42, H - 28); line(662, 46, 662, H - 28);
      line(0, H - 28, W, H - 28);
      // 右栏的细微网格
      stroke('rgba(130,145,170,.04)'); strokeWeight(1);
      for (let x = 680; x < W; x += 22) line(x, 46, x, H - 28);
      for (let y = 50; y < H - 28; y += 22) line(662, y, W, y);
    },
    overlay(u, t) {
      const c = T.type.ctx;
      const lines = this.codeLines || [];
      const total = lines.length;
      // 顶栏的标签
      T.type.text('pelican.svg', 62, 29, { size: 13, font: T.fonts.mono, color: '#e6edf7', letterSpacing: 0.2 });
      T.type.text('×', 206, 29, { size: 13, font: T.fonts.sans, color: 'rgba(230,237,247,.45)' });
      T.type.rect(42, 43, 180, 3, { color: '#e2aa4d' });
      T.type.text('frame.js', 250, 29, { size: 13, font: T.fonts.mono, color: 'rgba(230,237,247,.40)' });
      T.type.text('score.js', 372, 29, { size: 13, font: T.fonts.mono, color: 'rgba(230,237,247,.40)' });
      T.type.text('BETWEEN FRAMES  ·  20 / 20', W - 34, 29, { size: 11, font: T.fonts.mono, color: 'rgba(230,237,247,.38)', align: 'right', letterSpacing: 1.5 });
      // 左侧活动栏
      T.type.text('▤', 21, 86, { size: 17, font: T.fonts.sans, color: 'rgba(230,237,247,.55)', align: 'center' });
      T.type.text('⌕', 21, 126, { size: 20, font: T.fonts.sans, color: 'rgba(230,237,247,.32)', align: 'center' });
      T.type.text('⑂', 21, 166, { size: 18, font: T.fonts.sans, color: 'rgba(230,237,247,.32)', align: 'center' });
      T.type.circle(21, H - 58, 5, { fill: '#e2aa4d' });
      T.type.text('0', 21, H - 34, { size: 10, font: T.fonts.mono, color: 'rgba(230,237,247,.35)', align: 'center' });
      // 行号、代码
      const current = Math.floor((u - LINE_START) / LINE_STEP);
      const allDone = u >= LINE_START + (total - 1) * LINE_STEP + TYPE_TIME;
      for (let i = 0; i < total; i++) {
        const ly = this.lineY(i);
        const start = LINE_START + i * LINE_STEP;
        if (u < start) continue;
        const raw = lines[i].code;
        const k = T.clamp((u - start) / TYPE_TIME, 0, 1);
        const chars = Math.floor(raw.length * k);
        if (i === current && !allDone) {
          noStroke(); fill('rgba(110,140,190,.10)'); rect(42, ly - 15, 620, 23);
        }
        T.type.text(String(i + 1).padStart(2, '0'), 64, ly, { size: 12, font: T.fonts.mono, color: i === current ? 'rgba(230,237,247,.70)' : 'rgba(230,237,247,.26)', align: 'right' });
        // 语法着色
        let shown = 0, x = CODE_X;
        c.save();
        c.font = '500 ' + FONT_SIZE + 'px ' + T.fonts.mono;
        c.textBaseline = 'alphabetic';
        c.textAlign = 'left';
        if ('letterSpacing' in c) c.letterSpacing = '0px';
        for (const tok of this.tokens[i]) {
          if (shown >= chars) break;
          const take = Math.min(tok.t.length, chars - shown);
          c.fillStyle = tok.c;
          c.fillText(tok.t.slice(0, take), x, ly);
          x += take * codeWidth;
          shown += take;
        }
        c.restore();
        if (i === current && !allDone) {
          const blink = Math.sin(t * 11) > -0.2;
          if (blink) {
            noStroke(); fill('#e2aa4d');
            rect(x + 1, ly - 15, 2, 19);
          }
        }
      }
      // 代码底部的空白与当前行
      // 右下预览的标题
      T.type.text('PREVIEW', 686, 75, { size: 11, font: T.fonts.mono, color: 'rgba(230,237,247,.38)', letterSpacing: 2 });
      T.type.text('pelican.svg', 752, 75, { size: 13, font: T.fonts.mono, color: 'rgba(230,237,247,.72)', letterSpacing: 0.5 });
      T.type.text('SVG · 460 × 480', W - 38, 75, { size: 11, font: T.fonts.mono, color: 'rgba(230,237,247,.38)', align: 'right', letterSpacing: 0.8 });
      // status bar
      T.type.text('main*', 60, H - 9, { size: 12, font: T.fonts.mono, color: 'rgba(230,237,247,.58)' });
      T.type.text('✓ 0 errors', 124, H - 9, { size: 12, font: T.fonts.mono, color: 'rgba(125,220,165,.78)' });
      T.type.text('UTF-8   SVG   Spaces: 2', W / 2, H - 9, { size: 12, font: T.fonts.mono, color: 'rgba(230,237,247,.38)', align: 'center' });
      T.type.text('0 images · 0 recordings', W - 38, H - 9, { size: 12, font: T.fonts.mono, color: 'rgba(230,237,247,.44)', align: 'right' });
      // SVG 的逐组进度
      for (const part of this.parts || []) {
        const start = LINE_START + part.line * LINE_STEP + 0.04;
        const p = T.smooth((u - start) / 0.42);
        setGroupProgress(part, p);
      }
    },
  };

  T.reg({
    id: 'code', zh: '代码编辑器', en: 'SVG, line by line · 2026',
    paper: '#0e1117', wipe: '#0e1117', swatch: '#283244', accent: '#e2aa4d',
    noFrame: true, caption: false,
    draw(u, t) { T.editor.drawP5(u, t); },
    overlay(u, t) { T.editor.overlay(u, t); },
  });
})();

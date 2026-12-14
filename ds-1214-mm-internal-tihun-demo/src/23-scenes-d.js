/* 第十六幕到第十九幕：示波器、8-bit 游戏、蒸汽波、矢量蓝图 */
(function () {
  const T = window.T;

  // ---------- 16 示波器 ----------
  T.scene({
    id: 16, key: 'scope', zh: '示波器', en: 'OSCILLOSCOPE', era: '1978 年',
    draw(p, lt, u, gt) {
      // 机壳与屏幕
      p.background('#1b1f1c');
      p.noStroke(); p.fill('#2b302c'); p.rect(0, 0, 1280, 720);
      p.fill('rgba(255,255,255,.05)'); p.rect(0, 0, 1280, 14);
      p.fill('rgba(0,0,0,.35)'); p.rect(0, 706, 1280, 14);
      p.fill('#070d0a'); p.rect(40, 40, 1200, 640, 34);
      p.noFill(); p.stroke('rgba(120,150,130,.25)'); p.strokeWeight(2); p.rect(46, 46, 1188, 628, 30);
      p.noStroke(); p.fill('#03100a'); p.rect(64, 72, 1152, 564, 24);
      // 荧光屏底色与暗角
      const sx0 = 92, sy0 = 100, sw = 1096, sh = 512;
      p.fill('#041209'); p.rect(sx0, sy0, sw, sh, 14);
      for (let i = 0; i < 8; i++) { p.fill(T.rgba('#071b0f', 0.5)); p.rect(sx0 + i * 6, sy0 + i * 6, sw - i * 12, sh - i * 12, 12); }
      // 刻度网格 10×8
      const gx0 = sx0 + 48, gy0 = sy0 + 24, gw = sw - 96, gh = sh - 48;
      p.stroke('rgba(96,220,150,.20)'); p.strokeWeight(1.2);
      for (let i = 0; i <= 10; i++) p.line(gx0 + i * gw / 10, gy0, gx0 + i * gw / 10, gy0 + gh);
      for (let j = 0; j <= 8; j++) p.line(gx0, gy0 + j * gh / 8, gx0 + gw, gy0 + j * gh / 8);
      p.stroke('rgba(96,220,150,.42)'); p.strokeWeight(1.6);
      p.line(gx0 + gw / 2, gy0, gx0 + gw / 2, gy0 + gh); p.line(gx0, gy0 + gh / 2, gx0 + gw, gy0 + gh / 2);
      p.stroke('rgba(96,220,150,.5)'); p.strokeWeight(1.4);
      for (let k = -25; k <= 25; k++) {
        if (k % 5 === 0) continue;
        const x = gx0 + gw / 2 + k * (gw / 50);
        p.line(x, gy0 + gh / 2 - 5, x, gy0 + gh / 2 + 5);
        const y = gy0 + gh / 2 + k * (gh / 40);
        p.line(gx0 + gw / 2 - 5, y, gx0 + gw / 2 + 5, y);
      }
      // 底部方波（CH2，琥珀）与正弦（CH1，绿）
      const traceWave = (fn, color, w, glow) => {
        p.noFill();
        if (glow) { p.stroke(T.rgba(color, 0.14)); p.strokeWeight(w * 4); }
        p.stroke(glow ? T.rgba(color, 0.95) : color); p.strokeWeight(w);
        const pts = [];
        for (let x = gx0; x <= gx0 + gw; x += 4) pts.push([x, fn(x)]);
        T.poly(p, pts, false);
      };
      const baseY2 = gy0 + gh * 0.8, amp2 = 34;
      traceWave((x) => baseY2 - amp2 * Math.sign(Math.sin((x - lt * 190) * 0.022)), '#ffb454', 2.4, true);
      traceWave((x) => baseY2 - amp2 * Math.sign(Math.sin((x - lt * 190) * 0.022)), '#ffb454', 1.2, false);
      const baseY1 = gy0 + gh * 0.62, amp1 = 16;
      traceWave((x) => baseY1 + amp1 * Math.sin((x - lt * 150) * 0.03), '#5dff8f', 2, true);
      // 李萨如图形（右上）
      const lx = gx0 + gw * 0.84, ly = gy0 + gh * 0.2;
      const liss = [];
      for (let k = 0; k <= 80; k++) { const t = k / 80 * Math.PI * 2; liss.push([lx + Math.sin(3 * t + lt * 0.9) * 88, ly + Math.sin(2 * t + 0.6) * 62]); }
      p.noFill(); p.stroke('rgba(93,255,143,.15)'); p.strokeWeight(6); T.poly(p, liss, false);
      p.stroke('rgba(140,255,176,.85)'); p.strokeWeight(1.8); T.poly(p, liss, false);
      // 顶部读数条
      p.noStroke(); p.fill('rgba(4,20,12,.85)'); p.rect(gx0, gy0 - 16, gw, 26, 6);
      // 鹈鹕（双通道示波描线：绿=鹈鹕，琥珀=车，青=围巾）
      const pose = T.poseAt(gt, { x: 610, y: 594, s: 1.62 });
      const rig = T.rig(pose);
      const GREEN = '#63ff96', AMBER = '#ffb454', CYAN = '#6fe8ff';
      const kindOf = (sh) => {
        if (sh.g === 'scarf') return CYAN;
        if (['wheelRear', 'wheelFront', 'frame', 'crank', 'handlebar'].includes(sh.g)) return AMBER;
        return GREEN;
      };
      const swOf = (sh) => /tire/.test(sh.sub) ? 2.8 : /rim/.test(sh.sub) ? 2 : /spoke/.test(sh.sub) ? 1.5 : /frame/.test(sh.g) ? 2.6 : /handlebar/.test(sh.g) ? 2.4 : /wing/.test(sh.g) && sh.sub === 'feather' ? 1.5 : /beak/.test(sh.g) && sh.sub === 'line' ? 1.5 : /crest|pedal/.test(sh.sub) ? 1.8 : 2.1;
      // 先以暗色遮住背景
      p.noStroke();
      for (const sh of rig.list) {
        if (sh.t === 'poly' && sh.closed !== false) { p.fill('rgba(3,13,8,.86)'); T.poly(p, sh.pts, true); }
        else if (sh.t === 'circle' && !/spoke|ring/.test(sh.sub)) { p.fill('rgba(3,13,8,.86)'); p.ellipse(sh.x, sh.y, sh.r * 2, sh.r * 2); }
      }
      const strokeGlow = (pts, close, col, sw, a) => {
        p.noFill();
        p.stroke(T.rgba(col, 0.10 * a)); p.strokeWeight(sw * 5); T.poly(p, pts, close);
        p.stroke(T.rgba(col, 0.22 * a)); p.strokeWeight(sw * 2.4); T.poly(p, pts, close);
        p.stroke(T.rgba(col, 0.95 * a)); p.strokeWeight(sw); T.poly(p, pts, close);
        p.stroke(T.rgba('#f0fff4', 0.85 * a)); p.strokeWeight(sw * 0.42); T.poly(p, pts, close);
      };
      const fl = 0.9 + 0.1 * Math.sin(gt * 26);
      for (const sh of rig.list) {
        const col = kindOf(sh), sw = swOf(sh);
        if (sh.t === 'circle') {
          const pts = T.circlePts(sh.x, sh.y, sh.r, 26);
          if (/ball|glint/.test(sh.sub)) { p.noStroke(); p.fill(col); p.ellipse(sh.x, sh.y, sh.r * 2, sh.r * 2); continue; }
          strokeGlow(pts, true, col, sw, fl);
        } else if (sh.t === 'poly' && sh.closed !== false) {
          strokeGlow(sh.pts, true, col, sw, fl);
        } else {
          strokeGlow(sh.pts, false, col, sw, fl);
        }
      }
      // 亮点与余辉（轮缘）
      for (const wk of ['wheelRear', 'wheelFront']) {
        const wp = rig.anchors[wk], R = 36 * pose.s;
        p.noFill(); p.stroke('rgba(255,180,84,.25)'); p.strokeWeight(6);
        T.poly(p, T.arc(p, wp[0], wp[1], R + 4 + Math.sin(lt * 6) * 2, 0.4, 1.4, 8), false);
      }
      // 屏幕外围绿色辉光
      p.noFill(); p.stroke('rgba(93,255,143,.12)'); p.strokeWeight(18); p.rect(sx0 - 4, sy0 - 4, sw + 8, sh + 8, 16);
    },
    over(ctx, lt, u, gt) {
      const g = '#8dffb6', gd = '#5dff8f';
      ctx.save();
      ctx.shadowColor = 'rgba(93,255,143,.75)'; ctx.shadowBlur = 8;
      T.text(ctx, 'CH1 0.50V   CH2 0.50V', 122, 108, 15, g, { font: T.FONT_MONO, weight: 700, spacing: 1 });
      T.text(ctx, 'M 1.00ms', 1108, 108, 15, g, { font: T.FONT_MONO, weight: 700, align: 'right' });
      T.text(ctx, 'TRIG\'D', 1108, 132, 13, '#ffd28a', { font: T.FONT_MONO, weight: 700, align: 'right' });
      T.text(ctx, 'FREQ 1.200 kHz', 1108, 154, 13, g, { font: T.FONT_MONO, weight: 700, align: 'right' });
      T.text(ctx, 'Vpp 3.40 V', 1108, 176, 13, g, { font: T.FONT_MONO, weight: 700, align: 'right' });
      T.text(ctx, 'OSC-1978  ·  DUAL TRACE', 124, 584, 13, 'rgba(141,255,182,.8)', { font: T.FONT_MONO, weight: 700, spacing: 1.5 });
      T.text(ctx, 'CH1 白鹈鹕  CH2 自行车  XY 围巾', 124, 606, 12, 'rgba(141,255,182,.6)', { font: T.FONT_MONO, spacing: 1 });
      ctx.restore();
      // 扫描线 + 玻璃反光
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.10)';
      for (let y = 0; y < 720; y += 4) ctx.fillRect(0, y, 1280, 1.6);
      const vg = ctx.createRadialGradient(640, 360, 260, 640, 360, 760);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, 1280, 720);
      ctx.restore();
    },
  });

  // ---------- 17 8-bit 游戏 ----------
  const NES = {
    sky: '#5c94fc', white: '#fcfcfc', light: '#a4e4fc', green: '#00a800', dgreen: '#005800', lgreen: '#80d010',
    brown: '#c84c0c', lbrown: '#fc9838', black: '#000000', yellow: '#fcd800', orange: '#fc9838', red: '#d82800',
    grey: '#bcbcbc', dgrey: '#7c7c7c', teal: '#008888', blue: '#0058f8', navy: '#0000bc', pink: '#f878f8', purple: '#6844fc', cream: '#f8d8a8',
  };
  const PIX = 5;
  function R(p, x, y, w, h, col) { p.noStroke(); p.fill(col); p.rect(x * PIX, y * PIX, w * PIX, h * PIX); }

  T.scene({
    id: 17, key: 'game8', zh: '8-bit 游戏', en: '8-BIT PLATFORMER', era: '1988 年',
    draw(p, lt, u, gt) {
      p.background(NES.sky);
      // 云
      const cloud = (x, y) => {
        const c = NES.white;
        R(p, x, y + 4, 12, 4, c); R(p, x + 3, y + 2, 8, 2, c); R(p, x + 5, y, 4, 2, c); R(p, x - 1, y + 5, 14, 2, c);
        R(p, x + 1, y + 8, 9, 1, NES.light);
      };
      cloud(T.mod(214 - lt * 9, 300) - 30, 22); cloud(T.mod(120 - lt * 6, 300) - 20, 46); cloud(T.mod(70 - lt * 11, 300) - 30, 12); cloud(226, 56);
      // 远山
      const hill = (x0, w, h) => {
        for (let i = 0; i < h; i++) { const half = Math.round((i + 1) / h * (w / 2)); R(p, x0 - half, 124 - h + i, half * 2, 1, NES.green); }
        R(p, x0 - 4, 124 - h + 6, 2, 2, NES.dgreen); R(p, x0 + 3, 124 - h + 10, 2, 2, NES.dgreen); R(p, x0 - 8, 124 - h + 12, 2, 2, NES.dgreen);
      };
      hill(56, 84, 36); hill(206, 110, 48);
      // 灌木
      const bush = (x) => { R(p, x, 116, 14, 8, NES.green); R(p, x + 2, 113, 10, 3, NES.green); R(p, x + 4, 111, 6, 2, NES.green); R(p, x + 1, 122, 12, 2, NES.dgreen); };
      bush(T.mod(180 - lt * 47, 280) - 20); bush(T.mod(40 - lt * 47, 280) - 20 + 200 > 256 ? 0 : T.mod(40 - lt * 47, 280) + 200);
      // 问号砖与普通砖
      const item = (x, y, kind) => {
        if (kind === 'q') {
          R(p, x, y, 16, 16, NES.black); R(p, x + 1, y + 1, 14, 14, NES.yellow);
          R(p, x + 1, y + 1, 14, 1, NES.white); R(p, x + 1, y + 1, 1, 14, NES.white);
          R(p, x + 14, y + 2, 1, 13, NES.lbrown); R(p, x + 2, y + 14, 13, 1, NES.lbrown);
          // 问号
          R(p, x + 6, y + 3, 4, 2, NES.brown); R(p, x + 9, y + 5, 2, 2, NES.brown); R(p, x + 7, y + 7, 3, 2, NES.brown); R(p, x + 7, y + 10, 2, 2, NES.brown); R(p, x + 4, y + 4, 2, 2, NES.brown);
        } else {
          R(p, x, y, 16, 16, NES.black); R(p, x + 1, y + 1, 14, 14, NES.brown);
          R(p, x + 1, y + 1, 14, 2, NES.lbrown); R(p, x + 7, y + 1, 1, 14, NES.black); R(p, x + 1, y + 7, 7, 1, NES.black); R(p, x + 9, y + 8, 6, 1, NES.black);
        }
      };
      const blocks = [[30, 48, 'b'], [46, 48, 'q'], [62, 48, 'b'], [150, 48, 'b'], [166, 48, 'q'], [182, 48, 'b'], [198, 48, 'q']];
      for (const b of blocks) { const x = T.mod(b[0] - lt * 46, 300) - 24; if (x > -20 && x < 262) item(x, b[1], b[2]); }
      // 金币（旋转四帧）
      const coin = (x, y, ph) => {
        const fr = Math.floor(T.mod(lt * 8 + ph, 4)), ws = [8, 5, 2, 5][fr];
        R(p, x + 4 - ws / 2, y, ws, 12, NES.yellow); R(p, x + 4 - ws / 2, y + 1, ws, 2, NES.white); R(p, x + 4 - ws / 2, y + 9, ws, 2, NES.lbrown);
        if (fr === 0) R(p, x + 3, y + 3, 2, 6, NES.white);
      };
      coin(46, 24, 0); coin(198, 24, 1.5); coin(168, 70, 0.7);
      // 地面砖块（两层，向左滚动）
      const off = T.mod(lt * 46, 16);
      for (let i = -1; i < 18; i++) {
        const bx = i * 16 - off;
        for (let row = 0; row < 2; row++) {
          const by = 126 + row * 9;
          R(p, bx, by, 16, 9, NES.brown);
          R(p, bx, by, 16, 2, NES.lbrown); R(p, bx + 1, by + 2, 14, 6, NES.brown);
          R(p, bx, by, 1, 9, NES.black); R(p, bx + 8, by + 2, 1, 7, NES.black); R(p, bx + 1, by + 2, 7, 1, NES.black); R(p, bx + 9, by + 6, 7, 1, NES.black);
        }
      }
      // 鹈鹕：像素采样 + 黑描边
      const pose = T.poseAt(gt, { x: 600, y: 622, s: 1.32 });
      const rig = T.rig(pose);
      const pal = {
        'body.body': NES.white, 'tail.feather': NES.grey, 'neck.neck': NES.white, 'head.skull': NES.white, 'head.crest': NES.grey,
        'eye.ring': NES.yellow, 'eye.ball': NES.black, 'eye.glint': NES.white,
        'pouch.pouch': NES.yellow, 'beak.upper': NES.orange, 'beak.line': NES.red,
        'wing.wing': NES.light, 'wing.feather': NES.blue,
        'legFar.thigh': NES.brown, 'legFar.shin': NES.brown, 'legFar.foot': NES.brown,
        'legNear.thigh': NES.orange, 'legNear.shin': NES.orange, 'legNear.foot': NES.lbrown,
        'wheelRear.tire': NES.black, 'wheelRear.rim': NES.grey, 'wheelRear.spoke': NES.dgrey, 'wheelRear.hub': NES.yellow,
        'wheelFront.tire': NES.black, 'wheelFront.rim': NES.grey, 'wheelFront.spoke': NES.dgrey, 'wheelFront.hub': NES.yellow,
        'frame.tube': NES.teal, 'frame.saddle': NES.brown,
        'crank.ring': NES.dgrey, 'crank.arm': NES.brown, 'crank.pedal': NES.brown,
        'handlebar.bar': NES.brown, 'scarf.ribbon': NES.red, 'scarf.knot': NES.red,
      };
      const lineW = { tube: 1.5, bar: 1.4, spoke: 1.0, 'wheelRear.tire': 1.8, 'wheelFront.tire': 1.8, 'wheelRear.rim': 1.0, 'wheelFront.rim': 1.0, 'crank.ring': 1.0, 'crank.arm': 1.2, 'beak.line': 0.8, 'wing.feather': 0.9, feather: 0.9, neck: 0 };
      const filled = [], stroked = [];
      for (const sh of rig.list) {
        const key = sh.g + '.' + sh.sub;
        const col = pal[key] || pal[sh.g];
        if (!col) continue;
        if (sh.t === 'circle') {
          const isFill = /hub|ball|glint/.test(sh.sub);
          const lw = lineW[sh.g + '.' + sh.sub] || (sh.sub === 'ring' ? 1.4 : 0);
          if (isFill) filled.push({ pts: T.circlePts(sh.x, sh.y, sh.r + 2, 14), col, bb: { x0: sh.x - sh.r - 3, y0: sh.y - sh.r - 3, x1: sh.x + sh.r + 3, y1: sh.y + sh.r + 3 } });
          else if (lw > 0) { const pts = T.circlePts(sh.x, sh.y, sh.r, 26); pts.push(pts[0]); stroked.push({ pts, w: lw * PIX * 2 + 1, col, bb: { x0: sh.x - sh.r - 6, y0: sh.y - sh.r - 6, x1: sh.x + sh.r + 6, y1: sh.y + sh.r + 6 } }); }
        } else if (sh.t === 'line' || sh.closed === false) {
          const lw = lineW[sh.g + '.' + sh.sub] || 1.1;
          const bb = T.bbox(sh.pts);
          stroked.push({ pts: sh.pts, w: lw * PIX * 2 + 1, col, bb: { x0: bb.x0 - 6, y0: bb.y0 - 6, x1: bb.x1 + 6, y1: bb.y1 + 6 } });
        } else {
          const bb = T.bbox(sh.pts);
          filled.push({ pts: sh.pts, col, bb });
        }
      }
      // 只在鹈鹕附近采样，省时间
      const cx0 = Math.max(0, Math.floor((pose.x - 120 * pose.s) / PIX)), cx1 = Math.min(255, Math.ceil((pose.x + 150 * pose.s) / PIX));
      const cy0 = Math.max(0, Math.floor((pose.y - 250 * pose.s) / PIX)), cy1 = Math.min(143, Math.ceil((pose.y + 6 * pose.s) / PIX));
      const grid = new Map();
      const keyOf = (cx, cy) => cy * 260 + cx;
      for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
        const x = cx * PIX + PIX / 2, y = cy * PIX + PIX / 2;
        let col = null;
        for (const f of filled) { if (x < f.bb.x0 || x > f.bb.x1 || y < f.bb.y0 || y > f.bb.y1) continue; if (T.pointInPoly(x, y, f.pts)) col = f.col; }
        for (const s of stroked) {
          if (x < s.bb.x0 || x > s.bb.x1 || y < s.bb.y0 || y > s.bb.y1) continue;
          const hw = s.w / 2, pts = s.pts;
          for (let i = 0; i < pts.length - 1 && col !== s.col; i++) {
            const x1 = pts[i][0], y1 = pts[i][1], x2 = pts[i + 1][0], y2 = pts[i + 1][1];
            const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1;
            let t = ((x - x1) * dx + (y - y1) * dy) / L2; t = T.clamp(t, 0, 1);
            if (Math.hypot(x - (x1 + dx * t), y - (y1 + dy * t)) <= hw) col = s.col;
          }
        }
        if (col) grid.set(keyOf(cx, cy), col);
      }
      // 黑色外描边
      const outline = [];
      for (const [k, col] of grid) {
        const cx = k % 260, cy = Math.floor(k / 260);
        if (col === NES.black) continue;
        const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (const q of nb) if (!grid.has(keyOf(cx + q[0], cy + q[1]))) { outline.push([cx, cy]); break; }
      }
      for (const [cx, cy] of outline) R(p, cx, cy, 1, 1, NES.black);
      for (const [k, col] of grid) R(p, k % 260, Math.floor(k / 260), 1, 1, col);
      // 像素尘土
      for (let i = 0; i < 3; i++) { const d = T.mod(lt * 60 + i * 12, 40); R(p, Math.round((pose.x - 110 - d * 4) / PIX), Math.round((pose.y - 6 - i * 4) / PIX), 2, 1, NES.light); }
      // 顶部信息条底色
      p.noStroke(); p.fill('rgba(0,0,0,.55)'); p.rect(436, 22, 816, 34, 2);
    },
    over(ctx, lt, u, gt) {
      const a = T.step(lt, 0.2, 0.45);
      ctx.save(); ctx.globalAlpha = a;
      T.pixText(ctx, 'SCORE 001200  COINSx07  WORLD1-1  TIME300', 490, 30, 3.0, '#fcfcfc', '#000000');
      // 小心心
      ctx.fillStyle = '#f83800';
      const heart = (x, y) => { const c = 3; for (const q of [[0, 0], [4, 0], [8, 0], [0, 3], [4, 3], [8, 3], [1, 6], [7, 6], [4, 9]]) ctx.fillRect(x + q[0] * c, y + q[1] * c, c + 0.5, c + 0.5); };
      heart(486, 62); heart(520, 62); heart(554, 62);
      ctx.restore();
    },
  });

  // ---------- 18 蒸汽波 ----------
  T.scene({
    id: 18, key: 'vapor', zh: '蒸汽波', en: 'VAPORWAVE', era: '1995 年',
    draw(p, lt, u, gt) {
      // 天空渐变
      for (let i = 0; i < 36; i++) {
        const t = i / 35;
        const col = t < 0.45 ? T.mix('#1c0838', '#7a1e8a', t / 0.45) : t < 0.8 ? T.mix('#7a1e8a', '#e44a8a', (t - 0.45) / 0.35) : T.mix('#e44a8a', '#ffb36b', (t - 0.8) / 0.2);
        p.noStroke(); p.fill(col); p.rect(0, i * 12, 1280, 12.4);
      }
      // 条纹太阳（只画地平线上半）
      const sunX = 900, sunY = 432, sunR = 152;
      for (let i = 0; i <= 26; i++) {
        const t = i / 26, yy = sunY - sunR + t * sunR;
        const w = Math.sqrt(Math.max(0, sunR * sunR - Math.pow(sunY - yy, 2))) * 2;
        const col = T.mix('#fff06a', '#ff4f9a', Math.pow(t, 1.35));
        p.noStroke(); p.fill(col); p.rect(sunX - w / 2, yy - 0.6, w, sunR / 26 + 1.4);
      }
      p.noStroke(); p.fill('#0a0520');
      const slits = [[0.52, 4], [0.60, 6], [0.68, 8], [0.76, 11], [0.84, 14], [0.92, 17]];
      for (const [t, h] of slits) {
        const yy = sunY - sunR + t * sunR, halfW = 170;
        p.fill('#160a33'); p.rect(sunX - halfW, yy, halfW * 2, h);
      }
      // 霓虹光晕
      p.noFill(); p.stroke('rgba(255,113,206,.25)'); p.strokeWeight(14); T.poly(p, T.arc(p, sunX, sunY, sunR + 8, Math.PI, Math.PI * 2, 36), false);
      // 地平线山脉（线框）
      const mount = (pts, col) => {
        p.noStroke(); p.fill('#160a34'); T.poly(p, pts.concat([[pts[pts.length - 1][0], 432], [pts[0][0], 432]]), true);
        p.noFill(); p.stroke(T.rgba(col, 0.35)); p.strokeWeight(8); T.poly(p, pts, false);
        p.stroke(col); p.strokeWeight(2.4); T.poly(p, pts, false);
      };
      mount([[0, 432], [70, 372], [128, 402], [196, 344], [262, 398], [330, 432]], '#ff71ce');
      mount([[960, 432], [1020, 388], [1076, 410], [1140, 356], [1204, 398], [1280, 380], [1280, 432]], '#01cdfe');
      // 网格地面
      p.noStroke(); p.fill('#170733'); p.rect(0, 432, 1280, 288);
      const vx = 640, vy = 432;
      for (let i = -14; i <= 14; i++) {
        const xb = vx + i * 110;
        p.stroke('rgba(1,205,254,.22)'); p.strokeWeight(8); p.line(vx, vy, xb, 720);
        p.stroke('#01cdfe'); p.strokeWeight(2); p.line(vx, vy, xb, 720);
      }
      for (let i = 0; i < 14; i++) {
        const z = i + T.mod(lt * 1.7, 1);
        const yy = 432 + 288 * Math.pow(z / 14, 2.15);
        p.stroke('rgba(255,113,206,.25)'); p.strokeWeight(8); p.line(0, yy, 1280, yy);
        p.stroke('#ff71ce'); p.strokeWeight(2.2); p.line(0, yy, 1280, yy);
      }
      // 地平线霓虹
      p.stroke('rgba(1,205,254,.35)'); p.strokeWeight(12); p.line(0, 432, 1280, 432);
      p.stroke('#d6fbff'); p.strokeWeight(2.6); p.line(0, 432, 1280, 432);
      // 棕榈树
      const palm = (x, y, s, flip) => {
        p.push(); p.translate(x, y); p.scale(flip ? -s : s, s);
        const sway = Math.sin(lt * 2.2 + x * 0.01) * 0.05;
        p.rotate(sway);
        p.noStroke(); p.fill('#120526');
        const trunk = T.smoothOpen([[0, 0], [-14, -80], [8, -160], [-8, -240], [6, -300]], 4);
        T.poly(p, T.ribbon(trunk, 26, 12), true);
        const top = [6, -300];
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI + i * (Math.PI / 6) + Math.sin(lt * 2 + i) * 0.04;
          const L = 150 - Math.abs(i - 3) * 16;
          const mid = [top[0] + Math.cos(a) * L * 0.55, top[1] + Math.sin(a) * L * 0.55 - 26];
          const end = [top[0] + Math.cos(a) * L, top[1] + Math.sin(a) * L + 26];
          T.poly(p, T.ribbon(T.smoothOpen([top, mid, end], 5), 24, 2), true);
        }
        p.pop();
      };
      palm(110, 700, 1.25, false); palm(1204, 700, 1.1, true);
      // 悬浮元素：大理石柱（左）
      const colX = 246, colY = 560;
      p.noStroke(); p.fill('rgba(235,225,245,.92)'); p.rect(colX - 34, colY - 220, 68, 16, 3);
      p.fill('rgba(214,200,232,.92)'); p.rect(colX - 28, colY - 204, 56, 160);
      p.fill('rgba(190,172,214,.9)'); p.rect(colX - 34, colY - 44, 68, 16, 3);
      p.stroke('rgba(110,80,150,.55)'); p.strokeWeight(3);
      for (let i = 0; i < 5; i++) p.line(colX - 20 + i * 10, colY - 200, colX - 20 + i * 10, colY - 48);
      // 悬浮窗口（右上）
      const wx = 952 + Math.sin(lt * 1.8) * 4, wy = 104 + Math.cos(lt * 1.5) * 4;
      p.noStroke(); p.fill('rgba(10,4,30,.5)'); p.rect(wx + 8, wy + 8, 248, 118, 4);
      p.fill('#c0c0c0'); p.rect(wx, wy, 248, 118, 4);
      p.fill('#c0c0c0'); p.rect(wx, wy, 248, 118, 0);
      p.fill('#000080'); p.rect(wx + 3, wy + 3, 242, 22);
      T.rect(p, wx + 224, wy + 6, 16, 16, '#c0c0c0');
      p.fill('#c0c0c0'); p.rect(wx + 8, wy + 34, 232, 76);
      p.fill('rgba(0,0,0,.18)'); p.rect(wx + 12, wy + 38, 220, 66);
      p.fill('#fff'); p.rect(wx + 8, wy + 34, 226, 72);
      const pbY = wy + 86;
      p.fill('#c0c0c0'); p.rect(wx + 24, pbY, 200, 16, 2);
      p.fill('#000080'); p.rect(wx + 26, pbY + 2, 100 + Math.sin(lt * 3) * 12, 12);
      p.fill('#fff'); p.rect(wx + 24, wy + 60, 150, 6);
      // 鹈鹕
      const pose = T.poseAt(gt, { x: 610, y: 636, s: 1.68 });
      const rig = T.rig(pose);
      const ink = '#1c0b3a';
      const spec = {
        _default: { fill: '#f6ecff', stroke: ink, sw: 2.8 },
        'body.body': { fill: '#f6ecff', stroke: ink, sw: 3.0 },
        'tail.feather': { fill: '#decff5', stroke: ink, sw: 2.8 },
        'neck.neck': { fill: '#f6ecff', stroke: ink, sw: 2.8 },
        'head.skull': { fill: '#f6ecff', stroke: ink, sw: 2.8 },
        'head.crest': { fill: '#ffb8e0', stroke: ink, sw: 2.6 },
        'eye.ring': { fill: '#01cdfe', stroke: ink, sw: 2 },
        'eye.ball': { fill: '#1c0b3a', stroke: null, sw: 0 },
        'eye.glint': { fill: '#ffffff', stroke: null, sw: 0 },
        'pouch.pouch': { fill: '#fffb96', stroke: ink, sw: 2.8 },
        'beak.upper': { fill: '#ff8f6b', stroke: ink, sw: 2.8 },
        'beak.line': { fill: null, stroke: '#9a3a5a', sw: 2 },
        'wing.wing': { fill: '#ff71ce', stroke: ink, sw: 3 },
        'wing.feather': { fill: null, stroke: '#01cdfe', sw: 2.4 },
        'legFar.thigh': { fill: '#9a4fd0', stroke: ink, sw: 2.4 },
        'legFar.shin': { fill: '#9a4fd0', stroke: ink, sw: 2.2 },
        'legFar.foot': { fill: '#b967ff', stroke: ink, sw: 2.2 },
        'legNear.thigh': { fill: '#b967ff', stroke: ink, sw: 2.4 },
        'legNear.shin': { fill: '#b967ff', stroke: ink, sw: 2.2 },
        'legNear.foot': { fill: '#ff71ce', stroke: ink, sw: 2.2 },
        'wheelRear.tire': { fill: null, stroke: '#240a44', sw: 6.4 },
        'wheelRear.rim': { fill: null, stroke: '#01cdfe', sw: 3.2 },
        'wheelRear.spoke': { fill: null, stroke: '#b967ff', sw: 2.2 },
        'wheelRear.hub': { fill: '#ff71ce', stroke: ink, sw: 2.2 },
        'wheelFront.tire': { fill: null, stroke: '#240a44', sw: 6.4 },
        'wheelFront.rim': { fill: null, stroke: '#01cdfe', sw: 3.2 },
        'wheelFront.spoke': { fill: null, stroke: '#b967ff', sw: 2.2 },
        'wheelFront.hub': { fill: '#ff71ce', stroke: ink, sw: 2.2 },
        'frame.tube': { fill: null, stroke: '#01cdfe', sw: 6.4 },
        'frame.saddle': { fill: '#2a0f4e', stroke: ink, sw: 2.2 },
        'crank.ring': { fill: null, stroke: '#01cdfe', sw: 2.8 },
        'crank.arm': { fill: null, stroke: '#b967ff', sw: 3.2 },
        'crank.pedal': { fill: '#ff71ce', stroke: ink, sw: 2 },
        'handlebar.bar': { fill: null, stroke: '#b967ff', sw: 4.6 },
        'scarf.ribbon': { fill: '#05ffa1', stroke: ink, sw: 2.4 },
        'scarf.knot': { fill: '#05ffa1', stroke: ink, sw: 2.4 },
      };
      // 霓虹错位描边
      const glow = {};
      for (const k of ['body.body', 'tail.feather', 'neck.neck', 'head.skull', 'head.crest', 'wing.wing', 'pouch.pouch', 'beak.upper', 'scarf.ribbon', 'scarf.knot', 'frame.tube', 'wheelRear.tire', 'wheelFront.tire']) glow[k] = { fill: null, stroke: 'rgba(1,205,254,.55)', sw: 6 };
      p.push(); p.translate(-5, 3); T.paint(p, rig, glow); p.pop();
      const glow2 = {};
      for (const k in glow) glow2[k] = { fill: null, stroke: 'rgba(255,113,206,.5)', sw: 6 };
      p.push(); p.translate(5, -3); T.paint(p, rig, glow2); p.pop();
      T.paint(p, rig, spec);
      // 扫描线与文字
      T.bCurve(T.smoothOpen([[560, 470], [700, 452], [860, 468]], 4), 'rgba(255,251,150,.35)', 1.2, 'pastel');
    },
    over(ctx, lt, u, gt) {
      ctx.save();
      // 扫描线
      ctx.fillStyle = 'rgba(10,0,30,.08)';
      for (let y = 0; y < 720; y += 4) ctx.fillRect(0, y, 1280, 1.6);
      // 窗口内文字
      const wx = 952 + Math.sin(lt * 1.8) * 4, wy = 104 + Math.cos(lt * 1.5) * 4;
      T.text(ctx, 'PELICAN.EXE', wx + 12, wy + 19, 12, '#ffffff', { font: T.FONT_MONO, weight: 700 });
      T.text(ctx, '×', wx + 232, wy + 19, 14, '#ffffff', { font: T.FONT_MONO, weight: 700, align: 'center' });
      T.text(ctx, '20 styles loaded_', wx + 22, wy + 54, 12, '#000080', { font: T.FONT_MONO, weight: 700 });
      T.text(ctx, 'OK', wx + 22, wy + 78, 12, '#000080', { font: T.FONT_MONO, weight: 700 });
      // 霓虹日文
      const j1 = 'ヴェイパーウェイブ', j2 = '白いペリカン';
      T.vtext(ctx, j1, 1242, 98, 23, 'rgba(1,205,254,.65)', 1.22, { font: T.FONT_SANS, weight: 700 });
      T.vtext(ctx, j1, 1239, 101, 23, '#ff71ce', 1.22, { font: T.FONT_SANS, weight: 700 });
      T.vtext(ctx, j2, 1242, 452, 23, 'rgba(255,113,206,.6)', 1.22, { font: T.FONT_SANS, weight: 700 });
      T.vtext(ctx, j2, 1239, 455, 23, '#05ffa1', 1.22, { font: T.FONT_SANS, weight: 700 });
      T.text(ctx, 'AESTHETIC · 1995', 54, 118, 13, 'rgba(255,177,222,.85)', { font: T.FONT_MONO, weight: 700, spacing: 3 });
      ctx.restore();
    },
  });

  // ---------- 19 矢量蓝图 ----------
  T.scene({
    id: 19, key: 'blueprint', zh: '矢量蓝图', en: 'VECTOR BLUEPRINT', era: '2026 年 · 手稿',
    draw(p, lt, u, gt) {
      p.background('#0a3564');
      // 蓝图底纹
      for (let i = 0; i < 6; i++) { p.noStroke(); p.fill(T.rgba(i % 2 ? '#0d3d70' : '#08305c', 0.5)); p.rect(0, i * 120, 1280, 120); }
      p.stroke('rgba(180,220,255,.07)'); p.strokeWeight(1);
      for (let x = 0; x <= 1280; x += 16) p.line(x, 0, x, 720);
      for (let y = 0; y <= 720; y += 16) p.line(0, y, 1280, y);
      p.stroke('rgba(190,226,255,.17)'); p.strokeWeight(1.3);
      for (let x = 0; x <= 1280; x += 80) p.line(x, 0, x, 720);
      for (let y = 0; y <= 720; y += 80) p.line(0, y, 1280, y);
      // 图框
      p.noFill(); p.stroke('rgba(225,240,255,.85)'); p.strokeWeight(2.4); p.rect(20, 20, 1240, 680);
      p.stroke('rgba(225,240,255,.6)'); p.strokeWeight(1.2); p.rect(28, 28, 1224, 664);
      // 角标
      p.stroke('rgba(225,240,255,.8)'); p.strokeWeight(2);
      for (const [cx, cy, sx, sy] of [[44, 44, 1, 1], [1236, 44, -1, 1], [44, 676, 1, -1], [1236, 676, -1, -1]]) { p.line(cx, cy, cx + sx * 26, cy); p.line(cx, cy, cx, cy + sy * 26); }
      // 鹈鹕
      const pose = T.poseAt(gt, { x: 592, y: 596, s: 1.62 });
      const rig = T.rig(pose);
      const a = rig.anchors, R = 36 * pose.s;
      const line = 'rgba(228,242,255,.92)', dim = 'rgba(150,208,255,.55)', hot = '#7fe9ff';
      // 辅助线：车轮中心线、基圆、轴距
      p.setLineDash ? null : null;
      const dash = (x1, y1, x2, y2, col, sw, d0 = 10, g0 = 7) => {
        const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.floor(L / (d0 + g0)));
        p.stroke(col); p.strokeWeight(sw);
        for (let i = 0; i <= n; i++) {
          const t0 = (i * (d0 + g0)) / L, t1 = Math.min(1, t0 + d0 / L);
          if (t0 >= 1) break;
          p.line(x1 + (x2 - x1) * t0, y1 + (y2 - y1) * t0, x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1);
        }
      };
      for (const wp of [a.wheelRear, a.wheelFront]) {
        dash(wp[0] - R * 1.45, wp[1], wp[0] + R * 1.45, wp[1], dim, 1.4, 14, 6);
        dash(wp[0], wp[1] - R * 1.45, wp[0], wp[1] + R * 1.45, dim, 1.4, 14, 6);
        dash(wp[0], wp[1], wp[0] + R * 1.14, wp[1] - R * 1.14, dim, 1.2, 6, 5);
        // 基圆
        p.noFill(); p.stroke(T.rgba('#9fd8ff', 0.45)); p.strokeWeight(1.3); p.ellipse(wp[0], wp[1], R * 2.26, R * 2.26);
        p.stroke(T.rgba('#9fd8ff', 0.3)); p.strokeWeight(1); p.line(wp[0] - 20, wp[1], wp[0] + 20, wp[1]); p.line(wp[0], wp[1] - 20, wp[0], wp[1] + 20);
      }
      // 收集可描路径
      const paths = [];
      const palFill = {
        'body.body': 'rgba(230,244,255,.10)', 'tail.feather': 'rgba(230,244,255,.08)', 'neck.neck': 'rgba(230,244,255,.10)',
        'head.skull': 'rgba(230,244,255,.10)', 'head.crest': 'rgba(230,244,255,.08)',
        'eye.ring': 'rgba(127,233,255,.25)', 'eye.ball': 'rgba(230,244,255,.75)', 'eye.glint': 'rgba(10,53,100,.9)',
        'pouch.pouch': 'rgba(255,176,80,.22)', 'beak.upper': 'rgba(255,140,70,.28)', 'beak.line': null,
        'wing.wing': 'rgba(127,233,255,.16)', 'legFar.thigh': null, 'legFar.shin': null, 'legFar.foot': null,
        'legNear.thigh': null, 'legNear.shin': null, 'legNear.foot': null,
        'wheelRear.tire': null, 'wheelRear.rim': null, 'wheelRear.spoke': null, 'wheelRear.hub': 'rgba(230,244,255,.2)',
        'wheelFront.tire': null, 'wheelFront.rim': null, 'wheelFront.spoke': null, 'wheelFront.hub': 'rgba(230,244,255,.2)',
        'frame.tube': null, 'frame.saddle': 'rgba(230,244,255,.12)',
        'crank.ring': null, 'crank.arm': null, 'crank.pedal': 'rgba(230,244,255,.15)',
        'handlebar.bar': null, 'scarf.ribbon': 'rgba(255,110,160,.22)', 'scarf.knot': 'rgba(255,110,160,.25)',
      };
      const lwOf = (sh) => /tire/.test(sh.sub) ? 2.4 : /rim/.test(sh.sub) ? 1.8 : /spoke/.test(sh.sub) ? 1.2 : /frame/.test(sh.g) ? 2.6 : /handlebar/.test(sh.g) ? 2.2 : /wing/.test(sh.g) && sh.sub === 'feather' ? 1.5 : /beak/.test(sh.g) && sh.sub === 'line' ? 1.5 : /crest|pedal/.test(sh.sub) ? 1.6 : 1.9;
      // 先铺半透明填充
      p.noStroke();
      for (const sh of rig.list) {
        const key = sh.g + '.' + sh.sub, fill = palFill[key] !== undefined ? palFill[key] : palFill[sh.g];
        if (fill && sh.t === 'poly' && sh.closed !== false) { p.fill(fill); T.poly(p, sh.pts, true); }
        else if (fill && sh.t === 'circle' && /hub|ball|glint|ring/.test(sh.sub)) { p.fill(fill); p.ellipse(sh.x, sh.y, sh.r * 2, sh.r * 2); }
      }
      // 路径列表
      for (const sh of rig.list) {
        let pts = [];
        if (sh.t === 'circle') { if (/ring/.test(sh.sub)) continue; pts = T.circlePts(sh.x, sh.y, sh.r, 26); pts.push(pts[0]); }
        else pts = sh.pts;
        if (pts.length < 2) continue;
        let len = 0;
        for (let i = 0; i < pts.length - 1; i++) len += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        paths.push({ g: sh.g, sub: sh.sub, pts, closed: sh.t === 'circle' || (sh.t === 'poly' && sh.closed !== false), sw: lwOf(sh), len, t: sh.t });
      }
      // 白色底稿线
      p.noFill(); p.stroke(line); p.strokeWeight(1.7);
      for (const pa of paths) { p.strokeWeight(pa.sw); T.poly(p, pa.pts, pa.closed); }
      // 节点
      for (const pa of paths) {
        if (['tire', 'rim', 'spoke', 'line', 'hub'].includes(pa.sub) && pa.g !== 'frame') continue;
        const step = Math.max(1, Math.round(pa.pts.length / 14));
        for (let i = 0; i < pa.pts.length - 1; i += step) {
          const q = pa.pts[i];
          p.noFill(); p.stroke('rgba(127,233,255,.95)'); p.strokeWeight(1.3); p.rect(q[0] - 2.8, q[1] - 2.8, 5.6, 5.6);
        }
      }
      // 贝塞尔控制柄（身体、喉囊、翅膀）
      const handles = [['body', 0, 30, -22], ['body', 2, -28, -18], ['pouch', 0, 34, -8], ['pouch', 2, -30, 6], ['wing', 0, -34, 18], ['wing', 2, 26, -24], ['neck', 0, -30, -16]];
      for (const hh of handles) {
        const grp = rig.groups[hh[0]]; if (!grp) continue;
        const sh = grp.find((q) => q.sub === hh[0]) || grp[0];
        const idx = Math.min(sh.pts.length - 1, Math.round(sh.pts.length * 0.25) + hh[1]);
        const q = sh.pts[idx], cx = q[0] + hh[2], cy = q[1] + hh[3];
        p.stroke('rgba(127,233,255,.75)'); p.strokeWeight(1.3); p.line(q[0], q[1], cx, cy);
        p.noFill(); p.stroke(hot); p.strokeWeight(1.6); p.ellipse(cx, cy, 9, 9);
        p.noStroke(); p.fill(hot); p.ellipse(q[0], q[1], 5, 5);
      }
      // 进度描线
      const total = paths.reduce((s, q) => s + q.len, 0);
      const prog = T.clamp(lt / 2.15, 0, 1) * total;
      let acc = 0, headPt = null;
      p.noFill();
      for (const pa of paths) {
        if (acc >= prog) break;
        const remain = prog - acc;
        p.stroke('rgba(127,233,255,.35)'); p.strokeWeight(pa.sw * 2.4); T.poly(p, pa.pts, pa.closed);
        p.stroke(hot); p.strokeWeight(pa.sw * 1.25); T.poly(p, pa.pts, pa.closed);
        if (remain < pa.len) {
          // 找亮点位置
          let d = 0;
          for (let i = 0; i < pa.pts.length - 1; i++) {
            const seg = Math.hypot(pa.pts[i + 1][0] - pa.pts[i][0], pa.pts[i + 1][1] - pa.pts[i][1]);
            if (d + seg >= remain) { const t = (remain - d) / (seg || 1); headPt = [T.lerp(pa.pts[i][0], pa.pts[i + 1][0], t), T.lerp(pa.pts[i][1], pa.pts[i + 1][1], t)]; break; }
            d += seg;
          }
        }
        acc += pa.len;
      }
      if (headPt) {
        p.noStroke(); p.fill('rgba(127,233,255,.25)'); p.ellipse(headPt[0], headPt[1], 30, 30);
        p.fill('#ffffff'); p.ellipse(headPt[0], headPt[1], 11, 11);
      }
      // 尺寸标注线
      const dimY = pose.y + 40;
      p.stroke(dim, 0); p.stroke('rgba(190,226,255,.7)'); p.strokeWeight(1.3);
      p.line(a.wheelRear[0], pose.y + 12, a.wheelRear[0], dimY + 8);
      p.line(a.wheelFront[0], pose.y + 12, a.wheelFront[0], dimY + 8);
      p.line(a.wheelRear[0], dimY, a.wheelFront[0], dimY);
      T.poly(p, [[a.wheelRear[0], dimY], [a.wheelRear[0] + 12, dimY - 5], [a.wheelRear[0] + 12, dimY + 5]], true);
      T.poly(p, [[a.wheelFront[0], dimY], [a.wheelFront[0] - 12, dimY - 5], [a.wheelFront[0] - 12, dimY + 5]], true);
      // 高度标注
      const hx = a.wheelRear[0] - 132;
      p.line(hx, a.head[1] - 40, hx + 8, a.head[1] - 40); p.line(hx, pose.y, hx + 8, pose.y); p.line(hx, a.head[1] - 40, hx, pose.y);
      // 引线（部位标注）
      const leaders = [[a.head, 50, -70], [a.wing || a.body, -120, -70], [a.wheelRear, -100, 54], [a.pouch || a.beakTip, 120, 40]];
      p.stroke('rgba(190,226,255,.6)'); p.strokeWeight(1.2);
      for (const [pt, dx, dy] of leaders) { p.line(pt[0], pt[1], pt[0] + dx, pt[1] + dy); p.line(pt[0] + dx, pt[1] + dy, pt[0] + dx + (dx > 0 ? 90 : -90), pt[1] + dy); p.noStroke(); p.fill('#bfe6ff'); p.ellipse(pt[0], pt[1], 6, 6); }
      // 蓝图手绘感笔触
      T.bLine(60, 660, 360, 660, 'rgba(200,230,255,.35)', 1.0, '2H');
      T.bCurve(T.arc(p, 592, 420, 250, 3.5, 4.6, 14), 'rgba(200,230,255,.25)', 0.9, '2H');
    },
    over(ctx, lt, u, gt) {
      ctx.save(); ctx.globalAlpha = T.step(lt, 0.15, 0.45);
      const c = '#d6ecff', cy = '#7fe9fd';
      ctx.shadowColor = 'rgba(0,20,50,.5)'; ctx.shadowBlur = 4;
      const pose = T.poseAt(gt, { x: 592, y: 596, s: 1.62 });
      const rig = T.rig(pose), a = rig.anchors;
      const dimY = pose.y + 40;
      T.text(ctx, '264.0  (WHEELBASE)', (a.wheelRear[0] + a.wheelFront[0]) / 2, dimY - 8, 13, c, { font: T.FONT_MONO, weight: 700, align: 'center', spacing: 1 });
      ctx.save(); ctx.translate(a.wheelRear[0] - 158, (a.head[1] - 40 + pose.y) / 2); ctx.rotate(-Math.PI / 2);
      T.text(ctx, '240.0  OVERALL', 0, 0, 13, c, { font: T.FONT_MONO, weight: 700, align: 'center', spacing: 1 });
      ctx.restore();
      T.text(ctx, 'HEAD · PATH 07', a.head[0] + 48, a.head[1] - 64, 12, cy, { font: T.FONT_MONO, weight: 700 });
      T.text(ctx, 'n = 104  closed', a.head[0] + 48, a.head[1] - 48, 11, 'rgba(191,230,255,.8)', { font: T.FONT_MONO });
      T.text(ctx, 'WING · PATH 09', a.body[0] - 214, a.body[1] - 78, 12, cy, { font: T.FONT_MONO, weight: 700 });
      T.text(ctx, 'fill #FF71CE ?  ->  vector', a.body[0] - 214, a.body[1] - 62, 11, 'rgba(191,230,255,.8)', { font: T.FONT_MONO });
      T.text(ctx, 'R 8.0  GEAR', a.wheelRear[0] - 196, a.wheelRear[1] + 58, 12, cy, { font: T.FONT_MONO, weight: 700 });
      T.text(ctx, 'Ø 72.0  TIRE', a.wheelRear[0] - 196, a.wheelRear[1] + 74, 11, 'rgba(191,230,255,.8)', { font: T.FONT_MONO });
      T.text(ctx, 'POUCH · PATH 08', a.beakTip[0] + 30, a.beakTip[1] + 44, 12, cy, { font: T.FONT_MONO, weight: 700 });
      T.text(ctx, 'bezier handles : 12', a.beakTip[0] + 30, a.beakTip[1] + 60, 11, 'rgba(191,230,255,.8)', { font: T.FONT_MONO });
      // 标题栏（右下）
      const tx = 952, ty = 610, tw = 282, th = 84;
      ctx.fillStyle = 'rgba(8,40,78,.88)'; ctx.fillRect(tx, ty, tw, th);
      ctx.strokeStyle = 'rgba(225,240,255,.85)'; ctx.lineWidth = 1.8; ctx.strokeRect(tx, ty, tw, th);
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(tx, ty + 28); ctx.lineTo(tx + tw, ty + 28); ctx.moveTo(tx, ty + 56); ctx.lineTo(tx + tw, ty + 56); ctx.moveTo(tx + 148, ty + 56); ctx.lineTo(tx + 148, ty + th); ctx.stroke();
      T.text(ctx, '白鹈鹕 · 侧视图  PELICAN / SIDE', tx + 12, ty + 20, 13, '#eaf5ff', { font: T.FONT_SANS, weight: 700, spacing: 0.5 });
      T.text(ctx, 'SCALE 1:1   SHEET 19 / 20   2026', tx + 12, ty + 47, 11, c, { font: T.FONT_MONO, weight: 700 });
      T.text(ctx, 'PATHS 19  NODES 412', tx + 12, ty + 75, 11, c, { font: T.FONT_MONO, weight: 700 });
      T.text(ctx, 'next: HTML+SVG', tx + 160, ty + 75, 11, cy, { font: T.FONT_MONO, weight: 700 });
      // 左上角图号
      T.text(ctx, 'DWG NO. VEC-19', 52, 64, 12, c, { font: T.FONT_MONO, weight: 700, spacing: 2 });
      ctx.restore();
    },
  });
})();

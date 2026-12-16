/* 成片引擎：时间轴、片头、画框传送门、说明牌、片尾卡、实时播放与录制接口。 */
(function () {
  const T = window.T, W = T.W, H = T.H, F = T.fonts;
  const QS = new URLSearchParams(location.search);
  const PORTAL_SMALL = { x: 175, y: 168, w: 660, h: 476, r: 16 };
  const PORTAL_FULL = { x: -90, y: -90, w: W + 180, h: H + 180, r: 10 };
  let sceneG = null, hud = null, hudCtx = null, p5inst = null;
  let live = true, matCanvas = null, introBg = null, endCard = null;
  let soundOn = false, soundBusy = false;

  // ---------- 播放器 ----------
  const player = { playing: true, baseT: 0, startedAt: 0, live: false, lastT: 0 };
  T.player = player;
  function nowT() {
    const t = player.baseT + (player.playing ? (performance.now() - player.startedAt) / 1000 : 0);
    return T.mod(t, T.DUR);
  }
  function setBase(t) { player.baseT = T.mod(t, T.DUR); player.startedAt = performance.now(); player.lastT = player.baseT; }

  // ---------- 离屏缓存：画廊墙、片头纸、片尾卡 ----------
  function buildCaches() {
    matCanvas = T.newCanvas(W, H);
    const mc = matCanvas.getContext('2d');
    const mg = mc.createLinearGradient(0, 0, W, H); mg.addColorStop(0, '#1c1611'); mg.addColorStop(0.5, '#120e0b'); mg.addColorStop(1, '#0b0907');
    mc.fillStyle = mg; mc.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const x = (i * 197) % W, y = (i * 113) % H, r = 180; const rg = mc.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(120,86,46,.10)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); mc.fillStyle = rg; mc.fillRect(x - r, y - r, r * 2, r * 2); }
    T.grain(mc, W, H, 501, 1800, 0.08, '#d6b37a', '#000000', 1.8);

    introBg = T.staticLayer((c) => {
      const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f4eddf'); g.addColorStop(0.6, '#efe6d4'); g.addColorStop(1, '#e7dbc4');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const R = T.rng(1201);
      for (let i = 0; i < 46; i++) { const y = R() * H; c.strokeStyle = R() < 0.5 ? 'rgba(110,86,52,.045)' : 'rgba(255,252,244,.25)'; c.lineWidth = 0.8 + R(); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y + (R() - 0.5) * 6); c.stroke(); }
      T.grain(c, W, H, 1202, 2200, 0.07, '#ffffff', '#5a3d1e', 1.8);
      // 右侧日轮的细装饰环
      c.strokeStyle = 'rgba(28,22,16,.22)'; c.lineWidth = 1.4; c.beginPath(); c.arc(980, 322, 238, 0, T.PI2); c.stroke();
      c.save(); c.setLineDash([3, 9]); c.strokeStyle = 'rgba(28,22,16,.3)'; c.lineWidth = 1.2; c.beginPath(); c.arc(980, 322, 254, 0, T.PI2); c.stroke(); c.restore();
      T.vignette(c, W, H, 0.14, '#4a3115');
    });

    endCard = T.staticLayer((c) => {
      const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f4eddf'); g.addColorStop(0.55, '#efe5d2'); g.addColorStop(1, '#e8dcc5');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const R = T.rng(6001);
      for (let i = 0; i < 40; i++) { const y = R() * H; c.strokeStyle = 'rgba(110,86,52,.04)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y + (R() - 0.5) * 5); c.stroke(); }
      T.grain(c, W, H, 6002, 2200, 0.065, '#ffffff', '#5a3d1e', 1.8);
      // 顶栏
      T.text(c, 'TWENTY FRAMES', 72, 62, { font: F.mono, weight: '700', size: 12, color: 'rgba(28,22,16,.72)', ls: 2.4 });
      T.text(c, 'THE END · 60.0 s', W - 72, 62, { font: F.mono, weight: '600', size: 12, color: 'rgba(28,22,16,.6)', align: 'right', ls: 1.8 });
      c.fillStyle = 'rgba(28,22,16,.25)'; c.fillRect(72, 78, W - 144, 1);
      // 左侧：两个大 0
      T.text(c, '0', 182, 334, { font: F.serif, weight: '700', size: 228, color: '#1c1712', align: 'center' });
      T.text(c, '张手绘图', 182, 386, { font: F.cjkSerif, weight: '700', size: 29, color: '#1c1712', align: 'center', ls: 3 });
      T.text(c, 'HAND-DRAWN IMAGES', 182, 412, { font: F.mono, size: 10.5, color: 'rgba(28,22,16,.56)', align: 'center', ls: 1.8 });
      T.text(c, '0', 452, 334, { font: F.serif, weight: '700', size: 228, color: '#1c1712', align: 'center' });
      T.text(c, '秒录音', 452, 386, { font: F.cjkSerif, weight: '700', size: 29, color: '#1c1712', align: 'center', ls: 3 });
      T.text(c, 'RECORDED AUDIO', 452, 412, { font: F.mono, size: 10.5, color: 'rgba(28,22,16,.56)', align: 'center', ls: 1.8 });
      c.fillStyle = 'rgba(28,22,16,.2)'; c.fillRect(546, 152, 1, 310);
      c.fillStyle = '#d94f2b'; c.beginPath(); c.arc(546, 306, 6, 0, T.PI2); c.fill();
      // 右侧文字
      T.text(c, '二十幅画 · 一只鹈鹕 · 一千八百帧', 610, 178, { font: F.mono, weight: '600', size: 12, color: '#b0472a', ls: 1.4 });
      T.text(c, '全部由代码画成。', 606, 258, { font: F.cjkSerif, weight: '700', size: 66, color: '#1c1712', ls: 2 });
      T.text(c, '从撒哈拉岩画到代码编辑器，每一幅画、每一次转场、', 610, 316, { font: F.cjkSans, size: 19, color: 'rgba(28,22,16,.78)' });
      T.text(c, '每一个音符，都由这一页的 p5.js、p5.brush 与 Web Audio 现场生成。', 610, 346, { font: F.cjkSans, size: 19, color: 'rgba(28,22,16,.78)' });
      // 20 色带
      const n = T.scenes.length || 20, x0 = 610, total = 600, gap = 4, cw = (total - gap * (n - 1)) / n;
      for (let i = 0; i < n; i++) { c.fillStyle = T.scenes[i] ? T.scenes[i].swatch : '#999'; c.fillRect(x0 + i * (cw + gap), 392, cw, 12); }
      T.text(c, '20 WORLDS · ONE TAKE', x0, 426, { font: F.mono, size: 10, color: 'rgba(28,22,16,.5)', ls: 1.6 });
      // 技术标签
      const chips = ['p5.js', 'p5.brush', 'Web Audio', 'Canvas 2D', 'SVG'];
      let cx = 610;
      for (const ch of chips) { const w = T.measure(c, ch, { font: F.mono, weight: '600', size: 12 }) + 26; c.fillStyle = 'rgba(28,22,16,.07)'; T.rr(c, cx, 456, w, 30, 15); c.fill(); c.strokeStyle = 'rgba(28,22,16,.3)'; c.lineWidth = 1.2; T.rr(c, cx, 456, w, 30, 15); c.stroke(); T.text(c, ch, cx + w / 2, 476, { font: F.mono, weight: '600', size: 12, color: '#1c1712', align: 'center' }); cx += w + 8; }
      // 底栏
      c.fillStyle = 'rgba(28,22,16,.25)'; c.fillRect(72, 668, W - 144, 1);
      T.text(c, 'p5.js + p5.brush + Web Audio · 1800 frames · 48 kHz stereo', 72, 695, { font: F.mono, size: 11, color: 'rgba(28,22,16,.58)', ls: 0.6 });
      T.text(c, '二十道画框  TWENTY FRAMES', W - 72, 695, { font: F.mono, weight: '600', size: 11, color: 'rgba(28,22,16,.58)', align: 'right', ls: 1.2 });
      T.vignette(c, W, H, 0.16, '#4a3115');
    });
  }

  // ---------- p5.brush 队列 ----------
  function flushBrush() {
    const Q = T.brushQ;
    if (!Q.length) return;
    brush.noFill(); brush.noHatch(); brush.noMass();
    for (const q of Q) {
      if (!q.pts || q.pts.length < 2) continue;
      brush.set(q.name, q.color, q.w);
      if (q.pts.length === 2 && !q.close) { brush.line(q.pts[0][0], q.pts[0][1], q.pts[1][0], q.pts[1][1]); continue; }
      brush.beginShape(0.02);
      for (const p of q.pts) brush.vertex(p[0], p[1]);
      brush.endShape(q.close);
    }
    Q.length = 0;
  }

  // ---------- 片头 ----------
  function drawIntro(c, t) {
    c.drawImage(introBg, 0, 0, W, H);
    const a = T.smooth(t / 0.16);
    c.save(); c.globalAlpha = a;
    // 顶栏
    T.text(c, 'MINIMAX CODE · A CODE-DRAWN FILM', 68, 58, { font: F.mono, weight: '700', size: 11.5, color: 'rgba(28,22,16,.7)', ls: 2.2 });
    T.text(c, '60 SEC · 20 FRAMES · 100 BPM', W - 68, 58, { font: F.mono, weight: '600', size: 11.5, color: 'rgba(28,22,16,.62)', align: 'right', ls: 1.8 });
    c.fillStyle = 'rgba(28,22,16,.28)'; c.fillRect(68, 74, W - 136, 1);
    // 说明文字
    T.text(c, 'A PELICAN. ONE BICYCLE. TWENTY PAINTINGS.', 72, 128, { font: F.mono, weight: '700', size: 11.5, color: '#b0472a', ls: 2 });
    // 标题
    T.text(c, '二十道画框', 64, 286, { font: F.cjkSerif, weight: '700', size: 118, color: '#1c1712', ls: 5 });
    c.fillStyle = '#d94f2b'; c.fillRect(72, 322, 408, 5);
    T.text(c, 'TWENTY FRAMES', 70, 382, { font: F.display, weight: '700', size: 48, color: '#1c1712', ls: 12 });
    T.text(c, '一只白鹈鹕，骑着自行车，穿过二十幅画。', 72, 438, { font: F.cjkSerif, weight: '600', size: 25, color: 'rgba(28,22,16,.86)', ls: 1 });
    T.text(c, '撒哈拉岩画 → 汉画像石 → 宋山水 → 浮世绘 → 星月夜 → 呐喊 → 示波器 → 8-bit → 蒸汽波 → 代码', 72, 476, { font: F.cjkSans, size: 14.5, color: 'rgba(28,22,16,.62)', ls: 0.4 });
    // 技术标签
    let cx = 72;
    for (const ch of ['p5.js', 'p5.brush', 'Web Audio']) {
      const w = T.measure(c, ch, { font: F.mono, weight: '700', size: 12 }) + 26;
      c.fillStyle = 'rgba(28,22,16,.07)'; T.rr(c, cx, 506, w, 30, 15); c.fill(); c.strokeStyle = 'rgba(28,22,16,.32)'; c.lineWidth = 1.2; T.rr(c, cx, 506, w, 30, 15); c.stroke();
      T.text(c, ch, cx + w / 2, 526, { font: F.mono, weight: '700', size: 12, color: '#1c1712', align: 'center' }); cx += w + 8;
    }
    T.text(c, '0 张手绘图 · 0 秒录音', cx + 12, 526, { font: F.mono, weight: '600', size: 12, color: '#b0472a', ls: 0.8 });
    // 右侧日轮与骑车的鹈鹕
    const cxS = 980, cyS = 322;
    c.fillStyle = '#e2522a'; c.beginPath(); c.arc(cxS, cyS, 205, 0, T.PI2); c.fill();
    c.fillStyle = 'rgba(255,190,120,.2)'; c.beginPath(); c.arc(cxS - 50, cyS - 60, 150, 0, T.PI2); c.fill();
    c.strokeStyle = 'rgba(255,244,224,.5)'; c.lineWidth = 2.4; c.beginPath(); c.arc(cxS, cyS, 188, 0, T.PI2); c.stroke();
    c.save(); c.setLineDash([4, 10]); c.lineDashOffset = -t * 40; c.strokeStyle = 'rgba(28,22,16,.35)'; c.lineWidth = 1.6; c.beginPath(); c.arc(cxS, cyS, 254, 0, T.PI2); c.stroke(); c.restore();
    // 轨道
    c.fillStyle = '#f4eddf'; T.rr(c, 742, 528, 476, 70, 35); c.fill();
    c.strokeStyle = '#1c1712'; c.lineWidth = 2.4; T.rr(c, 742, 528, 476, 70, 35); c.stroke();
    const R = T.Rig.makeAt(t, { x: cxS, y: 588, scale: 1.06 });
    c.save();
    const pal = {
      body: '#fff8e8', bodyShade: 'rgba(28,22,16,.08)', outline: '#1c1712',
      bill: '#ffd166', billTip: '#e8572a', pouch: '#ffe39a', pouchFold: '#c9892c', pouchHi: 'rgba(255,255,255,.5)',
      wingTip: '#1c1712', wingLine: 'rgba(255,248,232,.75)', wingInner: '#e8dcc0',
      scarf: '#1d5160', scarfDark: '#143a45', scarfBand: '#ffd166',
      leg: '#f29a2e', legFar: '#c2701c', foot: '#f29a2e', footFar: '#c2701c',
      frame: '#1c1712', frameHead: '#1d5160', fork: '#1c1712', fender: '#1d5160',
      tire: '#1c1712', rim: '#fff8e8', spoke: 'rgba(28,22,16,.6)', hub: '#1c1712', crank: '#1c1712', pedal: '#1c1712',
      saddle: '#7a3d24', handlebar: '#1c1712', basket: '#c98a3e', basketDark: '#7a4a20', basketHi: '#f0c880',
      fish: '#6fb2cf', fishDark: '#2a5f80', fishBelly: '#fff8e8', eye: '#1c1712', eyeHi: '#ffffff',
    };
    T.Rig.paint(c, R, pal, { lw: 3.2, highlight: true });
    c.restore();
    // 日轮上的小字
    T.text(c, 'EST. 2026 · 20 STYLES', cxS, 104, { font: F.mono, weight: '700', size: 10.5, color: 'rgba(28,22,16,.6)', align: 'center', ls: 2 });
    T.text(c, 'NO IMAGES · NO RECORDINGS', cxS, 636, { font: F.mono, weight: '700', size: 10.5, color: 'rgba(28,22,16,.6)', align: 'center', ls: 1.8 });
    // 底部 20 色带
    const n = T.scenes.length || 20, x0 = 68, total = W - 136, gap = 5, cw = (total - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) {
      const sw = T.scenes[i] ? T.scenes[i].swatch : '#888';
      c.fillStyle = sw; T.rr(c, x0 + i * (cw + gap), 654, cw, 12, 3); c.fill();
      const k = T.smooth((t - 0.1 - i * 0.02) / 0.2); if (k < 1) { c.fillStyle = 'rgba(244,237,223,' + (1 - k) + ')'; T.rr(c, x0 + i * (cw + gap), 654, cw, 12, 3); c.fill(); }
    }
    T.text(c, '每一帧、每一个音符，都是代码写出来的。', 68, 700, { font: F.cjkSerif, weight: '600', size: 15, color: 'rgba(28,22,16,.72)', ls: 1 });
    T.text(c, '20 WORLDS  ·  1 PELICAN  ·  0 IMAGES  ·  0 RECORDINGS', W - 68, 700, { font: F.mono, weight: '600', size: 10.5, color: 'rgba(28,22,16,.55)', align: 'right', ls: 1.4 });
    c.restore();
  }

  // ---------- 画框传送门 ----------
  function lerpRect(A, B, p) {
    return { x: T.lerp(A.x, B.x, p), y: T.lerp(A.y, B.y, p), w: T.lerp(A.w, B.w, p), h: T.lerp(A.h, B.h, p), r: T.lerp(A.r, B.r, p) };
  }
  function drawPortal(c, hole) {
    // 画框外的画廊墙：反向裁切，只填框外
    c.save();
    c.beginPath(); c.rect(0, 0, W, H); c.roundRect(hole.x, hole.y, hole.w, hole.h, Math.max(1, hole.r));
    c.clip('evenodd');
    c.drawImage(matCanvas, 0, 0, W, H);
    c.restore();
    // 框条：外深木、金线、内米色斜边
    const bands = [
      [30, 22, '#080605'],
      [17, 10, null],
      [9, 4, '#1a130c'],
      [4, 5, '#f0e4cd'],
      [-1, 3, '#c9a24b'],
    ];
    for (const [exp, lw, col] of bands) {
      const x = hole.x - exp, y = hole.y - exp, w = hole.w + exp * 2, h = hole.h + exp * 2, r = Math.max(2, hole.r + exp);
      if (col) { c.strokeStyle = col; }
      else {
        const g = c.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, '#7c5a22'); g.addColorStop(0.25, '#edd089'); g.addColorStop(0.5, '#a67a32'); g.addColorStop(0.75, '#f0d896'); g.addColorStop(1, '#77561f');
        c.strokeStyle = g;
      }
      c.lineWidth = lw; T.rr(c, x, y, w, h, r); c.stroke();
    }
    // 四角铜钉
    const pts = [[hole.x + 18, hole.y + 18], [hole.x + hole.w - 18, hole.y + 18], [hole.x + 18, hole.y + hole.h - 18], [hole.x + hole.w - 18, hole.y + hole.h - 18]];
    for (const [px, py] of pts) {
      c.save(); c.translate(px, py); c.rotate(Math.PI / 4);
      c.fillStyle = '#d8b05c'; c.fillRect(-8, -8, 16, 16); c.strokeStyle = '#1a130c'; c.lineWidth = 2.5; c.strokeRect(-8, -8, 16, 16);
      c.fillStyle = '#f4e2ae'; c.fillRect(-3.5, -3.5, 7, 7); c.restore();
    }
    // 框内沿的投影
    c.save(); c.beginPath(); c.roundRect(hole.x, hole.y, hole.w, hole.h, Math.max(1, hole.r)); c.clip();
    c.shadowColor = 'rgba(0,0,0,.65)'; c.shadowBlur = 26; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 14; T.rr(c, hole.x - 4, hole.y - 4, hole.w + 8, hole.h + 8, Math.max(1, hole.r + 4)); c.stroke();
    c.restore();
  }
  function portalState(at) {
    if (at.intro) return null;
    if (at.u < T.OPEN) {
      const p = T.easeInOut(T.clamp(at.u / T.OPEN, 0, 1));
      return { phase: 'open', hole: lerpRect(PORTAL_SMALL, PORTAL_FULL, p), p };
    }
    if (at.i < T.N - 1 && at.u > at.dur - T.CLOSE) {
      const p = T.easeIn(T.clamp((at.u - (at.dur - T.CLOSE)) / T.CLOSE, 0, 1));
      return { phase: 'close', hole: lerpRect(PORTAL_FULL, PORTAL_SMALL, p), p };
    }
    return null;
  }

  // ---------- 说明牌 ----------
  function drawCaption(c, at, s) {
    if (s.caption === false) return;
    const u = at.u;
    const a = T.smooth((u - T.OPEN - 0.02) / 0.18) * (1 - T.smooth((u - (at.dur - T.CLOSE - 0.26)) / 0.2));
    if (a <= 0.004) return;
    const x = 42, y = 30, w = 492, h = 88;
    const accent = s.accent || '#a7462e';
    c.save(); c.globalAlpha = a;
    const slide = (1 - T.smooth((u - T.OPEN) / 0.25)) * -12;
    c.translate(slide, 0);
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
    c.fillStyle = 'rgba(247,241,229,.96)'; T.rr(c, x, y, w, h, 5); c.fill();
    c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(28,22,16,.8)'; c.lineWidth = 1.2; T.rr(c, x, y, w, h, 5); c.stroke();
    c.strokeStyle = 'rgba(28,22,16,.22)'; c.lineWidth = 1; T.rr(c, x + 4, y + 4, w - 8, h - 8, 3); c.stroke();
    c.fillStyle = accent; T.rr(c, x, y, 7, h, 3); c.fill();
    // 编号
    T.text(c, String(at.i + 1).padStart(2, '0'), x + 22, y + 54, { font: F.serif, weight: '700', size: 38, color: accent });
    T.text(c, '/20', x + 67, y + 54, { font: F.mono, weight: '600', size: 11, color: 'rgba(28,22,16,.45)' });
    c.fillStyle = 'rgba(28,22,16,.22)'; c.fillRect(x + 100, y + 16, 1, h - 32);
    // 中文标题
    T.text(c, s.zh, x + 116, y + 44, { font: F.cjkSerif, weight: '700', size: 27, color: '#1c1712', ls: 1 });
    T.text(c, (s.en || '').toUpperCase(), x + 117, y + 66, { font: F.mono, weight: '600', size: 10.5, color: 'rgba(28,22,16,.66)', ls: 1.6 });
    T.text(c, s.era || '', x + w - 18, y + 68, { font: F.cjkSans, weight: '500', size: 11, color: 'rgba(28,22,16,.6)', align: 'right' });
    // 角上的小菱形
    c.save(); c.translate(x + w - 20, y + 22); c.rotate(Math.PI / 4); c.fillStyle = accent; c.fillRect(-4, -4, 8, 8); c.restore();
    c.restore();
  }

  // ---------- 主画面 ----------
  window.draw = function () {
    try {
      const t = T.time;
      background('#111111');
      if (hudCtx) hudCtx.clearRect(0, 0, W, H);
      const at = T.sceneAt(t);
      if (at.intro) {
        if (T.editor) T.editor.setVisible(false);
        T.brushQ.length = 0;
        drawIntro(hudCtx, t);
        return;
      }
      const s = T.scenes[at.i];
      T.prep(s);
      T.brushQ.length = 0;
      const gctx = sceneG.drawingContext;
      gctx.save();
      gctx.setTransform(1, 0, 0, 1, 0, 0);
      gctx.globalAlpha = 1; gctx.globalCompositeOperation = 'source-over'; gctx.shadowBlur = 0; gctx.shadowColor = 'transparent'; gctx.filter = 'none';
      gctx.clearRect(0, 0, W, H);
      randomSeed(T.hash(at.i + 1, Math.round(t * 30)) % 100000);
      if (s.draw) s.draw(gctx, at.u, t, s);
      if (gctx.filter && gctx.filter !== 'none') gctx.filter = 'none';
      gctx.restore();
      const isEditor = at.i === T.N - 1;
      if (T.editor) { T.editor.setVisible(isEditor); if (isEditor) T.editor.sync(at.u); }

      push();
      translate(-W / 2, -H / 2);
      noStroke(); fill(255);
      image(sceneG, 0, 0, W, H);
      if (T.brushQ.length) {
        if (brush.seed) { try { brush.seed(1000 + at.i * 97 + Math.round(t * 30)); } catch (e) {} }
        flushBrush();
      }
      pop();

      const ps = portalState(at);
      if (ps) drawPortal(hudCtx, ps.hole);
      drawCaption(hudCtx, at, s);
      // 片尾卡
      if (isEditor && at.u >= T.editor.END_U) {
        const a = T.smooth((at.u - T.editor.END_U) / 0.45);
        hudCtx.save(); hudCtx.globalAlpha = a; hudCtx.drawImage(endCard, 0, 0, W, H); hudCtx.restore();
      }
    } catch (e) {
      console.error(e); T.errors.push(String(e.stack || e));
      if (hudCtx) { hudCtx.fillStyle = '#300'; hudCtx.font = '16px monospace'; hudCtx.fillText(String(e).slice(0, 160), 30, 60); }
    }
  };

  // ---------- 实时播放辅助 ----------
  function fmt(t) { t = T.clamp(t, 0, T.DUR); const m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + String(s).padStart(2, '0'); }
  function seekTo(t) {
    t = T.clamp(t, 0, T.DUR - 0.01);
    if (soundOn && T.audio) {
      if (t < T.INTRO) { setBase(0); T.audio.startIntroCycle(); }
      else { const k = T.sceneAt(t).i; setBase(T.sceneStart(k)); T.audio.startAtScene(k); }
      if (!player.playing) T.audio.pauseLive();
    } else setBase(t);
    updateUI();
  }
  function togglePlay() {
    if (player.playing) { const t = nowT(); player.baseT = t; player.playing = false; if (soundOn && T.audio) T.audio.pauseLive(); }
    else { player.playing = true; player.startedAt = performance.now(); if (soundOn && T.audio) T.audio.resumeLive(); }
    updateUI();
  }
  function toggleSound() {
    if (!T.audio || soundBusy) return;
    if (soundOn) { soundOn = false; T.audio.stopLive(); updateUI(); return; }
    // 从当前这一幅画的拍点切进配乐：现场排程，点下就响
    const t = nowT();
    try {
      if (t < T.INTRO) { setBase(0); T.audio.startIntroCycle(); }
      else { const k = T.sceneAt(t).i; setBase(T.sceneStart(k)); T.audio.startAtScene(k); }
      if (!player.playing) T.audio.pauseLive();
      soundOn = true;
    } catch (e) { console.warn('audio', e); soundOn = false; }
    updateUI();
  }
  function updateUI() {
    const pb = document.getElementById('playBtn'); if (pb) pb.textContent = player.playing ? '❚❚' : '▶';
    const sb = document.getElementById('soundBtn');
    if (sb) { sb.textContent = soundOn ? '♪ 声音开' : '♪ 开启声音'; sb.classList.toggle('pulse', !soundOn); sb.disabled = soundBusy; }
    const t = T.time, seek = document.getElementById('seek');
    if (seek && !seek.matches(':active')) seek.value = String(t);
    const tm = document.getElementById('time'); if (tm) tm.textContent = fmt(t);
    const sl = document.getElementById('sceneLabel'); if (sl) { const at = T.sceneAt(t); sl.textContent = at.intro ? '片头' : (String(at.i + 1).padStart(2, '0') + ' / 20 · ' + T.scenes[at.i].zh); }
  }
  function loop() {
    requestAnimationFrame(loop);
    if (!player.playing) return;
    const raw = player.baseT + (performance.now() - player.startedAt) / 1000;
    if (raw >= T.DUR) {
      // 循环：从头再来
      setBase(raw - T.DUR);
      if (soundOn && T.audio) T.audio.startIntroCycle();
    }
    T.time = nowT();
    redraw();
    updateUI();
  }
  function bindUI() {
    const $ = (id) => document.getElementById(id);
    $('playBtn').addEventListener('click', togglePlay);
    $('restartBtn').addEventListener('click', () => { seekTo(0); if (!player.playing) togglePlay(); });
    $('soundBtn').addEventListener('click', toggleSound);
    const seekEl = $('seek');
    seekEl.addEventListener('input', (e) => {
      const t = parseFloat(e.target.value) || 0;
      if (soundOn && T.audio) { T.audio.stopLive(); soundBusy = true; }
      setBase(t);
    });
    seekEl.addEventListener('change', (e) => {
      const t = parseFloat(e.target.value) || 0;
      if (soundOn && T.audio) {
        soundBusy = false;
        if (t < T.INTRO) { setBase(0); T.audio.startIntroCycle(); }
        else { const k = T.sceneAt(t).i; setBase(T.sceneStart(k)); T.audio.startAtScene(k); }
        if (!player.playing) T.audio.pauseLive();
      }
      updateUI();
    });
    window.addEventListener('keydown', (e) => {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
      else if (e.code === 'ArrowRight') { const at = T.sceneAt(nowT()); seekTo(Math.min(T.DUR - 0.01, T.sceneStart(Math.min(T.N - 1, at.i + 1)))); }
      else if (e.code === 'ArrowLeft') { const at = T.sceneAt(nowT()); const target = at.intro ? 0 : (at.u > 0.9 ? at.start : (at.i === 0 ? 0 : T.sceneStart(at.i - 1))); seekTo(target); }
      else if (e.code === 'KeyM') toggleSound();
      else if (e.code === 'KeyR') { seekTo(0); }
    });
  }

  // ---------- p5 ----------
  window.setup = function () {
    live = !(QS.get('capture') === '1' || QS.has('t') || QS.has('paused') === false && false);
    live = !(QS.get('capture') === '1' || QS.has('t'));
    pixelDensity(1);
    const cnv = createCanvas(W, H, WEBGL); cnv.parent('art');
    p5inst = this;
    strokeCap(ROUND); strokeJoin(ROUND);
    sceneG = createGraphics(W, H); sceneG.pixelDensity(1);
    hud = document.getElementById('hud'); hudCtx = hud.getContext('2d');
    brush.load(); brush.scaleBrushes(3.1);
    if (T.editor) T.editor.build();
    buildCaches();
    window.__ready = true;
    window.__render = function (t) { T.time = t; redraw(); return true; };
    window.__meta = () => ({ w: W, h: H, fps: T.FPS, dur: T.DUR, frames: Math.round(T.DUR * T.FPS), scenes: T.scenes.map((s) => ({ id: s.id, zh: s.zh, en: s.en, start: T.sceneStart(s.i), dur: T.sceneDur(s.i) })), errors: T.errors.slice() });
    window.__errors = () => T.errors.slice();
    window.__audioWav = (sr) => T.audio.wavBase64(sr || 48000);
    window.__audioStats = (sr) => T.audio.stats(sr || 48000);
    noLoop();
    if (!live) {
      document.body.classList.add('capture');
      const t0 = QS.has('t') ? (parseFloat(QS.get('t')) || 0) : 0;
      T.time = t0; redraw();
      return;
    }
    document.body.classList.remove('capture');
    player.live = true; player.playing = true;
    setBase(QS.has('t') ? parseFloat(QS.get('t')) || 0 : 0);
    if (QS.get('paused') === '1') { player.playing = false; updateUI(); }
    T.time = nowT(); redraw(); updateUI();
    requestAnimationFrame(loop);
    bindUI();
  };
})();

/* 成片引擎：时间轴、片头、画框、字幕、片尾、放映控制与录制接口 */
(function () {
  const T = window.T, W = T.W, H = T.H;
  const QS = new URLSearchParams(location.search);
  const CAPTURE = QS.has('capture');
  let inst = null, staticT = null, lastT = -1;
  let playing = true, lastNow = 0, dirty = true;

  function segAt(t) {
    t = T.clamp(t, 0, T.DUR - 1e-6);
    if (t < T.INTRO) return { kind: 'intro', lt: t };
    const body = T.INTRO + T.N * T.SCENE;
    if (t < body) {
      const k = Math.floor((t - T.INTRO) / T.SCENE);
      return { kind: 'scene', i: k + 1, scene: T.scenes[k], lt: t - T.INTRO - k * T.SCENE, dur: T.SCENE };
    }
    return { kind: 'editor', lt: t - body, dur: T.LAST };
  }
  T.segAt = segAt;

  function matteAt(t, seg) {
    if (seg.kind === 'intro') {
      const a = T.INTRO - 0.24;
      return seg.lt > a ? 360 * T.easeIn((seg.lt - a) / 0.24) : 0;
    }
    if (seg.kind === 'scene') {
      if (seg.lt < 0.32) return 360 * (1 - T.easeOut(seg.lt / 0.32));
      const out = seg.dur - 0.2;
      return seg.lt > out ? 360 * T.easeIn((seg.lt - out) / 0.2) : 0;
    }
    return seg.lt < 0.32 ? 360 * (1 - T.easeOut(seg.lt / 0.32)) : 0;
  }

  // ---------- 片头（p5 背景） ----------
  function drawIntroP5(p, lt) {
    p.background('#ede4d0');
    // 墙面竖条与柔和光斑
    for (let i = 0; i < 9; i++) {
      p.noStroke(); p.fill(i % 2 ? 'rgba(255,250,238,.22)' : 'rgba(160,140,110,.07)');
      p.rect(0, 0, W, H * (i + 1) / 9);
    }
    for (let i = 0; i < 5; i++) { p.noStroke(); p.fill('rgba(140,110,70,.05)'); p.ellipse(180 + i * 240, 360, 260, 620); }
    // 展墙上的小画框剪影
    for (let i = 0; i < 6; i++) {
      const x = 70 + i * 212, y = 520 + (i % 2) * 26;
      p.noStroke(); p.fill('rgba(120,95,60,.10)'); p.rect(x, y, 120, 86);
      p.fill('rgba(239,230,214,.5)'); p.rect(x + 8, y + 8, 104, 70);
    }
    // 片头金色装饰框
    const t = T.easeOut(lt / 0.45);
    p.noFill();
    p.stroke('rgba(160,120,58,' + (0.5 * t).toFixed(2) + ')'); p.strokeWeight(10);
    p.rect(118, 96, W - 236, 492);
    p.stroke('rgba(202,164,92,' + (0.8 * t).toFixed(2) + ')'); p.strokeWeight(3);
    p.rect(134, 112, W - 268, 460);
    p.stroke('rgba(160,120,58,' + (0.45 * t).toFixed(2) + ')'); p.strokeWeight(2);
    p.rect(146, 124, W - 292, 436);
  }

  function drawIntroOver(ctx, lt) {
    const t = T.easeOut(lt / 0.5);
    const dy = (1 - t) * 18;
    ctx.save(); ctx.globalAlpha = T.clamp(lt / 0.35, 0, 1);
    T.text(ctx, 'MINIMAX CODE  ·  代码绘画', 640, 178 + dy, 15, '#9a7c4c', { align: 'center', font: T.FONT_SANS, weight: 600, spacing: 6 });
    T.text(ctx, '白鹈鹕 · 二十种画法', 640, 288 + dy, 78, '#2b2118', { align: 'center', font: T.FONT_SERIF, weight: 700, spacing: 4 });
    T.text(ctx, 'A WHITE PELICAN THROUGH TWENTY ERAS', 640, 344 + dy, 17, '#6d5c45', { align: 'center', font: T.FONT_SANS, weight: 500, spacing: 5 });
    ctx.strokeStyle = 'rgba(154,124,76,.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(430, 380 + dy); ctx.lineTo(850, 380 + dy); ctx.stroke();
    // 三枚小标签
    const chips = ['20 幅不同时代的画', '0 张手绘图', '0 秒录音'];
    let x = 340, y = 402 + dy;
    ctx.font = '600 16px ' + T.FONT_SANS;
    for (const c of chips) {
      const w = ctx.measureText(c).width + 34;
      ctx.fillStyle = 'rgba(154,124,76,.12)'; T.rr(ctx, x, y, w, 38, 19); ctx.fill();
      ctx.strokeStyle = 'rgba(154,124,76,.5)'; ctx.lineWidth = 1.2; T.rr(ctx, x, y, w, 38, 19); ctx.stroke();
      T.text(ctx, c, x + w / 2, y + 25, 16, '#5a4630', { align: 'center', font: T.FONT_SANS, weight: 600 });
      x += w + 14;
    }
    T.text(ctx, '画面 p5.js + p5.brush   ·   配乐 Web Audio   ·   全部由代码生成', 640, 524 + dy, 16, '#7c6a52', { align: 'center', font: T.FONT_SANS, spacing: 1.5 });
    T.text(ctx, '60 秒  ·  20 幕  ·  1 只白鹈鹕', 640, 556 + dy, 13, '#a08a6a', { align: 'center', font: T.FONT_MONO, spacing: 2 });
    ctx.restore();
  }

  // ---------- 画框转场 ----------
  function drawMatte(ctx, b) {
    if (b <= 0.4) return;
    const ih = Math.max(0, H - 2 * b), iw = Math.max(0, ih * 16 / 9), ix = (W - iw) / 2, iy = b;
    // 展墙底色四块
    ctx.save();
    ctx.fillStyle = '#ece2cd';
    ctx.fillRect(0, 0, W, iy);
    ctx.fillRect(0, iy + ih, W, H - iy - ih);
    ctx.fillRect(0, iy, ix, ih);
    ctx.fillRect(ix + iw, iy, W - ix - iw, ih);
    if (ih > 10) {
      // 内沿投影
      ctx.fillStyle = 'rgba(40,28,16,.28)';
      ctx.fillRect(ix - 10, iy - 10, iw + 20, 10);
      ctx.fillRect(ix - 10, iy, 10, ih);
      // 金色画框（由外到内）
      const frame = (inset, wd, col1, col2) => {
        const x = ix - inset - wd, y = iy - inset - wd, w = iw + 2 * (inset + wd), h = ih + 2 * (inset + wd);
        const g = ctx.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, col1); g.addColorStop(0.35, col2); g.addColorStop(0.6, col1); g.addColorStop(1, col2);
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, wd); ctx.fillRect(x, y + h - wd, w, wd);
        ctx.fillRect(x, y + wd, wd, h - 2 * wd); ctx.fillRect(x + w - wd, y + wd, wd, h - 2 * wd);
      };
      frame(0, 20, '#8d6528', '#c79a4a');
      frame(20, 7, '#e2bd74', '#9c7334');
      frame(27, 5, '#f1e3c2', '#d9c191');
      // 中间凹槽
      ctx.strokeStyle = 'rgba(60,40,16,.65)'; ctx.lineWidth = 2;
      ctx.strokeRect(ix - 1, iy - 1, iw + 2, ih + 2);
      ctx.strokeStyle = 'rgba(60,40,16,.45)'; ctx.lineWidth = 1.5;
      ctx.strokeRect(ix - 27, iy - 27, iw + 54, ih + 54);
      // 四角饰块
      for (const cx of [ix - 16, ix + iw + 16]) for (const cy of [iy - 16, iy + ih + 16]) {
        ctx.fillStyle = '#e6c27b'; ctx.fillRect(cx - 11, cy - 11, 22, 22);
        ctx.strokeStyle = '#6d4c1e'; ctx.lineWidth = 2; ctx.strokeRect(cx - 11, cy - 11, 22, 22);
        ctx.fillStyle = '#8d6528'; ctx.fillRect(cx - 4, cy - 4, 8, 8);
      }
    }
    ctx.restore();
  }

  // ---------- 场景题签 ----------
  function drawPlacard(ctx, sc, lt, dur) {
    let a = T.step(lt, 0.3, 0.52) * (1 - T.step(lt, dur - 0.42, dur - 0.2));
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    const num = String(sc.id).padStart(2, '0');
    ctx.font = '700 22px ' + T.FONT_SERIF;
    const wZh = ctx.measureText(sc.zh).width;
    ctx.font = '600 11px ' + T.FONT_SANS;
    let wSub = 0; for (const ch of sc.en) wSub += 9.5;
    const w = Math.max(238, 92 + wZh + 26 + 20, 92 + wSub + 34);
    const x = 30, y = 26, h = 60;
    ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
    ctx.fillStyle = 'rgba(247,240,226,.94)'; T.rr(ctx, x, y, w, h, 6); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(120,95,56,.35)'; ctx.lineWidth = 1; T.rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 6); ctx.stroke();
    ctx.fillStyle = '#b98b3e'; ctx.fillRect(x, y + 8, 5, h - 16);
    T.text(ctx, num, x + 16, y + 28, 21, '#a07a3c', { font: T.FONT_MONO, weight: 700 });
    T.text(ctx, '/ 20', x + 16, y + 46, 10.5, '#9a8568', { font: T.FONT_MONO });
    T.text(ctx, sc.zh, x + 68, y + 31, 23, '#2c2118', { font: T.FONT_SERIF, weight: 700 });
    T.text(ctx, sc.en + '  ·  ' + sc.era, x + 68, y + 49, 11, '#7b6a54', { font: T.FONT_SANS, weight: 600, spacing: 1.1 });
    ctx.restore();
  }

  // ---------- 片尾卡 ----------
  function drawEndCard(ctx, lt, t) {
    const a = T.step(lt, 9.45, 9.95);
    if (a <= 0.001) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#eee5d1'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(150,125,85,.06)'; ctx.beginPath(); ctx.ellipse(180 + i * 240, 360, 130, 330, 0, 0, 6.3); ctx.fill(); }
    ctx.strokeStyle = '#b98b3e'; ctx.lineWidth = 9; ctx.strokeRect(118, 92, W - 236, H - 184);
    ctx.strokeStyle = '#8d6528'; ctx.lineWidth = 2; ctx.strokeRect(133, 107, W - 266, H - 214);
    const dy = (1 - T.easeOut(T.clamp((lt - 9.45) / 0.5, 0, 1))) * 16;
    T.text(ctx, '全片由代码生成', 640, 232 + dy, 20, '#9a7c4c', { align: 'center', weight: 600, spacing: 8 });
    T.text(ctx, '0 张手绘图  ·  0 秒录音', 640, 336 + dy, 66, '#2b2118', { align: 'center', font: T.FONT_SERIF, weight: 700, spacing: 2 });
    ctx.strokeStyle = 'rgba(154,124,76,.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(420, 382 + dy); ctx.lineTo(860, 382 + dy); ctx.stroke();
    T.text(ctx, '二十幅画  ·  一只白鹈鹕  ·  六十秒', 640, 432 + dy, 24, '#5f4d37', { align: 'center', font: T.FONT_SERIF, weight: 600, spacing: 3 });
    T.text(ctx, 'p5.js  +  p5.brush  +  Web Audio', 640, 498 + dy, 17, '#7c6a52', { align: 'center', font: T.FONT_MONO, spacing: 2 });
    T.text(ctx, '白鹈鹕 · 二十种画法', 640, 574 + dy, 14, '#a08a6a', { align: 'center', weight: 600, spacing: 5 });
    ctx.restore();
  }

  // ---------- 总绘制 ----------
  T.draw = function (t) {
    t = T.mod(t, T.DUR);
    T.time = t;
    const seg = segAt(t);
    T.type.clear();
    const ctx = T.type.ctx;
    const p = inst;
    brush.noFill(); brush.noStroke(); brush.noHatch(); brush.noMass();
    background('#ede4d0');
    push(); translate(-W / 2, -H / 2);
    if (seg.kind === 'intro') {
      drawIntroP5(p, seg.lt);
    } else if (seg.kind === 'scene') {
      const sc = seg.scene;
      brush.seed(sc.id * 1000 + Math.round(seg.lt * 1000));
      try { sc.draw(p, seg.lt, seg.lt / seg.dur, t, sc); }
      catch (e) { recordErr(e); }
    } else {
      if (T.editor) { try { T.editor.drawP5(p, seg.lt, t); } catch (e) { recordErr(e); } }
    }
    pop();

    // 2D 文字层
    if (seg.kind === 'intro') {
      drawIntroOver(ctx, seg.lt);
      drawMatte(ctx, matteAt(t, seg));
    } else if (seg.kind === 'scene') {
      const sc = seg.scene;
      if (sc.over) { try { sc.over(ctx, seg.lt, seg.lt / seg.dur, t, sc); } catch (e) { recordErr(e); } }
      drawMatte(ctx, matteAt(t, seg));
      drawPlacard(ctx, sc, seg.lt, seg.dur);
    } else {
      if (T.editor) { try { T.editor.drawOver(ctx, seg.lt, t); } catch (e) { recordErr(e); } }
      const b = matteAt(t, seg);
      if (b > 0) drawMatte(ctx, b);
      drawEndCard(ctx, seg.lt, t);
    }
    if (T.editor) T.editor.setVisible(seg.kind === 'editor', seg.lt, t);
  };

  function recordErr(e) {
    const msg = String(e && e.stack || e).slice(0, 500);
    if (T.errors.length < 12 && !T.errors.some((x) => x.slice(0, 80) === msg.slice(0, 80))) T.errors.push(msg);
  }

  // ---------- 实时控制 ----------
  let ui = {};
  function fmt(t) { const s = Math.floor(t), m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); }
  function updateUI() {
    if (!ui.seek) return;
    ui.seek.value = T.time.toFixed(2);
    ui.time.textContent = fmt(T.time) + ' / 1:00';
    ui.play.textContent = playing ? '❚❚' : '▶';
  }
  function seekTo(t) { T.time = T.mod(t, T.DUR); dirty = true; if (T.sound && T.sound.on) T.sound.resync(); }
  function setPlaying(v) { playing = v; if (T.sound && T.sound.setPaused) T.sound.setPaused(!playing); }
  function jumpScene(dir) {
    const seg = segAt(T.time);
    let i = seg.kind === 'intro' ? -1 : seg.kind === 'scene' ? seg.i - 1 : T.N;
    i = T.clamp(i + dir, -1, T.N);
    seekTo(i < 0 ? 0 : T.INTRO + i * T.SCENE + 0.001);
  }
  function wireUI() {
    ui.seek = document.getElementById('seek'); ui.time = document.getElementById('time');
    ui.play = document.getElementById('playBtn'); ui.sound = document.getElementById('soundBtn');
    document.getElementById('restartBtn').onclick = () => seekTo(0);
    ui.play.onclick = () => { setPlaying(!playing); updateUI(); };
    document.getElementById('prevBtn').onclick = () => jumpScene(-1);
    document.getElementById('nextBtn').onclick = () => jumpScene(1);
    ui.seek.oninput = () => seekTo(parseFloat(ui.seek.value));
    ui.sound.onclick = () => { if (T.sound) T.sound.toggle(); };
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') { e.preventDefault(); setPlaying(!playing); updateUI(); }
      else if (e.code === 'ArrowLeft') jumpScene(-1);
      else if (e.code === 'ArrowRight') jumpScene(1);
      else if (e.code === 'KeyM') { if (T.sound) T.sound.toggle(); }
    });
  }

  window.setup = function () {
    try {
      const cnv = createCanvas(W, H, WEBGL);
      cnv.parent('art');
      inst = this;
      pixelDensity(1);
      strokeCap(ROUND); strokeJoin(ROUND);
      T.type.init();
      brush.load();
      brush.scaleBrushes(2.4);
      if (T.editor) T.editor.init();
      if (!CAPTURE) document.body.classList.remove('capture'); else document.body.classList.add('capture');
      staticT = QS.has('t') ? parseFloat(QS.get('t')) || 0 : null;
      window.__render = (t) => { T.time = t; redraw(); };
      window.__audioChunk = null;
      // 首帧
      T.time = staticT != null ? staticT : 0;
      redraw();
      T.ready = true;
      window.__ready = true;
      if (CAPTURE) {
        noLoop();
        return;
      }
      wireUI();
      T.time = 0; lastT = -1; lastNow = performance.now();
      requestAnimationFrame(function tick(now) {
        const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
        if (playing) { T.time = T.mod(T.time + dt, T.DUR); }
        if (T.time !== lastT || dirty) {
          dirty = false; lastT = T.time; T.draw(T.time); updateUI();
        }
        requestAnimationFrame(tick);
      });
    } catch (e) {
      recordErr(e);
      window.__setupError = String(e.stack || e);
    }
  };

  window.draw = function () {
    if (!T.ready) return;
    T.draw(T.time);
  };
})();

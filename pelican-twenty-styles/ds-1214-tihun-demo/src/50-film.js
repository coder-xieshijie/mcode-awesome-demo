/* 成片引擎：标题、画框、转场、字幕、放映控制。
   所有画面是时间 t 的纯函数；实时播放和逐帧渲染共用 T.draw(t)。 */
(function () {
  const T = window.T, W = T.W, H = T.H;
  const F = T.fonts;
  const QS = new URLSearchParams(location.search);
  let p5inst = null;
  let live = true;
  let staticT = null;

  // ---------- 绘画层 ----------
  function drawFrame(s) {
    if (s && s.noFrame) return;
    const c = T.type.ctx;
    // 奶油色卡纸画框
    c.save();
    c.fillStyle = '#f0e7d5';
    c.fillRect(0, 0, W, 14); c.fillRect(0, H - 14, W, 14);
    c.fillRect(0, 0, 14, H); c.fillRect(W - 14, 0, 14, H);
    c.strokeStyle = 'rgba(29,23,17,.62)'; c.lineWidth = 2;
    c.strokeRect(14, 14, W - 28, H - 28);
    c.strokeStyle = 'rgba(29,23,17,.16)'; c.lineWidth = 1;
    c.strokeRect(20, 20, W - 40, H - 40);
    c.strokeStyle = 'rgba(164,128,62,.55)'; c.lineWidth = 1;
    c.strokeRect(6, 6, W - 12, H - 12);
    // 四角的小十字，像装裱时的定位记号
    c.strokeStyle = 'rgba(29,23,17,.32)'; c.lineWidth = 1;
    const k = 10;
    for (const [x, y, sx, sy] of [[22, 22, 1, 1], [W - 22, 22, -1, 1], [22, H - 22, 1, -1], [W - 22, H - 22, -1, -1]]) {
      c.beginPath(); c.moveTo(x - sx * 8, y); c.lineTo(x + sx * 0, y); c.moveTo(x, y - sy * 8); c.lineTo(x, y); c.stroke();
      c.beginPath(); c.moveTo(x + sx * 5, y); c.lineTo(x + sx * 10, y); c.moveTo(x, y + sy * 5); c.lineTo(x, y + sy * 10); c.stroke();
    }
    c.restore();
  }

  function paletteRow(c, alpha) {
    const n = T.scenes.length || 20;
    const x0 = 92, y = 588, total = 1096, gap = 6;
    const cw = (total - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) {
      const s = T.scenes[i];
      const col = s ? (s.swatch || s.accent || s.frameInk || '#8b8172') : '#8b8172';
      c.save();
      c.globalAlpha = alpha == null ? 1 : alpha;
      c.fillStyle = col;
      c.fillRect(x0 + i * (cw + gap), y, cw, 9);
      c.fillStyle = 'rgba(29,23,17,.22)';
      c.fillRect(x0 + i * (cw + gap), y + 12, cw, 1);
      c.restore();
    }
  }

  function drawTitleSheet(shift) {
    const c = T.type.ctx;
    // 需要移动的纸面
    c.save();
    c.fillStyle = '#f0e7d5';
    c.fillRect(shift, 0, W, H);
    // 纸上的轻微划痕
    c.strokeStyle = 'rgba(94,73,45,.045)'; c.lineWidth = 1;
    for (let i = 0; i < 34; i++) {
      const y = 30 + (i * 173 % (H - 60));
      c.beginPath(); c.moveTo(0, y); c.lineTo(W, y + ((i * 7) % 5) - 2); c.stroke();
    }
    if (shift !== -W) {
      c.shadowColor = 'rgba(0,0,0,.32)'; c.shadowBlur = 28; c.shadowOffsetX = 12;
      c.fillStyle = '#f0e7d5';
      c.fillRect(shift + W - 4, 0, 4, H);
      c.shadowColor = 'transparent';
      c.fillStyle = '#b48a3e'; c.fillRect(shift + W - 12, 0, 7, H);
    }
    c.translate(shift, 0);
    c.fillStyle = '#1d1711';

    // 顶部
    T.type.text('A CODE-DRAWN FILM', 92, 78, { size: 12, font: F.mono, color: 'rgba(29,23,17,.62)', letterSpacing: 2.2 });
    T.type.text('60 SECONDS / 20 STYLES / 1 PELICAN', W - 92, 78, { size: 12, font: F.mono, color: 'rgba(29,23,17,.62)', letterSpacing: 1.5, align: 'right' });
    T.type.line(92, 96, W - 92, 96, { color: 'rgba(29,23,17,.22)', w: 1 });

    // 右边的橙色调色盘
    c.save();
    c.fillStyle = '#e2aa4d';
    c.beginPath(); c.arc(1030, 296, 150, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(29,23,17,.20)'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(1030, 296, 174, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(29,23,17,.16)'; c.lineWidth = 1;
    for (let i = 0; i < 20; i++) {
      const a = -Math.PI / 2 + (i / 20) * Math.PI * 2;
      c.beginPath();
      c.moveTo(1030 + Math.cos(a) * 178, 296 + Math.sin(a) * 178);
      c.lineTo(1030 + Math.cos(a) * (i % 5 === 0 ? 196 : 188), 296 + Math.sin(a) * (i % 5 === 0 ? 196 : 188));
      c.stroke();
    }
    c.restore();
    T.type.text('20', 1030, 336, { size: 156, font: F.serif, weight: '600', color: '#1d1711', align: 'center', letterSpacing: 2 });
    T.type.text('STYLES', 1030, 376, { size: 15, font: F.mono, color: 'rgba(29,23,17,.68)', align: 'center', letterSpacing: 6 });

    // 标题
    T.type.text('画框之间', 88, 322, { size: 138, font: F.cjkSerif, weight: '600', color: '#1d1711', letterSpacing: 8 });
    T.type.text('BETWEEN FRAMES', 96, 396, { size: 31, font: F.sans, weight: '600', color: '#1d1711', letterSpacing: 10 });
    T.type.text('一只白鹈鹕，穿过二十幅画', 96, 455, { size: 26, font: F.cjkSans, color: 'rgba(29,23,17,.76)', letterSpacing: 2 });
    T.type.line(96, 486, 600, 486, { color: 'rgba(29,23,17,.28)', w: 1 });
    T.type.text('画面由 p5.js + p5.brush 逐帧绘制 · 配乐由 Web Audio 合成', 96, 520, { size: 13, font: F.mono, color: 'rgba(29,23,17,.58)', letterSpacing: 0.4 });
    T.type.text('没有一张手绘图，没有一秒录音。', 96, 546, { size: 15, font: F.cjkSerif, color: 'rgba(29,23,17,.66)', letterSpacing: 1 });
    paletteRow(c, 1);
    T.type.text('20 WORLDS', 92, 628, { size: 11, font: F.mono, color: 'rgba(29,23,17,.48)', letterSpacing: 2 });
    T.type.text('0 IMAGES · 0 RECORDINGS', W - 92, 628, { size: 11, font: F.mono, color: 'rgba(29,23,17,.48)', letterSpacing: 2, align: 'right' });
    c.restore();
  }

  function drawWipe(p, s) {
    const c = T.type.ctx;
    const left = -T.easeInOut(p) * W;
    c.save();
    c.fillStyle = s.wipe || s.paper || '#f0e7d5';
    c.shadowColor = 'rgba(0,0,0,.34)'; c.shadowBlur = 26; c.shadowOffsetX = 10;
    c.fillRect(left, 0, W, H);
    c.shadowColor = 'transparent';
    // 画框的一条边跟着纸走
    c.fillStyle = 'rgba(196,164,96,.95)';
    c.fillRect(left + W - 10, 0, 8, H);
    c.fillStyle = 'rgba(29,23,17,.42)';
    c.fillRect(left + W - 18, 0, 1.5, H);
    // 纸面上很淡的行线
    c.strokeStyle = 'rgba(255,255,255,.04)'; c.lineWidth = 1;
    for (let i = 0; i < 20; i++) { const y = 28 + i * 36; c.beginPath(); c.moveTo(left, y); c.lineTo(left + W, y); c.stroke(); }
    c.restore();
  }

  function drawCaption(i, u, dur, s) {
    if (s.caption === false) return;
    const hold = s.captionHold || (dur - 0.42);
    const a = T.smooth((u - 0.34) / 0.25) * (1 - T.smooth((u - hold) / 0.26));
    if (a <= 0.002) return;
    const c = T.type.ctx;
    const accent = s.accent || s.swatch || '#a7462e';
    const plate = { x: 38, y: H - 96, w: 535, h: 62 };
    c.save();
    c.globalAlpha = a;
    c.shadowColor = 'rgba(0,0,0,.20)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
    T.type.roundRect(plate.x, plate.y, plate.w, plate.h, 3, { fill: 'rgba(243,235,220,.94)' });
    c.shadowColor = 'transparent';
    T.type.roundRect(plate.x, plate.y, plate.w, plate.h, 3, { fill: 'none', stroke: 'rgba(29,23,17,.30)', w: 1 });
    T.type.rect(plate.x + 1, plate.y + 1, 4, plate.h - 2, { color: accent });
    T.type.text(String(i + 1).padStart(2, '0'), plate.x + 18, plate.y + 39, { size: 16, font: F.mono, color: accent, letterSpacing: 1 });
    T.type.text('/', plate.x + 40, plate.y + 39, { size: 12, font: F.mono, color: 'rgba(29,23,17,.36)' });
    T.type.text(s.zh, plate.x + 60, plate.y + 28, { size: 23, font: F.cjkSerif, weight: '600', color: '#1c1811', letterSpacing: 1 });
    const sub = (s.en || s.name || '').toUpperCase();
    T.type.text(sub, plate.x + 62, plate.y + 49, { size: 10.5, font: F.mono, color: 'rgba(29,23,17,.60)', letterSpacing: 1.2 });
    c.restore();
  }

  function drawEndCard(u, dur, s) {
    const start = dur - 1.9;
    if (u < start) return;
    const e = T.smooth((u - start) / 0.45);
    if (e <= 0) return;
    const c = T.type.ctx;
    c.save();
    c.globalAlpha = e;
    c.fillStyle = '#f0e7d5'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(94,73,45,.05)'; c.lineWidth = 1;
    for (let i = 0; i < 30; i++) { const y = 20 + (i * 191 % (H - 40)); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y + ((i * 5) % 3) - 1); c.stroke(); }
    c.restore();

    const a = T.smooth((u - start - 0.15) / 0.45);
    T.type.text('BETWEEN FRAMES', 92, 78, { size: 12, font: F.mono, color: 'rgba(29,23,17,.62)', letterSpacing: 2.2, alpha: a });
    T.type.text('画框之间', W - 92, 78, { size: 13, font: F.cjkSerif, color: 'rgba(29,23,17,.62)', letterSpacing: 2, align: 'right', alpha: a });
    T.type.line(92, 96, W - 92, 96, { color: 'rgba(29,23,17,.22)', w: 1, alpha: a });

    T.type.text('0', 300, 338, { size: 210, font: F.serif, weight: '600', color: '#1d1711', align: 'center', alpha: a });
    T.type.text('手绘图', 300, 388, { size: 28, font: F.cjkSerif, color: '#1d1711', align: 'center', letterSpacing: 4, alpha: a });
    T.type.text('HAND-DRAWN IMAGES', 300, 414, { size: 11, font: F.mono, color: 'rgba(29,23,17,.55)', align: 'center', letterSpacing: 2, alpha: a });
    T.type.text('0', 980, 338, { size: 210, font: F.serif, weight: '600', color: '#1d1711', align: 'center', alpha: a });
    T.type.text('秒录音', 980, 388, { size: 28, font: F.cjkSerif, color: '#1d1711', align: 'center', letterSpacing: 4, alpha: a });
    T.type.text('RECORDED AUDIO', 980, 414, { size: 11, font: F.mono, color: 'rgba(29,23,17,.55)', align: 'center', letterSpacing: 2, alpha: a });
    T.type.line(640, 208, 640, 430, { color: 'rgba(29,23,17,.18)', w: 1, alpha: a });
    T.type.circle(640, 318, 7, { fill: '#c8462d', alpha: a });

    T.type.text('二十幅画，一只鹈鹕，一千八百帧。', W / 2, 508, { size: 36, font: F.cjkSerif, weight: '600', color: '#1d1711', align: 'center', letterSpacing: 2, alpha: a });
    T.type.text('每一帧、每一个音符，都是代码写出来的。', W / 2, 552, { size: 19, font: F.cjkSans, color: 'rgba(29,23,17,.68)', align: 'center', letterSpacing: 1.5, alpha: a });
    c.save(); c.globalAlpha = a; paletteRow(c, 1); c.restore();
    T.type.text('p5.js + p5.brush + Web Audio', 92, 638, { size: 11, font: F.mono, color: 'rgba(29,23,17,.50)', letterSpacing: 1.4, alpha: a });
    T.type.text('60.0 s · 1800 frames · 48 kHz', W - 92, 638, { size: 11, font: F.mono, color: 'rgba(29,23,17,.50)', letterSpacing: 1.4, align: 'right', alpha: a });
  }

  // ---------- 主画面 ----------
  T.draw = function (t) {
    T.time = t;
    const at = T.sceneAt(t);
    const s = at.intro ? null : T.scenes[at.i];
    T.type.clear();
    background('#f0e7d5');
    push(); translate(-W / 2, -H / 2);
    noStroke();
    if (!at.intro && s) {
      randomSeed(T.hash(at.i, 7701) % 100000);
      noiseSeed(T.hash(at.i, 991));
      T.brush.prep();
      if (!s._ready) { if (s.init) s.init(); s._ready = true; }
      s.draw(at.u, at.dur, t, s);
      pop();
      if (T.editor) T.editor.setVisible(at.i === 19);
    } else {
      pop();
      if (T.editor) T.editor.setVisible(false);
    }
    if (at.intro) {
      drawTitleSheet(0);
      drawFrame();
      return;
    }
    if (at.i === 0 && at.u < 0.36) drawTitleSheet(-T.easeInOut(at.u / 0.36) * W);
    else if (at.i > 0 && at.u < 0.35) drawWipe(at.u / 0.35, s);
    if (s.overlay) s.overlay(at.u, at.dur, t, s);
    if (at.i < 19) drawCaption(at.i, at.u, at.dur, s);
    else drawEndCard(at.u, at.dur, s);
    drawFrame(s);
  };

  // 标题卡和结尾卡有文字；代码编辑器自己的界面在 40-editor.js。
  window.draw = function () {
    if (!T.ready) return;
    T.draw(T.time);
  };

  // ---------- 放映控制 ----------
  T.player = {
    playing: false, soundOn: false, baseT: 0, baseWall: performance.now(),
    audioCtx: null, source: null, buffer: null, preparing: false, live: false,
    current() { return T.mod(this.baseT + (this.playing ? (performance.now() - this.baseWall) / 1000 : 0), T.DUR); },
    setBase(t) { this.baseT = T.mod(t, T.DUR); this.baseWall = performance.now(); },
    startSource(t) {
      this.stopSource();
      if (!this.soundOn || !this.buffer || !this.audioCtx) return;
      const ctx = this.audioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const src = ctx.createBufferSource();
      src.buffer = this.buffer; src.loop = true;
      src.connect(ctx.destination);
      src.start(0, T.mod(t, T.DUR));
      this.source = src;
    },
    stopSource() {
      if (this.source) { try { this.source.stop(); } catch (e) {} this.source.disconnect(); this.source = null; }
    },
    async prepare() {
      if (this.buffer || this.preparing) return;
      this.preparing = true;
      try { this.buffer = await T.audio.renderBuffer(48000); }
      catch (e) { console.error(e); T.errors.push(String(e)); }
      this.preparing = false;
    },
    async enableSound() {
      if (T.ui) T.ui.setSound(false, true);
      if (!this.audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.audioCtx = new AC();
      }
      if (this.audioCtx.state === 'suspended') await this.audioCtx.resume();
      if (!this.buffer && !this.preparing) this.prepare();
      if (!this.buffer) {
        this.buffer = await new Promise((resolve) => {
          const poll = setInterval(() => { if (this.buffer || !this.preparing) { clearInterval(poll); resolve(this.buffer); } }, 80);
        });
      }
      this.soundOn = true;
      this.startSource(this.current());
      if (T.ui) T.ui.setSound(true, false);
    },
    disableSound() {
      this.soundOn = false; this.stopSource();
      if (T.ui) T.ui.setSound(false, this.preparing);
    },
    toggleSound() { if (this.soundOn) this.disableSound(); else this.enableSound(); },
    play() {
      if (this.playing) return;
      this.setBase(this.baseT); this.playing = true;
      if (this.soundOn) this.startSource(this.baseT);
    },
    pause() {
      if (!this.playing) return;
      this.baseT = this.current(); this.playing = false; this.stopSource();
    },
    toggle() { if (this.playing) this.pause(); else this.play(); },
    seek(t) {
      this.setBase(t);
      if (this.soundOn) this.startSource(this.baseT);
    },
    restart() { this.seek(0); },
  };

  // ---------- p5 ----------
  function buildMeta() {
    window.__meta = () => ({
      w: W, h: H, fps: T.FPS, dur: T.DUR, frames: Math.round(T.DUR * T.FPS),
      scenes: T.scenes.map((s) => ({ id: s.id, zh: s.zh, en: s.en, start: T.sceneStart(s.i), dur: T.sceneDur(s.i) })),
      audio: T.audio ? 'web-audio' : 'missing',
    });
  }

  window.setup = function () {
    try {
      const cnv = createCanvas(W, H, WEBGL);
      cnv.parent('art');
      p5inst = this;
      pixelDensity(1);
      strokeCap(ROUND); strokeJoin(ROUND);
      T.type.init();
      brush.load();
      brush.scaleBrushes(3.2);
      if (T.audio) T.audio.prepareNoise && T.audio.prepareNoise();
      if (T.editor) T.editor.build();
      T.ready = true;
      buildMeta();
      window.__ready = true;

      live = !(QS.get('capture') === '1' || QS.has('t'));
      if (!live) document.body.classList.add('capture');
      staticT = QS.has('t') ? parseFloat(QS.get('t')) || 0 : null;
      window.__render = (t) => { T.time = t; redraw(); };
      window.__frame = (t) => {
        T.time = t; redraw();
        return document.querySelector('#stage').toDataURL('image/png');
      };
      if (!live) {
        noLoop();
        if (T.editor) T.editor.setVisible(staticT != null && T.sceneAt(staticT).i === 19);
        T.draw(staticT == null ? 0 : staticT);
        return;
      }
      T.player.live = true;
      T.player.setBase(staticT || 0);
      T.player.playing = true;
      if (QS.get('paused') === '1') { T.player.pause(); }
      noLoop();
      requestAnimationFrame(loop);
      // 用户第一次点开始时，声音已经准备好时就无需等待
      setTimeout(() => { T.player.prepare(); }, 900);
      bindUI();
    } catch (e) {
      console.error(e); T.errors.push(String(e.stack || e));
      if (window.__ready === undefined) window.__ready = true;
      throw e;
    }
  };

  let loopPaused = false;
  function loop() {
    requestAnimationFrame(loop);
    if (!T.player.playing) return;
    const t = T.player.current();
    T.time = t;
    redraw();
    if (T.ui) T.ui.update(t);
  }

  // ---------- HTML 控件 ----------
  T.ui = {
    setSound(on, busy) {
      const b = document.getElementById('soundBtn');
      if (b) { b.textContent = busy ? '合成配乐…' : (on ? '♪ 声音开' : '♪ 开启声音'); b.classList.toggle('pulse', !on); }
      const hint = document.getElementById('soundHint');
      if (hint) hint.style.display = on ? 'none' : '';
    },
    update(t) {
      const seek = document.getElementById('seek');
      if (seek && !seek.matches(':active')) seek.value = String(t);
      const tm = document.getElementById('time');
      if (tm) tm.textContent = fmt(t);
      const pb = document.getElementById('playBtn');
      if (pb) pb.textContent = T.player.playing ? '❚❚' : '▶';
    },
  };
  function fmt(t) {
    const m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + String(s).padStart(2, '0');
  }
  function bindUI() {
    const stage = document.getElementById('stage');
    const hint = document.getElementById('soundHint');
    const playBtn = document.getElementById('playBtn');
    const soundBtn = document.getElementById('soundBtn');
    const seek = document.getElementById('seek');
    const restart = document.getElementById('restartBtn');
    const full = document.getElementById('fullBtn');
    if (T.ui) T.ui.update(T.player.current());
    if (hint) hint.addEventListener('click', () => T.player.enableSound());
    if (playBtn) playBtn.addEventListener('click', () => T.player.toggle());
    if (soundBtn) soundBtn.addEventListener('click', () => T.player.toggleSound());
    if (restart) restart.addEventListener('click', () => { T.player.seek(0); });
    if (full) full.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen(); else stage.requestFullscreen && stage.requestFullscreen();
    });
    if (seek) {
      seek.addEventListener('input', () => T.player.seek(parseFloat(seek.value) || 0));
    }
    window.addEventListener('keydown', (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); T.player.toggle(); }
      else if (e.code === 'ArrowRight') { const at = T.sceneAt(T.player.current()); const n = Math.min(19, at.i + 1); T.player.seek(n === 0 ? 0 : T.sceneStart(n)); }
      else if (e.code === 'ArrowLeft') { const at = T.sceneAt(T.player.current()); const n = Math.max(0, at.i - 1); T.player.seek(n === 0 ? 0 : T.sceneStart(n)); }
      else if (e.key === 'm' || e.key === 'M') T.player.toggleSound();
      else if (e.key === 'r' || e.key === 'R') { T.player.seek(0); }
    });
    // 声音提示三秒后淡出；点过声音就不回来了
    setTimeout(() => { if (hint && !T.player.soundOn) hint.classList.add('quiet'); }, 5200);
  }
})();

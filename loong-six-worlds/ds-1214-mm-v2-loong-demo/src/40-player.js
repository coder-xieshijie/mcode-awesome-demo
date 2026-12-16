/* ==========================================================================
   40-player.js — timeline, frame-border wipes, shared rig orchestration,
   autoplay, controls, keyboard, sound toggle, gallery hand-off, capture API.
   ========================================================================== */
(function () {
  'use strict';
  const params = new URLSearchParams(location.search);
  const CAPTURE = params.has('capture');
  const canvas = document.getElementById('film');
  const playerEl = document.getElementById('player');
  const ctx = canvas.getContext('2d', { alpha: false });

  const dom = {
    playBtn: document.getElementById('playBtn'), soundBtn: document.getElementById('soundBtn'),
    fsBtn: document.getElementById('fsBtn'), scrub: document.getElementById('scrub'),
    fill: document.getElementById('fill'), curTime: document.getElementById('curTime'),
    totTime: document.getElementById('totTime'), chapters: document.getElementById('chapters'),
    hint: document.getElementById('hint'), splash: document.getElementById('splash')
  };
  const CHAPTERS = [
    { label: '汉', t: WORLDS_T0 + 0 * WORLD_D },
    { label: '宋', t: WORLDS_T0 + 1 * WORLD_D },
    { label: '剪纸', t: WORLDS_T0 + 2 * WORLD_D },
    { label: '机关', t: WORLDS_T0 + 3 * WORLD_D },
    { label: '霓虹', t: WORLDS_T0 + 4 * WORLD_D },
    { label: '像素', t: WORLDS_T0 + 5 * WORLD_D },
    { label: '画廊', t: GALLERY_T0 }
  ];

  let S = 1, ready = false, playing = false, currentT = 0, lastTs = 0, raf = 0;
  let soundWanted = false, scrubDrag = false, scrubWasPlaying = false, idleTimer = 0;
  let chapterEls = [], lastClock = '', lastChapter = -99, booted = false;

  /* --------------------------------------------------------------- rig timing */
  function rigForTime(t) {
    let rigT = t, scale = 1;
    const s1 = WORLDS_T0 + WORLD_D, s2 = WORLDS_T0 + 2 * WORLD_D, s3 = WORLDS_T0 + 3 * WORLD_D;
    if (t >= s1 && t < s2) scale = SongWorld.songScale(t - s1);
    // the cut-paper dragon steps at 12 fps; the same stepped rig is shared across its borders
    if (t >= s2 && t < s3 + TRANS) rigT = Math.floor(t * 12 + 1e-7) / 12;
    return buildRig(rigT, scale);
  }

  /* ----------------------------------------------------------- transition bar */
  function drawFrameBar(c, x) {
    const half = BAR / 2;
    // soft shadow on both sides
    let g = c.createLinearGradient(x + half, 0, x + half + 76, 0);
    g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(x + half, 0, 76, H);
    g = c.createLinearGradient(x - half - 46, 0, x - half, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.34)');
    c.fillStyle = g; c.fillRect(x - half - 46, 0, 46, H);
    // carved gold-and-ebony stile
    g = c.createLinearGradient(x - half, 0, x + half, 0);
    g.addColorStop(0, '#1c140c'); g.addColorStop(0.10, '#d9b570'); g.addColorStop(0.20, '#7b5a2d');
    g.addColorStop(0.36, '#2d2114'); g.addColorStop(0.50, '#0d0a07'); g.addColorStop(0.64, '#2d2114');
    g.addColorStop(0.80, '#7b5a2d'); g.addColorStop(0.90, '#e6c580'); g.addColorStop(1, '#1c140c');
    c.fillStyle = g; c.fillRect(x - half, 0, BAR, H);
    c.fillStyle = 'rgba(255,245,214,.42)'; c.fillRect(x - half + 3.2, 0, 1.2, H); c.fillRect(x + half - 4.4, 0, 1.2, H);
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x - 3, 0, 6, H);
    c.fillStyle = 'rgba(226,189,123,.7)';
    for (let yy = 30; yy < H; yy += 62) { c.save(); c.translate(x, yy); c.rotate(Math.PI / 4); c.fillRect(-3.4, -3.4, 6.8, 6.8); c.restore(); }
  }

  /* ------------------------------------------------------- one frame as pure fn */
  function drawGalleryBlock(c, t, rig) {
    const g = t - GALLERY_T0;
    if (g < TRANS) {
      const u = g, border = -BAR / 2 + (W + BAR) * easeInOutCubic(u / TRANS);
      const xl = clamp(border + BAR / 2, 0, W), xr = clamp(border - BAR / 2, 0, W);
      // old pixel world on the left
      c.save(); c.beginPath(); c.rect(0, 0, xl, H); c.clip();
      WORLDS[5].draw(c, WORLD_D + u, rig);
      c.restore();
      // gallery wall on the right
      c.save(); c.beginPath(); c.rect(xr, 0, W - xr, H); c.clip();
      Gallery.draw(c, u);
      c.restore();
      if (border > -BAR && border < W + BAR) drawFrameBar(c, border);
    } else {
      Gallery.draw(c, g);
    }
  }

  function drawFilm(c, t) {
    if (t < TITLE_D) { TitleCard.draw(c, t, rigForTime(t)); return; }
    if (t >= GALLERY_T0) { drawGalleryBlock(c, t, rigForTime(t)); return; }
    const i = clamp(Math.floor((t - WORLDS_T0) / WORLD_D), 0, N_WORLDS - 1);
    const s = worldStart(i), lt = t - s;
    const rig = rigForTime(t);
    if (lt < TRANS) {
      const u = lt, border = -BAR / 2 + (W + BAR) * easeInOutCubic(u / TRANS);
      const xl = clamp(border + BAR / 2, 0, W), xr = clamp(border - BAR / 2, 0, W);
      // previous world / title card on the left of the frame stile
      c.save(); c.beginPath(); c.rect(0, 0, xl, H); c.clip();
      if (i === 0) TitleCard.draw(c, TITLE_D, rig);
      else WORLDS[i - 1].draw(c, WORLD_D + u, rig);
      c.restore();
      // new world on the right of the frame stile, drawn from the SAME rig
      c.save(); c.beginPath(); c.rect(xr, 0, W - xr, H); c.clip();
      WORLDS[i].draw(c, u, rig);
      c.restore();
      if (border > -BAR && border < W + BAR) drawFrameBar(c, border);
    } else {
      WORLDS[i].draw(c, lt, rig);
    }
  }

  function resetCtx() {
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; ctx.setLineDash([]); ctx.imageSmoothingEnabled = true;
  }
  function renderAt(t) {
    resetCtx();
    ctx.clearRect(0, 0, W, H);
    drawFilm(ctx, t);
  }

  /* ------------------------------------------------------------------ sizing */
  function computeScale() {
    if (CAPTURE) return 1;
    const dpr = window.devicePixelRatio || 1;
    return Math.min(Math.max(dpr, 1), 1.5);
  }
  function resize() {
    const newS = computeScale();
    const bw = Math.round(W * newS), bh = Math.round(H * newS);
    if (canvas.width !== bw || canvas.height !== bh || newS !== S) {
      S = newS; canvas.width = bw; canvas.height = bh;
    }
    if (ready) renderAt(currentT);
  }

  /* ------------------------------------------------------------ UI + controls */
  function fmt(sec) {
    sec = Math.max(0, Math.floor(sec + 1e-6));
    const m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function updateUI() {
    if (!dom.scrub) return;
    if (!scrubDrag) dom.scrub.value = currentT.toFixed(2);
    dom.fill.style.width = (currentT / TOTAL * 100).toFixed(3) + '%';
    const cs = currentT >= TOTAL - 0.005 ? fmt(Math.round(TOTAL)) : fmt(Math.min(52, currentT));
    if (cs !== lastClock) { lastClock = cs; dom.curTime.textContent = cs; }
    let ch = -1;
    if (currentT >= GALLERY_T0) ch = 6;
    else if (currentT >= WORLDS_T0) ch = clamp(Math.floor((currentT - WORLDS_T0) / WORLD_D), 0, 5);
    if (ch !== lastChapter) {
      lastChapter = ch;
      chapterEls.forEach((el, i) => el.classList.toggle('active', i === ch));
    }
    const ended = currentT >= TOTAL - 0.005;
    const state = playing ? 'playing' : (ended ? 'ended' : 'paused');
    if (dom.playBtn.dataset.state !== state) {
      dom.playBtn.dataset.state = state;
      dom.playBtn.title = state === 'playing' ? '暂停 (空格)' : (state === 'ended' ? '重播 (空格)' : '播放 (空格)');
      dom.playBtn.setAttribute('aria-label', state === 'playing' ? '暂停' : (state === 'ended' ? '重播' : '播放'));
    }
  }
  function showUI() {
    playerEl.classList.remove('idle');
    clearTimeout(idleTimer);
    if (playing) idleTimer = setTimeout(() => { if (playing && !scrubDrag) playerEl.classList.add('idle'); }, 3000);
  }

  async function toggleSound() {
    if (dom.soundBtn.classList.contains('loading')) return;
    if (!soundWanted) {
      dom.soundBtn.classList.add('loading');
      let ok = false;
      try { ok = await LoongAudio.enable(currentT); } catch (err) { ok = false; }
      dom.soundBtn.classList.remove('loading');
      if (ok) {
        soundWanted = true;
        dom.soundBtn.classList.add('on'); dom.soundBtn.querySelector('.lbl').textContent = '关闭声音';
        dom.soundBtn.setAttribute('aria-label', '关闭声音');
        if (!playing) LoongAudio.pause();
      }
    } else {
      soundWanted = false; LoongAudio.disable();
      dom.soundBtn.classList.remove('on'); dom.soundBtn.querySelector('.lbl').textContent = '开启声音';
      dom.soundBtn.setAttribute('aria-label', '开启声音');
    }
    showUI();
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) { document.exitFullscreen && document.exitFullscreen(); }
    else if (playerEl.requestFullscreen) playerEl.requestFullscreen().catch(() => {});
    showUI();
  }

  /* ------------------------------------------------------------ playback clock */
  function loop(ts) {
    if (!playing) return;
    if (!lastTs) lastTs = ts;
    let dt = (ts - lastTs) / 1000; lastTs = ts;
    if (dt > 0.1) dt = 0.1;
    currentT += dt;
    if (currentT >= TOTAL) {
      currentT = TOTAL; playing = false;
      renderAt(currentT); updateUI();
      if (soundWanted) LoongAudio.pause();
      playerEl.classList.remove('idle'); showUI();
      return;
    }
    renderAt(currentT);
    if (soundWanted && LoongAudio.isEnabled()) LoongAudio.update(currentT);
    updateUI();
    raf = requestAnimationFrame(loop);
  }
  function play() {
    if (currentT >= TOTAL - 0.02) currentT = 0;
    playing = true; lastTs = 0;
    if (soundWanted && LoongAudio.isEnabled()) LoongAudio.resume(currentT);
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
    updateUI(); showUI();
  }
  function pause() {
    if (!playing) return;
    playing = false; cancelAnimationFrame(raf);
    if (soundWanted) LoongAudio.pause();
    updateUI(); showUI();
  }
  function togglePlay() { if (playing) pause(); else play(); }
  function seek(t) {
    currentT = clamp(Number(t) || 0, 0, TOTAL);
    if (playing) lastTs = 0;
    renderAt(currentT);
    updateUI();
    if (soundWanted && LoongAudio.isEnabled()) {
      if (playing) LoongAudio.resume(currentT); else LoongAudio.pause();
    }
  }

  function bindUI() {
    dom.scrub.min = '0'; dom.scrub.max = String(TOTAL); dom.scrub.step = '0.01';
    dom.totTime.textContent = fmt(Math.round(TOTAL)); // 00:52
    // chapter labels
    dom.chapters.innerHTML = '';
    chapterEls = CHAPTERS.map((ch) => {
      const el = document.createElement('span');
      el.textContent = ch.label;
      const mid = ch.label === '画廊' ? ch.t + GALLERY_D / 2 : ch.t + WORLD_D / 2;
      el.style.left = (mid / TOTAL * 100).toFixed(2) + '%';
      el.title = ch.label === '画廊' ? '结尾画廊' : ch.label + '界';
      el.addEventListener('click', (e) => { e.stopPropagation(); seek(ch.t + 0.005); showUI(); });
      dom.chapters.appendChild(el);
      return el;
    });

    dom.playBtn.addEventListener('click', () => { togglePlay(); showUI(); });
    dom.soundBtn.addEventListener('click', () => { toggleSound(); });
    dom.fsBtn.addEventListener('click', () => { toggleFullscreen(); });
    canvas.addEventListener('click', () => { togglePlay(); showUI(); });
    playerEl.addEventListener('dblclick', (e) => { if (e.target === canvas) toggleFullscreen(); });
    playerEl.addEventListener('pointermove', showUI);
    playerEl.addEventListener('pointerdown', showUI);
    playerEl.addEventListener('pointerleave', () => { if (playing) playerEl.classList.add('idle'); });

    // scrub: pause while dragging, resume afterwards
    dom.scrub.addEventListener('pointerdown', () => {
      scrubDrag = true; scrubWasPlaying = playing;
      if (playing) { playing = false; cancelAnimationFrame(raf); if (soundWanted) LoongAudio.pause(); updateUI(); }
      showUI();
    });
    dom.scrub.addEventListener('input', () => {
      currentT = clamp(parseFloat(dom.scrub.value) || 0, 0, TOTAL);
      renderAt(currentT);
      if (playing) { lastTs = 0; if (soundWanted && LoongAudio.isEnabled()) LoongAudio.resume(currentT); }
      updateUI();
    });
    const endScrub = () => {
      if (!scrubDrag) return;
      scrubDrag = false;
      if (scrubWasPlaying && currentT < TOTAL - 0.02) play(); else { updateUI(); showUI(); }
    };
    window.addEventListener('pointerup', endScrub);
    window.addEventListener('pointercancel', endScrub);

    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || '';
      const inField = tag === 'INPUT' || tag === 'BUTTON' || tag === 'TEXTAREA';
      if (e.code === 'Space') {
        if (inField) return;
        e.preventDefault(); togglePlay(); showUI();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        if (tag === 'INPUT') return;
        e.preventDefault(); seek(currentT + (e.key === 'ArrowRight' ? 2 : -2)); showUI();
      } else if (e.key === 'm' || e.key === 'M') { toggleSound(); showUI(); }
      else if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); }
      else if (e.key === 'Home') { if (inField) return; e.preventDefault(); seek(0); showUI(); }
      else if (e.key === 'End') { if (inField) return; e.preventDefault(); seek(TOTAL); showUI(); }
    });
    document.addEventListener('fullscreenchange', () => { showUI(); setTimeout(resize, 40); });
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => { lastTs = 0; });
    // keep focus off buttons after clicks so Space toggles playback cleanly
    for (const b of [dom.playBtn, dom.soundBtn, dom.fsBtn]) b.addEventListener('click', () => b.blur());
    dom.chapters.addEventListener('click', (e) => e.stopPropagation());
  }

  /* -------------------------------------------------------------------- boot */
  function boot() {
    if (booted) return; booted = true;
    if (CAPTURE) document.body.classList.add('capture');
    bindUI();
    resize();
    try {
      TitleCard.init();
      for (const w of WORLDS) w.init();
      Gallery.init();
    } catch (err) {
      console.error('init failed', err);
    }
    ready = true;
    document.body.classList.add('ready');
    resize();
    const tp = parseFloat(params.get('t'));
    if (CAPTURE) {
      currentT = isFinite(tp) ? clamp(tp, 0, TOTAL) : 0;
      renderAt(currentT); updateUI();
      window.__LOONG_READY__ = true;
      return;
    }
    if (isFinite(tp)) {
      seek(clamp(tp, 0, TOTAL));
      updateUI();
    } else {
      currentT = 0; renderAt(0); updateUI();
      play(); // autoplay, muted (audio only starts on a user gesture)
    }
    window.__LOONG_READY__ = true;
  }

  /* public capture / test API */
  window.__loong = {
    duration: TOTAL,
    ready: () => ready,
    renderAt(t) { currentT = clamp(Number(t) || 0, 0, TOTAL); renderAt(currentT); updateUI(); },
    getTime() { return currentT; },
    seek(t) { seek(t); },
    play() { play(); },
    pause() { pause(); },
    toggle() { togglePlay(); },
    enableSound() { return toggleSound(); },
    async renderWav() {
      const buf = await LoongAudio.renderOfflineBuffer(48000);
      return LoongAudio.bufferToWavBase64(buf, 0.92);
    }
  };

  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(boot, 30);
  else window.addEventListener('DOMContentLoaded', () => setTimeout(boot, 30));
})();

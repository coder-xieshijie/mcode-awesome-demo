/* ---------- 入口：装配、加载、播放与交互 ---------- */
const canvas = document.getElementById('film');
const ctx = canvas.getContext('2d', { alpha: false });
canvas.width = W; canvas.height = H;

const QS = new URLSearchParams(location.search);
const CAPTURE = QS.has('capture');
const FIXED_T = QS.has('t') ? parseFloat(QS.get('t')) : null;

const $ = (id) => document.getElementById(id);

function setLoader(state, i, total, era) {
  const el = $('loader');
  if (!el) return;
  const bar = $('loader-bar'), txt = $('loader-text');
  if (state === 'paint' && era) {
    txt.textContent = `正在画第 ${i + 1} / ${total} 幅 · ${era.title}`;
    bar.style.width = (i / total * 100).toFixed(1) + '%';
  } else if (state === 'done') {
    bar.style.width = '100%';
    txt.textContent = '';
    setTimeout(() => el.classList.add('gone'), 420);
  } else if (state === 'error') {
    txt.textContent = i;
    el.classList.add('err');
  }
}

async function boot() {
  try {
    await FILM.bake((i, total, era) => setLoader('paint', i, total, era));
  } catch (e) {
    console.error(e);
    setLoader('error', String(e && e.message || e));
    return;
  }
  setLoader('done');
  if (CAPTURE) { const l = $('loader'); if (l) l.style.display = 'none'; }
  window.__film = {
    ready: true,
    DURATION,
    switches: FILM.switches,
    seek: (t) => FILM.render(ctx, clamp(t, 0, DURATION)),
    render: (t) => FILM.render(ctx, clamp(t, 0, DURATION)),
    panels: FILM.panels.length,
    audio: async (sr = 48000) => AudioEngine.renderWav(sr),
  };
  window.__dbg = { rigFrame, ERAS, FILM, cameraAt, birdWorldX };
  if (FIXED_T != null) { try { FILM.render(ctx, FIXED_T); } catch (e) { console.error('render', e); setLoader('error', e.message + '\n' + e.stack); } return; }
  if (CAPTURE) { FILM.render(ctx, 0); return; }
  startLive();
}

let t0 = 0, elapsed = 0, rafId = 0, playing = true;

function startLive() {
  t0 = performance.now();
  rafId = requestAnimationFrame(tick);
}

function tick(now) {
  if (playing) {
    elapsed = (now - t0) / 1000;
    if (elapsed >= DURATION) { elapsed = DURATION; playing = false; }
  }
  FILM.render(ctx, elapsed);
  AudioEngine.sync(elapsed, playing);
  if (elapsed >= DURATION) {
    document.body.classList.add('ended');
    return;
  }
  rafId = requestAnimationFrame(tick);
}

function seek(t) {
  elapsed = clamp(t, 0, DURATION);
  t0 = performance.now() - elapsed * 1000;
  FILM.render(ctx, elapsed);
  AudioEngine.seek(elapsed, playing);
}

function togglePlay() {
  if (elapsed >= DURATION) { seek(0); playing = true; AudioEngine.seek(0, true); rafId = requestAnimationFrame(tick); return; }
  playing = !playing;
  if (playing) {
    t0 = performance.now() - elapsed * 1000;
    AudioEngine.resume();
    rafId = requestAnimationFrame(tick);
  } else {
    AudioEngine.pause();
    cancelAnimationFrame(rafId);
  }
  document.body.classList.toggle('paused', !playing);
}

// 交互
addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  else if (e.code === 'ArrowRight') seek(elapsed + 3);
  else if (e.code === 'ArrowLeft') seek(elapsed - 3);
  else if (e.key === 'm' || e.key === 'M') { AudioEngine.toggleMute(); }
  else if (e.key === 'h' || e.key === 'H') { FILM.hud = !FILM.hud; }
  else if (e.key === 'f' || e.key === 'F') {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }
});
canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  if (x > .5 && x < .52) return;
  seek(x * DURATION);
  AudioEngine.unlock();
});
addEventListener('pointerdown', () => AudioEngine.unlock());

boot();

/* ============================================================
   50 · film director: scene switch, player UI, capture hooks
   ============================================================ */
const CHAPTERS = [
  { t: 0.0, name: '觉醒 · 数码世界', en: 'AWAKENING' },
  { t: 3.0, name: '进化空间 · 数据奔流', en: 'EVOLUTION SPACE' },
  { t: 6.0, name: '黑色剪影 · 暴龙兽', en: 'GREYMON' },
  { t: 9.0, name: '机械线框 · 机械暴龙兽', en: 'METALGREYMON' },
  { t: 12.0, name: '金色光柱 · 战斗暴龙兽', en: 'WARGREYMON' },
  { t: 15.0, name: '究极降临 · 咆哮', en: 'ULTIMATE ROAR' }
];

const filmCanvas = document.getElementById('film');
const fctx = filmCanvas.getContext('2d');
let CAPTURE = false;
let frameErrors = [];

function drawFilm(t) {
  t = clamp(t, 0, DUR - 1e-4);
  fctx.setTransform(1, 0, 0, 1, 0, 0);
  fctx.clearRect(0, 0, W, H);
  fctx.fillStyle = '#050403';
  fctx.fillRect(0, 0, W, H);
  drawScene(fctx, t);
  Film.draw(fctx, t);
}

/* ---------- live playback ---------- */
const state = { t: 0, playing: false, soundOn: false, loop: true, audioReady: false, last: 0 };
const audio = new Audio();
audio.preload = 'auto';
if (window.__AUDIO_SRC) { audio.src = window.__AUDIO_SRC; }
let audioCtxUnlocked = false;

function safeAudio(fn) {
  if (!audio.src) return;
  try { fn(); } catch (e) { /* ignore audio errors on restricted browsers */ }
}
function audioSync(play) {
  if (!state.soundOn || !audio.src) return;
  safeAudio(() => {
    audio.currentTime = Math.max(0, Math.min(DUR - 0.02, state.t));
    audio.loop = state.loop;
    if (play) { const p = audio.play(); if (p && p.catch) p.catch(() => {}); } else audio.pause();
  });
}

function initUI() {
  const $ = id => document.getElementById(id);
  const btnPlay = $('btnPlay'), btnReplay = $('btnReplay'), btnSound = $('btnSound'), btnLoop = $('btnLoop');
  const scrub = $('scrub'), tCur = $('tCur'), tTot = $('tTot'), marks = $('marks'), chaptersEl = $('chapters');
  const hud = $('hud'), hudNo = $('hudNo'), hudName = $('hudName'), startChip = $('startChip'), loading = $('loading');
  tTot.textContent = DUR.toFixed(2);

  // chapter marks & buttons
  CHAPTERS.forEach((c, i) => {
    if (i > 0) {
      const m = document.createElement('i'); m.style.left = (c.t / DUR * 100) + '%'; marks.appendChild(m);
    }
    const b = document.createElement('button');
    b.className = 'chap'; b.type = 'button'; b.style.flex = '1 1 0';
    b.innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b><span>' + c.name + '</span>';
    b.addEventListener('click', () => { seek(c.t + 0.001); if (!state.playing) setPlaying(true); });
    chaptersEl.appendChild(b);
    c._btn = b;
  });

  function setPlaying(v) {
    if (v) {
      if (state.t >= DUR - 0.02) state.t = 0;
      state.playing = true;
      if (state.soundOn) audioSync(true);
    } else {
      state.playing = false;
      if (state.soundOn) safeAudio(() => audio.pause());
    }
    btnPlay.textContent = state.playing ? '❚❚' : '▶';
  }
  function seek(v) {
    state.t = clamp(v, 0, DUR - 0.001);
    drawFilm(state.t);
    if (state.soundOn) audioSync(state.playing);
    updateUI();
  }
  function enableSoundAndRestart() {
    state.soundOn = true;
    btnSound.textContent = '♪ 声音：开'; btnSound.classList.add('on');
    startChip.classList.add('hide');
    state.t = 0; state.playing = true;
    drawFilm(0);
    audioSync(true);
    btnPlay.textContent = '❚❚';
    updateUI();
  }
  function toggleSound() {
    state.soundOn = !state.soundOn;
    btnSound.textContent = state.soundOn ? '♪ 声音：开' : '♪ 声音：关';
    btnSound.classList.toggle('on', state.soundOn);
    startChip.classList.toggle('hide', state.soundOn);
    if (state.soundOn) audioSync(state.playing); else safeAudio(() => audio.pause());
  }

  btnPlay.addEventListener('click', () => setPlaying(!state.playing));
  btnReplay.addEventListener('click', () => { state.t = 0; drawFilm(0); setPlaying(true); });
  btnSound.addEventListener('click', toggleSound);
  btnLoop.addEventListener('click', () => {
    state.loop = !state.loop;
    btnLoop.textContent = state.loop ? '↻ 循环：开' : '→ 循环：关';
    btnLoop.classList.toggle('on', state.loop);
    safeAudio(() => { audio.loop = state.loop; });
  });
  startChip.addEventListener('click', enableSoundAndRestart);
  filmCanvas.addEventListener('click', () => { if (!state.soundOn) enableSoundAndRestart(); else setPlaying(!state.playing); });
  scrub.addEventListener('input', () => seek(parseFloat(scrub.value)));
  window.addEventListener('keydown', e => {
    if (e.target && /input|textarea/i.test(e.target.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); setPlaying(!state.playing); }
    else if (e.code === 'ArrowLeft') { e.preventDefault(); seek(state.t - 1); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); seek(state.t + 1); }
    else if (e.key === 'm' || e.key === 'M') toggleSound();
    else if (e.key === 'r' || e.key === 'R') { state.t = 0; drawFilm(0); setPlaying(true); }
  });

  function updateUI() {
    scrub.value = state.t.toFixed(2);
    const p = (state.t / DUR * 100).toFixed(2) + '%';
    scrub.style.setProperty('--p', p);
    tCur.textContent = state.t.toFixed(2).padStart(5, '0');
    let ci = 0;
    for (let i = 0; i < CHAPTERS.length; i++) if (state.t >= CHAPTERS[i].t - 1e-4) ci = i;
    if (ci !== state._ci) {
      state._ci = ci;
      hudNo.textContent = String(ci + 1).padStart(2, '0');
      hudName.textContent = CHAPTERS[ci].name;
      CHAPTERS.forEach((c, j) => c._btn.classList.toggle('active', j === ci));
    }
    btnPlay.textContent = state.playing ? '❚❚' : '▶';
    hud.classList.toggle('dim', state.t > 17.55);
  }
  state.updateUI = updateUI;
  state.seek = seek;

  // first frame
  drawFilm(0);
  updateUI();
  loading.classList.add('gone');
  startChip.classList.remove('hide');

  // autoplay muted loop
  state.playing = true;
  state.last = performance.now();
  function tick(now) {
    const dt = Math.min(0.1, (now - state.last) / 1000);
    state.last = now;
    if (state.playing) {
      const audioClock = state.soundOn && audio.src && !audio.paused && !audio.ended && audio.readyState >= 2;
      if (audioClock) {
        // audio is the master clock whenever sound is on, so picture never drifts from the soundtrack
        state.t = Math.min(audio.currentTime, DUR - 0.001);
      } else {
        state.t += dt;
        if (state.t >= DUR) {
          if (state.loop) {
            state.t = state.t % DUR;
            if (state.soundOn) safeAudio(() => { audio.currentTime = state.t; const p = audio.play(); if (p && p.catch) p.catch(() => {}); });
          } else {
            state.t = DUR - 0.001; state.playing = false;
            if (state.soundOn) safeAudio(() => audio.pause());
          }
        }
      }
      drawFilm(state.t);
      updateUI();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function bootFilm() {
  if (!audio.src && window.__AUDIO_SRC) audio.src = window.__AUDIO_SRC;
  Film.init();
  const params = new URLSearchParams(location.search);
  CAPTURE = params.get('capture') === '1';
  if (CAPTURE) {
    document.body.classList.add('capture');
    drawFilm(+params.get('t') || 0);
    window.__render = t => { try { drawFilm(t); } catch (e) { frameErrors.push(String(e)); throw e; } };
    window.__errors = frameErrors;
    window.__ready = true;
    return;
  }
  if (params.has('t')) {
    drawFilm(parseFloat(params.get('t')) || 0);
    state.t = parseFloat(params.get('t')) || 0;
  }
  initUI();
  if (params.has('t') && state.updateUI) { state.playing = false; state.updateUI(); }
  window.__render = t => drawFilm(t);
  window.__errors = frameErrors;
  window.__audioState = () => ({ soundOn: state.soundOn, paused: audio.paused, currentTime: audio.currentTime, duration: audio.duration, readyState: audio.readyState, error: audio.error ? audio.error.code : 0 });
  window.__ready = true;
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootFilm);
else bootFilm();

/* 引擎：烘焙世界层、逐帧渲染、画框过渡、展签、播放与录制接口。 */
'use strict';

const QS = new URLSearchParams(location.search);
const CAPTURE = QS.has('capture');
const STILL = QS.has('t') ? parseFloat(QS.get('t')) : null;
const ONLY = QS.has('only') ? QS.get('only').split(',').map(Number) : null;   // 调试：只烘焙指定场景

let fbA, fbB, fbFlat, worlds = [];
let labelSprite, titleSprite, labelFor = -1;
let filmT = 0, playing = false, clock0 = 0;
const flatBuf = new Uint8Array(FW * FH * 4);
const errors = [];
window.addEventListener('error', e => errors.push(String(e.message)));

const $ = id => document.getElementById(id);
const ui = {
  show(msg, bar) { $('ui').hidden = false; $('msg').innerHTML = msg; $('pbar').style.width = (bar * 100).toFixed(1) + '%'; $('pbar').parentElement.style.visibility = bar >= 1 ? 'hidden' : 'visible'; },
  hide() { $('ui').hidden = true; },
};
const tick = () => new Promise(r => setTimeout(r, 0));

async function setup() {
  try { await setupFilm(); } catch (e) { window.__film.failed = String(e.stack || e); throw e; }
}
async function setupFilm() {
  const cnv = createCanvas(W, H, WEBGL);
  cnv.parent('stage');
  pixelDensity(1);
  brush.scaleBrushes(3);
  frameRate(FPS);
  const mk = (w, h) => createFramebuffer({ width: w, height: h, density: 1, antialias: false, depth: false });
  fbA = mk(W, H); fbB = mk(W, H); fbFlat = mk(FW, FH);
  labelSprite = new Sprite(760, 60);
  titleSprite = new Sprite(980, 150);
  drawTitle();
  if (CAPTURE) ui.hide(); else ui.show('正在布展…', 0);
  for (let i = 0; i < N_SCENES; i++) {
    if (!ONLY || ONLY.includes(i)) worlds[i] = bakeScene(SCENES[i], i);
    if (!CAPTURE) ui.show('正在布展… ' + (i + 1) + ' / ' + N_SCENES, (i + 1) / N_SCENES);
    await tick();
  }
  window.__film.ready = true;
  if (CAPTURE || STILL !== null) { noLoop(); ui.hide(); if (STILL !== null) { filmT = STILL; await redraw(); } return; }
  noLoop();
  ui.show('点击播放<p style="margin-top:10px"><kbd>空格</kbd> 暂停　<kbd>←</kbd> <kbd>→</kbd> 换一幅　<kbd>R</kbd> 重播</p>', 1);
  $('card').onclick = () => togglePlay();
}

function bakeScene(sc, i) {
  const fb = createFramebuffer({ width: WW, height: H, density: 1, antialias: false, depth: false });
  fb.begin(); brush.load(fb);
  push(); translate(-WW / 2, -H / 2);
  randomSeed(1000 + i * 77); noiseSeed(1000 + i * 77);
  bReset();
  sc.bake({ i, W, H, WW, GY, R: mulberry(4242 + i * 977) });
  bReset();
  pop(); fb.end(); brush.load();
  return fb;
}

/* 把鹈鹕平涂到离屏帧缓冲并读回像素：cb(x, y, r, g, b) 对每个不透明像素调用（y 向下） */
function sampleFlat(parts, pal, cb) {
  fbFlat.begin();
  push(); translate(-FW / 2, -FH / 2); clear();
  drawPartsFlat(parts, pal, -FX0, -FY0);
  noStroke(); fill('#ff00ff'); rect(0, 0, 2, 2);          // 方向标记：左上角一个洋红像素
  pop(); fbFlat.end();
  const gl = drawingContext, prev = gl.getParameter(gl.FRAMEBUFFER_BINDING);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbFlat._framebufferToBind ? fbFlat._framebufferToBind() : fbFlat.framebuffer);
  gl.readPixels(0, 0, FW, FH, gl.RGBA, gl.UNSIGNED_BYTE, flatBuf);
  gl.bindFramebuffer(gl.FRAMEBUFFER, prev);
  // 读回的行序不固定：标记落在第 0 行就是自上而下，否则自下而上
  const topDown = flatBuf[0] > 200 && flatBuf[1] < 60 && flatBuf[2] > 200;
  for (let y = 0; y < FH; y++) {
    const row = (topDown ? y : FH - 1 - y) * FW * 4;
    for (let x = 2; x < FW; x++) { const k = row + x * 4; if (flatBuf[k + 3] > 127) cb(x, y, flatBuf[k], flatBuf[k + 1], flatBuf[k + 2]); }
  }
}

function renderScene(j, T, fb) {
  const sc = SCENES[j];
  const lt = j === 0 ? T : T - (j * SCENE_DUR - BAR_LEAD);
  const c = { T, lt, sx: V * Math.max(0, lt), i: j, sc, W, H, WW, GY, R: sc._R || (sc._R = mulberry(99 + j * 131)) };
  if (!worlds[j]) { fb.begin(); clear(); fb.end(); return; }   // 调试：这一幅没有烘焙
  fb.begin(); brush.load(fb);
  push(); translate(-W / 2, -H / 2);
  bReset();
  const seed = 7000 + j * 131 + Math.floor(T * (sc.boil || 0) + 1e-6);
  randomSeed(seed); noiseSeed(seed);
  image(worlds[j], -c.sx, 0);
  if (sc.live) sc.live(c);
  if (sc.pelican) sc.pelican(c, rigAt(T, sc.scream || 0));
  if (sc.post) sc.post(c);
  pop(); fb.end();
}

/* 画框立柱：几种材质，每种是若干竖条 */
const BAR_STYLES = {
  wood: [[10, '#1c100a'], [14, '#4a2c17'], [8, '#6b4223'], [5, '#c9a23a'], [3, '#f1d98a'], [6, '#2a170c']],
  gold: [[8, '#3a2a08'], [14, '#a8801f'], [10, '#d9b24a'], [6, '#f6e3a0'], [8, '#8a6a18']],
  stone: [[10, '#2b2a28'], [14, '#6f6c66'], [10, '#9a968d'], [6, '#c9c5ba'], [6, '#4a4844']],
  scroll: [[8, '#3a2a1c'], [12, '#7a2f24'], [6, '#d9b24a'], [8, '#2f5f6f'], [6, '#e8dcc0'], [6, '#3a2a1c']],
  crt: [[10, '#1a1a1a'], [14, '#5a5a58'], [10, '#8f8f8a'], [6, '#c8c8c0'], [6, '#3a3a38']],
  neon: [[8, '#12002a'], [10, '#ff3fb4'], [8, '#ffd0f0'], [10, '#23e6ff'], [10, '#12002a']],
};
function drawBar(x, style) {
  noStroke();
  fill(0, 0, 0, 34); rect(x - 40, 0, 80, H);
  fill(0, 0, 0, 50); rect(x - 30, 0, 60, H);
  let cx = x - BAR_W / 2;
  for (const [w, c] of BAR_STYLES[style] || BAR_STYLES.wood) { fill(c); rect(cx, 0, w + 0.6, H); cx += w; }
}

function drawTitle() {
  const s = titleSprite, c = s.c;
  s.clear();
  c.textBaseline = 'alphabetic';
  c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 14; c.shadowOffsetY = 2;
  c.fillStyle = '#fff8e8'; c.font = '600 60px ' + FONT_SERIF;
  c.fillText('鹈鹕骑行 · 二十幅画', 4, 70);
  c.fillStyle = 'rgba(255,248,232,0.9)'; c.font = '21px ' + FONT_SANS;
  c.fillText('画面与音乐全部由代码生成 · p5.js + p5.brush + Web Audio', 6, 112);
  c.shadowColor = 'transparent';
  s.commit();
}
function drawLabel(k) {
  const s = labelSprite, c = s.c, sc = SCENES[k];
  s.clear();
  c.textBaseline = 'alphabetic';
  const idx = String(k + 1).padStart(2, '0') + ' / ' + N_SCENES;
  c.font = '600 15px ' + FONT_MONO; const w1 = c.measureText(idx).width;
  c.font = '600 25px ' + FONT_SERIF; const w2 = c.measureText(sc.name).width;
  c.font = '16px ' + FONT_SANS; const w3 = c.measureText(sc.era).width;
  const wt = 22 + w1 + 18 + w2 + 16 + w3 + 24, h = 52;
  c.fillStyle = 'rgba(18,14,10,0.68)';
  c.beginPath(); c.roundRect(0, 0, wt, h, 26); c.fill();
  c.fillStyle = '#e9c46a'; c.font = '600 15px ' + FONT_MONO; c.fillText(idx, 22, 32);
  c.fillStyle = '#fff8e8'; c.font = '600 25px ' + FONT_SERIF; c.fillText(sc.name, 22 + w1 + 18, 35);
  c.fillStyle = 'rgba(255,248,232,0.74)'; c.font = '16px ' + FONT_SANS; c.fillText(sc.era, 22 + w1 + 18 + w2 + 16, 34);
  s.commit();
}
function drawOverlay(T, k) {
  push(); translate(-W / 2, -H / 2);
  const t0 = k * SCENE_DUR, t1 = t0 + SCENE_DUR, tin = k === 0 ? 1.0 : 0.1;
  const a = smoothstep(t0 + tin, t0 + tin + 0.35, T) * (1 - smoothstep(t1 - 0.4, t1 - 0.15, T));
  if (labelFor !== k) { drawLabel(k); labelFor = k; }
  labelSprite.draw(36, H - 36 - 52, a);
  titleSprite.draw(60, 52, smoothstep(0.5, 1.0, T) * (1 - smoothstep(2.3, 2.8, T)));
  const fade = Math.max(1 - smoothstep(-0.35, 0.5, T), smoothstep(TOTAL - 0.45, TOTAL - 0.05, T));   // 片头从暗处淡入，首帧不是全黑
  if (fade > 0) { noStroke(); fill(0, 0, 0, 255 * fade); rect(0, 0, W, H); }
  pop();
}

function draw() {
  if (!window.__film.ready) return;          // 布展期间不画
  updateClock();
  const T = filmT;
  const k = clamp(Math.floor((T + BAR_LEAD) / SCENE_DUR), 0, N_SCENES - 1);
  const p = k >= 1 ? (T - (k * SCENE_DUR - BAR_LEAD)) / TRANS : 2;   // 这道画框扫过的进度
  const trans = p < 1;
  const bx = Math.round(lerp(W + BAR_W, -BAR_W, p));
  renderScene(trans ? k - 1 : k, T, fbA);
  if (trans) renderScene(k, T, fbB);
  brush.load();
  background(0);
  image(fbA, -W / 2, -H / 2);
  if (trans) {
    const gl = drawingContext, x0 = clamp(bx, 0, W);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, 0, W - x0, H);
    image(fbB, -W / 2, -H / 2);
    gl.disable(gl.SCISSOR_TEST);
    push(); translate(-W / 2, -H / 2); drawBar(bx, SCENES[k].frame); pop();
  }
  drawOverlay(T, k);
}

/* ---------- 播放控制 ---------- */
function now() { return window.FilmAudio && FilmAudio.running() ? FilmAudio.time() : performance.now() / 1000 - clock0; }
function play(from) {
  filmT = clamp(from, 0, TOTAL - 0.01);
  clock0 = performance.now() / 1000 - filmT;
  if (window.FilmAudio) FilmAudio.start(filmT);
  playing = true; ui.hide(); loop();
}
function stop() {
  if (!playing) return;
  playing = false; noLoop();
  if (window.FilmAudio) FilmAudio.stop();
  ui.show('已暂停 · 点击继续', 1);
}
function togglePlay() { if (playing) stop(); else play(filmT >= TOTAL - 0.02 ? 0 : filmT); }
function seek(T) { const was = playing; if (was) stop(); filmT = clamp(T, 0, TOTAL - 0.01); redraw(); if (was) play(filmT); }
window.addEventListener('keydown', e => {
  if (CAPTURE || STILL !== null) return;
  if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  else if (e.code === 'ArrowRight') seek(Math.floor(filmT / SCENE_DUR + 1e-6) * SCENE_DUR + SCENE_DUR);
  else if (e.code === 'ArrowLeft') seek(Math.ceil(filmT / SCENE_DUR - 1e-6) * SCENE_DUR - SCENE_DUR);
  else if (e.code === 'KeyR') play(0);
});
function updateClock() {
  if (!playing) return;
  filmT = Math.max(0, now());
  if (filmT >= TOTAL) { filmT = TOTAL - 0.001; playing = false; noLoop(); if (window.FilmAudio) FilmAudio.stop(); ui.show('演完了 · 点击重播', 1); }
}

/* ---------- 录制接口：外部按固定步长推进时间，逐帧取图 ---------- */
window.__film = {
  W, H, FPS, TOTAL, N_SCENES, SCENE_DUR, ready: false, errors,
  renderAt(T) { filmT = T; return Promise.resolve(redraw()); },
  frame(T, type = 'image/png', q = 0.95) {
    filmT = T;
    return Promise.resolve(redraw()).then(() => p5.instance._renderer.canvas.toDataURL(type, q));
  },
};

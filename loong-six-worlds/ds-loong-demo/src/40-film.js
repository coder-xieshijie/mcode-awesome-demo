
/* ===================== 影片：播放器与合成 ===================== */
const cvs = document.getElementById('c');
const ctx = cvs.getContext('2d', { alpha: false });
let Q = 1;

const S = {
  t: 0, playing: true, frozen: false, last: 0, sound: false,
  solo: -1, capture: false
};

const NAMES = ['汉画像石', '宋代水墨', '北方剪纸', '机械', '赛博', '像素'];
const NUM = ['壹', '贰', '叁', '肆', '伍', '陆'];

function fitCanvas() {
  Q = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  if (S.capture) Q = 1;
  cvs.width = Math.round(W * Q);
  cvs.height = Math.round(H * Q);
  ctx.imageSmoothingEnabled = true;
}

/* ---------- 世界绘制 ---------- */
function drawWorld(i, t) {
  const lt = t - (TITLE + i * DUR);
  // 剪纸界：关节与鬃尾按 12fps 步进，脊线仍连续，接缝才对得上
  const st = i === 2 ? Math.floor(t * 12) / 12 : t;
  const rig = buildRig(t, i, lt, st);
  ctx.save();
  WORLDS[i].render(ctx, rig, t, lt);
  ctx.restore();
}

function drawTimeline(t) {
  const tr = sceneAt(t);
  if (tr) {
    drawWorld(tr.from, t);
    ctx.save();
    ctx.beginPath();
    ctx.rect(tr.wipe, -2, W - tr.wipe + 2, H + 4);
    ctx.clip();
    drawWorld(tr.to, t);
    ctx.restore();
    WORLDS[tr.to].edge(ctx, tr.wipe, t);
  } else {
    drawWorld(worldIndexAt(t), t);
  }
}

/* ---------- 片头 ---------- */
function drawTitle(t) {
  ctx.fillStyle = '#0a0908';
  ctx.fillRect(0, 0, W, H);
  // 纸纹
  ctx.save();
  ctx.globalAlpha = .16;
  ctx.fillStyle = PAT.grain;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  const a = smoothstep(0.02, 0.30, t);
  const out = 1 - smoothstep(0.84, 1.0, t);

  // 一道墨线扫过
  const s = smoothstep(0.0, 0.26, t);
  ctx.save();
  ctx.globalAlpha = .55 * out;
  const g = ctx.createLinearGradient(200, 0, 1400, 0);
  g.addColorStop(0, 'rgba(200,164,99,0)');
  g.addColorStop(.5, 'rgba(200,164,99,.85)');
  g.addColorStop(1, 'rgba(200,164,99,0)');
  ctx.fillStyle = g;
  ctx.fillRect(200, 468, 1200 * s, 2);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = a * out;
  ctx.translate(CX, 420);
  const sc = lerp(.965, 1, smoothstep(0, .45, t));
  ctx.scale(sc, sc);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e9dfc9';
  ctx.font = '600 104px "Songti SC","STSong","Noto Serif CJK SC",serif';
  ctx.fillText('龙 行 六 界', 0, 0);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = smoothstep(.25, .6, t) * out;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(200,164,99,.85)';
  ctx.font = '400 17px "Avenir Next","Helvetica Neue",sans-serif';
  ctx.letterSpacing = '8px';
  ctx.fillText('SIX WORLDS  ·  ONE DRAGON', CX, 492);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = 'rgba(233,223,201,.42)';
  ctx.font = '400 15px "Songti SC",serif';
  ctx.fillText('一 条 连 续 的 航 迹', CX, 540);
  ctx.restore();

  // 印章
  const seal = smoothstep(.42, .58, t) * out;
  if (seal > 0) {
    ctx.save();
    ctx.globalAlpha = seal;
    ctx.translate(1140, 352);
    ctx.rotate(-.04);
    ctx.fillStyle = '#a92c24';
    ctx.fillRect(0, 0, 54, 54);
    ctx.fillStyle = '#0a0908';
    ctx.font = '600 34px "Songti SC",serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('龍', 27, 29);
    ctx.restore();
  }
}

/* ---------- 片尾画廊 ---------- */
let THUMBS = null;
function makeThumbs() {
  THUMBS = [];
  for (let i = 0; i < NW; i++) {
    if (!WORLDS[i]) continue;
    const c = document.createElement('canvas');
    c.width = 800; c.height = 450;
    const g = c.getContext('2d');
    g.scale(.5, .5);
    const tt = TITLE + i * DUR + (i === 2 ? 4.6 : 4.1);
    const rig = buildRig(tt, i, tt - (TITLE + i * DUR));
    g.save();
    WORLDS[i].render(g, rig, tt, tt - (TITLE + i * DUR));
    g.restore();
    THUMBS.push(c);
  }
}

const FRAME_STYLE = [
  { outer: '#171310', inner: '#3a322a', mat: '#cdc0a2', label: '汉画像石拓片' },
  { outer: '#4a3b2a', inner: '#8a7454', mat: '#e8dfca', label: '宋代水墨' },
  { outer: '#a3242c', inner: '#c8404a', mat: '#f7f0e2', label: '北方剪纸' },
  { outer: '#2b3236', inner: '#7d8a90', mat: '#1a2024', label: '机械' },
  { outer: '#0d0a18', inner: '#2a1b4a', mat: '#07040f', label: '赛博霓虹' },
  { outer: '#0b0f1a', inner: '#3f8f4f', mat: '#121a2c', label: '8-bit 像素' }
];

function drawEnding(t) {
  const e = t - WORLDS_END;
  ctx.fillStyle = '#0c0b0a';
  ctx.fillRect(0, 0, W, H);

  // 墙面
  const g = ctx.createRadialGradient(CX, 300, 100, CX, 420, 900);
  g.addColorStop(0, 'rgba(56,48,40,.55)');
  g.addColorStop(1, 'rgba(12,11,10,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = .18; ctx.fillStyle = PAT.grain; ctx.fillRect(0, 0, W, H); ctx.restore();

  const tin = smoothstep(0, .5, e);
  const z = 1 + .02 * smoothstep(0, 6, e);
  ctx.save();
  ctx.translate(CX, CY);
  ctx.scale(z, z);
  ctx.translate(-CX, -CY);

  // 标题
  ctx.globalAlpha = tin;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e9dfc9';
  ctx.font = '600 56px "Songti SC","STSong",serif';
  ctx.fillText('龙 行 六 界', CX, 118);
  ctx.fillStyle = 'rgba(200,164,99,.7)';
  ctx.font = '400 13px "Avenir Next",sans-serif';
  ctx.letterSpacing = '7px';
  ctx.fillText('SIX FRAMES  ·  ONE SPINE', CX, 152);
  ctx.letterSpacing = '0px';

  const tw = 428, th = 240;
  const gapX = 42, gapY = 46;
  const x0 = CX - (3 * tw + 2 * gapX) / 2;
  const y0 = 210;
  for (let i = 0; i < 6; i++) {
    const col = i % 3, row = (i / 3) | 0;
    const x = x0 + col * (tw + gapX);
    const y = y0 + row * (th + gapY + 14);
    const p = clamp((e - .10 - i * .085) / .45, 0, 1);
    if (p <= 0) continue;
    const st = FRAME_STYLE[i];
    const k = lerp(.94, 1, smooth(p));
    ctx.save();
    ctx.globalAlpha = p;
    ctx.translate(x + tw / 2, y + th / 2);
    ctx.scale(k, k);
    ctx.translate(-tw / 2, -th / 2);

    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    ctx.fillRect(6, 8, tw, th);

    // 外框
    ctx.fillStyle = st.outer;
    ctx.fillRect(0, 0, tw, th);
    // 内框
    ctx.fillStyle = st.inner;
    ctx.fillRect(7, 7, tw - 14, th - 14);
    // 卡纸
    ctx.fillStyle = st.mat;
    ctx.fillRect(16, 16, tw - 32, th - 32);

    // 画心
    const ix = 26, iy = 26, iw = tw - 52, ih = th - 52;
    if (THUMBS && THUMBS[i]) {
      ctx.drawImage(THUMBS[i], ix, iy, iw, ih);
      // 玻璃反光
      const gl = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih);
      gl.addColorStop(0, 'rgba(255,255,255,.10)');
      gl.addColorStop(.35, 'rgba(255,255,255,0)');
      gl.addColorStop(.62, 'rgba(255,255,255,.05)');
      gl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gl;
      ctx.fillRect(ix, iy, iw, ih);
    }
    ctx.fillStyle = '#e9dfc9';
    ctx.font = '400 15px "Songti SC",serif';
    ctx.textAlign = 'center';
    ctx.fillText(NUM[i] + ' · ' + st.label, tw / 2, th + 26);
    if (i === 2) {
      ctx.fillStyle = 'rgba(200,164,99,.55)';
      ctx.font = '400 11px "Avenir Next",sans-serif';
      ctx.fillText('12 FPS', tw / 2, th + 43);
    }
    ctx.restore();
  }

  ctx.globalAlpha = smoothstep(1.1, 1.7, e);
  ctx.fillStyle = 'rgba(233,223,201,.5)';
  ctx.font = '400 15px "Songti SC",serif';
  ctx.textAlign = 'center';
  ctx.fillText('一套骨架 · 六种材质 · 零张手绘图 · 零秒录音', CX, 856);
  ctx.restore();

  // 淡入
  if (e < .5) {
    ctx.fillStyle = 'rgba(0,0,0,' + (1 - smoothstep(0, .5, e)) + ')';
    ctx.fillRect(0, 0, W, H);
  }
}

/* ---------- 总绘制 ---------- */
function draw(t) {
  ctx.setTransform(Q, 0, 0, Q, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  if (S.solo >= 0) {
    const i = S.solo;
    const lt = clamp(t, 0, DUR);
    const gt = TITLE + i * DUR + lt;
    const rig = buildRig(gt, i, lt);
    WORLDS[i].render(ctx, rig, gt, lt);
    return;
  }

  if (t < TITLE - .16) {
    drawTitle(t);
  } else if (t < TITLE + .08) {
    const a = smoothstep(TITLE - .16, TITLE + .08, t);
    drawTitle(t);
    ctx.save();
    ctx.globalAlpha = a;
    drawTimeline(Math.max(t, TITLE));
    ctx.restore();
  } else if (t < WORLDS_END) {
    drawTimeline(t);
  } else {
    drawEnding(t);
  }

  // 片头到第一界的黑场淡出
  if (t > TITLE - .2 && t < TITLE + .05) {
    ctx.fillStyle = 'rgba(0,0,0,' + (1 - smoothstep(TITLE - .2, TITLE + .05, t)) + ')';
    ctx.fillRect(0, 0, W, H);
  }
}

/* ---------- 循环 ---------- */
function tick(now) {
  if (!S.last) S.last = now;
  const dt = Math.min(.05, (now - S.last) / 1000);
  S.last = now;
  if (S.playing && !S.frozen && !S.capture) {
    S.t += dt;
    if (S.t >= TOTAL) S.t -= TOTAL;
    updateUI();
  }
  draw(S.t);
  requestAnimationFrame(tick);
}

/* ---------- UI ---------- */
const el = id => document.getElementById(id);
const uiFill = el('fill'), uiKnob = el('knob'), uiTime = el('time'), uiPP = el('pp'), track = el('track'), uiSnd = el('snd');

function fmt(t) {
  const s = Math.floor(t % 60), m = Math.floor(t / 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
function updateUI() {
  const p = S.t / TOTAL;
  uiFill.style.width = (p * 100) + '%';
  uiKnob.style.left = (p * 100) + '%';
  uiTime.textContent = fmt(S.t) + ' / ' + fmt(TOTAL);
}
function seek(t) {
  S.t = clamp(t, 0, TOTAL - .001);
  updateUI();
  if (S.sound) AUDIO.seek(S.t);
}
function togglePlay() {
  S.playing = !S.playing;
  uiPP.textContent = S.playing ? '❚❚' : '▶';
  if (!S.playing) AUDIO.pause(); else AUDIO.resume(S.t);
}

let dragging = false;
function trackSet(e) {
  const r = track.getBoundingClientRect();
  const p = clamp((e.clientX - r.left) / r.width, 0, 1);
  seek(p * TOTAL);
}
track.addEventListener('pointerdown', e => { dragging = true; track.setPointerCapture(e.pointerId); trackSet(e); });
track.addEventListener('pointermove', e => { if (dragging) trackSet(e); });
track.addEventListener('pointerup', e => { dragging = false; });
track.addEventListener('pointercancel', () => { dragging = false; });

uiPP.addEventListener('click', togglePlay);
cvs.addEventListener('click', togglePlay);
uiSnd.addEventListener('click', () => {
  S.sound = !S.sound;
  AUDIO.setEnabled(S.sound);
  uiSnd.textContent = S.sound ? '声音 开' : '声音 关';
});

window.addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  else if (e.code === 'ArrowRight') {
    const i = worldIndexAt(S.t);
    seek(Math.min(TOTAL - .01, TITLE + (i + 1) * DUR + .05));
  } else if (e.code === 'ArrowLeft') {
    const i = worldIndexAt(S.t);
    seek(Math.max(0, TITLE + (i - 1) * DUR + .05));
  }
});

// 刻度
(function () {
  const ticks = el('ticks');
  for (let i = 1; i < NW; i++) {
    const b = document.createElement('i');
    b.style.left = ((TITLE + i * DUR) / TOTAL * 100) + '%';
    ticks.appendChild(b);
  }
})();

/* ---------- 启动 ---------- */
function boot() {
  fitCanvas();
  buildTextures();
  PAT.stone = ctx.createPattern(TEX.stoneBlock, 'repeat');
  PAT.stonePaper = ctx.createPattern(TEX.stonePaper, 'repeat');
  PAT.inkPaper = ctx.createPattern(TEX.inkPaper, 'repeat');
  PAT.grain = ctx.createPattern(TEX.grain, 'repeat');
  makeThumbs();

  const q = new URLSearchParams(location.search);
  if (q.get('capture') === '1') { S.capture = true; document.body.classList.add('capture'); }
  if (q.get('paused') === '1') { S.playing = false; uiPP.textContent = '▶'; }
  if (q.has('solo')) S.solo = clamp(+q.get('solo'), 0, 5);
  if (q.has('t')) {
    S.frozen = q.get('capture') === '1' || q.has('freeze');
    S.t = clamp(parseFloat(q.get('t')) || 0, 0, TOTAL - .001);
  }
  updateUI();
  draw(S.t);
  window.__bench = (t0, n, dt) => {
    const a = performance.now();
    for (let i = 0; i < n; i++) { S.t = clamp(t0 + i * dt, 0, TOTAL - .001); draw(S.t); }
    return (performance.now() - a) / n;
  };
  if (S.frozen) {
    window.__seek = tt => { S.t = clamp(tt, 0, TOTAL - .001); draw(S.t); };
    window.__ready = true;
  } else {
    requestAnimationFrame(tick);
    window.__ready = true;
  }
  if (!S.capture) {
    el('hint').classList.add('show');
    setTimeout(() => el('hint').classList.remove('show'), 5200);
  }
}

/* ==========================================================================
   40-film.js — timeline, transitions, title, 2×3 gallery wall, player UI
   ========================================================================== */
const Q = new URLSearchParams(location.search);
const IS_CAPTURE = Q.get('capture') === '1';
const FILM_CANVAS = document.getElementById('film');
const FILM_CTX = FILM_CANVAS.getContext('2d');
const G = { thumbs: null, galleryBg: null, titleBlots: null, titlePath: [] };

const THUMB_DEFS = [
  [0, 1.74, .74],
  [1, 13.4, 5.2],
  [2, 18.54, 3.14],
  [3, 26.94, 4.34],
  [4, 35.34, 5.54],
  [5, 42.3, 5.3]
];
const CHAPTERS = [
  { t: 0, short: '片头', label: '片头' },
  { t: 1.0, short: '拓片', label: '壹 · 汉画像石拓片' },
  { t: 8.2, short: '水墨', label: '贰 · 宋代水墨' },
  { t: 15.4, short: '剪纸', label: '叁 · 北方剪纸窗花' },
  { t: 22.6, short: '机械', label: '肆 · 机关机械龙' },
  { t: 29.8, short: '赛博', label: '伍 · 赛博霓虹夜' },
  { t: 37.0, short: '像素', label: '陆 · 像素龙珠' },
  { t: 44.2, short: '画廊', label: '片尾 · 六界画廊' }
];
const CHAPTER_DUR = [1.0, 7.2, 7.2, 7.2, 7.2, 7.2, 7.2, 5.8];

const state = { time: 0, playing: true, frozen: false, sound: false, soundTouched: false, scrubbing: false, dirty: true };
const UI = { lastChap: -1, lastPlaying: null, lastSoundLbl: '', els: {} };
let lastNow = 0;

/* ---------- world dispatcher ---------- */
function drawWorld(wi, ctx, tAbs, lt) {
  ctx.save();
  if (wi === 0) drawHan(ctx, tAbs, lt);
  else if (wi === 1) drawSong(ctx, tAbs, lt);
  else if (wi === 2) drawPaper(ctx, tAbs, lt);
  else if (wi === 3) drawMech(ctx, tAbs, lt);
  else if (wi === 4) drawCyber(ctx, tAbs, lt);
  else if (wi === 5) drawPixel(ctx, tAbs, lt);
  ctx.restore();
}

/* ---------- title card (0.0 – 1.0 s) ---------- */
function initTitleGfx() {
  const L = makeLayer(); const g = L.g;
  const bg = g.createRadialGradient(640, 330, 40, 640, 380, 840);
  bg.addColorStop(0, '#211a12'); bg.addColorStop(.42, '#120f0c'); bg.addColorStop(1, '#070605');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  /* soft gold ink clouds */
  [G.titleBlots = [makeBlot(3, 'rgba(201,164,92,1)', 'rgba(201,164,92,.25)', .28), makeBlot(9, 'rgba(201,164,92,1)', 'rgba(201,164,92,.2)', .24)]];
  g.globalAlpha = .06; g.drawImage(G.titleBlots[0], -60, -40, 560, 560); g.drawImage(G.titleBlots[1], 760, 300, 660, 660); g.drawImage(G.titleBlots[0], 860, -180, 520, 520); g.globalAlpha = 1;
  /* huge faint 龍 watermark */
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(201,164,92,.045)'; g.font = '700 470px ' + FONT_KAI; g.fillText('龍', 640, 386);
  /* subtle paper grain */
  const gr = grainTile(512, 1201, { count: 5200, rgb: '230,205,160', amin: .015, amax: .055, rmin: .4, rmax: 1.5, fibers: 260 });
  g.save(); g.globalAlpha = .5; g.fillStyle = g.createPattern(gr, 'repeat'); g.fillRect(0, 0, W, H); g.restore();
  /* vignette */
  const vg = g.createRadialGradient(640, 360, 260, 640, 360, 820); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.62)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  /* thin double rule frame */
  g.strokeStyle = 'rgba(201,164,92,.32)'; g.lineWidth = 1.5; g.strokeRect(34, 34, W - 68, H - 68);
  g.strokeStyle = 'rgba(201,164,92,.12)'; g.lineWidth = 1; g.strokeRect(41, 41, W - 82, H - 82);
  G.titleBgLayer = L;
  /* route sampled from the real flight path, scaled into the title card */
  G.titlePath = [];
  const tp = (px, py) => ({ x: 170 + (px - 230) / (1106 - 230) * 940, y: 182 + (py - 199) / (561 - 199) * 438 });
  for (let s = 0; s <= PATH.len; s += 24) { const p = PATH.at(s); G.titlePath.push(tp(p.x, p.y)); }
  G.titleNodes = [];
  for (let k = 0; k < 6; k++) { const p = PATH.at((k + .5) / 6 * PATH.len); G.titleNodes.push(tp(p.x, p.y)); }
}
function drawTitleBackdrop(ctx, t, full) {
  blitLayer(ctx, G.titleBgLayer);
  const rev = full ? 1 : clamp01((t - .04) / .82);
  /* flight path line, drawn progressively */
  if (rev > 0) {
    ctx.save();
    const n = Math.floor(G.titlePath.length * rev);
    ctx.strokeStyle = 'rgba(201,164,92,.20)'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(G.titlePath[0].x, G.titlePath[0].y);
    for (let i = 1; i < n; i++) ctx.lineTo(G.titlePath[i].x, G.titlePath[i].y);
    ctx.stroke();
    /* six world nodes on the route */
    G.titleNodes.forEach((p, k) => {
      const a = clamp01((rev * 6 - k) * 1.4);
      if (a <= 0) return;
      const col = WORLD_META[k].css;
      ctx.globalAlpha = a * .7;
      ctx.shadowColor = col; ctx.shadowBlur = 16; fillDisc(ctx, p.x, p.y, 4.2, col);
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(244,232,208,.55)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(236,225,204,.7)'; ctx.font = '600 10px ' + FONT_SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      drawSpaced(ctx, WORLD_META[k].short, p.x, p.y - 16, 2, 'center');
    });
    ctx.restore();
  }
  /* floating gold dust */
  ctx.save();
  for (let i = 0; i < 34; i++) {
    const x = mod(hash1(i * 3.3 + 1) * W + Math.sin(t * .4 + i) * 18, W);
    const y = mod(hash1(i * 5.7 + 2) * H - t * (12 + hash1(i) * 20), H);
    ctx.fillStyle = 'rgba(232,200,130,' + (.10 + hash1(i * 2.1) * .26).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(x, y, .8 + hash1(i * 4.4) * 1.6, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function drawTitle(ctx, t) {
  drawTitleBackdrop(ctx, t, false);
  const inA = smoothstep(0, .22, t);
  const sp = lerp(156, 120, easeOut(clamp01(t / .42)));
  const zoom = 1 + .018 * smoothstep(.82, 1.0, t);
  const ty = (1 - easeOut(clamp01(t / .35))) * 12;
  ctx.save();
  ctx.translate(CX, 348 + ty); ctx.scale(zoom, zoom); ctx.translate(-CX, -348);
  /* overline */
  ctx.globalAlpha = inA * .9; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = 'rgba(214,186,132,.85)'; ctx.font = '600 14px ' + FONT_KAI;
  drawSpaced(ctx, '一 骨 六 材 · 五 十 秒 成 片', CX, 236, 4, 'center');
  /* main title, char by char with animated tracking */
  const chars = ['龙', '行', '六', '界'];
  const grad = ctx.createLinearGradient(0, 280, 0, 400);
  grad.addColorStop(0, '#fbf0d2'); grad.addColorStop(.48, '#e6c98c'); grad.addColorStop(1, '#a98243');
  ctx.font = '700 106px ' + FONT_KAI; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  chars.forEach((ch, i) => {
    const cx = CX + (i - 1.5) * sp;
    const ca = clamp01((t - .02 - i * .055) / .22);
    if (ca <= 0) return;
    ctx.save(); ctx.globalAlpha = ca;
    ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 7;
    ctx.fillStyle = grad; ctx.fillText(ch, cx, 390 + (1 - ca) * 16);
    ctx.restore();
  });
  /* red seal to the right of the title */
  const sealP = smoothstep(.26, .46, t);
  if (sealP > 0) {
    ctx.save(); ctx.globalAlpha = sealP; ctx.translate(982 + sp - 120, 310); ctx.rotate(-.07 + (1 - sealP) * .12); const ss = lerp(1.35, 1, easeOut(sealP)); ctx.scale(ss, ss);
    roundRectPath(ctx, -27, -27, 54, 54, 6); ctx.fillStyle = '#a52b22'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,232,204,.35)'; ctx.lineWidth = 1.5; roundRectPath(ctx, -22, -22, 44, 44, 4); ctx.stroke();
    ctx.fillStyle = '#f7e8cf'; ctx.font = '700 33px ' + FONT_KAI; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('龙', 0, 2);
    ctx.restore();
  }
  /* divider */
  const dv = smoothstep(.16, .5, t); ctx.globalAlpha = dv;
  const lw = 300 * easeOut(dv);
  const dgr = ctx.createLinearGradient(CX - lw, 0, CX + lw, 0);
  dgr.addColorStop(0, 'rgba(201,164,92,0)'); dgr.addColorStop(.5, 'rgba(226,196,140,.9)'); dgr.addColorStop(1, 'rgba(201,164,92,0)');
  ctx.fillStyle = dgr; ctx.fillRect(CX - lw, 438, lw * 2, 1.4);
  ctx.save(); ctx.translate(CX, 438.7); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#e2c48c'; ctx.fillRect(-4, -4, 8, 8); ctx.restore();
  /* subtitle lines */
  ctx.globalAlpha = smoothstep(.28, .58, t) * .95; ctx.fillStyle = '#eadcc2'; ctx.font = '600 21px ' + FONT_KAI; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  drawSpaced(ctx, '骨 一 · 材 六', CX, 482, 6, 'center');
  ctx.fillStyle = 'rgba(188,168,132,.85)'; ctx.font = '600 11px ' + FONT_SANS;
  drawSpaced(ctx, 'LOONG · SIX WORLDS · ONE BONE', CX, 510, 3.2, 'center');
  ctx.restore();
  /* six world chips along the bottom */
  ctx.save(); ctx.globalAlpha = smoothstep(.38, .72, t) * .85;
  const labels = ['壹 拓片', '贰 水墨', '叁 剪纸', '肆 机械', '伍 赛博', '陆 像素'];
  const totalW = 780, startX = CX - totalW / 2;
  labels.forEach((lb, i) => {
    const cx = startX + (i + .5) * totalW / 6;
    ctx.fillStyle = WORLD_META[i].css; ctx.beginPath(); ctx.arc(cx - 28, 598, 3.4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(218,202,172,.88)'; ctx.font = '600 12px ' + FONT_KAI; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(lb, cx - 18, 599);
    if (i < 5) { ctx.fillStyle = 'rgba(201,164,92,.25)'; ctx.fillRect(cx + 50, 598, 1, 1); }
  });
  ctx.restore();
}
function drawRevealEdge(ctx, x) {
  ctx.save();
  ctx.fillStyle = 'rgba(7,6,5,.92)'; ctx.fillRect(x - 15, 0, 30, H);
  ctx.fillStyle = '#c9a45c'; ctx.fillRect(x - 10, 0, 3, H); ctx.fillRect(x + 7, 0, 1.6, H);
  ctx.fillStyle = 'rgba(244,234,214,.9)'; ctx.fillRect(x - .8, 0, 1.6, H);
  for (let y = 30; y < H - 20; y += 54) { ctx.fillStyle = 'rgba(201,164,92,.75)'; ctx.fillRect(x - 15, y, 7, 2); ctx.fillRect(x + 8, y + 8, 6, 2); }
  ctx.restore();
}

/* ---------- seam border between worlds ---------- */
function drawSeamFrame(ctx, x, oldW, newW, p, t) {
  const vis = smoothstep(.02, .10, p) * (1 - smoothstep(.90, .985, p));
  if (vis <= .002) return;
  ctx.save(); ctx.globalAlpha = vis;
  if (newW === 2 || oldW === 2) {
    const P = PAPER.paper, R = PAPER.red;
    ctx.fillStyle = 'rgba(9,8,7,.35)'; ctx.fillRect(x - 22, 0, 44, H);
    ctx.fillStyle = P; ctx.fillRect(x - 13, 0, 26, H);
    ctx.fillStyle = R; ctx.fillRect(x - 13, 0, 5, H); ctx.fillRect(x + 8, 0, 5, H);
    for (let y = 18; y < H - 12; y += 30) {
      ctx.fillStyle = R; ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x + 4.5, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 4.5, y); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = R; ctx.fillRect(x - 20, 0, 5, H); ctx.fillRect(x + 15, 0, 5, H);
    ctx.fillStyle = P; for (let y = 8; y < H; y += 14) { ctx.fillRect(x - 19, y, 3, 5); ctx.fillRect(x + 16, y, 3, 5); }
    ctx.restore(); return;
  }
  const colNew = WORLD_META[newW].css, colOld = WORLD_META[oldW].css;
  const g = ctx.createLinearGradient(x - 22, 0, x + 22, 0);
  g.addColorStop(0, 'rgba(7,6,5,0)'); g.addColorStop(.2, 'rgba(7,6,5,.86)'); g.addColorStop(.5, 'rgba(16,13,10,.97)'); g.addColorStop(.8, 'rgba(7,6,5,.86)'); g.addColorStop(1, 'rgba(7,6,5,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 22, 0, 44, H);
  /* coloured rails: old medium on the left, new medium on the right */
  ctx.shadowBlur = 14; ctx.shadowColor = colNew; ctx.fillStyle = colNew; ctx.fillRect(x + 3.5, 0, 4, H);
  ctx.shadowBlur = 12; ctx.shadowColor = colOld; ctx.fillStyle = colOld; ctx.fillRect(x - 7.5, 0, 3.6, H);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(246,236,216,.94)'; ctx.fillRect(x - 1.2, 0, 2.4, H);
  for (let y = 26; y < H - 12; y += 46) {
    const odd = (Math.floor(y / 46) % 2) === 0;
    ctx.fillStyle = odd ? 'rgba(246,236,216,.78)' : colOld; ctx.fillRect(x - 15, y, 7, 2.4);
    ctx.fillStyle = odd ? colNew : 'rgba(246,236,216,.65)'; ctx.fillRect(x + 8, y + 7, 7, 2.4);
  }
  /* vertical index tab at mid-height: old num ▼ new num */
  ctx.fillStyle = 'rgba(10,8,7,.94)'; roundRectPath(ctx, x - 20, H / 2 - 38, 40, 76, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(246,236,216,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 18px ' + FONT_KAI; ctx.fillStyle = colOld; ctx.fillText(WORLD_META[oldW].num, x, H / 2 - 20);
  ctx.fillStyle = 'rgba(246,236,216,.6)'; ctx.beginPath(); ctx.moveTo(x - 4.5, H / 2 - 4); ctx.lineTo(x + 4.5, H / 2 - 4); ctx.lineTo(x, H / 2 + 3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = colNew; ctx.fillText(WORLD_META[newW].num, x, H / 2 + 20);
  ctx.fillStyle = 'rgba(246,236,216,.88)'; ctx.fillRect(x - 22, 0, 44, 3); ctx.fillRect(x - 22, H - 3, 44, 3);
  ctx.restore();
}

function drawWorldsSection(ctx, t) {
  /* title -> 壹 reveal */
  if (t < WORLD_START[0] + .24) {
    drawTitleBackdrop(ctx, t, true);
    const p = clamp01((t - WORLD_START[0]) / .24), wx = p * W;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, wx, H); ctx.clip(); drawWorld(0, ctx, t, t - WORLD_START[0]); ctx.restore();
    if (p > .01 && p < .995) drawRevealEdge(ctx, wx);
    return;
  }
  /* frame-border crossings */
  for (let k = 1; k < NW; k++) {
    const seam = WORLD_START[k];
    if (Math.abs(t - seam) < HALF_WIPE) {
      const oldW = k - 1, newW = k;
      const paperSeam = oldW === 2 || newW === 2;
      const rt = paperSeam ? Math.floor(t * 12 + 1e-4) / 12 : t;
      const p = clamp01((t - (seam - HALF_WIPE)) / (2 * HALF_WIPE));
      const wx = smooth(p) * W;
      drawWorld(oldW, ctx, rt, rt - WORLD_START[oldW]);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, wx, H); ctx.clip();
      drawWorld(newW, ctx, rt, rt - WORLD_START[newW]);
      ctx.restore();
      drawSeamFrame(ctx, wx, oldW, newW, p, t);
      return;
    }
  }
  let wi = Math.floor((t - WORLD_START[0]) / DUR);
  wi = clamp(wi, 0, NW - 1);
  drawWorld(wi, ctx, t, t - WORLD_START[wi]);
}

/* ---------- ending: 2×3 gallery wall ---------- */
function initGalleryGfx() {
  const L = makeLayer(); const g = L.g;
  /* gallery wall: deep green-grey plaster with a warm central pool of light */
  const wall = g.createLinearGradient(0, 0, 0, 640);
  wall.addColorStop(0, '#0d0f0d'); wall.addColorStop(.35, '#1b1d18'); wall.addColorStop(.8, '#22211a'); wall.addColorStop(1, '#16130f');
  g.fillStyle = wall; g.fillRect(0, 0, W, 640);
  const pool = g.createRadialGradient(CX, 210, 40, CX, 300, 760);
  pool.addColorStop(0, 'rgba(244,213,150,.21)'); pool.addColorStop(.45, 'rgba(214,176,112,.08)'); pool.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = pool; g.fillRect(0, 0, W, 640);
  /* picture lights: six soft cones from the ceiling */
  for (let i = 0; i < 6; i++) {
    const col = i % 3, row = Math.floor(i / 3), cx = 80 + col * 382 + 178, cy = 140 + row * 240 + (row ? 18 : 0);
    const cone = g.createLinearGradient(cx, 0, cx, cy + 170);
    cone.addColorStop(0, 'rgba(255,232,180,.16)'); cone.addColorStop(.55, 'rgba(255,224,160,.055)'); cone.addColorStop(1, 'rgba(255,224,160,0)');
    g.save(); g.beginPath(); g.moveTo(cx - 22, 0); g.lineTo(cx + 22, 0); g.lineTo(cx + 212, cy + 190); g.lineTo(cx - 212, cy + 190); g.closePath(); g.clip();
    g.fillStyle = cone; g.fillRect(cx - 240, 0, 480, cy + 200); g.restore();
  }
  /* subtle plaster mottling */
  const rnd = mulberry32(88);
  for (let i = 0; i < 70; i++) { const x = rnd() * W, y = rnd() * 630, r = 20 + rnd() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,240,205,' + (.012 + rnd() * .02).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  /* ceiling picture-light fixtures */
  for (let i = 0; i < 6; i++) {
    const col = i % 3, cx = 80 + col * 382 + 178, row = Math.floor(i / 3), y = 116 + row * 240 + (row ? 18 : 0);
    g.fillStyle = '#0b0b09'; g.fillRect(cx - 30, 22, 60, 8); g.fillStyle = '#c9a45c'; g.fillRect(cx - 22, 30, 44, 4); g.fillStyle = 'rgba(255,238,196,.8)'; g.fillRect(cx - 16, 34, 32, 2);
  }
  /* dark wood floor wainscot */
  const fl = g.createLinearGradient(0, 632, 0, H);
  fl.addColorStop(0, '#2a1c12'); fl.addColorStop(.18, '#1c120c'); fl.addColorStop(1, '#0b0806');
  g.fillStyle = fl; g.fillRect(0, 632, W, H - 632);
  g.fillStyle = 'rgba(201,164,92,.42)'; g.fillRect(40, 632, W - 80, 2);
  g.fillStyle = 'rgba(255,225,170,.14)'; g.fillRect(40, 635, W - 80, 1);
  g.strokeStyle = 'rgba(90,62,38,.5)'; g.lineWidth = 1.2;
  for (let y = 648; y < H; y += 14) { g.beginPath(); g.moveTo(40, y); g.lineTo(W - 40, y); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 632, W, 8);
  /* side sconces / deco lines */
  g.strokeStyle = 'rgba(201,164,92,.20)'; g.lineWidth = 1.4; g.strokeRect(34, 34, W - 68, H - 68);
  g.strokeStyle = 'rgba(201,164,92,.10)'; g.lineWidth = 1; g.strokeRect(41, 41, W - 82, H - 82);
  G.galleryBg = L;
}
function buildThumbs() {
  G.thumbs = THUMB_DEFS.map(def => {
    const L = makeLayer(.75);
    L.g.imageSmoothingEnabled = true; L.g.imageSmoothingQuality = 'high';
    drawWorld(def[0], L.g, def[1], def[2]);
    return L.c;
  });
}
function drawGallery(ctx, g) {
  blitLayer(ctx, G.galleryBg);
  const titleA = smoothstep(0, .42, g);
  /* heading */
  ctx.save(); ctx.globalAlpha = titleA;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const tg = ctx.createLinearGradient(0, 48, 0, 90); tg.addColorStop(0, '#fbf0d2'); tg.addColorStop(1, '#b58d4c');
  ctx.fillStyle = tg; ctx.font = '700 42px ' + FONT_KAI; drawSpaced(ctx, '龙 行 六 界', CX, 84, 10, 'center');
  ctx.fillStyle = 'rgba(205,188,156,.78)'; ctx.font = '600 10.5px ' + FONT_SANS;
  drawSpaced(ctx, 'SIX WORLDS · ONE BONE · ONE CONTINUOUS FLIGHT', CX, 108, 2.6, 'center');
  const lw = 280 * easeOut(titleA);
  const lg = ctx.createLinearGradient(CX - lw, 0, CX + lw, 0); lg.addColorStop(0, 'rgba(201,164,92,0)'); lg.addColorStop(.5, 'rgba(201,164,92,.65)'); lg.addColorStop(1, 'rgba(201,164,92,0)');
  ctx.fillStyle = lg; ctx.fillRect(CX - lw, 121, lw * 2, 1.2);
  ctx.restore();
  /* 2 × 3 frames */
  const cellW = 356, imgH = cellW * 9 / 16, plaqueH = 24, gapX = 26, gapY = 20, startX = 80, startY = 144;
  for (let i = 0; i < 6; i++) {
    const col = i % 3, row = Math.floor(i / 3);
    const x = startX + col * (cellW + gapX), y = startY + row * (imgH + plaqueH + gapY);
    const p = easeOut(clamp01((g - .12 - i * .085) / .52));
    if (p <= 0) continue;
    ctx.save(); ctx.globalAlpha = p; ctx.translate(0, (1 - p) * 26);
    /* cast shadow */
    ctx.fillStyle = 'rgba(0,0,0,.48)'; roundRectPath(ctx, x - 14, y - 8, cellW + 28, imgH + 28, 10); ctx.fill();
    /* bronze frame */
    const fg = ctx.createLinearGradient(x - 10, y - 10, x + cellW + 10, y + imgH + 10);
    fg.addColorStop(0, '#3a2c1c'); fg.addColorStop(.32, '#c7a25d'); fg.addColorStop(.6, '#6f5632'); fg.addColorStop(1, '#d8b672');
    ctx.fillStyle = fg; roundRectPath(ctx, x - 10, y - 10, cellW + 20, imgH + 20, 3); ctx.fill();
    ctx.fillStyle = '#090807'; ctx.fillRect(x - 3, y - 3, cellW + 6, imgH + 6);
    ctx.strokeStyle = 'rgba(255,238,196,.55)'; ctx.lineWidth = 1.2; ctx.strokeRect(x - 9.4, y - 9.4, cellW + 18.8, imgH + 18.8);
    /* picture */
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, cellW, imgH); ctx.clip();
    ctx.drawImage(G.thumbs[i], x, y, cellW, imgH);
    /* glass reflections: slow diagonal sheen + moving highlight */
    const base = ctx.createLinearGradient(x, y, x + cellW, y + imgH);
    base.addColorStop(0, 'rgba(255,255,255,.10)'); base.addColorStop(.2, 'rgba(255,255,255,.025)'); base.addColorStop(.4, 'rgba(255,255,255,0)'); base.addColorStop(1, 'rgba(0,0,0,.08)');
    ctx.fillStyle = base; ctx.fillRect(x, y, cellW, imgH);
    if (g > .95) {
      const period = 4.6, ph = mod((g - .95) - col * .22 - row * .35, period) / 1.15 - .3;
      if (ph > 0 && ph < 1) {
        const sx = x + ph * (cellW + 160) - 80;
        const sg = ctx.createLinearGradient(sx - 55, 0, sx + 55, 0); sg.addColorStop(0, 'rgba(255,252,240,0)'); sg.addColorStop(.5, 'rgba(255,252,240,.13)'); sg.addColorStop(1, 'rgba(255,252,240,0)');
        ctx.fillStyle = sg; ctx.fillRect(x, y, cellW, imgH);
      }
    }
    ctx.restore();
    /* corner screws */
    [[x - 6, y - 6], [x + cellW + 6, y - 6]].forEach(pt => { ctx.fillStyle = '#f1d79c'; ctx.beginPath(); ctx.arc(pt[0], pt[1], 1.9, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(60,42,20,.7)'; ctx.fillRect(pt[0] - 1, pt[1] - .4, 2, .8); });
    /* plaque */
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(246,234,208,.94)'; ctx.font = '700 14.5px ' + FONT_KAI;
    ctx.fillText('0' + (i + 1) + ' · ' + WORLD_META[i].name, x + 2, y + imgH + 22);
    ctx.fillStyle = 'rgba(190,168,128,.78)'; ctx.font = '600 9px ' + FONT_SANS;
    const sub = WORLD_META[i].sub, tw = textWidthSpaced(ctx, sub, 1.1);
    drawSpaced(ctx, sub, x + cellW - tw - 2, y + imgH + 21, 1.1, 'left');
    /* little colour dot + index */
    ctx.fillStyle = WORLD_META[i].css; ctx.beginPath(); ctx.arc(x + 8, y + imgH + 31, 2.4, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /* footer inscription */
  const fa = smoothstep(.6, 1.08, g);
  if (fa > 0) {
    ctx.save(); ctx.globalAlpha = fa;
    ctx.strokeStyle = 'rgba(201,164,92,.35)'; ctx.lineWidth = 1;
    const dg = ctx.createLinearGradient(CX - 260, 0, CX + 260, 0); dg.addColorStop(0, 'rgba(201,164,92,0)'); dg.addColorStop(.5, 'rgba(201,164,92,.6)'); dg.addColorStop(1, 'rgba(201,164,92,0)');
    ctx.fillStyle = dg; ctx.fillRect(CX - 260, 642, 520, 1.2);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#d9bb80'; ctx.font = '600 16px ' + FONT_KAI; drawSpaced(ctx, '骨 一 · 材 六 · 一 龙 行 六 界', CX, 670, 3.2, 'center');
    ctx.fillStyle = 'rgba(180,164,136,.66)'; ctx.font = '600 9px ' + FONT_SANS; drawSpaced(ctx, 'CANVAS 2D · WEB AUDIO · NO EXTERNAL ASSETS · 50.0 SECONDS', CX, 690, 1.9, 'center');
    ctx.restore();
  }
  /* fade from black at the start of the gallery */
  if (g < .36) { ctx.fillStyle = 'rgba(0,0,0,' + (1 - smooth(g / .36)).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
}

/* ---------- main render ---------- */
function renderAt(t) {
  const ctx = FILM_CTX;
  ctx.setTransform(RES, 0, 0, RES, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.setLineDash([]);
  ctx.clearRect(0, 0, W, H);
  if (t < TITLE) drawTitle(ctx, t);
  else if (t < WORLDS_END) drawWorldsSection(ctx, t);
  else drawGallery(ctx, t - WORLDS_END);
}

/* ---------- player UI ---------- */
function fmtTime(t) {
  const s = Math.max(0, Math.floor(t + 1e-4));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
function chapterIndex(t) {
  if (t < 0) return 0;
  for (let i = CHAPTERS.length - 1; i >= 0; i--) if (t >= CHAPTERS[i].t) return i;
  return 0;
}
function buildUI() {
  const E = {
    playBtn: document.getElementById('playBtn'), icoPlay: document.getElementById('icoPlay'), icoPause: document.getElementById('icoPause'),
    range: document.getElementById('range'), curTime: document.getElementById('curTime'), chapters: document.getElementById('chapters'),
    segs: document.getElementById('segs'), fill: document.getElementById('fill'), knob: document.getElementById('knob'),
    soundBtn: document.getElementById('soundBtn'), soundLbl: document.getElementById('soundLbl'), soundChip: document.getElementById('soundChip'),
    replayBtn: document.getElementById('replayBtn'), playWrap: document.getElementById('playBtn')
  };
  UI.els = E;
  /* chapter buttons placed at each chapter's midpoint */
  E.chapters.innerHTML = ''; E.segs.innerHTML = '';
  CHAPTERS.forEach((c, i) => {
    const end = i + 1 < CHAPTERS.length ? CHAPTERS[i + 1].t : TOTAL;
    const mid = (c.t + end) / 2 / TOTAL * 100;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chap'; b.textContent = c.short; b.title = c.label + ' · ' + fmtTime(c.t);
    b.style.left = mid + '%';
    b.style.transform = mid < 6 ? 'none' : (mid > 93 ? 'translateX(-100%)' : 'translateX(-50%)');
    b.addEventListener('click', () => { seek(c.t + (c.t > 0 ? .002 : 0)); if (state.sound && state.playing) audioResync(state.time); b.blur(); });
    E.chapters.appendChild(b);
    const seg = document.createElement('div'); seg.className = 'seg'; seg.style.flex = CHAPTER_DUR[i] + ' 0 0'; seg.style.background = 'var(--c' + i + ')';
    E.segs.appendChild(seg);
  });
  E.range.max = TOTAL;
  E.range.addEventListener('input', () => {
    seek(parseFloat(E.range.value));
  });
  E.range.addEventListener('pointerdown', () => { state.scrubbing = true; audioSync(state.time, state.playing, true); });
  const endScrub = () => { if (state.scrubbing) { state.scrubbing = false; lastNow = 0; if (state.sound && state.playing) audioResync(state.time); } };
  E.range.addEventListener('pointerup', endScrub); E.range.addEventListener('pointercancel', endScrub); E.range.addEventListener('change', endScrub);
  E.playBtn.addEventListener('click', togglePlay);
  E.replayBtn.addEventListener('click', replay);
  E.soundBtn.addEventListener('click', toggleSound);
  E.soundChip.addEventListener('click', (e) => { e.stopPropagation(); if (!state.sound) toggleSound(); });
  FILM_CANVAS.addEventListener('click', () => { if (!IS_CAPTURE) togglePlay(); });
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); seek(state.time - (e.shiftKey ? DUR : 2)); if (state.sound && state.playing) audioResync(state.time); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); seek(state.time + (e.shiftKey ? DUR : 2)); if (state.sound && state.playing) audioResync(state.time); }
    else if (e.key === 'm' || e.key === 'M') { e.preventDefault(); toggleSound(); }
    else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); replay(); }
  });
  /* first gesture anywhere on the player (not a control) still leaves sound off until asked; chip is the affordance */
  updateSoundUI();
}
function seek(t) {
  state.time = clamp(t, 0, TOTAL - .001);
  state.frozen = false; state.dirty = true;
  renderAt(state.time); updateUI(true);
  if (state.sound && state.playing && !state.scrubbing) audioResync(state.time);
}
function togglePlay() {
  if (!state.playing) {
    state.frozen = false;
    if (state.time >= TOTAL - .03) state.time = 0;
    state.playing = true; lastNow = 0;
    if (state.sound) { audioEnsureCtx(); audioSync(state.time, true, false); }
  } else {
    state.playing = false;
    audioSync(state.time, false, false);
  }
  updateUI(true);
}
function replay() {
  state.frozen = false; state.time = 0; state.playing = true; lastNow = 0; state.dirty = true;
  renderAt(0); updateUI(true);
  if (state.sound) { audioEnsureCtx(); audioResync(0); }
}
function toggleSound() {
  const on = !state.sound;
  state.sound = on; state.soundTouched = true;
  audioSetOn(on);
  if (on) { audioEnsureCtx(); if (AUDIO.ready && state.playing) audioResync(state.time); }
  else audioStopGraph();
  updateSoundUI(); updateUI(true);
}
function updateSoundUI() {
  const E = UI.els; if (!E.soundBtn) return;
  let lbl = state.sound ? '声音 开' : '声音 关';
  if (lbl !== UI.lastSoundLbl) { E.soundLbl.textContent = lbl; UI.lastSoundLbl = lbl; }
  E.soundBtn.classList.toggle('on', state.sound);
  E.soundBtn.setAttribute('aria-pressed', state.sound ? 'true' : 'false');
  if (E.soundChip) E.soundChip.classList.toggle('hide', state.sound || state.soundTouched || state.time > 14 || state.frozen);
}
function updateUI(force) {
  const E = UI.els;
  if (!E.range) return;
  const t = state.time;
  if (force || UI.lastPlaying !== state.playing) {
    UI.lastPlaying = state.playing;
    E.icoPause.style.display = state.playing ? '' : 'none';
    E.icoPlay.style.display = state.playing ? 'none' : '';
    E.playBtn.setAttribute('aria-label', state.playing ? '暂停' : '播放');
  }
  if (!state.scrubbing) E.range.value = t.toFixed(2);
  const pct = clamp01(t / TOTAL) * 100;
  E.fill.style.width = pct.toFixed(2) + '%';
  E.knob.style.left = pct.toFixed(2) + '%';
  const ct = fmtTime(t);
  if (UI.lastTime !== ct) { UI.lastTime = ct; E.curTime.textContent = ct; }
  const ci = chapterIndex(t);
  if (ci !== UI.lastChap || force) {
    UI.lastChap = ci;
    Array.from(E.chapters.children).forEach((b, i) => b.classList.toggle('on', i === ci));
    Array.from(E.segs.children).forEach((s, i) => s.classList.toggle('live', i === ci));
  }
  if (E.soundChip) E.soundChip.classList.toggle('hide', state.sound || state.soundTouched || t > 14 || state.frozen);
}

/* ---------- main loop / init ---------- */
function tick(now) {
  requestAnimationFrame(tick);
  if (!state.playing || state.scrubbing) { lastNow = now; return; }
  if (!lastNow) lastNow = now;
  let dt = (now - lastNow) / 1000; lastNow = now;
  if (dt > .12) dt = .12;
  state.time += dt;
  if (state.time >= TOTAL) state.time = mod(state.time, TOTAL);
  state.frozen = false;
  audioSync(state.time, state.playing, state.scrubbing);
  renderAt(state.time);
  updateUI(false);
}

function initFilm() {
  if (IS_CAPTURE) document.documentElement.classList.add('capture');
  initHan(); initSong(); initPaper(); initMech(); initCyber(); initPixel();
  initTitleGfx(); initGalleryGfx(); buildThumbs(); buildUI();
  let t0 = 0;
  if (Q.has('t')) { const v = parseFloat(Q.get('t')); if (isFinite(v)) t0 = clamp(v, 0, TOTAL - .001); }
  state.time = t0;
  state.frozen = IS_CAPTURE || Q.has('t');
  state.playing = !state.frozen;
  if (IS_CAPTURE) { state.playing = false; state.frozen = true; }
  renderAt(state.time);
  updateUI(true); updateSoundUI();
  const ld = document.getElementById('loading'); if (ld) { ld.classList.add('gone'); setTimeout(() => { try { ld.remove(); } catch (e) { } }, 650); }
  window.__ready = true;
  requestAnimationFrame(tick);
}

/* debug / capture hooks */
window.__render = function (t) {
  const v = clamp(parseFloat(t) || 0, 0, TOTAL - .0001);
  state.playing = false; state.frozen = true; state.scrubbing = false; state.time = v;
  renderAt(v); updateUI(true);
  return v;
};
window.__seek = window.__render;
window.__play = function () { state.frozen = false; state.playing = true; lastNow = 0; updateUI(true); };
window.__pause = function () { state.playing = false; audioSync(state.time, false, false); updateUI(true); };
window.__state = function () { return { time: state.time, playing: state.playing, sound: state.sound, audioReady: AUDIO.ready, audioPreparing: !!AUDIO.preparing && !AUDIO.ready, chapter: CHAPTERS[chapterIndex(state.time)].short }; };
window.__timeline = { TITLE, DUR, NW, WORLD_START, WORLDS_END, TOTAL, COLLECT_T };

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initFilm); else initFilm();

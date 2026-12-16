/* =====================================================================
   胶片 — title, frame crossings, gallery wall, player and clock
   ===================================================================== */
const FILM = {
  canvas: null, ctx: null, Q: 1,
  titleBg: null, galleryBg: null, thumbs: null,
  els: {}
};

const CHAPTER_NUM = ['壹', '贰', '叁', '肆', '伍', '陆'];
const WORLD_NAMES = ['汉画像石拓片', '宋代水墨', '北方剪纸', '机械龙', '赛博霓虹', '8-bit 像素'];
const WORLD_TAGS = ['汉', '宋', '剪', '机', '赛', '像'];
const CHAPTER_FULL = ['壹 · 汉画像石拓片', '贰 · 宋代水墨', '叁 · 北方剪纸', '肆 · 机械龙', '伍 · 赛博霓虹', '陆 · 8-bit 像素'];
const TITLE_TEXT = '片头 · 龙行六界';
const GALLERY_TEXT = '片尾 · 六界画廊';
const FONT_SERIF = '"Songti SC","STSong","Songti TC","Noto Serif CJK SC","Source Han Serif SC","SimSun",serif';
const FONT_SANS = '"Avenir Next","Helvetica Neue","Segoe UI",system-ui,sans-serif';

const frameStyles = [
  { outer: '#271e16', mat: '#d9caad', inner: '#a98a5b', label: '汉画像石拓片', accent: '#d8c8a9' },
  { outer: '#32261c', mat: '#e6ddca', inner: '#8f795c', label: '宋代水墨', accent: '#b7b0a2' },
  { outer: '#8d211b', mat: '#f2e6d0', inner: '#d1a168', label: '北方剪纸', accent: '#e4574c' },
  { outer: '#141c21', mat: '#1b262c', inner: '#b58a4c', label: '机械', accent: '#e0b46c' },
  { outer: '#080513', mat: '#0b0619', inner: '#ff3dbb', label: '赛博霓虹', accent: '#ff47b8' },
  { outer: '#0b1020', mat: '#111d33', inner: '#39d5e8', label: '8-bit 像素', accent: '#7ce27c' }
];

/* ---------- generic canvas helpers ------------------------------------ */
function mkCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function trackedWidth(g, text, sp) {
  let w = 0;
  for (const ch of text) w += g.measureText(ch).width + sp;
  return w - sp;
}

function trackedFill(g, text, cx, y, sp, color, font) {
  g.save();
  g.font = font; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = color;
  const w = trackedWidth(g, text, sp);
  let x = cx - w / 2;
  for (const ch of text) {
    g.fillText(ch, x, y);
    x += g.measureText(ch).width + sp;
  }
  g.restore();
}

function fmtTime(t) {
  t = Math.max(0, Math.min(DURATION, t));
  const s = Math.floor(t + .0001);
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

/* =====================================================================
   Title card — 1.0 s
   ===================================================================== */
function prepareTitle() {
  const c = mkCanvas(W, H), g = c.getContext('2d');
  const r = rnd(6001);
  g.fillStyle = '#070605'; g.fillRect(0, 0, W, H);
  // warm central ink-light
  let gr = g.createRadialGradient(CX, 392, 40, CX, 392, 780);
  gr.addColorStop(0, 'rgba(56,42,26,.68)');
  gr.addColorStop(.46, 'rgba(28,21,14,.36)');
  gr.addColorStop(1, 'rgba(7,6,5,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  gr = g.createRadialGradient(1220, 660, 20, 1220, 660, 480);
  gr.addColorStop(0, 'rgba(82,27,19,.16)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // a great faint 龍 watermark
  g.save();
  g.globalAlpha = .042;
  g.fillStyle = '#c9a66b';
  g.font = `700 520px ${FONT_SERIF}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('龍', 1218, 420);
  g.restore();
  // two quiet rings
  g.save();
  g.strokeStyle = 'rgba(201,166,107,.12)'; g.lineWidth = 1.4;
  g.beginPath(); g.arc(CX, 420, 390, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(201,166,107,.055)'; g.lineWidth = 1;
  g.beginPath(); g.arc(CX, 420, 420, 0, TAU); g.stroke();
  g.setLineDash([3, 10]);
  g.beginPath(); g.arc(CX, 420, 451, -.9, 2.3); g.stroke();
  g.restore();
  // thin frame, like the edge of a scroll
  g.strokeStyle = 'rgba(201,166,107,.34)'; g.lineWidth = 1.2;
  g.strokeRect(36, 36, W - 72, H - 72);
  g.strokeStyle = 'rgba(201,166,107,.12)'; g.lineWidth = 1;
  g.strokeRect(48, 48, W - 96, H - 96);
  // paper dust and fine gold fibre
  for (let i = 0; i < 800; i++) {
    const x = r() * W, y = r() * H, l = .4 + r() * 1.4;
    g.fillStyle = r() > .8 ? `rgba(222,194,134,${.03 + r() * .10})` : `rgba(239,229,209,${.02 + r() * .07})`;
    g.beginPath(); g.arc(x, y, l, 0, TAU); g.fill();
  }
  // side vignette
  const vg = g.createRadialGradient(CX, 440, 320, CX, 440, 980);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,.72)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  FILM.titleBg = c;
}

function drawTitle(g, t) {
  if (!FILM.titleBg) prepareTitle();
  g.drawImage(FILM.titleBg, 0, 0);
  // pulse of warm light behind the characters
  const reveal = easeOut(clamp((t - .02) / .38));
  const life = smooth((t - .02) / .28);
  g.save();
  g.globalCompositeOperation = 'lighter';
  const warm = g.createRadialGradient(CX, 400, 30, CX, 400, 480);
  warm.addColorStop(0, `rgba(128,88,46,${.12 * life * reveal})`);
  warm.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = warm;
  g.fillRect(200, 160, 1200, 500);
  g.restore();

  g.save();
  g.font = `600 118px ${FONT_SERIF}`;
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const chars = [...'《龙行六界》'];
  const gap = 6;
  const widths = chars.map(ch => g.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (chars.length - 1);
  const x0 = CX - total / 2;
  const y0 = 444 - 12 * (1 - smooth((t - .02) / .36));
  // clipped brush-sweep reveal
  g.beginPath();
  g.rect(x0 - 30, 280, (total + 60) * reveal + 4, 270);
  g.clip();
  const tg = g.createLinearGradient(0, 330, 0, 456);
  tg.addColorStop(0, '#f8efdc');
  tg.addColorStop(.56, '#ead9bb');
  tg.addColorStop(1, '#b98f55');
  g.fillStyle = tg;
  let x = x0;
  for (let i = 0; i < chars.length; i++) {
    if (i === 0 || i === chars.length - 1) {
      g.fillStyle = '#caa96d';
    } else {
      g.fillStyle = tg;
    }
    g.fillText(chars[i], x, y0);
    x += widths[i] + gap;
  }
  g.restore();
  // fine underline growing outward
  const lineP = easeOut(clamp((t - .2) / .3));
  const lw = total * .76 * lineP;
  const lineG = g.createLinearGradient(CX - lw / 2, 0, CX + lw / 2, 0);
  lineG.addColorStop(0, 'rgba(201,166,107,0)');
  lineG.addColorStop(.22, 'rgba(201,166,107,.55)');
  lineG.addColorStop(.78, 'rgba(201,166,107,.55)');
  lineG.addColorStop(1, 'rgba(201,166,107,0)');
  g.fillStyle = lineG; g.fillRect(CX - lw / 2, 489, lw, 1.4);
  // seal at the right of the title block
  const sealP = easeOut(clamp((t - .48) / .2));
  if (sealP > 0) {
    const sx = x0 + total + 38, sy = 354;
    const sc = .6 + .4 * sealP;
    g.save();
    g.translate(sx + 31, sy + 31);
    g.rotate(-.035);
    g.scale(sc, sc);
    g.globalAlpha = sealP;
    g.fillStyle = '#982e23';
    g.fillRect(-31, -31, 62, 62);
    g.strokeStyle = 'rgba(238,223,192,.82)'; g.lineWidth = 1.5;
    g.strokeRect(-26, -26, 52, 52);
    g.fillStyle = 'rgba(243,231,206,.95)';
    g.font = `700 26px ${FONT_SERIF}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('六', 0, -12); g.fillText('界', 0, 14);
    g.restore();
  }
  // subtitle
  const subA = smooth((t - .2) / .24);
  g.save();
  g.globalAlpha = subA;
  trackedFill(g, '一条龙 · 六重世界', CX, 538, 11, '#d7bd8e', `500 22px ${FONT_SERIF}`);
  g.globalAlpha = subA * .58;
  trackedFill(g, 'ONE DRAGON · SIX WORLDS', CX, 570, 2.1, '#d6c5a6', `500 11px ${FONT_SANS}`);
  g.restore();
  // six world markers
  const markerY = 644;
  const mP = smooth((t - .4) / .28);
  if (mP > 0) {
    g.save();
    g.globalAlpha = mP * .68;
    const l0 = CX - 258, l1 = CX + 258;
    g.fillStyle = 'rgba(201,166,107,.82)';
    g.fillRect(l0, markerY + 30, (l1 - l0) * easeOut(clamp((t - .4) / .32)), 1);
    g.restore();
  }
  for (let i = 0; i < 6; i++) {
    const p = smooth((t - .46 - i * .035) / .16);
    if (p <= 0) continue;
    const x = CX + (i - 2.5) * 92;
    const fs = frameStyles[i];
    g.save();
    g.globalAlpha = p;
    g.translate(x, markerY + 30);
    g.scale(.86 + .14 * p, .86 + .14 * p);
    g.fillStyle = 'rgba(9,8,7,.95)';
    g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.fill();
    g.strokeStyle = fs.accent; g.lineWidth = 1.6;
    g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(201,166,107,.22)'; g.lineWidth = 1;
    g.beginPath(); g.arc(0, 0, 29, 0, TAU); g.stroke();
    g.fillStyle = fs.accent;
    g.font = `600 22px ${FONT_SERIF}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(WORLD_TAGS[i], 0, 1);
    g.restore();
  }
  // drifting dust
  const r = rnd(17);
  g.save();
  for (let i = 0; i < 38; i++) {
    const bx = r() * W, by = r() * H, sp = .4 + r() * .9;
    const x = bx + Math.sin(t * 2.1 + i) * 18;
    const y = by + Math.cos(t * 1.7 + i * 1.3) * 12 - t * 8 * sp;
    g.fillStyle = `rgba(201,166,107,${.06 + .12 * (0.5 + 0.5 * Math.sin(t * 4 + i))})`;
    g.beginPath(); g.arc(x, y, .6 + r() * 1.3, 0, TAU); g.fill();
  }
  g.restore();
}

/* =====================================================================
   Gallery — 2 rows × 3 columns of the six frames
   ===================================================================== */
const THUMB_LOCAL = [4.2, 4.8, 3.8, 3.2, 2.9, 2.35];
const GALLERY = {
  x0: 140, gapX: 30, tileW: 420, tileH: 236.25,
  contentW: 384, contentH: 216,
  rows: [184, 470]
};

function prepareGalleryBg() {
  const c = mkCanvas(W, H), g = c.getContext('2d');
  const r = rnd(707);
  g.fillStyle = '#090807'; g.fillRect(0, 0, W, H);
  let gr = g.createRadialGradient(800, 260, 80, 800, 260, 980);
  gr.addColorStop(0, 'rgba(65,49,31,.72)');
  gr.addColorStop(.45, 'rgba(34,26,18,.35)');
  gr.addColorStop(1, 'rgba(9,8,7,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  gr = g.createRadialGradient(1380, 700, 30, 1380, 700, 500);
  gr.addColorStop(0, 'rgba(94,28,20,.12)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // floor / wall break
  const floor = g.createLinearGradient(0, 752, 0, H);
  floor.addColorStop(0, 'rgba(4,4,4,0)');
  floor.addColorStop(.3, 'rgba(4,4,4,.55)');
  floor.addColorStop(1, 'rgba(2,2,2,.92)');
  g.fillStyle = floor; g.fillRect(0, 720, W, 180);
  g.fillStyle = 'rgba(201,166,107,.12)'; g.fillRect(58, 752, W - 116, 1);
  // soft wall light pillars
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const x of [320, 800, 1280]) {
    const b = g.createLinearGradient(x, 0, x, 760);
    b.addColorStop(0, 'rgba(201,166,107,.025)');
    b.addColorStop(.55, 'rgba(201,166,107,.018)');
    b.addColorStop(1, 'rgba(201,166,107,0)');
    g.fillStyle = b; g.fillRect(x - 150, 0, 300, 760);
  }
  g.restore();
  // vertical textile grain
  for (let i = 0; i < 1100; i++) {
    const x = r() * W, y = r() * H;
    g.fillStyle = i % 4 === 0 ? `rgba(239,229,209,${.015 + r() * .03})` : `rgba(0,0,0,${.03 + r() * .05})`;
    g.fillRect(x, y, .6 + r() * 1.2, 1 + r() * 8);
  }
  const vig = g.createRadialGradient(800, 430, 300, 800, 430, 1000);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,.72)');
  g.fillStyle = vig; g.fillRect(0, 0, W, H);
  FILM.galleryBg = c;
}

/* ---------- thumbnails, rendered once --------------------------------- */
function renderWorldScene(g, i, t, continuous, showLabel = true) {
  let tt = t;
  if (i === 2 && !continuous) tt = Math.floor(t * 12) / 12;
  const rig = buildRig(tt);
  const lt = t - worldStart(i);
  switch (i) {
    case 0: drawHan(g, rig, tt, lt, showLabel); break;
    case 1: drawSong(g, rig, tt, lt, showLabel); break;
    case 2: drawCut(g, rig, tt, lt, showLabel); break;
    case 3: drawMech(g, rig, tt, lt, showLabel); break;
    case 4: drawCyber(g, rig, tt, lt, showLabel); break;
    case 5: drawPixel(g, rig, tt, lt); break;
  }
}

function makeThumbs() {
  const out = [];
  for (let i = 0; i < NWORLDS; i++) {
    const c = mkCanvas(800, 450);
    const q = c.getContext('2d');
    q.imageSmoothingEnabled = true;
    q.save();
    q.scale(.5, .5);
    renderWorldScene(q, i, worldStart(i) + THUMB_LOCAL[i], false, false);
    q.restore();
    out.push(c);
  }
  FILM.thumbs = out;
}

function galleryFrame(g, x, y, w, h, i, p) {
  const fs = frameStyles[i];
  const cw = GALLERY.contentW, ch = GALLERY.contentH;
  const ix = x + (w - cw) / 2, iy = y + (h - ch) / 2;
  g.save();
  g.globalAlpha = p;
  // hanging shadow
  g.fillStyle = 'rgba(0,0,0,.5)';
  g.fillRect(x + 8, y + 10, w, h);
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(x + 15, y + 18, w, h);
  // outer frame
  g.fillStyle = fs.outer;
  g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,255,255,.06)';
  g.fillRect(x + 1, y + 1, w - 2, 1.5);
  g.fillRect(x + 1, y + 1, 1.5, h - 2);
  // inner bevel
  g.strokeStyle = fs.inner; g.lineWidth = 2.4;
  g.strokeRect(x + 6, y + 6, w - 12, h - 12);
  // mat
  g.fillStyle = fs.mat;
  g.fillRect(x + 9, y + 9, w - 18, h - 18);
  // content
  if (FILM.thumbs && FILM.thumbs[i]) {
    g.drawImage(FILM.thumbs[i], ix, iy, cw, ch);
    // glass
    const gl = g.createLinearGradient(ix, iy, ix + cw, iy + ch);
    gl.addColorStop(0, 'rgba(255,255,255,.12)');
    gl.addColorStop(.22, 'rgba(255,255,255,0)');
    gl.addColorStop(.62, 'rgba(255,255,255,.035)');
    gl.addColorStop(.75, 'rgba(255,255,255,0)');
    gl.addColorStop(.8, 'rgba(255,255,255,.04)');
    gl.addColorStop(.88, 'rgba(255,255,255,0)');
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gl; g.fillRect(ix, iy, cw, ch);
    g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2;
    g.strokeRect(ix, iy, cw, ch);
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1;
    g.strokeRect(ix + 1.2, iy + 1.2, cw - 2.4, ch - 2.4);
  } else {
    g.fillStyle = '#111'; g.fillRect(ix, iy, cw, ch);
  }
  // a tiny brass plaque with the world number at the frame's lower-left
  g.fillStyle = 'rgba(8,7,6,.78)';
  g.fillRect(x + 2, y + h - 26, 30, 24);
  g.fillStyle = fs.inner;
  g.font = `600 13px ${FONT_SERIF}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(CHAPTER_NUM[i], x + 17, y + h - 14);
  g.restore();
}

function drawGallery(g, t) {
  if (!FILM.galleryBg) prepareGalleryBg();
  g.drawImage(FILM.galleryBg, 0, 0);
  const e = t - WORLDS_END;
  const hIn = smooth(e / .28);
  // header
  g.save();
  g.globalAlpha = .55 * hIn;
  trackedFill(g, 'A N   E X H I B I T I O N   I N   S I X   F R A M E S', CX, 42, 2.2, '#d2b98c', `500 11px ${FONT_SANS}`);
  g.restore();
  g.save();
  g.globalAlpha = hIn;
    g.fillStyle = '#efe3ca';
  g.font = `600 58px ${FONT_SERIF}`;
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillText('龙行六界', CX, 104);
  g.restore();
  g.save();
  g.globalAlpha = hIn;
  const sub = g.createLinearGradient(CX - 250, 0, CX + 250, 0);
  sub.addColorStop(0, 'rgba(201,166,107,0)');
  sub.addColorStop(.25, 'rgba(201,166,107,.7)');
  sub.addColorStop(.75, 'rgba(201,166,107,.7)');
  sub.addColorStop(1, 'rgba(201,166,107,0)');
  g.fillStyle = sub; g.fillRect(CX - 250, 126, 500, 1.2);
  trackedFill(g, '一 条 龙 · 六 重 世 界 · 一 气 呵 成', CX, 152, 4.5, '#cdb58a', `500 15px ${FONT_SERIF}`);
  g.restore();
  // tiles
  for (let i = 0; i < NWORLDS; i++) {
    const p = smooth((e - .04 - i * .04) / .30);
    if (p <= 0) continue;
    const col = i % 3, row = (i / 3) | 0;
    const x = GALLERY.x0 + col * (GALLERY.tileW + GALLERY.gapX);
    const y = GALLERY.rows[row];
    // fade and a slight rise
    g.save();
    g.translate(0, (1 - p) * 18);
    galleryFrame(g, x, y, GALLERY.tileW, GALLERY.tileH, i, p);
    // label
    const label = `${CHAPTER_NUM[i]} · ${WORLD_NAMES[i]}`;
    g.globalAlpha = p;
    g.fillStyle = '#eadbc0';
    g.font = `500 19px ${FONT_SERIF}`;
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillText(label, x + GALLERY.tileW / 2, y + GALLERY.tileH + 30);
    g.fillStyle = frameStyles[i].accent;
    g.globalAlpha = p * .72;
    g.font = `500 9px ${FONT_SANS}`;
    trackedFill(g, ['HAN RELIEF', 'SONG INK', 'PAPER-CUT', 'MECHANICAL', 'CYBER NEON', '8-BIT PIXEL'][i], x + GALLERY.tileW / 2, y + GALLERY.tileH + 47, 1.8, g.fillStyle, `500 9px ${FONT_SANS}`);
    g.restore();
  }
  // final line
  const fIn = smooth((e - .7) / .4);
  if (fIn > 0) {
    g.save();
    g.globalAlpha = fIn * .5;
    trackedFill(g, '六界皆龙，龙行如一', CX, 788, 4, '#d2b98c', `400 15px ${FONT_SERIF}`);
    g.restore();
  }
}

/* =====================================================================
   Frame border at a crossing — the seam that joins the two media
   ===================================================================== */
function drawSeam(g, x, to, k, t) {
  g.save();
  if (to === 'gallery') {
    g.fillStyle = 'rgba(8,7,6,.8)'; g.fillRect(x - 8, 0, 16, H);
    g.fillStyle = '#c9a66b'; g.fillRect(x - 1.3, 0, 2.6, H);
    g.fillStyle = 'rgba(201,166,107,.35)'; g.fillRect(x - 5, 0, 1, H); g.fillRect(x + 4, 0, 1, H);
    for (let y = 76; y < H; y += 128) {
      g.save(); g.translate(x, y); g.rotate(Math.PI / 4);
      g.fillStyle = '#c9a66b'; g.fillRect(-5, -5, 10, 10);
      g.fillStyle = '#0a0908'; g.fillRect(-2.4, -2.4, 4.8, 4.8);
      g.restore();
    }
  } else if (to === 2) {
    g.fillStyle = CUT.red; g.fillRect(x - 9, 0, 18, H);
    g.fillStyle = CUT.paper;
    for (let y = 24; y < H - 14; y += 34) {
      cutLeaf(g, x, y, Math.PI / 2, 15, 5.5);
    }
    g.fillStyle = CUT.paper; g.fillRect(x - 9, 0, 1.6, H); g.fillRect(x + 7.4, 0, 1.6, H);
  } else if (to === 0) {
    g.fillStyle = 'rgba(8,6,4,.72)'; g.fillRect(x - 12, 0, 24, H);
    g.fillStyle = '#d8c8a9'; g.fillRect(x - 5.4, 0, 1.5, H); g.fillRect(x + 3.9, 0, 1.5, H);
    g.fillStyle = HAN.ink; g.fillRect(x - 1.2, 0, 2.4, H);
    // paper nicks, a little irregular
    const r = rnd(811);
    for (let y = 12; y < H; y += 46) {
      g.fillStyle = 'rgba(10,8,6,.85)';
      const w = 3 + r() * 4;
      g.fillRect(x - w / 2, y + r() * 20, w, 2 + r() * 2);
    }
  } else if (to === 1) {
    g.fillStyle = 'rgba(8,7,6,.5)'; g.fillRect(x - 13, 0, 26, H);
    g.fillStyle = '#3b2d20'; g.fillRect(x - 9, 0, 18, H);
    g.fillStyle = '#d8c8a9'; g.fillRect(x - 5, 0, 10, H);
    g.fillStyle = '#5f4a32'; g.fillRect(x - 1.4, 0, 2.8, H);
    g.fillStyle = 'rgba(201,166,107,.85)';
    for (let y = 30; y < H; y += 60) g.fillRect(x - 9, y, 18, 1.4);
  } else if (to === 3) {
    g.fillStyle = 'rgba(4,6,8,.75)'; g.fillRect(x - 14, 0, 28, H);
    g.fillStyle = '#10191e'; g.fillRect(x - 10, 0, 20, H);
    g.fillStyle = MECH.brassDark; g.fillRect(x - 10, 0, 2.4, H); g.fillRect(x + 7.6, 0, 2.4, H);
    g.fillStyle = MECH.steelLight; g.fillRect(x - 1.2, 0, 2.4, H);
    for (let y = 28; y < H; y += 52) {
      g.fillStyle = MECH.steelDark; g.beginPath(); g.arc(x, y, 3.6, 0, TAU); g.fill();
      g.fillStyle = MECH.brass; g.beginPath(); g.arc(x - 1, y - 1, 1.5, 0, TAU); g.fill();
    }
  } else if (to === 4) {
    g.fillStyle = 'rgba(4,2,10,.78)'; g.fillRect(x - 11, 0, 22, H);
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = 'rgba(34,243,255,.9)'; g.lineWidth = 2;
    g.shadowColor = 'rgba(34,243,255,.8)'; g.shadowBlur = 10;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
    g.restore();
    g.fillStyle = 'rgba(255,47,179,.9)'; g.fillRect(x - 8.5, 0, 1.5, H); g.fillRect(x + 7, 0, 1.5, H);
    g.fillStyle = 'rgba(255,47,179,.14)'; g.fillRect(x - 19, 0, 9, H); g.fillRect(x + 10, 0, 9, H);
  } else if (to === 5) {
    // pixel frame: hard columns on the 5px grid
    g.fillStyle = PIXCOL.ink; g.fillRect(x - 10, 0, 20, H);
    const cols = [PIXCOL.blue, PIXCOL.ink, PIXCOL.white, PIXCOL.ink, PIXCOL.blue, PIXCOL.ink, PIXCOL.gold, PIXCOL.ink];
    for (let y = 0; y < H; y += 5) {
      const row = Math.floor(y / 5);
      for (let c = 0; c < 4; c++) {
        const col = (c + (row % 2) + Math.floor(row / 4)) % cols.length;
        g.fillStyle = cols[col];
        g.fillRect(x - 10 + c * 5, y, 5, 5);
        g.fillRect(x + (3 - c) * 5, y, 5, 5);
      }
    }
    g.fillStyle = PIXCOL.white; g.fillRect(x - 1, 0, 2, H);
  } else if (to === 6) {
    g.fillStyle = 'rgba(8,7,6,.8)'; g.fillRect(x - 8, 0, 16, H);
    g.fillStyle = '#c9a66b'; g.fillRect(x - 1.2, 0, 2.4, H);
  } else {
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - 1.5, 0, 3, H);
  }
  g.restore();
}

/* ---------- painting a scene ------------------------------------------ */
function drawAny(g, id, t, continuous) {
  if (id === 'title') drawTitle(g, t);
  else if (id === 'gallery') drawGallery(g, t);
  else renderWorldScene(g, id, t, continuous);
}

function paint(g, t) {
  g.setTransform(FILM.Q, 0, 0, FILM.Q, 0, 0);
  g.imageSmoothingEnabled = true;
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const tr = transitionAt(t);
  if (tr) {
    g.save();
    g.beginPath(); g.rect(0, 0, tr.x, H); g.clip();
    drawAny(g, tr.from, t, true);
    g.restore();
    g.save();
    g.beginPath(); g.rect(tr.x, 0, W - tr.x, H); g.clip();
    drawAny(g, tr.to, t, true);
    g.restore();
    drawSeam(g, tr.x, tr.to, tr.k, t);
  } else if (t < TITLE_LEN) {
    drawTitle(g, t);
  } else if (t >= WORLDS_END + CUT_LEN) {
    drawGallery(g, t);
  } else {
    renderWorldScene(g, worldAt(t), t, false);
  }
}

/* =====================================================================
   Clock, player, scrubber, audio toggle
   ===================================================================== */
const S = {
  t: 0, playing: true, sound: false, scrubbing: false,
  wasPlaying: false, dirty: true, fixed: false, capture: false,
  endedShown: false, autoPaused: false, lastText: '', lastClock: ''
};

function chapterAt(t) {
  const tr = transitionAt(t);
  if (tr) {
    if (tr.k < .5) {
      if (tr.from === 'title') return TITLE_TEXT;
      if (tr.from === 'gallery') return GALLERY_TEXT;
      return CHAPTER_FULL[tr.from];
    }
    if (tr.to === 'gallery') return GALLERY_TEXT;
    if (tr.to === 'title') return TITLE_TEXT;
    return CHAPTER_FULL[tr.to];
  }
  if (t >= WORLDS_END + CUT_LEN) return GALLERY_TEXT;
  if (t < TITLE_LEN) return TITLE_TEXT;
  return CHAPTER_FULL[worldAt(t)];
}

function updateSoundButton() {
  const b = FILM.els.sound;
  if (!b) return;
  b.classList.toggle('on', S.sound);
  const label = S.sound ? '关闭声音' : '开启声音';
  b.setAttribute('aria-label', label);
  b.title = S.sound ? '关闭合成配乐' : '开启合成配乐';
}

function toast(text, ms = 1800) {
  const el = FILM.els.toast;
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => el.classList.remove('show'), ms);
}

function updateUI() {
  const e = FILM.els;
  if (!e.hud) return;
  e.iconPlay.style.display = S.playing ? 'none' : 'block';
  e.iconPause.style.display = S.playing ? 'block' : 'none';
  e.playBtn.setAttribute('aria-label', S.playing ? '暂停' : '播放');
  e.playBtn.title = S.playing ? '暂停' : (S.t >= DURATION ? '重播' : '播放');
  const v = Math.round(S.t * 100) / 100;
  if (Math.abs(parseFloat(e.seek.value) - v) > .001) e.seek.value = v;
  e.seek.setAttribute('aria-valuetext', fmtTime(S.t));
  e.fill.style.width = (S.t / DURATION * 100).toFixed(2) + '%';
  const ch = chapterAt(S.t);
  if (ch !== S.lastText) { e.chapter.textContent = ch; S.lastText = ch; }
  const clock = `${fmtTime(S.t)} / ${fmtTime(DURATION)}`;
  if (clock !== S.lastClock) { e.clock.textContent = clock; S.lastClock = clock; }
  const showReplay = S.t >= DURATION - .001;
  e.replayBtn.classList.toggle('show', showReplay);
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const q = S.capture ? 1 : Math.min(2, Math.max(1, dpr));
  FILM.Q = q;
  FILM.canvas.width = Math.round(W * q);
  FILM.canvas.height = Math.round(H * q);
  S.dirty = true;
}

function seekTo(t) {
  S.t = clamp(t, 0, DURATION);
  S.dirty = true;
  if (S.t >= DURATION - .0001) {
    S.t = DURATION;
    S.playing = false;
    audioPause();
  }
  if (AUD.ready) audioSync(S.t);
  updateUI();
}

function play() {
  if (S.t >= DURATION - .0001) seekTo(0);
  S.playing = true;
  S.dirty = true;
  if (S.sound) audioResume();
  updateUI();
}

function pause() {
  S.playing = false;
  S.dirty = true;
  audioPause();
  updateUI();
}

function togglePlay() {
  if (S.playing) pause(); else play();
}

function beginScrub() {
  if (S.scrubbing) return;
  S.scrubbing = true;
  S.wasPlaying = S.playing;
  if (S.playing) pause();
}

function endScrub() {
  if (!S.scrubbing) return;
  S.scrubbing = false;
  if (S.wasPlaying && S.t < DURATION - .001) play();
  S.wasPlaying = false;
}

async function toggleSound() {
  if (!S.sound) {
    S.sound = true;
    const ok = await setSound(true);
    if (!ok) {
      S.sound = false;
      toast('这个浏览器没有可用的 Web Audio');
      updateSoundButton();
      return;
    }
    toast('合成配乐已开启 · 木鱼与钟随过框响起', 2200);
  } else {
    S.sound = false;
    await setSound(false);
    toast('已静音');
  }
  updateSoundButton();
}

function installControls() {
  const e = FILM.els;
  e.playBtn.addEventListener('click', togglePlay);
  e.replayBtn.addEventListener('click', () => { seekTo(0); play(); });
  e.soundBtn.addEventListener('click', toggleSound);
  e.seek.addEventListener('pointerdown', beginScrub);
  window.addEventListener('pointerup', endScrub);
  window.addEventListener('pointercancel', endScrub);
  e.seek.addEventListener('input', () => {
    seekTo(parseFloat(e.seek.value));
  });
  // ticks
  const tb = e.ticks;
  tb.innerHTML = '';
  for (const b of BOUNDS) {
    const i = document.createElement('i');
    i.className = b === 1 || b === WORLDS_END ? 'edge' : '';
    i.style.left = (b / DURATION * 100) + '%';
    tb.appendChild(i);
  }
  document.addEventListener('keydown', (ev) => {
    const t = ev.target;
    const tag = t && t.tagName;
    if (ev.code === 'Space') {
      if (tag === 'BUTTON') return;
      ev.preventDefault(); togglePlay();
      fadeHint();
      return;
    }
    if (tag === 'INPUT') return;
    if (ev.code === 'ArrowLeft') { ev.preventDefault(); seekTo(S.t - 2); fadeHint(); }
    else if (ev.code === 'ArrowRight') { ev.preventDefault(); seekTo(S.t + 2); fadeHint(); }
    else if (ev.code === 'Home') { ev.preventDefault(); seekTo(0); fadeHint(); }
    else if (ev.code === 'End') { ev.preventDefault(); seekTo(DURATION); fadeHint(); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (S.playing) {
        S.autoPaused = true;
        S.playing = false;
        audioPause();
        updateUI();
      }
    } else if (S.autoPaused) {
      S.autoPaused = false;
      S.playing = true;
      S.dirty = true;
      if (S.sound) audioResume();
      updateUI();
    }
  });
  window.addEventListener('resize', () => { resizeCanvas(); });
  let hintHidden = false;
  window.__hideHint = () => { fadeHint(); };
}

let hintTimer = null;
function fadeHint() {
  if (!FILM.els.hint) return;
  FILM.els.hint.style.opacity = '0';
}

/* ---------- startup ---------------------------------------------------- */
function prepareEverything() {
  prepareHan();
  prepareSong();
  prepareCut();
  prepareMech();
  prepareCyber();
  preparePixel();
  prepareTitle();
  prepareGalleryBg();
  makeThumbs();
}

function initFilm() {
  const params = new URLSearchParams(location.search);
  S.capture = params.has('capture');
  if (S.capture) document.body.classList.add('capture');
  const fixedParam = params.get('t');
  if (fixedParam !== null) {
    const fixed = parseFloat(fixedParam);
    if (Number.isFinite(fixed)) {
      S.t = clamp(fixed, 0, DURATION);
      S.fixed = true;
      S.playing = false;
    }
  }
  FILM.canvas = document.getElementById('film');
  FILM.ctx = FILM.canvas.getContext('2d', { alpha: false });
  const ids = {
    hud: 'hud', playBtn: 'playBtn', soundBtn: 'soundBtn', seek: 'seek',
    fill: 'fill', chapter: 'chapter', clock: 'clock', ticks: 'ticks',
    hint: 'hint', toast: 'toast', replayBtn: 'replayBtn',
    iconPlay: 'iconPlay', iconPause: 'iconPause'
  };
  for (const k in ids) FILM.els[k] = document.getElementById(ids[k]);
  FILM.els.iconPlay.style.display = 'none';
  FILM.els.iconPause.style.display = 'block';
  resizeCanvas();
  prepareEverything();
  installControls();
  updateSoundButton();
  if (S.fixed) {
    S.playing = false;
    S.dirty = true;
  } else {
    S.playing = true;
  }
  paint(FILM.ctx, S.t);
  updateUI();
  window.__ready = true;
  let last = 0;
  function frame(now) {
    if (!last) last = now;
    let dt = (now - last) / 1000;
    last = now;
    if (dt > .3) dt = .016;
    else dt = Math.min(dt, .1);
    if (S.playing && !S.scrubbing) {
      S.t += dt;
      if (S.t >= DURATION) {
        S.t = DURATION;
        S.playing = false;
        S.dirty = true;
        audioPause();
      }
      S.dirty = true;
    }
    if (S.dirty) {
      paint(FILM.ctx, S.t);
      updateUI();
      S.dirty = false;
    }
    if (S.playing && S.sound) audSchedule();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (!S.fixed) {
    hintTimer = setTimeout(fadeHint, 6500);
  }
}

initFilm();

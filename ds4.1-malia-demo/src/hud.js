/* =====================================================================
   HUD — hand-drawn 5x7 pixel font on a 2D canvas
   ===================================================================== */
let hudW = 1;
let hudH = 1;

const FONT = {
  ' ': [0, 0, 0, 0, 0, 0, 0],
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14],
  D: [28, 18, 17, 17, 17, 18, 28], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [31, 4, 4, 4, 4, 4, 31],
  J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 25, 21, 19, 17, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 27, 17], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31],
  3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14],
  6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 2, 12],
  ':': [0, 12, 12, 0, 12, 12, 0], '-': [0, 0, 0, 31, 0, 0, 0], 'x': [0, 0, 17, 10, 4, 10, 17],
  '.': [0, 0, 0, 0, 0, 12, 12], '!': [4, 4, 4, 4, 4, 0, 4], '/': [1, 2, 2, 4, 8, 8, 16],
  '?': [14, 17, 1, 2, 4, 0, 4], '+': [0, 4, 4, 31, 4, 4, 0], "'": [4, 4, 0, 0, 0, 0, 0],
  '*': [0, 17, 10, 4, 10, 17, 0],
};
const HEART = [0b0110110, 0b1111111, 0b1111111, 0b0111110, 0b0011100, 0b0001000];
const COIN_ICON = [0b00111100, 0b01111110, 0b11111111, 0b11100111, 0b11100111, 0b11100111, 0b01111110, 0b00111100];

function glyph(rows, x, y, px) {
  for (let r = 0; r < rows.length; r++) {
    const bits = rows[r];
    for (let c = 0; c < 5; c++) {
      if (bits & (1 << (4 - c))) hudCtx.fillRect(x + c * px, y + r * px, px, px);
    }
  }
}

function textWidth(str, px) {
  return String(str).length * 6 * px - px;
}

function pxText(str, x, y, px, color, shadow = true, align = 'left') {
  str = String(str).toUpperCase();
  const w = textWidth(str, px);
  let ox = x;
  if (align === 'center') ox = Math.round(x - w / 2);
  if (align === 'right') ox = Math.round(x - w);
  const off = Math.max(1, Math.round(px * 0.55));
  if (shadow) {
    hudCtx.fillStyle = 'rgba(8,6,12,.66)';
    let cx = ox;
    for (const ch of str) {
      glyph(FONT[ch] || FONT['?'], cx + off, y + off, px);
      cx += 6 * px;
    }
  }
  hudCtx.fillStyle = color;
  let cx = ox;
  for (const ch of str) {
    glyph(FONT[ch] || FONT['?'], cx, y, px);
    cx += 6 * px;
  }
  return w;
}

function drawCoinIcon(x, y, px, color) {
  for (let r = 0; r < COIN_ICON.length; r++) {
    const bits = COIN_ICON[r];
    for (let c = 0; c < 8; c++) {
      if (bits & (1 << (7 - c))) {
        hudCtx.fillStyle = r < 2 && c < 3 ? '#fff3b0' : color;
        hudCtx.fillRect(x + c * px, y + r * px, px, px);
      }
    }
  }
}

function drawHeart(x, y, px, color) {
  hudCtx.fillStyle = color;
  for (let r = 0; r < HEART.length; r++) {
    const bits = HEART[r];
    for (let c = 0; c < 7; c++) {
      if (bits & (1 << (6 - c))) hudCtx.fillRect(x + c * px, y + r * px, px, px);
    }
  }
}

function resizeHud() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  hudW = Math.floor(window.innerWidth * dpr);
  hudH = Math.floor(window.innerHeight * dpr);
  hudCanvas.width = hudW;
  hudCanvas.height = hudH;
  hudCanvas.style.width = window.innerWidth + 'px';
  hudCanvas.style.height = window.innerHeight + 'px';
}

function drawHud() {
  const ctx = hudCtx;
  ctx.clearRect(0, 0, hudW, hudH);
  if (game.state === 'title') return;

  const u = Math.max(2, Math.round(hudH / 360));
  const valuePx = u * 2;
  const margin = 10 * u;
  const top = 5 * u;

  // soft top band
  const grad = ctx.createLinearGradient(0, 0, 0, 34 * u);
  grad.addColorStop(0, 'rgba(8,12,22,.42)');
  grad.addColorStop(1, 'rgba(8,12,22,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, hudW, 34 * u);

  const cream = '#fff6e2';
  const gold = '#ffd23f';

  pxText('SCORE', margin, top, u, '#bfc8dd');
  pxText(String(Math.max(0, game.score)).padStart(6, '0'), margin, top + 10 * u, valuePx, cream);

  const coinX = Math.round(hudW * 0.245);
  pxText('COINS', coinX, top, u, '#bfc8dd');
  drawCoinIcon(coinX, top + 11 * u, u, gold);
  pxText('x' + String(game.coinCount % 100).padStart(2, '0'), coinX + 10 * u, top + 10 * u, valuePx, gold);

  const worldX = Math.round(hudW * 0.44);
  pxText('WORLD', worldX, top, u, '#bfc8dd');
  pxText('1-1', worldX, top + 10 * u, valuePx, cream);

  const timeX = Math.round(hudW * 0.60);
  pxText('TIME', timeX, top, u, '#bfc8dd');
  const low = game.time <= 60;
  const blink = low && Math.floor(game.elapsed * 4) % 2 === 0;
  pxText(String(Math.ceil(game.time)).padStart(3, '0'), timeX, top + 10 * u, valuePx, low ? (blink ? '#fff' : '#ff5a48') : cream);

  const livesX = hudW - margin;
  pxText('LIVES', livesX, top, u, '#bfc8dd', true, 'right');
  const heartPx = Math.round(u * 1.35);
  for (let i = 0; i < 3; i++) {
    const hx = livesX - (3 - i) * (7 * heartPx + 2 * u) + 2 * u;
    drawHeart(hx, top + 10 * u + u, heartPx, i < game.lives ? '#ff5a48' : 'rgba(255,255,255,.16)');
  }

  if (player.combo > 1 && player.comboT > 0) {
    pxText('COMBO x' + player.combo, hudW / 2, hudH - 22 * u, u * 1.6, gold, true, 'center');
  }

  if (game.state === 'playing' && game.playTime < 6) {
    const a = clamp((6 - game.playTime) / 2, 0, 1);
    ctx.globalAlpha = a;
    pxText('SPACE TO JUMP', hudW / 2, hudH - 20 * u, u, 'rgba(255,246,226,.9)', true, 'center');
    ctx.globalAlpha = 1;
  }
}

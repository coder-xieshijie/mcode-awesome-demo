import * as THREE from 'three';
import { rng, cv, ctexture, noiseFill, rr, font } from './tex-core.js';

export function makeBrick(base = [128, 62, 46], mortar = '#4b403a', seed = 201) {
  const c = cv(512, 512), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = mortar; x.fillRect(0, 0, 512, 512);
  const rows = 16, cols = 6, bh = 512 / rows, bw = 512 / cols;
  for (let j = 0; j < rows; j++) for (let i = -1; i < cols + 1; i++) {
    const off = (j % 2) * bw * .5, bx = i * bw + off + 2, by = j * bh + 2;
    const d = (r() - .5) * 34;
    x.fillStyle = 'rgb(' + Math.round(base[0] + d) + ',' + Math.round(base[1] + d * .72) + ',' + Math.round(base[2] + d * .6) + ')';
    x.fillRect(bx, by, bw - 4, bh - 4);
    if (r() > .55) { x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(bx + r() * 18, by + 2, 22 + r() * 30, bh - 8); }
  }
  noiseFill(x, 512, 512, 30, seed + 7);
  for (let i = 0; i < 18; i++) { const px = r() * 512; const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(10,10,14,.22)'); g.addColorStop(1, 'rgba(10,10,14,0)'); x.fillStyle = g; x.fillRect(px, 0, 4 + r() * 18, 140 + r() * 360); }
  return ctexture(c, { repeat: true });
}

export function makeStucco(base = [196, 186, 168], seed = 301) {
  const c = cv(512, 512), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = 'rgb(' + base.join(',') + ')'; x.fillRect(0, 0, 512, 512);
  noiseFill(x, 512, 512, 28, seed);
  for (let i = 0; i < 26; i++) { const px = r() * 512; const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(20,20,26,.16)'); g.addColorStop(.7, 'rgba(20,20,26,0)'); x.fillStyle = g; x.fillRect(px, 0, 3 + r() * 14, 120 + r() * 340); }
  for (let i = 0; i < 12; i++) { x.strokeStyle = 'rgba(30,30,35,.16)'; x.lineWidth = 1.5; x.beginPath(); let px = r() * 512, py = r() * 512; x.moveTo(px, py); for (let k = 0; k < 8; k++) { px += (r() - .5) * 40; py += 18 + r() * 24; x.lineTo(px, py); } x.stroke(); }
  return ctexture(c, { repeat: true });
}

export function makeWindowTexture(kind, seed = 1) {
  const W = 192, H = 256, c = cv(W, H), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = '#07090d'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#1d2229'; x.fillRect(0, 0, W, 18); x.fillRect(0, H - 16, W, 16); x.fillRect(0, 0, 14, H); x.fillRect(W - 14, 0, 14, H);
  if (kind === 'warm') {
    const g = x.createLinearGradient(0, 20, 0, H - 18); g.addColorStop(0, '#ffd08a'); g.addColorStop(.5, '#e08b3c'); g.addColorStop(1, '#7a421f');
    x.fillStyle = g; x.fillRect(14, 18, W - 28, H - 34);
    x.fillStyle = 'rgba(64,28,18,.55)'; x.beginPath(); x.moveTo(14, 18); x.lineTo(78, 18); x.quadraticCurveTo(48, 130, 24, H - 16); x.lineTo(14, H - 16); x.fill();
    x.beginPath(); x.moveTo(W - 14, 18); x.lineTo(W - 82, 18); x.quadraticCurveTo(W - 48, 130, W - 26, H - 16); x.lineTo(W - 14, H - 16); x.fill();
    x.fillStyle = 'rgba(255,238,200,.6)'; x.beginPath(); x.arc(W * .54, 122, 22, 0, 7); x.fill();
    x.fillStyle = 'rgba(30,16,10,.76)'; x.fillRect(88, 160, 16, 78); x.beginPath(); x.arc(96, 146, 15, 0, 7); x.fill(); x.beginPath(); x.ellipse(104, 214, 38, 22, 0, 0, 7); x.fill();
  } else if (kind === 'blinds') {
    const g = x.createLinearGradient(0, 20, 0, H - 18); g.addColorStop(0, '#ffe0a8'); g.addColorStop(1, '#b66c30');
    x.fillStyle = g; x.fillRect(14, 18, W - 28, H - 34);
    for (let y = 22; y < 150; y += 10) { x.fillStyle = 'rgba(60,34,20,.36)'; x.fillRect(14, y, W - 28, 4); }
    x.fillStyle = 'rgba(36,20,12,.6)'; x.fillRect(18, 164, 62, 74); x.fillStyle = 'rgba(255,220,160,.25)'; x.fillRect(24, 170, 50, 62);
    x.fillStyle = 'rgba(255,245,215,.85)'; x.beginPath(); x.arc(130, 188, 14, 0, 7); x.fill(); x.fillStyle = 'rgba(255,225,150,.3)'; x.beginPath(); x.arc(130, 188, 48, 0, 7); x.fill();
  } else if (kind === 'cool') {
    const g = x.createLinearGradient(0, 20, 0, H - 18); g.addColorStop(0, '#9fe8ff'); g.addColorStop(.55, '#3d7fa8'); g.addColorStop(1, '#172a44');
    x.fillStyle = g; x.fillRect(14, 18, W - 28, H - 34);
    x.fillStyle = 'rgba(255,255,255,.78)'; x.fillRect(28, 140, 56, 36); x.fillStyle = 'rgba(190,120,255,.5)'; x.fillRect(96, 62, 52, 20);
    x.fillStyle = 'rgba(7,12,22,.6)'; x.fillRect(14, 188, W - 28, 52);
  } else if (kind === 'dark') {
    const g = x.createLinearGradient(0, 20, W, H - 18); g.addColorStop(0, '#152333'); g.addColorStop(.5, '#0a111b'); g.addColorStop(1, '#1d2f42');
    x.fillStyle = g; x.fillRect(14, 18, W - 28, H - 34);
    x.fillStyle = 'rgba(120,170,220,.1)'; x.beginPath(); x.moveTo(24, 22); x.lineTo(110, 22); x.lineTo(58, H - 20); x.lineTo(16, H - 20); x.fill();
    x.fillStyle = 'rgba(255,190,110,.35)'; x.beginPath(); x.arc(140, 78, 10, 0, 7); x.fill();
  } else if (kind === 'tv') {
    const g = x.createLinearGradient(0, 20, 0, H - 18); g.addColorStop(0, '#414b8f'); g.addColorStop(.6, '#282e63'); g.addColorStop(1, '#171c3e');
    x.fillStyle = g; x.fillRect(14, 18, W - 28, H - 34);
    const rg = x.createRadialGradient(108, 150, 2, 108, 150, 84); rg.addColorStop(0, 'rgba(140,220,255,.85)'); rg.addColorStop(.5, 'rgba(90,110,255,.3)'); rg.addColorStop(1, 'rgba(90,110,255,0)');
    x.fillStyle = rg; x.fillRect(14, 60, W - 28, H - 80);
    x.fillStyle = 'rgba(8,10,22,.8)'; x.beginPath(); x.arc(116, 178, 16, 0, 7); x.fill(); x.fillRect(98, 192, 38, 48);
  }
  x.fillStyle = '#0a0d12'; x.fillRect(W / 2 - 3, 14, 6, H - 28); x.fillRect(10, 104, W - 20, 5);
  const rg = x.createLinearGradient(0, 0, W, H); rg.addColorStop(0, 'rgba(255,255,255,.13)'); rg.addColorStop(.35, 'rgba(255,255,255,0)');
  x.fillStyle = rg; x.fillRect(14, 18, W - 28, H - 34);
  x.fillStyle = 'rgba(190,180,160,.32)'; x.fillRect(0, H - 7, W, 3);
  return ctexture(c, { repeat: false });
}

export function makeNeonSign({ text, sub = '', color = '#ffb45e', bg = '#0a0c12', border = color, font = 'sans', weight = 700, w = 512, h = 160, glow = 22, size = 72 }) {
  const c = cv(w, h), x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.28)');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (border) { x.strokeStyle = border; x.lineWidth = 5; x.shadowColor = border; x.shadowBlur = glow * .6; rr(x, 6, 6, w - 12, h - 12, 14); x.stroke(); x.shadowBlur = 0; }
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = color; x.shadowBlur = glow; x.fillStyle = color;
  x.font = font === 'serif' ? '700 ' + size + 'px "Didot", "Bodoni 72", Georgia, serif' : font === 'mono' ? '700 ' + size + 'px "SF Mono", Menlo, monospace' : font === 'wide' ? '600 ' + size + 'px "Avenir Next Condensed", "Avenir Next", "Helvetica Neue", sans-serif' : weight + ' ' + size + 'px "Avenir Next", "Futura", "Helvetica Neue", sans-serif';
  const ty = sub ? h * .44 : h * .52;
  x.fillText(text, w / 2, ty); x.fillText(text, w / 2, ty);
  x.shadowBlur = 0;
  if (sub) {
    x.shadowColor = color; x.shadowBlur = 8; x.fillStyle = color; x.globalAlpha = .88;
    x.font = '600 ' + Math.round(h * .115) + 'px "Avenir Next", "Helvetica Neue", sans-serif';
    if ('letterSpacing' in x) x.letterSpacing = '3px';
    x.fillText(sub, w / 2, h * .79); x.globalAlpha = 1; x.shadowBlur = 0;
  }
  return ctexture(c, { repeat: false });
}

export function makeShopInterior(theme = 0, seed = 1) {
  const W = 512, H = 256, c = cv(W, H), x = c.getContext('2d'), r = rng(seed);
  const themes = [
    { top: '#4a1f12', bot: '#1a0d09', glow: '#ffb15e', accent: '#ff6b3d', name: 'ramen' },
    { top: '#2c2016', bot: '#120d0a', glow: '#ffcf8a', accent: '#ff8a4a', name: 'cafe' },
    { top: '#102a2c', bot: '#071214', glow: '#7af0e0', accent: '#ffd27a', name: 'books' },
    { top: '#1c1638', bot: '#080712', glow: '#c79cff', accent: '#ff7ac8', name: 'records' },
    { top: '#0d2a1f', bot: '#06120e', glow: '#8fffd0', accent: '#ffffff', name: 'pharmacy' },
    { top: '#3a2410', bot: '#160d07', glow: '#ffd596', accent: '#ffae52', name: 'bakery' },
    { top: '#2e121c', bot: '#10070b', glow: '#ff7a9e', accent: '#ffd070', name: 'bar' },
  ];
  const t = themes[theme % themes.length];
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, t.top); g.addColorStop(1, t.bot); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(20, 34 + i * 44, W - 40, 4); }
  for (let i = 0; i < 46; i++) {
    const sx = 28 + r() * (W - 76), sy = 12 + Math.floor(r() * 3) * 44;
    x.fillStyle = [t.accent, t.glow, '#e8d6be', '#ffffff'][Math.floor(r() * 4)]; x.globalAlpha = .55 + r() * .4;
    x.fillRect(sx, sy, 6 + r() * 14, 14 + r() * 20);
  }
  x.globalAlpha = 1;
  for (let i = 0; i < 5; i++) {
    const lx = 52 + i * 98 + (r() - .5) * 18, ly = 44 + r() * 12;
    x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(lx, 0); x.lineTo(lx, ly); x.stroke();
    const lg = x.createRadialGradient(lx, ly, 1, lx, ly, 46); lg.addColorStop(0, t.glow); lg.addColorStop(.25, t.glow + 'aa'); lg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = lg; x.beginPath(); x.arc(lx, ly, 46, 0, 7); x.fill();
    x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(lx, ly, 5, 0, 7); x.fill();
  }
  x.fillStyle = 'rgba(12,8,6,.8)'; x.fillRect(0, H - 62, W, 62);
  x.fillStyle = t.accent; x.globalAlpha = .7; x.fillRect(0, H - 64, W, 4); x.globalAlpha = 1;
  const n = t.name === 'ramen' || t.name === 'cafe' || t.name === 'bar' ? 3 : 1;
  for (let i = 0; i < n; i++) {
    const px = 80 + i * 150 + r() * 40, py = H - 58;
    x.fillStyle = 'rgba(6,5,8,.88)'; x.beginPath(); x.arc(px, py - 22, 15, 0, 7); x.fill(); x.beginPath(); x.ellipse(px, py + 8, 25, 34, 0, 0, 7); x.fill();
  }
  if (t.name === 'cafe' || t.name === 'bakery') {
    x.fillStyle = 'rgba(255,220,170,.22)'; x.fillRect(W * .56, H - 94, 150, 58); x.strokeStyle = 'rgba(255,225,180,.5)'; x.lineWidth = 2; x.strokeRect(W * .56, H - 94, 150, 58);
    for (let i = 0; i < 8; i++) { x.fillStyle = ['#e9b13e', '#c97a32', '#f4d38d', '#8f4a22'][i % 4]; x.beginPath(); x.ellipse(W * .56 + 20 + i * 16, H - 58 - (i % 2) * 16, 9, 6, 0, 0, 7); x.fill(); }
  }
  if (t.name === 'books') {
    for (let i = 0; i < 36; i++) { x.fillStyle = ['#e4c07a', '#c96a4a', '#6fb8b0', '#ddd4c2', '#8a6bb0'][Math.floor(r() * 5)]; x.fillRect(26 + (i % 18) * 25, 110 + Math.floor(i / 18) * 54, 16 + r() * 4, 38); }
  }
  if (t.name === 'pharmacy') {
    x.fillStyle = 'rgba(210,255,235,.85)'; x.fillRect(W * .4, 24, 84, 84); x.fillStyle = '#0c8a62'; x.fillRect(W * .4 + 34, 36, 16, 60); x.fillRect(W * .4 + 12, 58, 60, 16);
  }
  if (t.name === 'records') {
    for (let i = 0; i < 5; i++) { const cx = 70 + i * 88, cy = 124; x.fillStyle = 'rgba(10,8,18,.8)'; x.beginPath(); x.arc(cx, cy, 29, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 2; for (let k = 1; k < 5; k++) { x.beginPath(); x.arc(cx, cy, k * 6, 0, 7); x.stroke(); } x.fillStyle = ['#ff7ac8', '#ffd166', '#7ad9ff', '#c79cff', '#8fffd0'][i]; x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fill(); }
  }
  const rg = x.createLinearGradient(0, 0, W, H); rg.addColorStop(0, 'rgba(255,255,255,.14)'); rg.addColorStop(.4, 'rgba(255,255,255,0)'); rg.addColorStop(.7, 'rgba(255,255,255,.05)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = rg; x.fillRect(0, 0, W, H);
  const vg = x.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 310); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  return ctexture(c, { repeat: false });
}

export function makePoster(kind = 0) {
  const W = 320, H = 440, c = cv(W, H), x = c.getContext('2d'), r = rng(400 + kind);
  if (kind === 0) {
    x.fillStyle = '#f4e7d0'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#e24b2d'; x.beginPath(); x.arc(160, 160, 104, 0, 7); x.fill();
    x.fillStyle = '#1b2f5e'; x.beginPath(); x.arc(206, 196, 88, 0, 7); x.fill();
    x.fillStyle = '#f4e7d0'; x.beginPath(); x.arc(206, 196, 60, 0, 7); x.fill();
    x.fillStyle = '#e24b2d'; x.beginPath(); x.arc(230, 214, 44, 0, 7); x.fill();
    x.fillStyle = '#18202c'; x.font = font(50, 800, '"Avenir Next Condensed", "Avenir Next", sans-serif'); x.fillText('CITY', 24, 330); x.fillText('AFTER DARK', 24, 378);
    x.fillStyle = '#e24b2d'; x.font = font(17, 700); x.fillText('LATE NIGHT EDITION  ·  VOL. 07', 25, 406);
  } else if (kind === 1) {
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0b1c3a'); g.addColorStop(1, '#180b2e'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { x.strokeStyle = 'rgba(120,200,255,' + (.25 + i * .06) + ')'; x.lineWidth = 3; x.beginPath(); x.moveTo(40 + i * 22, 0); x.lineTo(90 + i * 22, 270); x.stroke(); }
    x.fillStyle = '#ffb55e'; x.beginPath(); x.arc(160, 150, 52, 0, 7); x.fill();
    x.fillStyle = '#f7f1e5'; x.font = font(78, 800, '"Avenir Next Condensed", "Avenir Next", sans-serif'); x.fillText('LINE 07', 28, 332);
    x.fillStyle = '#8ad8ff'; x.font = font(19, 700); x.fillText('THE NIGHT NEVER STOPS', 30, 366); x.fillText('EVERY 4 MIN · CENTRAL STATION', 30, 394);
  } else if (kind === 2) {
    x.fillStyle = '#0b0f18'; x.fillRect(0, 0, W, H);
    const g = x.createRadialGradient(160, 160, 10, 160, 160, 170); g.addColorStop(0, '#ff5fa2'); g.addColorStop(.55, '#6c2bd9'); g.addColorStop(1, 'rgba(11,15,24,0)'); x.fillStyle = g; x.beginPath(); x.arc(160, 160, 168, 0, 7); x.fill();
    x.fillStyle = '#ffe6a8'; x.font = font(62, 800, 'serif'); x.fillText('MIDNIGHT', 30, 310);
    x.fillStyle = '#c8e7ff'; x.font = font(22, 600); x.fillText('JAZZ ON THE PLATFORM', 32, 346); x.fillText('EVERY FRIDAY · 23:30', 32, 376);
    x.strokeStyle = '#ffe6a8'; x.lineWidth = 3; x.strokeRect(18, 18, W - 36, H - 36);
  } else if (kind === 3) {
    x.fillStyle = '#f2c84b'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#14241f'; x.fillRect(0, 0, W, 150);
    x.fillStyle = '#f2c84b'; x.font = font(42, 800, '"Avenir Next Condensed", "Avenir Next", sans-serif'); x.fillText('NIGHT', 24, 70); x.fillText('MARKET', 24, 118);
    x.fillStyle = '#1e4c40'; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(54 + i * 56, 256, 26, 70, .2 * (i - 2), 0, 7); x.fill(); }
    x.fillStyle = '#14241f'; x.font = font(24, 800); x.fillText('FRIDAYS · 18:00 – 01:00', 24, 390); x.fillStyle = '#b33a24'; x.fillRect(24, 404, 170, 8);
  } else {
    x.fillStyle = '#d7e6e2'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#173a4a'; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, 200); x.quadraticCurveTo(160, 320, 0, 190); x.fill();
    x.fillStyle = '#e96a3c'; x.beginPath(); x.arc(230, 110, 54, 0, 7); x.fill();
    x.fillStyle = '#173a4a'; x.font = font(46, 800, '"Avenir Next Condensed", "Avenir Next", sans-serif'); x.fillText('SWIM', 24, 292); x.fillText('THE CITY', 24, 340);
    x.fillStyle = '#173a4a'; x.font = font(17, 700); x.fillText('PUBLIC POOLS OPEN LATE · 2026', 25, 382);
  }
  x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6);
  for (let i = 0; i < 1400; i++) { x.fillStyle = r() > .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; x.fillRect(r() * W, r() * H, 2, 2); }
  return ctexture(c, { repeat: false });
}

export function makeSignBoard(lines, { w = 512, h = 128, bg = '#07131f', fg = '#f2f7ff', accent = '#5ad8ff', align = 'left', pad = 28 } = {}) {
  const c = cv(w, h), x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  x.fillStyle = accent; x.fillRect(0, 0, 10, h);
  x.textAlign = align; x.textBaseline = 'middle';
  const tx = align === 'center' ? w / 2 : pad + 12;
  const line0 = lines[0], line1 = lines[1];
  x.fillStyle = fg; x.font = font(h * (line1 ? .34 : .48), 700, '"Avenir Next", "Helvetica Neue", "PingFang SC", sans-serif');
  x.fillText(line0, tx, line1 ? h * .38 : h * .52);
  if (line1) { x.fillStyle = accent; x.font = font(h * .22, 600, '"Avenir Next", "Helvetica Neue", "PingFang SC", sans-serif'); if ('letterSpacing' in x) x.letterSpacing = '2px'; x.fillText(line1, tx, h * .74); }
  return ctexture(c, { repeat: false });
}

export function makePosterBackdrop() {
  const W = 512, H = 256, c = cv(W, H), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0e2c52'); g.addColorStop(.5, '#1a6e9e'); g.addColorStop(1, '#ff9a52'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 22; i++) { x.strokeStyle = 'rgba(255,255,255,' + (0.05 + i * .014) + ')'; x.lineWidth = 2; x.beginPath(); x.ellipse(W * .68, H * .5, 30 + i * 17, 12 + i * 7, -.3, 0, 7); x.stroke(); }
  x.fillStyle = '#fff7e8'; x.font = font(46, 800, '"Avenir Next Condensed", "Avenir Next", sans-serif'); x.fillText('THE CITY IS YOURS', 28, 204); x.font = font(18, 600); x.fillText('RIDE THE CENTRAL LINE · NIGHT SERVICE', 30, 234);
  return ctexture(c, { repeat: false });
}

export function makeStationMural() {
  const W = 1024, H = 256, c = cv(W, H), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#0e3b4f'); g.addColorStop(.5, '#145a78'); g.addColorStop(1, '#38275e'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  // skyline silhouettes + line diagram
  x.fillStyle = 'rgba(4,10,18,.72)';
  for (let i = 0; i < 26; i++) { const w = 16 + (i * 37 % 34), h = 44 + (i * 53 % 120); x.fillRect(20 + i * 38, H - h, w, h); }
  x.strokeStyle = '#ffb45e'; x.lineWidth = 10; x.lineCap = 'round'; x.lineJoin = 'round'; x.shadowColor = '#ffb45e'; x.shadowBlur = 16;
  x.beginPath(); x.moveTo(56, 168); x.lineTo(250, 168); x.lineTo(340, 92); x.lineTo(560, 92); x.lineTo(650, 156); x.lineTo(840, 156); x.lineTo(940, 78); x.stroke(); x.shadowBlur = 0;
  x.fillStyle = '#f8fbff'; x.font = font(30, 800, '"Avenir Next Condensed", "Avenir Next", sans-serif'); x.fillText('CENTRAL LINE  ·  NIGHT SERVICE', 58, 52);
  x.fillStyle = 'rgba(240,247,255,.8)'; x.font = font(18, 600); x.fillText('CENTRAL  ·  RIVERSIDE  ·  OLD TOWN  ·  HARBOUR  ·  NORTH GATE', 60, 78);
  for (const sx of [56, 250, 340, 560, 650, 840, 940]) { x.fillStyle = '#07131f'; x.beginPath(); x.arc(sx, sx === 56 ? 168 : sx === 250 ? 168 : sx === 340 ? 92 : sx === 560 ? 92 : sx === 650 ? 156 : sx === 840 ? 156 : 78, 15, 0, 7); x.fill(); x.strokeStyle = '#fff2d2'; x.lineWidth = 5; x.stroke(); }
  x.fillStyle = '#ffd58a'; x.beginPath(); x.arc(340, 92, 25, 0, 7); x.fill(); x.fillStyle = '#07131f'; x.font = font(20, 800); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M', 340, 93); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  return ctexture(c, { repeat: false });
}

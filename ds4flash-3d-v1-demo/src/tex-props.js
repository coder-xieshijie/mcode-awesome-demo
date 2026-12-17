import * as THREE from 'three';
import { rng, cv, ctexture, font, rr } from './tex-core.js';

export function makeStepTexture() {
  const W = 256, H = 64, c = cv(W, H), x = c.getContext('2d'), r = rng(88);
  x.fillStyle = '#34383e'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#d9ad2c'; x.fillRect(0, 0, W, 6); x.fillRect(0, H - 6, W, 6);
  x.fillStyle = '#f5d56c'; x.fillRect(0, 0, W, 2); x.fillRect(0, H - 2, W, 2);
  for (let u = 0; u < W; u += 16) {
    const g = x.createLinearGradient(u, 0, u + 16, 0);
    g.addColorStop(0, '#1b1e22'); g.addColorStop(.2, '#5d646d'); g.addColorStop(.45, '#41474f'); g.addColorStop(.7, '#2a2e33'); g.addColorStop(1, '#15181b');
    x.fillStyle = g; x.fillRect(u, 7, 16, H - 14);
    x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(u + 4, 8, 1.6, H - 16);
    x.fillStyle = 'rgba(0,0,0,.46)'; x.fillRect(u + 15, 8, 1.4, H - 16);
  }
  for (let i = 0; i < 36; i++) x.fillRect(r() * W, 8 + r() * (H - 16), 2 + r() * 8, 1.4);
  const t = ctexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export function makeEscalatorGlass() {
  const W = 512, H = 64, c = cv(W, H), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(160,215,255,.22)'); g.addColorStop(.5, 'rgba(40,60,80,.12)'); g.addColorStop(1, 'rgba(150,205,245,.25)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(0, 0, W, 3); x.fillRect(0, H - 3, W, 3);
  // LED dots under top rail
  for (let i = 0; i < 24; i++) { x.fillStyle = '#d6f2ff'; x.shadowColor = '#7fd6ff'; x.shadowBlur = 6; x.beginPath(); x.arc(10 + i * 21.5, 8, 2.1, 0, 7); x.fill(); }
  x.shadowBlur = 0;
  const t = ctexture(c); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; return t;
}

export function makeHandrailTexture() {
  const W = 256, H = 32, c = cv(W, H), x = c.getContext('2d');
  x.fillStyle = '#13161a'; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3e444c'); g.addColorStop(.3, '#1a1d21'); g.addColorStop(.7, '#0c0e11'); g.addColorStop(1, '#2f353c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 24; i++) { x.fillStyle = 'rgba(255,255,255,.035)'; x.fillRect(i * 11, 4, 3, H - 8); }
  const t = ctexture(c); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; return t;
}

export function makeTicketMachine() {
  const W = 160, H = 256, c = cv(W, H), x = c.getContext('2d');
  x.fillStyle = '#101a28'; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1e334d'); g.addColorStop(1, '#0a1220'); x.fillStyle = g; x.fillRect(4, 4, W - 8, H - 8);
  x.fillStyle = '#1c8dff'; x.shadowColor = '#43adff'; x.shadowBlur = 16; x.fillRect(18, 22, W - 36, 68); x.shadowBlur = 0;
  x.fillStyle = 'rgba(255,255,255,.86)'; x.font = font(17, 700); x.fillText('TICKETS', 34, 48); x.font = font(11, 600); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText('SINGLE · DAY PASS', 24, 68);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { x.fillStyle = (i + j) % 3 === 0 ? '#ffc15e' : 'rgba(190,225,255,.7)'; rr(x, 22 + i * 20, 110 + j * 20, 14, 12, 3); x.fill(); }
  x.fillStyle = '#05090f'; x.fillRect(28, 186, W - 56, 14); x.fillStyle = '#9fe0ff'; x.fillRect(36, 214, W - 72, 8);
  x.fillStyle = '#c6f5d6'; x.fillRect(118, 110, 12, 4);
  return ctexture(c, { repeat: false });
}

export function makeVendingTexture() {
  const W = 160, H = 256, c = cv(W, H), x = c.getContext('2d');
  x.fillStyle = '#07140f'; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#eafbf2'); g.addColorStop(1, '#9fd8c0'); x.fillStyle = g; x.fillRect(12, 18, W - 24, 132);
  const r = rng(17);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { x.fillStyle = ['#ff6b4a', '#ffd05e', '#4abf9a', '#4a90ff', '#e78bff', '#f6f1e6'][Math.floor(r() * 6)]; rr(x, 20 + i * 24, 26 + j * 30, 16, 24, 4); x.fill(); }
  x.fillStyle = '#06100c'; x.fillRect(20, 190, W - 40, 24); x.fillStyle = '#78ffd2'; x.fillRect(26, 198, 34, 8);
  return ctexture(c, { repeat: false });
}

export function makeRouteSign(text = '07  CENTRAL', bg = '#101820', fg = '#ffb45e') {
  const W = 256, H = 64, c = cv(W, H), x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.fillStyle = fg; x.font = font(30, 800, '"Avenir Next", "Helvetica Neue", sans-serif'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H / 2 + 2);
  x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 3; x.strokeRect(2, 2, W - 4, H - 4);
  return ctexture(c, { repeat: false });
}

export function makeEscalatorWarning() {
  const W = 128, H = 64, c = cv(W, H), x = c.getContext('2d');
  x.fillStyle = '#e7b62c'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#17140c'; x.font = font(22, 800); x.textAlign = 'center'; x.fillText('▲', 28, 40); x.font = font(12, 800); x.fillText('HOLD', 74, 26); x.fillText('RAIL', 74, 44);
  return ctexture(c, { repeat: false });
}

export function makeDepartureBoard() {
  const W = 512, H = 128, c = cv(W, H), x = c.getContext('2d');
  const tex = ctexture(c, { repeat: false });
  function draw(title, rows, clock = '22:40') {
    x.fillStyle = '#05080c'; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,181,78,.12)'; x.fillRect(0, 0, W, 28);
    x.fillStyle = '#ffb54e'; x.font = '700 15px "SF Mono", Menlo, monospace'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(title, 14, 15); x.textAlign = 'right'; x.fillText(clock, W - 14, 15); x.textAlign = 'left';
    rows.forEach((r, i) => {
      const y = 46 + i * 28;
      x.fillStyle = r[0]; x.font = '700 19px "SF Mono", Menlo, monospace'; x.fillText(r[1], 16, y);
      x.fillStyle = r[2] || '#ffcf7e'; x.font = '700 17px "SF Mono", Menlo, monospace'; x.fillText(r[3], 200, y);
      x.textAlign = 'right'; x.fillStyle = r[4] || '#8fffb9'; x.fillText(r[5], W - 16, y); x.textAlign = 'left';
    });
    // scanlines
    x.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < H; y += 3) x.fillRect(0, y, W, 1);
    tex.needsUpdate = true;
  }
  return { texture: tex, draw };
}

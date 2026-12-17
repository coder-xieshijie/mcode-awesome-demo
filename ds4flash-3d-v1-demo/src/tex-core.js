import * as THREE from 'three';

// ---------- deterministic helpers ----------
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function ctexture(c, { srgb = true, repeat = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}
export function noiseFill(ctx, w, h, amp, seed) {
  const r = rng(seed), img = ctx.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (r() - 0.5) * amp;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function font(size, weight = 700, family = '"Avenir Next", "Helvetica Neue", Arial, sans-serif') { return weight + ' ' + size + 'px ' + family; }

// ---------- ground / stone ----------
export function makeAsphalt() {
  const c = cv(1024, 1024), x = c.getContext('2d'), r = rng(11);
  x.fillStyle = '#1a1d23'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26; i++) {
    const g = x.createRadialGradient(r() * 1024, r() * 1024, 4, r() * 1024, r() * 1024, 90 + r() * 200);
    const v = r() > .5 ? '255,255,255' : '0,0,0';
    g.addColorStop(0, 'rgba(' + v + ',' + (0.025 + r() * 0.035) + ')'); g.addColorStop(1, 'rgba(' + v + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
  }
  noiseFill(x, 1024, 1024, 46, 3);
  for (let i = 0; i < 9000; i++) {
    const s = r() * 2.4 + .3;
    x.fillStyle = r() > .5 ? 'rgba(185,190,198,' + (0.05 + r() * .16) + ')' : 'rgba(0,0,0,' + (0.1 + r() * .25) + ')';
    x.fillRect(r() * 1024, r() * 1024, s, s);
  }
  x.strokeStyle = 'rgba(5,6,8,.55)'; x.lineWidth = 2.2;
  for (let k = 0; k < 5; k++) {
    x.beginPath(); let px = r() * 1024, py = r() * 1024; x.moveTo(px, py);
    for (let i = 0; i < 26; i++) { px += (r() - .5) * 46; py += 12 + r() * 26; x.lineTo(px, py); }
    x.stroke();
  }
  return ctexture(c);
}

export function makeSidewalk() {
  const c = cv(512, 512), x = c.getContext('2d'), r = rng(21);
  x.fillStyle = '#8e9296'; x.fillRect(0, 0, 512, 512);
  const n = 4, s = 512 / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const v = 128 + Math.floor((r() - .5) * 26);
    x.fillStyle = 'rgb(' + v + ',' + (v + 3) + ',' + (v + 7) + ')';
    x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
    for (let k = 0; k < 120; k++) { x.fillStyle = 'rgba(' + (r() > .5 ? '255,255,255' : '0,0,0') + ',' + (r() * .06) + ')'; x.fillRect(i * s + r() * s, j * s + r() * s, 2, 2); }
  }
  noiseFill(x, 512, 512, 26, 9);
  x.strokeStyle = 'rgba(28,32,38,.62)'; x.lineWidth = 3;
  for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(512, i * s); x.stroke(); }
  for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(15,20,28,' + (0.04 + r() * .07) + ')'; x.beginPath(); x.ellipse(r() * 512, r() * 512, 20 + r() * 50, 10 + r() * 22, r() * 3, 0, 7); x.fill(); }
  return ctexture(c);
}

export function makeWetMask() {
  const c = cv(1024, 512), x = c.getContext('2d'), r = rng(77);
  x.fillStyle = '#b9b9b9'; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 38; i++) {
    const px = r() * 1024, py = 40 + r() * 432, rad = 26 + r() * 100;
    const g = x.createRadialGradient(px, py, 2, px, py, rad);
    const a = 0.5 + r() * 0.45;
    g.addColorStop(0, 'rgba(30,30,30,' + a + ')'); g.addColorStop(.55, 'rgba(60,60,60,' + a * .7 + ')'); g.addColorStop(1, 'rgba(218,218,218,0)');
    x.save(); x.translate(px, py); x.scale(1, .35 + r() * .35); x.translate(-px, -py);
    x.fillStyle = g; x.beginPath(); x.arc(px, py, rad, 0, 7); x.fill(); x.restore();
  }
  for (const zz of [.2, .37, .63, .8]) {
    const g = x.createLinearGradient(0, (zz - .07) * 512, 0, (zz + .07) * 512);
    g.addColorStop(0, 'rgba(80,80,80,0)'); g.addColorStop(.5, 'rgba(70,70,70,.5)'); g.addColorStop(1, 'rgba(80,80,80,0)');
    x.fillStyle = g; x.fillRect(0, (zz - .07) * 512, 1024, .14 * 512);
  }
  noiseFill(x, 1024, 512, 26, 5);
  const t = ctexture(c, { srgb: false }); t.wrapS = THREE.RepeatWrapping; return t;
}

export function makeConcourseFloor() {
  const c = cv(1024, 1024), x = c.getContext('2d'), r = rng(31);
  x.fillStyle = '#78838f'; x.fillRect(0, 0, 1024, 1024);
  const n = 4, s = 1024 / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const v = 118 + Math.floor((r() - .5) * 20);
    x.fillStyle = 'rgb(' + v + ',' + (v + 9) + ',' + (v + 16) + ')'; x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
  }
  for (let i = 0; i < 5200; i++) {
    const pal = ['rgba(225,230,235,.45)', 'rgba(36,44,52,.35)', 'rgba(140,163,180,.4)', 'rgba(248,236,215,.35)'];
    x.fillStyle = pal[Math.floor(r() * pal.length)];
    x.save(); x.translate(r() * 1024, r() * 1024); x.rotate(r() * 3); x.fillRect(0, 0, 1 + r() * 4.5, 1 + r() * 2.4); x.restore();
  }
  x.strokeStyle = 'rgba(30,37,45,.66)'; x.lineWidth = 3.2;
  for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, 1024); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(1024, i * s); x.stroke(); }
  noiseFill(x, 1024, 1024, 12, 14);
  return ctexture(c);
}

export function makePlatformFloor() {
  const c = cv(512, 512), x = c.getContext('2d'), r = rng(41);
  x.fillStyle = '#55555d'; x.fillRect(0, 0, 512, 512);
  const s = 512 / 3;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const v = 74 + Math.floor((r() - .5) * 18);
    x.fillStyle = 'rgb(' + (v + 6) + ',' + v + ',' + (v + 3) + ')'; x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
  }
  for (let i = 0; i < 2500; i++) { x.fillStyle = r() > .5 ? 'rgba(220,220,225,.25)' : 'rgba(10,10,15,.3)'; x.fillRect(r() * 512, r() * 512, 1.6, 1.6); }
  x.strokeStyle = 'rgba(20,20,25,.7)'; x.lineWidth = 3;
  for (let i = 0; i <= 3; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(512, i * s); x.stroke(); }
  noiseFill(x, 512, 512, 12, 17);
  return ctexture(c);
}

export function makeTactile() {
  const c = cv(128, 128), x = c.getContext('2d');
  x.fillStyle = '#d5a21b'; x.fillRect(0, 0, 128, 128);
  const r = rng(5);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const cx = 16 + i * 32, cy = 16 + j * 32;
    const g = x.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 7); g.addColorStop(0, '#ffe89a'); g.addColorStop(.7, '#caa033'); g.addColorStop(1, '#8c6a16');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 6.5, 0, 7); x.fill();
  }
  for (let i = 0; i < 600; i++) { x.fillStyle = 'rgba(60,40,0,' + (r() * .1) + ')'; x.fillRect(r() * 128, r() * 128, 2, 2); }
  return ctexture(c);
}

export function makeConcrete() {
  const c = cv(512, 512), x = c.getContext('2d'), r = rng(51);
  x.fillStyle = '#8b8e91'; x.fillRect(0, 0, 512, 512);
  noiseFill(x, 512, 512, 32, 12);
  for (let i = 0; i < 30; i++) {
    const px = r() * 512; const g = x.createLinearGradient(px, 0, px + 12, 512);
    g.addColorStop(0, 'rgba(30,32,35,' + (r() * .12) + ')'); g.addColorStop(1, 'rgba(30,32,35,0)');
    x.fillStyle = g; x.fillRect(px, r() * 80, 3 + r() * 16, 200 + r() * 312);
  }
  for (let i = 0; i < 160; i++) { x.fillStyle = 'rgba(45,48,52,' + (r() * .22) + ')'; x.beginPath(); x.arc(r() * 512, r() * 512, 0.8 + r() * 2.2, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(40,42,45,.28)'; x.lineWidth = 2;
  x.strokeRect(2, 2, 508, 508); x.beginPath(); x.moveTo(0, 256); x.lineTo(512, 256); x.stroke();
  return ctexture(c);
}

export function makeTileWall(base = '#dfe3e6', grout = '#aab1b8') {
  const c = cv(512, 512), x = c.getContext('2d'), r = rng(61);
  x.fillStyle = grout; x.fillRect(0, 0, 512, 512);
  const cols = 8, rows = 16, w = 512 / cols, h = 512 / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const y = j * h + 1.5;
    const g = x.createLinearGradient(0, y, 0, y + h - 3);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.18, base); g.addColorStop(1, '#b9c0c7');
    x.fillStyle = g; x.fillRect(i * w + 1.5, y, w - 3, h - 3);
    if (r() > .5) { x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(i * w + 4, y + 3, w - 10, 3); }
  }
  return ctexture(c);
}

// ---------- soil cross-section ----------
const SOIL_LAYERS = [
  [0.045, [42, 44, 49], 24],
  [0.155, [79, 68, 55], 34],
  [0.335, [98, 67, 44], 34],
  [0.505, [122, 80, 44], 36],
  [0.675, [66, 57, 56], 26],
  [0.835, [105, 98, 89], 36],
  [1.000, [55, 61, 72], 24],
];
export function makeSoil(seed = 100, w = 1024, h = 1024) {
  const c = cv(w, h), x = c.getContext('2d'), r = rng(seed);
  const img = x.createImageData(w, h), d = img.data;
  const phases = Array.from({ length: 8 }, () => r() * 6.283);
  for (let px = 0; px < w; px++) {
    const u = px / w * Math.PI * 2;
    const bounds = SOIL_LAYERS.map((l, li) => {
      const wb = (Math.sin(u * 2 + phases[li]) * .012 + Math.sin(u * 5 + phases[(li + 3) % 8]) * .006 + Math.sin(u * 11 + phases[(li + 5) % 8]) * .0026);
      return Math.max(0.012, Math.min(1, l[0] + wb * (li === 0 || li === 6 ? 0.35 : 1)));
    });
    bounds[bounds.length - 1] = 1;
    for (let py = 0; py < h; py++) {
      const t = py / h;
      let li = 0; while (li < bounds.length - 1 && t > bounds[li]) li++;
      const base = SOIL_LAYERS[li][1], grain = SOIL_LAYERS[li][2];
      const band = Math.sin(t * 260 + Math.sin(px * .01) * 3) * 3.2 + Math.sin(t * 71 + li) * 4;
      const n = (r() - .5) * grain + band;
      const i = (py * w + px) * 4;
      d[i] = Math.max(0, Math.min(255, base[0] + n)); d[i + 1] = Math.max(0, Math.min(255, base[1] + n * .94)); d[i + 2] = Math.max(0, Math.min(255, base[2] + n * .86)); d[i + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  for (let k = 0; k < 26; k++) {
    const t = r(); if (t < .05) continue;
    x.strokeStyle = 'rgba(' + (r() > .45 ? '20,16,14' : '215,190,150') + ',' + (0.1 + r() * .16) + ')';
    x.lineWidth = 1 + r() * 2.2; x.beginPath();
    let y = t * h; x.moveTo(0, y);
    for (let px = 0; px <= w; px += 24) { y = t * h + Math.sin(px * .012 + k) * 9 + Math.sin(px * .05 + k * 3) * 3 + (r() - .5) * 4; x.lineTo(px, y); }
    x.stroke();
  }
  const pebbleRanges = [[0.05, 0.155], [0.16, 0.33], [0.51, 0.67], [0.68, 0.835]];
  const palettes = {
    fill: ['#a99b88', '#7b6e5d', '#c2b6a3', '#5e554b', '#8f806c'],
    brown: ['#8f775d', '#6c5a48', '#b09c82', '#55463a', '#a08a6e'],
    silt: ['#7b7b7d', '#63666d', '#8f8c86', '#53565c'],
    gravel: ['#b8b2a6', '#918a7f', '#d0c9bc', '#6e6a63', '#a39a8b', '#595a5e'],
  };
  const keys = ['fill', 'brown', 'silt', 'gravel'];
  for (let pi = 0; pi < 4; pi++) {
    const [a, b] = pebbleRanges[pi], pal = palettes[keys[pi]];
    const count = pi === 3 ? 520 : 210;
    for (let i = 0; i < count; i++) {
      const px = r() * w, py = (a + r() * (b - a)) * h;
      const rx = 2 + r() * (pi === 3 ? 11 : 9), ry = rx * (.55 + r() * .45);
      const col = pal[Math.floor(r() * pal.length)];
      x.save(); x.translate(px, py); x.rotate(r() * 3.14);
      x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(1.8, 2.2, rx, ry, 0, 0, 7); x.fill();
      const g = x.createRadialGradient(-rx * .3, -ry * .35, .5, 0, 0, rx);
      g.addColorStop(0, '#f0e8dc'); g.addColorStop(.22, col); g.addColorStop(1, 'rgba(40,32,26,.9)');
      x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fill(); x.restore();
      if (r() > .55) { x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 1; x.beginPath(); x.ellipse(px - rx * .1, py - ry * .15, rx * .62, ry * .62, 0, 3.3, 4.8); x.stroke(); }
    }
  }
  for (let i = 0; i < 900; i++) {
    const px = r() * w, py = (.69 + r() * .135) * h, rad = 1.5 + r() * 4.5;
    const cols = [[180, 165, 150], [140, 150, 135], [100, 120, 105], [70, 120, 105]];
    const cc = cols[Math.floor(r() * 4)];
    x.fillStyle = 'rgba(' + cc[0] + ',' + cc[1] + ',' + cc[2] + ',' + (.35 + r() * .35) + ')';
    x.beginPath(); x.ellipse(px, py, rad, rad * .7, r() * 3, 0, 7); x.fill();
  }
  for (let i = 0; i < 14; i++) {
    const px = r() * w, py = (.53 + r() * .12) * h, rx = 24 + r() * 70, ry = 5 + r() * 12;
    x.fillStyle = 'rgba(175,125,64,' + (0.12 + r() * .16) + ')'; x.beginPath(); x.ellipse(px, py, rx, ry, (r() - .5) * .2, 0, 7); x.fill();
  }
  function root(px, py, ang, len, wd, depth = 0) {
    let cx = px, cy = py, a = ang; x.strokeStyle = 'rgba(30,20,14,' + (0.55 - depth * .08) + ')'; x.lineWidth = wd; x.lineCap = 'round';
    x.beginPath(); x.moveTo(cx, cy);
    const steps = 5 + Math.floor(r() * 5);
    for (let s = 0; s < steps; s++) {
      a += (r() - .5) * .8; cx += Math.cos(a) * len / steps; cy += Math.abs(Math.sin(a)) * len / steps + 2; x.lineTo(cx, cy);
      if (depth < 2 && r() > .72) root(cx, cy, a + (r() > .5 ? .7 : -.7), len * .55, wd * .62, depth + 1);
    }
    x.stroke();
  }
  for (let i = 0; i < 16; i++) root(r() * w, 26 + r() * 12, 1.57 + (r() - .5) * .7, 44 + r() * 110, 2.4 + r() * 2.8);
  for (let i = 0; i < 34; i++) {
    const px = r() * w, py = (.17 + r() * .4) * h, ww = 7 + r() * 12, hh = 4 + r() * 5;
    x.save(); x.translate(px, py); x.rotate((r() - .5) * 1.8);
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(-ww / 2 + 1.4, -hh / 2 + 1.6, ww, hh);
    x.fillStyle = ['#8f4b35', '#a25a3e', '#713f30', '#9a6e52'][Math.floor(r() * 4)]; x.fillRect(-ww / 2, -hh / 2, ww, hh);
    x.strokeStyle = 'rgba(255,220,190,.22)'; x.lineWidth = 1; x.strokeRect(-ww / 2 + .5, -hh / 2 + .5, ww - 1, hh - 1); x.restore();
  }
  for (let i = 0; i < 14000; i++) { x.fillStyle = r() > .5 ? 'rgba(255,240,220,.07)' : 'rgba(0,0,0,.14)'; x.fillRect(r() * w, 30 + r() * (h - 30), 1.6, 1.6); }
  const topH = h * 0.045;
  const gtop = x.createLinearGradient(0, 0, 0, topH);
  gtop.addColorStop(0, 'rgba(48,50,56,.92)'); gtop.addColorStop(.72, 'rgba(37,39,44,.95)'); gtop.addColorStop(1, 'rgba(90,84,74,.1)');
  x.fillStyle = gtop; x.fillRect(0, 0, w, topH + 8);
  for (let i = 0; i < 480; i++) { x.fillStyle = r() > .5 ? 'rgba(200,200,200,.34)' : 'rgba(10,10,12,.5)'; x.fillRect(r() * w, 8 + r() * (topH - 9), 2.2, 2.2); }
  for (const [frac, col] of [[0.155, 'rgba(205,182,148,.28)'], [0.505, 'rgba(232,196,140,.24)'], [0.675, 'rgba(170,170,170,.22)'], [0.835, 'rgba(222,214,198,.26)']]) {
    x.strokeStyle = col; x.lineWidth = 2; x.beginPath();
    for (let px = 0; px <= w; px += 16) { const y = frac * h + Math.sin(px / w * 6.283 * 2 + frac * 40) * h * .01 + Math.sin(px / w * 6.283 * 5 + frac * 8) * h * .005; px === 0 ? x.moveTo(px, y) : x.lineTo(px, y); }
    x.stroke();
  }
  const t = ctexture(c); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; return t;
}

export function makeSoilTop() {
  const c = cv(512, 512), x = c.getContext('2d'), r = rng(121);
  x.fillStyle = '#3c3128'; x.fillRect(0, 0, 512, 512);
  noiseFill(x, 512, 512, 44, 13);
  for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(18,20,26,' + (0.12 + r() * .18) + ')'; x.beginPath(); x.ellipse(r() * 512, r() * 512, 18 + r() * 54, 12 + r() * 32, r() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 260; i++) {
    const px = r() * 512, py = r() * 512, rx = 3 + r() * 11, ry = rx * .65;
    const col = ['#8d8477', '#a79c8d', '#645a4f', '#736b60'][Math.floor(r() * 4)];
    x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(px + 1.2, py + 1.5, rx, ry, 0, 0, 7); x.fill();
    const g = x.createRadialGradient(px - rx * .3, py - ry * .3, .5, px, py, rx); g.addColorStop(0, '#c9bfb0'); g.addColorStop(.3, col); g.addColorStop(1, '#3b342d');
    x.fillStyle = g; x.beginPath(); x.ellipse(px, py, rx, ry, r() * 3, 0, 7); x.fill();
  }
  return ctexture(c);
}

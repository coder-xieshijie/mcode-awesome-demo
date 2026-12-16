/* ==========================================================================
   25-cyber.js — World 5 · 霓虹夜行 (Cyberpunk neon night)
   Wet neon street, glyph signage, holographic fins, emissive seams and fiber
   whiskers — still the same serpentine Chinese dragon silhouette.
   ========================================================================== */
const CyberWorld = (() => {
  const CY = '#19e6ff', MG = '#ff2e88', YL = '#ffe14a', PU = '#9a5cff', TL = '#39ffb0', OR = '#ff8a3d', WH = '#eafcff';
  const BG0 = 'rgba(6,7,26,';
  let bg = null;

  const SIGNS = [
    // left facades
    { x: 34,  y: 118, w: 182, h: 42, text: '霓虹夜市', color: MG, size: 25, horizontal: true },
    { x: 70,  y: 214, w: 54, h: 194, text: '不夜天', color: YL, size: 40, vertical: true, live: true, seed: 1 },
    { x: 150, y: 400, w: 50, h: 62, text: '夜', color: CY, size: 36, vertical: true, live: true, seed: 2 },
    { x: 252, y: 138, w: 62, h: 248, text: '九龍城', color: MG, size: 46, vertical: true, big: true },
    { x: 330, y: 196, w: 48, h: 94, text: '義體', color: CY, size: 34, vertical: true },
    { x: 236, y: 420, w: 142, h: 38, text: '九龍冰室', color: YL, size: 22, horizontal: true, live: true, seed: 3 },
    { x: 446, y: 288, w: 42, h: 122, text: '拉麵', color: OR, size: 30, vertical: true, live: true, seed: 4 },
    { x: 398, y: 438, w: 48, h: 58, text: '茶', color: TL, size: 34, vertical: true },
    // right facades
    { x: 1076, y: 92, w: 172, h: 36, text: 'NEO·KOWLOON', color: CY, size: 15, horizontal: true, mono: true },
    { x: 1182, y: 196, w: 56, h: 126, text: '龍門', color: MG, size: 42, vertical: true, live: true, seed: 5 },
    { x: 1090, y: 372, w: 46, h: 96, text: '電玩', color: YL, size: 32, vertical: true },
    { x: 1104, y: 502, w: 132, h: 36, text: '九龍製藥', color: TL, size: 21, horizontal: true },
    { x: 1004, y: 112, w: 68, h: 238, text: '新世界', color: CY, size: 50, vertical: true, big: true },
    { x: 936, y: 226, w: 36, h: 142, text: '義體診所', color: TL, size: 22, vertical: true },
    { x: 916, y: 394, w: 120, h: 34, text: '未來列車', color: MG, size: 20, horizontal: true },
    { x: 856, y: 300, w: 38, h: 100, text: '九龍', color: PU, size: 28, vertical: true },
    { x: 790, y: 332, w: 34, h: 48, text: '電', color: YL, size: 27, vertical: true, live: true, seed: 6 }
  ];

  function hexToRgb(hex) {
    const n = parseInt(hex.replace('#', ''), 16);
    return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
  }
  function softBlob(ctx, px, py, rx, ry, col, a) {
    const g = ctx.createRadialGradient(px, py, 0, px, py, rx);
    g.addColorStop(0, rgba(col, a)); g.addColorStop(0.55, rgba(col, a * 0.55)); g.addColorStop(1, rgba(col, 0));
    ctx.save(); ctx.translate(px, py); ctx.scale(1, ry / rx); ctx.translate(-px, -py);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, rx, 0, TAU); ctx.fill(); ctx.restore();
  }
  function glowLine(ctx, draw, color, w, blur) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.strokeStyle = color; ctx.lineWidth = w;
    draw(); ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.72)'; ctx.lineWidth = Math.max(0.8, w * 0.36);
    draw(); ctx.stroke(); ctx.restore();
  }
  function glowText(ctx, text, x, y, font, color, blur) {
    ctx.save();
    ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.58)';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  /* glow-drawn neon sign text (re-used for live flicker) */
  function signText(ctx, s) {
    const weight = s.mono ? '700 ' : '900 ';
    const font = weight + s.size + 'px ' + (s.mono ? FONT_MONO : FONT_SANS);
    const blur = s.big ? 20 : 13;
    ctx.save();
    ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const chars = Array.from(s.text);
    if (s.vertical) {
      const n = chars.length, gap = Math.min(s.size * 1.16, (s.h - 14) / n);
      const y0 = s.y + s.h / 2 - (n - 1) * gap / 2;
      for (let i = 0; i < n; i++) {
        const cx = s.x + s.w / 2, cy = y0 + i * gap + 1;
        ctx.shadowColor = s.color; ctx.shadowBlur = blur; ctx.fillStyle = s.color; ctx.fillText(chars[i], cx, cy);
        ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillText(chars[i], cx, cy);
      }
    } else {
      ctx.shadowColor = s.color; ctx.shadowBlur = blur; ctx.fillStyle = s.color;
      ctx.fillText(s.text, s.x + s.w / 2, s.y + s.h / 2 + 1);
      ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.52)';
      ctx.fillText(s.text, s.x + s.w / 2, s.y + s.h / 2 + 1);
    }
    ctx.restore();
  }

  function drawSignPanel(ctx, s) {
    ctx.save();
    // dark box + neon edge
    const g = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.h);
    g.addColorStop(0, 'rgba(9,10,30,.93)'); g.addColorStop(1, 'rgba(16,8,38,.9)');
    roundRectPath(ctx, s.x, s.y, s.w, s.h, 5); ctx.fillStyle = g; ctx.fill();
    ctx.shadowColor = s.color; ctx.shadowBlur = s.big ? 18 : 11;
    ctx.strokeStyle = rgba(s.color, 0.82); ctx.lineWidth = s.big ? 2.6 : 2.0;
    roundRectPath(ctx, s.x, s.y, s.w, s.h, 5); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,.32)'; ctx.lineWidth = 1;
    roundRectPath(ctx, s.x + 1.6, s.y + 1.6, s.w - 3.2, s.h - 3.2, 4); ctx.stroke();
    // mounting brackets
    ctx.fillStyle = 'rgba(3,4,14,.9)';
    if (s.vertical) { ctx.fillRect(s.x - 7, s.y + 12, 7, 5); ctx.fillRect(s.x - 7, s.y + s.h - 17, 7, 5); ctx.fillRect(s.x + s.w, s.y + 12, 7, 5); ctx.fillRect(s.x + s.w, s.y + s.h - 17, 7, 5); }
    // scanlines
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    for (let yy = s.y + 4; yy < s.y + s.h - 3; yy += 4) ctx.fillRect(s.x + 3, yy, s.w - 6, 1);
    if (!s.live) signText(ctx, s);
    ctx.restore();
  }

  /* -------------------------------------------------------------- background */
  function init() {
    bg = makeBgCache(x => {
      const r = rng(5501);
      /* sky */
      let g = x.createLinearGradient(0, 0, 0, 470);
      g.addColorStop(0, '#04051a'); g.addColorStop(0.42, '#120a32'); g.addColorStop(0.78, '#3a1050'); g.addColorStop(1, '#712042');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // nebula haze
      softBlob(x, 620, 350, 520, 250, '#ff2e88', 0.16);
      softBlob(x, 520, 240, 380, 200, '#19e6ff', 0.08);
      softBlob(x, 1010, 150, 300, 180, '#8a4dff', 0.14);
      // stars
      for (let i = 0; i < 150; i++) { x.fillStyle = 'rgba(215,238,255,' + (0.15 + r() * 0.6) + ')'; x.fillRect(r() * W, r() * 330, 1 + r() * 1.4, 1 + r() * 1.4); }
      // neon halo "moon" behind the far city
      const mx = 644, my = 196, mr = 74;
      softBlob(x, mx, my, 170, 150, '#ff2e88', 0.28);
      x.save(); x.shadowColor = CY; x.shadowBlur = 26; x.strokeStyle = rgba(CY, .72); x.lineWidth = 5; x.beginPath(); x.arc(mx, my, mr, 0, TAU); x.stroke();
      x.shadowColor = MG; x.shadowBlur = 20; x.strokeStyle = rgba(MG, .85); x.lineWidth = 5; x.beginPath(); x.arc(mx, my, mr - 14, 0.2, Math.PI * 1.45); x.stroke();
      x.restore();
      x.fillStyle = 'rgba(10,7,30,.72)'; x.beginPath(); x.arc(mx, my, mr - 20, 0, TAU); x.fill();
      x.save(); x.beginPath(); x.arc(mx, my, mr - 20, 0, TAU); x.clip();
      x.fillStyle = 'rgba(255,46,136,.34)';
      for (let yy = my - mr; yy < my + mr; yy += 6) x.fillRect(mx - mr, yy, mr * 2, 2.2);
      x.restore();
      // huge translucent hologram glyph in the sky
      x.save(); x.globalAlpha = 0.14; glowText(x, '龍', 520, 232, '900 170px ' + FONT_SANS, CY, 28); x.restore();

      /* far skyline layers */
      function skyline(baseY, hMin, hMax, color, seed, lit) {
        const rr = rng(seed); let px = 30;
        while (px < W - 30) {
          const bw = 24 + rr() * 54, bh = hMin + rr() * (hMax - hMin);
          x.fillStyle = color; x.fillRect(px, baseY - bh, bw, bh + 30);
          // pagoda/stepped crown on some towers
          if (rr() > 0.62) {
            x.fillRect(px + bw * 0.18, baseY - bh - 10, bw * 0.64, 10);
            x.beginPath(); x.moveTo(px + bw * 0.05, baseY - bh - 10); x.quadraticCurveTo(px + bw * 0.5, baseY - bh - 16, px + bw * 0.95, baseY - bh - 10); x.closePath(); x.fill();
            if (rr() > 0.5) { x.fillRect(px + bw * 0.46, baseY - bh - 36, 2.4, 26); }
          }
          if (rr() > 0.5) { x.fillRect(px + bw * 0.38, baseY - bh - 22, bw * 0.24, 22); }
          if (lit) {
            const cols = Math.floor(bw / 8), rows = Math.floor(bh / 11);
            for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) {
              if (rr() > 0.76) {
                const c = rr() > 0.55 ? '#46e6ff' : (rr() > 0.5 ? '#ff6aa8' : '#ffe08a');
                x.fillStyle = rgba(c, 0.3 + rr() * 0.5); x.fillRect(px + 4 + cx * 8, baseY - bh + 6 + cy * 11, 3.6, 4.5);
              }
            }
          }
          px += bw + rr() * 6;
        }
      }
      skyline(438, 70, 190, '#1c1140', 301, true);
      skyline(442, 40, 125, '#120c2e', 302, true);

      /* horizon mist & glow */
      softBlob(x, 640, 434, 500, 62, '#ff3d9a', 0.3);
      softBlob(x, 640, 436, 320, 34, '#57e8ff', 0.18);

      /* ---------------- street & buildings ---------------- */
      // sidewalk + road
      x.fillStyle = '#0b0a22'; x.beginPath(); x.moveTo(0, H); x.lineTo(0, 520); x.lineTo(588, 426); x.lineTo(120, H); x.closePath(); x.fill();
      x.fillStyle = '#0b0a22'; x.beginPath(); x.moveTo(W, H); x.lineTo(W, 520); x.lineTo(692, 426); x.lineTo(1160, H); x.closePath(); x.fill();
      const roadG = x.createLinearGradient(0, 426, 0, H);
      roadG.addColorStop(0, '#1a123a'); roadG.addColorStop(0.35, '#0b0b24'); roadG.addColorStop(1, '#040516');
      x.fillStyle = roadG; x.beginPath(); x.moveTo(588, 426); x.lineTo(692, 426); x.lineTo(1160, H); x.lineTo(120, H); x.closePath(); x.fill();
      // curb glow lines
      glowLine(x, () => { x.beginPath(); x.moveTo(588, 426); x.lineTo(120, H); }, CY, 2.4, 12);
      glowLine(x, () => { x.beginPath(); x.moveTo(692, 426); x.lineTo(1160, H); }, MG, 2.4, 12);
      // lane dashes (perspective)
      for (const lane of [[0.33, CY, 0.36], [0.5, '#ffe8a8', 0.55], [0.67, MG, 0.36]]) {
        const rr = rng(700 + lane[0] * 100);
        let y0 = 448, step = 14;
        while (y0 < H) {
          const q0 = (y0 - 426) / (H - 426), q1 = Math.min(1, q0 + step / (H - 426));
          const cx0 = 640 + (lane[0] - 0.5) * 2 * (40 + q0 * 470), cx1 = 640 + (lane[0] - 0.5) * 2 * (40 + q1 * 470);
          x.strokeStyle = rgba(lane[1], lane[2] * (0.5 + q0 * 0.5)); x.lineWidth = 2 + q0 * 9; x.lineCap = 'round';
          x.beginPath(); x.moveTo(cx0, y0); x.lineTo(cx1, y0 + step * 0.9); x.stroke();
          y0 += step; step *= 1.19;
        }
      }
      // crosswalk bars in foreground
      x.save(); x.beginPath(); x.moveTo(588, 426); x.lineTo(692, 426); x.lineTo(1160, H); x.lineTo(120, H); x.closePath(); x.clip();
      for (let k = 0; k < 6; k++) {
        const yy = 668 + k * 9; x.fillStyle = 'rgba(210,225,255,' + (0.10 + k * 0.012) + ')';
        const lx = 640 - (yy - 426) * 1.16, rx = 640 + (yy - 426) * 1.16;
        for (let m = 0; m < 5; m++) x.fillRect(lx + (rx - lx) * (0.08 + m * 0.19), yy, (rx - lx) * 0.105, 4.4);
      }
      x.restore();
      // puddle sheen base
      softBlob(x, 470, 610, 260, 46, '#ff2e88', 0.13); softBlob(x, 830, 560, 230, 38, '#19e6ff', 0.12);
      softBlob(x, 640, 676, 330, 40, '#9a5cff', 0.14);

      /* buildings (left & right) */
      function facade(px, py, pw, ph, top, bottom, rimColor, seed, cols, rows) {
        const rr = rng(seed);
        const gg = x.createLinearGradient(px, py, px + pw, py + ph);
        gg.addColorStop(0, top); gg.addColorStop(1, bottom);
        x.fillStyle = gg; x.fillRect(px, py, pw, ph);
        // windows
        const cw = pw / cols, rh = ph / rows;
        for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) {
          const lit = rr();
          if (lit > 0.52) {
            const cc = lit > 0.86 ? '#ffcf6a' : (lit > 0.7 ? '#ff7ab4' : '#62e6ff');
            x.fillStyle = rgba(cc, 0.14 + rr() * 0.42);
            x.fillRect(px + cx * cw + 5, py + cy * rh + 5, cw - 10, rh - 10);
            if (rr() > 0.5) { x.fillStyle = 'rgba(5,6,20,.35)'; x.fillRect(px + cx * cw + 5, py + cy * rh + 5 + (rh - 10) * 0.45, cw - 10, 2); }
          } else {
            x.fillStyle = 'rgba(4,5,18,.35)'; x.fillRect(px + cx * cw + 5, py + cy * rh + 5, cw - 10, rh - 10);
          }
        }
        // facade edge rim light
        x.save(); x.shadowColor = rimColor; x.shadowBlur = 16; x.strokeStyle = rgba(rimColor, .55); x.lineWidth = 3;
        x.beginPath(); x.moveTo(px + 1.5, py + 8); x.lineTo(px + 1.5, py + ph); x.stroke(); x.restore();
        // floor seams
        x.strokeStyle = 'rgba(3,4,14,.45)'; x.lineWidth = 1.5;
        for (let cy = 0; cy <= rows; cy += 2) { x.beginPath(); x.moveTo(px, py + cy * rh); x.lineTo(px + pw, py + cy * rh); x.stroke(); }
        // rooftop silhouette bits
        x.fillStyle = '#070818'; x.fillRect(px + pw * 0.15, py - 14, pw * 0.2, 14); x.fillRect(px + pw * 0.62, py - 26, 3, 26);
      }
      // left cluster
      facade(18, 172, 118, 470, '#131034', '#090a20', MG, 811, 4, 12);
      facade(132, 148, 106, 494, '#18123c', '#0a0a22', CY, 812, 4, 13);
      facade(236, 188, 154, 454, '#1a1444', '#0c0b24', MG, 813, 5, 12);
      facade(390, 262, 122, 380, '#120f30', '#08091c', CY, 814, 4, 10);
      // right cluster
      facade(1134, 146, 130, 496, '#17123e', '#0a0a22', CY, 821, 4, 13);
      facade(1048, 118, 104, 524, '#1a1444', '#0b0a24', MG, 822, 4, 14);
      facade(896, 170, 152, 472, '#15113a', '#09091f', CY, 823, 5, 13);
      facade(768, 252, 130, 390, '#110e30', '#07081c', PU, 824, 4, 11);
      // vertical neon trim lines on building corners
      for (const [lx, ly0, ly1, col] of [[24, 190, 640, MG], [1036, 132, 636, CY], [1148, 160, 636, MG], [386, 280, 560, CY], [896, 300, 540, MG], [760, 300, 520, CY]]) {
        glowLine(x, () => { x.beginPath(); x.moveTo(lx, ly0); x.lineTo(lx, ly1); }, col, 2.4, 12);
      }
      // street-level shopfront awnings & light pools
      for (const [sx, sy, sw, col] of [[14, 604, 118, MG], [132, 598, 112, YL], [244, 574, 146, CY], [890, 584, 140, YL], [1046, 572, 110, MG], [1138, 588, 126, CY]]) {
        x.fillStyle = 'rgba(8,8,24,.86)'; x.fillRect(sx, sy, sw, 96);
        const sg = x.createLinearGradient(0, sy, 0, sy + 96); sg.addColorStop(0, rgba(col, .42)); sg.addColorStop(1, rgba(col, .05));
        x.fillStyle = sg; x.fillRect(sx + 6, sy + 16, sw - 12, 78);
        x.save(); x.shadowColor = col; x.shadowBlur = 16; x.strokeStyle = rgba(col, .85); x.lineWidth = 6; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + sw, sy); x.stroke(); x.restore();
        x.fillStyle = rgba(col, .55); x.fillRect(sx, sy, sw, 5);
        // tiny silhouettes of stalls, crates, lanterns
        for (let k = 0; k < 4; k++) { x.fillStyle = 'rgba(3,4,14,.85)'; x.fillRect(sx + 12 + k * (sw - 28) / 3.6, sy + 56 + (k % 2) * 12, 14 + (k % 3) * 6, 38); }
        x.fillStyle = '#ffb84a'; x.beginPath(); x.arc(sx + sw * 0.3, sy + 38, 7, 0, TAU); x.fill(); x.fillStyle = '#ff5b6e'; x.beginPath(); x.arc(sx + sw * 0.72, sy + 32, 6, 0, TAU); x.fill();
      }
      // hanging overhead cables
      x.strokeStyle = 'rgba(3,4,14,.8)'; x.lineWidth = 2.4;
      for (const [ax, ay, cx, cy, bx, by] of [[0, 96, 360, 150, 760, 90], [640, 60, 900, 30, 1280, 84], [24, 330, 300, 300, 560, 330]]) {
        x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(cx, cy, bx, by); x.stroke();
      }

      /* neon signs (panels in cache, selected text live) */
      for (const s of SIGNS) drawSignPanel(x, s);

      /* wet-road reflections of signs and windows */
      x.save();
      x.beginPath(); x.moveTo(588, 426); x.lineTo(692, 426); x.lineTo(1160, H); x.lineTo(120, H); x.closePath(); x.clip();
      x.globalCompositeOperation = 'lighter';
      for (const s of SIGNS) {
        const cx = s.x + s.w / 2, depth = clamp((452 - s.y) / 300, 0, 1);
        const rx = 640 + (cx - 640) * (0.30 + 0.42 * depth);
        const rw = (s.w * 0.45 + 14) * (0.5 + depth * 0.7), top = 462 + (s.y - 100) * 0.12, len = 170 + depth * 190;
        const rg = x.createLinearGradient(0, top, 0, top + len);
        rg.addColorStop(0, rgba(s.color, 0.26)); rg.addColorStop(0.45, rgba(s.color, 0.12)); rg.addColorStop(1, rgba(s.color, 0));
        x.fillStyle = rg; x.fillRect(rx - rw / 2, top, rw, len);
        for (let k = 0; k < 9; k++) {
          const yy = top + 6 + k * 16 + r() * 8, ww = rw * (0.3 + r() * 0.8);
          x.fillStyle = rgba(s.color, 0.08 + r() * 0.18); x.fillRect(rx - ww / 2 + (r() - 0.5) * 22, yy, ww, 2.6 + r() * 2.2);
        }
      }
      // window glints mirrored on the asphalt
      for (let i = 0; i < 210; i++) {
        const q = r(); const yy = 470 + q * 240; const spread = 40 + q * 500;
        const px = 640 + (r() * 2 - 1) * spread;
        const c = r() > 0.55 ? CY : (r() > 0.5 ? MG : YL);
        x.fillStyle = rgba(c, 0.05 + r() * 0.18); x.fillRect(px, yy, 6 + r() * 24 * q + 4, 1.6 + q * 3.2);
      }
      x.restore();

      /* foreground corner neon framing beams */
      x.save(); x.shadowColor = MG; x.shadowBlur = 22; x.strokeStyle = rgba(MG, .8); x.lineWidth = 7;
      x.beginPath(); x.moveTo(0, 150); x.lineTo(0, 62); x.lineTo(82, 62); x.stroke();
      x.shadowColor = CY; x.strokeStyle = rgba(CY, .85);
      x.beginPath(); x.moveTo(W, 150); x.lineTo(W, 62); x.lineTo(W - 82, 62); x.stroke(); x.restore();

      /* fine grain and bottom vignette */
      for (let i = 0; i < 1500; i++) { x.fillStyle = r() > 0.5 ? 'rgba(180,225,255,' + (0.02 + r() * 0.04) + ')' : 'rgba(0,0,0,' + (0.06 + r() * 0.1) + ')'; x.fillRect(r() * W, r() * H, 1 + r(), 1 + r()); }

      /* machine bezel frame */
      x.strokeStyle = '#05060f'; x.lineWidth = 18; x.strokeRect(9, 9, W - 18, H - 18);
      x.save(); x.shadowColor = CY; x.shadowBlur = 12; x.strokeStyle = rgba(CY, .7); x.lineWidth = 2.6; x.strokeRect(18, 18, W - 36, H - 36); x.restore();
      x.strokeStyle = 'rgba(255,255,255,.32)'; x.lineWidth = 1; x.strokeRect(21, 21, W - 42, H - 42);
      // magenta corner brackets
      x.save(); x.shadowColor = MG; x.shadowBlur = 14; x.strokeStyle = MG; x.lineWidth = 4; x.lineCap = 'square';
      for (const [cx, cy, dx, dy] of [[14, 14, 1, 1], [W - 14, 14, -1, 1], [14, H - 14, 1, -1], [W - 14, H - 14, -1, -1]]) {
        x.beginPath(); x.moveTo(cx + dx * 44, cy + dy * 2); x.lineTo(cx + dx * 4, cy + dy * 2); x.lineTo(cx + dx * 2, cy + dy * 44); x.stroke();
      }
      x.restore();
      x.fillStyle = 'rgba(120,230,255,.55)'; x.font = '600 11px ' + FONT_MONO; x.textAlign = 'right';
      x.fillText('SECTOR 05 // NEO-KOWLOON // 23:47', W - 34, H - 26);
      x.textAlign = 'left'; x.fillText('雨  ·  RAIN 87%  ·  SIGNAL 5/5', 34, H - 26);
    });
  }

  /* ------------------------------------------------------------ live city bits */
  function flick(t, seed) {
    const slow = Math.sin(t * 2.1 + seed * 2.37);
    if (slow > 0.8) return hash1(Math.floor(t * 13) + seed * 9.1) > 0.42 ? 1 : 0.12;
    return hash1(Math.floor(t * 11) + seed * 5.3) > 0.035 ? 1 : 0.15;
  }

  function drawCityLive(ctx, lt, layer) {
    // layer 0 = behind dragon, layer 1 = foreground
    if (layer === 0) {
      // live flickering signs
      for (const s of SIGNS) if (s.live) {
        const a = flick(lt, s.seed);
        ctx.save(); ctx.globalAlpha = a; signText(ctx, s); ctx.restore();
        if (a < 0.5) { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = 'rgba(4,5,16,.42)'; roundRectPath(ctx, s.x + 3, s.y + 3, s.w - 6, s.h - 6, 3); ctx.fill(); ctx.restore(); }
      }
      // soft drifting ground mist
      softBlob(ctx, 430 + Math.sin(lt * 0.25) * 50, 470, 260, 34, '#ff5aae', 0.13);
      softBlob(ctx, 880 - Math.sin(lt * 0.22) * 46, 478, 280, 36, '#4cd9ff', 0.11);
      // puddle ripples
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 14; k++) {
        const baseX = 250 + hash1(k * 3.7) * 780, baseY = 520 + hash1(k * 7.1) * 160;
        const ph = fract(lt * (0.55 + hash1(k) * 0.4) + hash1(k * 1.9)), col = k % 3 === 0 ? MG : (k % 3 === 1 ? CY : YL);
        const rx = (10 + hash1(k * 2.2) * 26) * (0.3 + ph * 1.6) * (0.5 + (baseY - 500) / 220);
        ctx.strokeStyle = rgba(col, 0.3 * (1 - ph)); ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(baseX, baseY, rx, rx * 0.26, 0, 0, TAU); ctx.stroke();
        if (ph > 0.35) { ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.ellipse(baseX, baseY, rx * 1.7, rx * 0.44, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
      }
      ctx.restore();
      // flying cars with light trails
      for (let k = 0; k < 3; k++) {
        const dir = k % 2 === 0 ? 1 : -1, sp = 95 + k * 28, yy = 328 + k * 22;
        const px = wrap(lt * sp + k * 420, W + 320) - 160, x0 = dir > 0 ? px : W - px;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const tg = ctx.createLinearGradient(x0, 0, x0 - dir * 110, 0);
        tg.addColorStop(0, k === 1 ? rgba(MG, .7) : rgba(CY, .7)); tg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.strokeStyle = tg; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 - dir * 110, yy - 2); ctx.stroke();
        ctx.fillStyle = '#080a1e'; ctx.beginPath(); ctx.ellipse(x0, yy, 14, 4.6, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = rgba(k === 1 ? MG : CY, .95); ctx.fillRect(x0 + dir * 11, yy - 3, 4, 2.4);
        ctx.restore();
      }
      // light beams sweeping up from the street
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [bx, col, ph] of [[236, MG, 0.2], [1050, CY, 1.4], [640, PU, 2.6]]) {
        const a = 0.05 + 0.04 * Math.sin(lt * 0.8 + ph);
        const gg = ctx.createLinearGradient(bx, 470, bx, 40);
        gg.addColorStop(0, rgba(col, a * 2.2)); gg.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(bx - 22, 470); ctx.lineTo(bx + 22, 470); ctx.lineTo(bx + 120, 20); ctx.lineTo(bx - 120, 20); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      // rain behind the dragon
      drawRain(ctx, lt, 92, 0.26, 1);
    } else {
      // foreground rain
      drawRain(ctx, lt, 46, 0.36, 2);
    }
  }

  function drawRain(ctx, lt, count, alpha, seedOff) {
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const sp = 620 + hash1(i * 3.1 + seedOff) * 520;
      const len = 14 + hash1(i * 5.7 + seedOff) * 30;
      const px = wrap(hash1(i * 1.7 + seedOff) * (W + 200) - lt * sp * 0.22, W + 200) - 100;
      const py = wrap(hash1(i * 7.3 + seedOff) * H + lt * sp, H + 80) - 40;
      const dx = -len * 0.25;
      ctx.strokeStyle = 'rgba(176,232,255,' + (alpha * (0.35 + hash1(i * 2.9) * 0.65)).toFixed(3) + ')';
      ctx.lineWidth = 1 + hash1(i * 9.1) * 0.7;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + dx, py + len); ctx.stroke();
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------ neon dragon */
  function bloom(ctx, color, width, pathFn, alpha = 1) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = rgba(color, 0.11 * alpha); ctx.lineWidth = width * 4.8; pathFn(); ctx.stroke();
    ctx.strokeStyle = rgba(color, 0.26 * alpha); ctx.lineWidth = width * 2.4; pathFn(); ctx.stroke();
    ctx.strokeStyle = rgba(color, 0.95 * alpha); ctx.lineWidth = width; pathFn(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.72 * alpha).toFixed(3) + ')'; ctx.lineWidth = Math.max(0.65, width * 0.36); pathFn(); ctx.stroke();
    ctx.restore();
  }

  function drawCyberLeg(ctx, leg, rig, far) {
    const sc = leg.sc;
    const cU = far ? PU : CY, cL = far ? MG : CY, cJ = far ? MG : YL;
    const a = far ? 0.62 : 1;
    // dark glass limbs
    for (const [p0, p1, w0, w1] of [[leg.root, leg.elbow, leg.w1 * 0.6, leg.w2 * 0.64], [leg.elbow, leg.wrist, leg.w2 * 0.64, leg.w3 * 0.7]]) {
      limbCapsule(ctx, p0, p1, w0, w1);
      ctx.fillStyle = 'rgba(7,8,28,.88)'; ctx.fill();
      ctx.strokeStyle = rgba(cU, 0.42 * a); ctx.lineWidth = 1.6 * sc; ctx.stroke();
    }
    // claws: glass blades with glowing seams
    for (let t = 0; t < leg.claws.length; t++) {
      const cp = catmull(leg.claws[t], 4);
      ribbonPath(ctx, cp, 8.2 * sc, 1.0 * sc, 0.86); ctx.fillStyle = 'rgba(7,8,28,.8)'; ctx.fill();
      const cc = far ? PU : (t % 2 ? CY : MG);
      bloom(ctx, cc, 1.9 * sc, () => { ctx.beginPath(); smoothOpenPath(ctx, cp, true, 0.5); }, a * 0.9);
    }
    // palm node
    ctx.beginPath(); ctx.arc(leg.hand[0], leg.hand[1], 7.5 * sc, 0, TAU); ctx.fillStyle = 'rgba(6,7,24,.9)'; ctx.fill();
    bloom(ctx, cJ, 1.8 * sc, () => { ctx.beginPath(); ctx.arc(leg.hand[0], leg.hand[1], 6.4 * sc, 0, TAU); }, a);
    // upper & lower emissive struts
    bloom(ctx, cU, 2.9 * sc, () => { ctx.beginPath(); ctx.moveTo(leg.root[0], leg.root[1]); ctx.lineTo(leg.elbow[0], leg.elbow[1]); }, a);
    bloom(ctx, cL, 2.4 * sc, () => { ctx.beginPath(); ctx.moveTo(leg.elbow[0], leg.elbow[1]); ctx.lineTo(leg.wrist[0], leg.wrist[1]); }, a);
    // joint rings
    bloom(ctx, cJ, 2.0 * sc, () => { ctx.beginPath(); ctx.arc(leg.elbow[0], leg.elbow[1], 8.6 * sc, 0, TAU); }, a);
    ctx.beginPath(); ctx.arc(leg.elbow[0], leg.elbow[1], 5.6 * sc, 0, TAU); ctx.fillStyle = 'rgba(6,7,24,.92)'; ctx.fill();
    ctx.beginPath(); ctx.arc(leg.elbow[0], leg.elbow[1], 2.3 * sc, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
    bloom(ctx, far ? MG : CY, 1.6 * sc, () => { ctx.beginPath(); ctx.arc(leg.wrist[0], leg.wrist[1], 5.8 * sc, 0, TAU); }, a);
  }

  function drawHoloFins(ctx, rig) {
    const sc = rig.scale;
    for (const k of [4, 8, 12, 16, 20, 24]) {
      const rd = rig.ridge[k];
      const tX = rd.tx, tY = rd.ty, oX = rd.ox, oY = rd.oy;
      const h = (30 + 20 * Math.sin(k / 29 * Math.PI)) * sc;
      const bF = [rd.x - tX * 9 * sc, rd.y - tY * 9 * sc];
      const bB = [rd.x + tX * 32 * sc, rd.y + tY * 32 * sc];
      const apex = [rd.x + tX * 50 * sc + oX * h, rd.y + tY * 50 * sc + oY * h];
      const ctrl = [rd.x + tX * 4 * sc + oX * h * 0.96, rd.y + tY * 4 * sc + oY * h * 0.96];
      ctx.save();
      ctx.beginPath(); ctx.moveTo(bF[0], bF[1]); ctx.quadraticCurveTo(ctrl[0], ctrl[1], apex[0], apex[1]); ctx.lineTo(bB[0], bB[1]); ctx.closePath();
      const g = ctx.createLinearGradient(bF[0], bF[1], apex[0], apex[1]);
      g.addColorStop(0, 'rgba(25,230,255,.34)'); g.addColorStop(0.55, 'rgba(80,120,255,.3)'); g.addColorStop(1, 'rgba(255,46,136,.5)');
      ctx.fillStyle = g; ctx.fill();
      // scanlines inside the holo panel
      ctx.save(); ctx.clip();
      ctx.strokeStyle = 'rgba(5,8,28,.34)'; ctx.lineWidth = 1.5 * sc;
      for (let q = 1; q <= 3; q++) {
        const px = rd.x + tX * (q * 14) * sc + oX * h * q * 0.22, py = rd.y + tY * (q * 14) * sc + oY * h * q * 0.22;
        ctx.beginPath(); ctx.moveTo(px - 50 * sc, py); ctx.lineTo(px + 50 * sc, py); ctx.stroke();
      }
      ctx.restore();
      bloom(ctx, CY, 1.8 * sc, () => { ctx.beginPath(); ctx.moveTo(bF[0], bF[1]); ctx.quadraticCurveTo(ctrl[0], ctrl[1], apex[0], apex[1]); }, 0.9);
      bloom(ctx, MG, 1.4 * sc, () => { ctx.beginPath(); ctx.moveTo(apex[0], apex[1]); ctx.lineTo(bB[0], bB[1]); }, 0.8);
      // tip node
      ctx.beginPath(); ctx.arc(apex[0], apex[1], 3.6 * sc, 0, TAU); ctx.fillStyle = '#9ff7ff'; ctx.fill();
      ctx.restore();
    }
  }

  function drawCyberHead(ctx, rig, lt) {
    const h = rig.head, s = h.scale;
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.angle); ctx.scale(s, s);
    // antlers — neon tubes
    for (const a of rig.antlers) {
      const near = !a.far, col = near ? MG : PU, col2 = near ? CY : MG, al = near ? 1 : 0.62;
      const main = catmull(a.main, 4);
      bloom(ctx, col, near ? 3.8 : 3.2, () => { ctx.beginPath(); smoothOpenPath(ctx, main, true, 0.5); }, al);
      for (const tn of a.tines) {
        const cp = catmull(tn, 4);
        bloom(ctx, col, near ? 2.8 : 2.3, () => { ctx.beginPath(); smoothOpenPath(ctx, cp, true, 0.5); }, al);
        // branch node
        ctx.beginPath(); ctx.arc(tn[0][0], tn[0][1], 3.4, 0, TAU); ctx.fillStyle = 'rgba(6,7,24,.95)'; ctx.fill();
        ctx.beginPath(); ctx.arc(tn[0][0], tn[0][1], 2.0, 0, TAU); ctx.fillStyle = col2; ctx.fill();
        // glowing tip
        const tp = tn[tn.length - 1];
        ctx.beginPath(); ctx.arc(tp[0], tp[1], 2.8, 0, TAU); ctx.fillStyle = '#eaffff'; ctx.fill();
        ctx.beginPath(); ctx.arc(tp[0], tp[1], 5.2, 0, TAU); ctx.fillStyle = rgba(col2, .28); ctx.fill();
      }
      // crown node
      const tp = a.main[a.main.length - 1];
      ctx.beginPath(); ctx.arc(tp[0], tp[1], 2.8, 0, TAU); ctx.fillStyle = '#eaffff'; ctx.fill();
    }
    // mouth cavity
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.mouth, 0.45); ctx.fillStyle = '#150622'; ctx.fill();
    const mg = ctx.createRadialGradient(42, 13, 1, 42, 13, 25);
    mg.addColorStop(0, 'rgba(255,46,136,.85)'); mg.addColorStop(0.55, 'rgba(154,92,255,.35)'); mg.addColorStop(1, 'rgba(25,230,255,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(42, 14, 24, 10, 0.08, 0, TAU); ctx.fill();
    // lower jaw
    ctx.save(); ctx.translate(HEAD.hinge[0], HEAD.hinge[1]); ctx.rotate(h.jaw); ctx.translate(-HEAD.hinge[0], -HEAD.hinge[1]);
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.jaw, 0.45);
    const jg = ctx.createLinearGradient(0, 10, 0, 32); jg.addColorStop(0, 'rgba(28,20,66,.95)'); jg.addColorStop(1, 'rgba(9,9,30,.95)');
    ctx.fillStyle = jg; ctx.fill();
    bloom(ctx, MG, 2.3, () => { ctx.beginPath(); smoothClosedPath(ctx, HEAD.jaw, 0.45); }, 0.95);
    for (const tt of HEAD.teethLower) { ctx.beginPath(); polyPath(ctx, tt, true); ctx.fillStyle = '#d9fdff'; ctx.fill(); }
    ctx.restore();
    // upper skull — dark glass with cyan rim
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.upper, 0.48);
    const ug = ctx.createLinearGradient(0, -42, 0, 22); ug.addColorStop(0, 'rgba(26,26,72,.95)'); ug.addColorStop(0.5, 'rgba(12,13,42,.95)'); ug.addColorStop(1, 'rgba(20,8,42,.96)');
    ctx.fillStyle = ug; ctx.fill();
    ctx.save(); ctx.beginPath(); smoothClosedPath(ctx, HEAD.upper, 0.48); ctx.clip();
    // internal circuit seams
    ctx.strokeStyle = rgba(CY, .42); ctx.lineWidth = 1.6; ctx.beginPath(); smoothOpenPath(ctx, [[-30, -5], [-10, -12], [14, -8], [38, -12], [52, -16]], true, 0.5); ctx.stroke();
    ctx.strokeStyle = rgba(MG, .5); ctx.lineWidth = 1.8; ctx.beginPath(); smoothOpenPath(ctx, [[48, 4], [62, -2], [78, -8]], true, 0.5); ctx.stroke();
    // glass sheen
    ctx.strokeStyle = 'rgba(160,240,255,.20)'; ctx.lineWidth = 5; ctx.beginPath(); smoothOpenPath(ctx, [[-22, -26], [-8, -34], [8, -35], [24, -29]], true, 0.5); ctx.stroke();
    // node dots
    for (const [nx, ny] of [[-12, -20], [6, -24], [32, -22], [58, -19]]) { ctx.beginPath(); ctx.arc(nx, ny, 1.7, 0, TAU); ctx.fillStyle = rgba(CY, .85); ctx.fill(); }
    ctx.restore();
    bloom(ctx, CY, 2.7, () => { ctx.beginPath(); smoothClosedPath(ctx, HEAD.upper, 0.48); }, 0.98);
    // brow & cheek neon seams
    bloom(ctx, CY, 2.5, () => { ctx.beginPath(); smoothOpenPath(ctx, HEAD.brow, true, 0.5); }, 0.98);
    bloom(ctx, MG, 1.7, () => { ctx.beginPath(); smoothOpenPath(ctx, HEAD.cheek, true, 0.5); }, 0.8);
    // nostril ring
    bloom(ctx, MG, 1.7, () => { ctx.beginPath(); ctx.ellipse(70, -11, 5.2, 3.2, -0.3, 0, TAU); }, 0.95);
    // upper teeth
    for (const tt of HEAD.teethUpper) { ctx.beginPath(); polyPath(ctx, tt, true); ctx.fillStyle = '#e7feff'; ctx.fill(); }
    // glowing eye
    const ex = HEAD.eye[0], ey = HEAD.eye[1];
    const eg = ctx.createRadialGradient(ex, ey, 0, ex, ey, 22); eg.addColorStop(0, rgba(CY, .45)); eg.addColorStop(1, rgba(CY, 0));
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, 22, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(HEAD.eye[4]);
    bloom(ctx, MG, 2.0, () => { ctx.beginPath(); ctx.ellipse(0, 0, 10.2, 6.6, 0, 0, TAU); }, 1);
    ctx.beginPath(); ctx.ellipse(0, 0, 7.3, 4.2, 0, 0, TAU); ctx.fillStyle = '#c8fbff'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.4, 0, 1.6, 3.9, 0, 0, TAU); ctx.fillStyle = '#071021'; ctx.fill();
    ctx.beginPath(); ctx.arc(-2.4, -1.3, 1.1, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.restore();
    // jaw joint light
    ctx.beginPath(); ctx.arc(2, 14, 4.4, 0, TAU); ctx.fillStyle = 'rgba(6,7,24,.95)'; ctx.fill();
    bloom(ctx, YL, 1.6, () => { ctx.beginPath(); ctx.arc(2, 14, 3.2, 0, TAU); }, 0.95);
    ctx.restore();
  }

  function drawCyberDragon(ctx, rig, lt) {
    const sc = rig.scale, fr = rig.frames;
    /* tail holographic ribbons */
    for (let j = 0; j < rig.tailTuft.length; j++) {
      const t = rig.tailTuft[j], cp = catmull(t.pts, 3), p0 = t.pts[0], p1 = t.pts[8];
      const g = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
      g.addColorStop(0, 'rgba(25,230,255,.82)'); g.addColorStop(0.55, 'rgba(154,92,255,.55)'); g.addColorStop(1, 'rgba(255,46,136,.06)');
      ribbonPath(ctx, cp, t.w * 0.95, 0.8 * sc, 0.9); ctx.fillStyle = g; ctx.fill();
      bloom(ctx, j % 2 ? MG : CY, 1.5 * sc, () => { ctx.beginPath(); smoothOpenPath(ctx, t.pts, true, 0.5); }, 0.8);
      // pixel shards drifting from the tail
      for (let k = 0; k < 3; k++) {
        const ph = fract(lt * 0.75 + j * 0.23 + k * 0.37);
        const bx = lerp(p0[0], p1[0], 0.55 + ph * 0.4) + Math.sin(k * 2.1 + j) * 12 * sc, by = lerp(p0[1], p1[1], 0.55 + ph * 0.4) + ph * 14 * sc;
        ctx.fillStyle = rgba(k % 2 ? MG : CY, 0.75 * (1 - ph)); ctx.fillRect(bx, by, (3.2 + k) * sc * (1 - ph * 0.4), (3.2 + k) * sc * (1 - ph * 0.4));
      }
    }
    /* far legs */
    for (const leg of rig.legs) if (leg.far) drawCyberLeg(ctx, leg, rig, true);
    /* mane — streaming neon ribbons */
    for (let j = 0; j < rig.mane.length; j++) {
      const m = rig.mane[j], cp = catmull(m.pts, 3), p0 = m.pts[0], p1 = m.pts[8];
      const g = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
      if (j % 2 === 0) { g.addColorStop(0, 'rgba(25,230,255,.8)'); g.addColorStop(0.55, 'rgba(90,120,255,.5)'); g.addColorStop(1, 'rgba(255,46,136,.05)'); }
      else { g.addColorStop(0, 'rgba(255,46,136,.78)'); g.addColorStop(0.55, 'rgba(154,92,255,.5)'); g.addColorStop(1, 'rgba(25,230,255,.05)'); }
      ribbonPath(ctx, cp, m.w * 0.9, 0.8 * sc, 0.9); ctx.fillStyle = g; ctx.fill();
      bloom(ctx, j % 2 ? MG : CY, 1.35 * sc, () => { ctx.beginPath(); smoothOpenPath(ctx, m.pts.slice(1, 8), true, 0.5); }, 0.62);
    }
    /* body — dark glass filled with circuit scales, neon rim */
    let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
    for (const f of fr) { bx0 = Math.min(bx0, f.x); bx1 = Math.max(bx1, f.x); by0 = Math.min(by0, f.y); by1 = Math.max(by1, f.y); }
    ctx.save(); bodyPath(ctx, rig); ctx.clip();
    const glass = ctx.createLinearGradient(0, by0 - 40, 0, by1 + 50);
    glass.addColorStop(0, 'rgba(8,9,30,.93)'); glass.addColorStop(0.45, 'rgba(14,11,44,.88)');
    glass.addColorStop(0.8, 'rgba(46,13,74,.82)'); glass.addColorStop(1, 'rgba(80,17,88,.76)');
    ctx.fillStyle = glass; ctx.fillRect(bx0 - 80, by0 - 80, bx1 - bx0 + 160, by1 - by0 + 180);
    // soft magenta belly wash
    const bw = ctx.createLinearGradient(0, (by0 + by1) / 2, 0, by1 + 20);
    bw.addColorStop(0, 'rgba(255,46,136,0)'); bw.addColorStop(1, 'rgba(255,46,136,.22)');
    ctx.fillStyle = bw; ctx.fillRect(bx0 - 80, (by0 + by1) / 2, bx1 - bx0 + 160, (by1 - by0) / 2 + 160);

    // glowing scale lattice
    for (let i = 2; i <= rig.N - 3; i++) {
      const f = fr[i], ang = Math.atan2(f.fwdY, f.fwdX), r = f.r;
      if (r < 9 * sc) continue;
      const lanes = (i % 2 === 0) ? [-0.44, 0.12] : [-0.1, 0.44];
      for (let li = 0; li < lanes.length; li++) {
        const l = lanes[li], cx = f.x + f.downX * r * l, cy = f.y + f.downY * r * l;
        const col = ((i + li) % 5 === 0) ? MG : CY;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
        ctx.beginPath(); ctx.arc(0, 0, r * 0.46, 0.13 * Math.PI, 0.87 * Math.PI);
        ctx.strokeStyle = rgba(col, 0.16); ctx.lineWidth = 4.6 * Math.max(0.8, sc); ctx.stroke();
        ctx.strokeStyle = rgba(col, 0.68); ctx.lineWidth = 1.35 * Math.max(0.8, sc); ctx.stroke();
        ctx.restore();
      }
    }
    // belly plate seams + luminous nodes
    for (let i = 4; i <= rig.N - 4; i += 2) {
      const f = fr[i], r = f.r;
      ctx.strokeStyle = rgba(MG, 0.78); ctx.lineWidth = 1.8 * Math.max(0.8, sc); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(f.x + f.downX * r * 0.48, f.y + f.downY * r * 0.48);
      ctx.quadraticCurveTo(f.x + f.downX * r * 0.7 - f.fwdX * r * 0.14, f.y + f.downY * r * 0.7 - f.fwdY * r * 0.14,
                           f.x + f.downX * r * 0.86, f.y + f.downY * r * 0.86); ctx.stroke();
    }
    // circuit traces on the upper flank
    for (let i = 5; i <= rig.N - 5; i += 4) {
      const f = fr[i], r = f.r;
      const p0 = [f.x - f.downX * r * 0.5, f.y - f.downY * r * 0.5];
      const p1 = [p0[0] + f.fwdX * 10 * sc, p0[1] + f.fwdY * 10 * sc];
      const p2 = [p1[0] - f.downX * 5 * sc, p1[1] - f.downY * 5 * sc];
      ctx.strokeStyle = rgba(CY, .58); ctx.lineWidth = 1.2 * sc; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      ctx.fillStyle = rgba(YL, .85); ctx.beginPath(); ctx.arc(p2[0], p2[1], 1.7 * sc, 0, TAU); ctx.fill();
    }
    ctx.restore();
    // glass sheen along the upper body
    ctx.save(); bodyPath(ctx, rig); ctx.clip();
    ctx.strokeStyle = 'rgba(160,240,255,.16)'; ctx.lineWidth = 6 * sc; ctx.lineCap = 'round';
    ctx.beginPath(); for (let i = 3; i <= rig.N - 3; i++) { const f = fr[i]; const X = f.x - f.downX * f.r * 0.55, Y = f.y - f.downY * f.r * 0.55; if (i === 3) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); } ctx.stroke();
    ctx.restore();
    // neon rims
    bloom(ctx, CY, 2.9 * Math.max(0.8, sc), () => { ctx.beginPath(); for (let i = 0; i < rig.N; i++) { const f = fr[i]; const X = f.x - f.downX * f.r, Y = f.y - f.downY * f.r; if (!i) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); } }, 1);
    bloom(ctx, MG, 2.3 * Math.max(0.8, sc), () => { ctx.beginPath(); for (let i = 0; i < rig.N; i++) { const f = fr[i]; const X = f.x + f.downX * f.r, Y = f.y + f.downY * f.r; if (!i) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); } }, 0.88);

    /* holographic dorsal fins */
    drawHoloFins(ctx, rig);
    /* near legs */
    for (const leg of rig.legs) if (!leg.far) drawCyberLeg(ctx, leg, rig, false);
    /* head */
    drawCyberHead(ctx, rig, lt);
    /* beard ribbons */
    for (let b = 0; b < rig.beard.length; b++) {
      const bd = rig.beard[b], cp = catmull(bd.pts, 3);
      const g = ctx.createLinearGradient(bd.pts[0][0], bd.pts[0][1], bd.pts[4][0], bd.pts[4][1]);
      g.addColorStop(0, b % 2 ? 'rgba(25,230,255,.78)' : 'rgba(255,46,136,.8)'); g.addColorStop(1, b % 2 ? 'rgba(154,92,255,.08)' : 'rgba(25,230,255,.08)');
      ribbonPath(ctx, cp, bd.w * 0.95, 0.8 * sc, 0.9); ctx.fillStyle = g; ctx.fill();
      bloom(ctx, b % 2 ? CY : MG, 1.2 * sc, () => { ctx.beginPath(); smoothOpenPath(ctx, bd.pts, true, 0.5); }, 0.65);
    }
    /* whiskers — fiber-optic light trails */
    for (let w = 0; w < rig.whiskers.length; w++) {
      const wk = rig.whiskers[w], P = wk.pts, cp = catmull(P, 3), col = w === 0 ? CY : MG;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // dark contrast underlay
      ctx.strokeStyle = 'rgba(3,5,20,.55)'; ctx.lineWidth = 9 * sc; ctx.beginPath(); smoothOpenPath(ctx, cp, true, 0.5); ctx.stroke();
      ctx.restore();
      bloom(ctx, col, 2.5 * sc, () => { ctx.beginPath(); smoothOpenPath(ctx, cp, true, 0.5); }, 1);
      // bright base point
      ctx.beginPath(); ctx.arc(P[0][0], P[0][1], 4.2 * sc, 0, TAU); ctx.fillStyle = '#f2ffff'; ctx.fill();
      // travelling light pulses
      for (let k = 0; k < 2; k++) {
        const u = fract(lt * 0.52 + w * 0.37 + k * 0.5);
        const p = polyAt(cp, u);
        const pg = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 11 * sc);
        pg.addColorStop(0, 'rgba(255,255,255,.95)'); pg.addColorStop(0.35, rgba(col, .8)); pg.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(p[0], p[1], 11 * sc, 0, TAU); ctx.fill();
      }
      // tip spark
      const tp = P[12];
      const tg = ctx.createRadialGradient(tp[0], tp[1], 0, tp[0], tp[1], 13 * sc);
      tg.addColorStop(0, 'rgba(255,255,255,.95)'); tg.addColorStop(0.35, rgba(col, .7)); tg.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(tp[0], tp[1], 13 * sc, 0, TAU); ctx.fill();
    }
    /* floating holo glyphs shed by the dragon */
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const glyphs = ['龍', '雲', '電', '01', '10', '雨', '夜', '龍', '0', '5'];
    for (let k = 0; k < glyphs.length; k++) {
      const ph = fract(lt * 0.24 + hash1(k * 3.1)); const fi = Math.floor(lerp(2, rig.N - 8, hash1(k * 5.7)));
      const f = fr[fi];
      const px = f.x - f.fwdX * (60 + ph * 130) * sc - f.downX * (24 + hash1(k) * 40) * sc;
      const py = f.y - f.fwdY * (60 + ph * 130) * sc - f.downY * (24 + hash1(k) * 40) * sc - ph * 26 * sc;
      ctx.globalAlpha = 0.55 * Math.sin(Math.min(1, ph * 3) * Math.PI / 2) * (1 - ph);
      ctx.font = '700 ' + (12 + (k % 3) * 3) + 'px ' + (k % 4 === 3 ? FONT_MONO : FONT_SANS);
      ctx.fillStyle = k % 2 ? MG : CY; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(glyphs[k], px, py);
    }
    ctx.restore();
  }

  function drawLabel(ctx, lt) {
    ctx.save();
    const x0 = 44, y0 = 36, w = 384, h = 64;
    const g = ctx.createLinearGradient(x0, y0, x0 + w, y0 + h);
    g.addColorStop(0, 'rgba(8,10,30,.92)'); g.addColorStop(1, 'rgba(20,8,40,.9)');
    roundRectPath(ctx, x0, y0, w, h, 6); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.shadowColor = CY; ctx.shadowBlur = 16; ctx.strokeStyle = rgba(CY, .8); ctx.lineWidth = 2.2;
    roundRectPath(ctx, x0, y0, w, h, 6); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; roundRectPath(ctx, x0 + 3, y0 + 3, w - 6, h - 6, 4); ctx.stroke();
    // magenta accent corner
    ctx.save(); ctx.shadowColor = MG; ctx.shadowBlur = 12; ctx.strokeStyle = MG; ctx.lineWidth = 3.4; ctx.lineCap = 'square';
    ctx.beginPath(); ctx.moveTo(x0 + 30, y0 + 1); ctx.lineTo(x0 + 1, y0 + 1); ctx.lineTo(x0 + 1, y0 + 30); ctx.stroke(); ctx.restore();
    // title with glow
    ctx.save(); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.font = '900 28px ' + FONT_SANS;
    ctx.shadowColor = CY; ctx.shadowBlur = 16; ctx.fillStyle = CY; ctx.fillText('伍 · 霓虹夜行', x0 + 26, y0 + 25);
    ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.fillText('伍 · 霓虹夜行', x0 + 26, y0 + 25);
    ctx.font = '600 12.5px ' + FONT_MONO; ctx.fillStyle = rgba(MG, .92); ctx.shadowColor = MG; ctx.shadowBlur = 8;
    ctx.fillText('NEON NIGHT · SECTOR 05 · 九龍', x0 + 28, y0 + 48);
    ctx.restore();
    // live status LED
    const on = flick(lt, 9) > 0.5;
    ctx.beginPath(); ctx.arc(x0 + w - 22, y0 + 23, 4.2, 0, TAU); ctx.fillStyle = on ? '#ff5a9c' : 'rgba(255,90,156,.25)'; ctx.fill();
    if (on) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(x0 + w - 23.2, y0 + 21.8, 1.4, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  function draw(ctx, lt, rig) {
    ctx.drawImage(bg, 0, 0, W, H);
    drawCityLive(ctx, lt, 0);
    drawCyberDragon(ctx, rig, lt);
    drawCityLive(ctx, lt, 1);
    // subtle CRT scanlines over the whole plate
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.10)';
    for (let yy = 20; yy < H - 20; yy += 4) ctx.fillRect(20, yy, W - 40, 1);
    ctx.restore();
    drawLabel(ctx, lt);
  }

  return { id: 'cyber', init, draw, label: '霓虹夜行 · 赛博' };
})();
WORLDS.push(CyberWorld);

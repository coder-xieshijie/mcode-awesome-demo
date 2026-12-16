/* ==========================================================================
   24-mech.js — World 4 · 机关木龙 (Procedural mechanical dragon)
   Gears, pistons, linked armour plates, hoses, cable whiskers and pipe antlers.
   Everything is articulated from the shared rig; secondary motion comes from
   gears turning, joint gears spinning, piston rods sliding and jaw cylinders.
   ========================================================================== */
const MechWorld = (() => {
  const DARK = '#120d09';
  const GEAR_COLS = {
    brass:  ['#ffe2a0', '#cf9141', '#6c431b'],
    copper: ['#ffbf8c', '#b46033', '#5c2d17'],
    steel:  ['#e0eff2', '#718c94', '#2a3c44'],
    dark:   ['#70848b', '#33454c', '#111a1f']
  };
  let bg = null;

  function drawGear(ctx, x, y, r, teeth, rot, kind = 'brass') {
    const c = GEAR_COLS[kind] || GEAR_COLS.brass;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const n = teeth * 4;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n, ph = i % 4;
      const rr = ph === 0 ? r * 0.84 : ph === 1 ? r * 0.98 : ph === 2 ? r * 1.15 : r * 1.0;
      const X = Math.cos(a) * rr, Y = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(-r * 0.7, -r * 0.85, r * 0.7, r * 0.85);
    g.addColorStop(0, c[0]); g.addColorStop(0.52, c[1]); g.addColorStop(1, c[2]);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(12,8,5,.9)'; ctx.lineWidth = Math.max(1.3, r * 0.05); ctx.lineJoin = 'round'; ctx.stroke();
    // recessed web
    ctx.beginPath(); ctx.arc(0, 0, r * 0.67, 0, TAU); ctx.fillStyle = 'rgba(12,8,5,.28)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,238,198,.34)'; ctx.lineWidth = Math.max(1, r * 0.035); ctx.stroke();
    // lightening holes
    const holes = r > 22 ? 5 : 4;
    for (let k = 0; k < holes; k++) {
      const a = k * TAU / holes + 0.3;
      ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.43, Math.sin(a) * r * 0.43, r * (r > 26 ? 0.16 : 0.14), 0, TAU);
      ctx.fillStyle = '#0a1115'; ctx.fill();
    }
    // hub
    const hg = ctx.createRadialGradient(-r * 0.08, -r * 0.1, r * 0.02, 0, 0, r * 0.29);
    hg.addColorStop(0, c[0]); hg.addColorStop(0.6, c[1]); hg.addColorStop(1, c[2]);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, TAU); ctx.fillStyle = hg; ctx.fill();
    ctx.strokeStyle = 'rgba(12,8,5,.85)'; ctx.lineWidth = Math.max(1.1, r * 0.045); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.085, 0, TAU); ctx.fillStyle = '#0c1216'; ctx.fill();
    // sheen
    ctx.beginPath(); ctx.arc(0, 0, r * 0.78, -2.5, -1.15);
    ctx.strokeStyle = 'rgba(255,246,218,.42)'; ctx.lineWidth = Math.max(1.4, r * 0.05); ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
  }

  function bolt(ctx, x, y, r, hi = '#f5d48f', low = '#7a5126') {
    ctx.beginPath(); ctx.arc(x, y, r + 1.0, 0, TAU); ctx.fillStyle = DARK; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = low; ctx.fill();
    ctx.beginPath(); ctx.arc(x - r * 0.2, y - r * 0.22, r * 0.7, 0, TAU); ctx.fillStyle = hi; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r * 0.24, 0, TAU); ctx.fillStyle = 'rgba(20,12,6,.8)'; ctx.fill();
  }
  function line(ctx, a, b, col, w) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  function softBlob(ctx, px, py, r, col, a) {
    const g = ctx.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, rgba(col, a)); g.addColorStop(0.55, rgba(col, a * 0.5)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
  }

  /* ------------------------------------------------------------- background */
  function init() {
    bg = makeBgCache(x => {
      const r = rng(4401);
      // engine hall atmosphere
      let g = x.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#0a1116'); g.addColorStop(0.5, '#12202a'); g.addColorStop(1, '#091015');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // big furnace glow (lower-left) & cool light (upper-right)
      let rg = x.createRadialGradient(190, 620, 10, 190, 620, 470);
      rg.addColorStop(0, 'rgba(255,150,60,.38)'); rg.addColorStop(0.45, 'rgba(255,110,40,.12)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = rg; x.fillRect(0, 200, 760, 560);
      rg = x.createRadialGradient(1080, 150, 10, 1080, 150, 520);
      rg.addColorStop(0, 'rgba(90,220,230,.16)'); rg.addColorStop(0.5, 'rgba(70,160,190,.06)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = rg; x.fillRect(520, 0, 760, 620);

      // blueprint grid and central schematic dial
      x.save();
      x.strokeStyle = 'rgba(108,220,224,.075)'; x.lineWidth = 1;
      for (let gx = 36; gx < W; gx += 46) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
      for (let gy = 24; gy < H; gy += 46) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
      x.strokeStyle = 'rgba(120,230,235,.16)'; x.lineWidth = 1.4;
      const dx = 650, dy = 356;
      for (const rr of [150, 238, 318]) { x.beginPath(); x.arc(dx, dy, rr, 0, TAU); x.stroke(); }
      for (let k = 0; k < 36; k++) {
        const a = k * TAU / 36, r1 = k % 3 === 0 ? 224 : 230, r2 = 238;
        x.beginPath(); x.moveTo(dx + Math.cos(a) * r1, dy + Math.sin(a) * r1); x.lineTo(dx + Math.cos(a) * r2, dy + Math.sin(a) * r2); x.stroke();
      }
      x.setLineDash([8, 10]); x.beginPath(); x.moveTo(dx - 360, dy); x.lineTo(dx + 360, dy); x.moveTo(dx, dy - 270); x.lineTo(dx, dy + 270); x.stroke(); x.setLineDash([]);
      // schematic gear diagram at centre
      x.strokeStyle = 'rgba(120,230,235,.11)'; x.lineWidth = 2;
      x.beginPath(); x.arc(dx, dy, 82, 0, TAU); x.stroke();
      for (let k = 0; k < 20; k++) { const a = k * TAU / 20; x.beginPath(); x.arc(dx + Math.cos(a) * 96, dy + Math.sin(a) * 96, 10, 0, TAU); x.stroke(); }
      x.beginPath(); for (let k = 0; k <= 40; k++) { const a = k * TAU / 40, rr = k % 2 ? 120 : 132; const X = dx + Math.cos(a) * rr, Y = dy + Math.sin(a) * rr; if (!k) x.moveTo(X, Y); else x.lineTo(X, Y); } x.stroke();
      // blueprint drafting labels
      x.fillStyle = 'rgba(130,225,230,.24)'; x.font = '600 15px ' + FONT_MONO;
      x.fillText('MK-IV  ·  LOONG DRIVE', 570, 122); x.fillText('R 238  /  T 3600', 910, 620);
      x.font = '700 26px ' + FONT_SERIF; x.fillText('機 關 龍 圖', 588, 660);
      x.restore();

      /* structural columns & top beam (riveted girders) */
      x.fillStyle = '#0b1318';
      x.fillRect(20, 20, 34, H - 40); x.fillRect(W - 54, 20, 34, H - 40);
      x.fillRect(20, 20, W - 40, 26); x.fillRect(20, H - 46, W - 40, 26);
      x.strokeStyle = 'rgba(160,205,215,.14)'; x.lineWidth = 1.5;
      x.strokeRect(22, 22, 30, H - 44); x.strokeRect(W - 52, 22, 30, H - 44);
      x.strokeRect(22, 22, W - 44, 22); x.strokeRect(22, H - 44, W - 44, 22);
      for (let yy = 90; yy < H - 60; yy += 74) { bolt(x, 37, yy, 4.2, '#6d858d', '#24343b'); bolt(x, W - 37, yy, 4.2, '#6d858d', '#24343b'); }
      for (let xx = 100; xx < W - 80; xx += 86) { bolt(x, xx, 33, 4.0, '#6d858d', '#24343b'); bolt(x, xx, H - 33, 4.0, '#6d858d', '#24343b'); }

      /* riveted wall panels in corners */
      const panel = (px, py, pw, ph, fill) => {
        x.fillStyle = fill; x.fillRect(px, py, pw, ph);
        x.strokeStyle = 'rgba(5,10,13,.8)'; x.lineWidth = 2.5; x.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
        x.strokeStyle = 'rgba(160,205,215,.12)'; x.lineWidth = 1.4; x.strokeRect(px + 5, py + 5, pw - 10, ph - 10);
        for (let bx = px + 16; bx < px + pw - 8; bx += 34) { bolt(x, bx, py + 11, 3.2, '#64818a', '#1f2f36'); bolt(x, bx, py + ph - 11, 3.2, '#64818a', '#1f2f36'); }
      };
      panel(60, 70, 240, 150, '#111c23'); panel(64, 500, 188, 176, '#142028');
      panel(1010, 60, 206, 128, '#101b22'); panel(1060, 492, 166, 172, '#132027');
      // vents slits on panels
      x.fillStyle = '#060c10';
      for (let k = 0; k < 4; k++) { roundRectPath(x, 82 + k * 0, 540 + k * 20, 120, 8, 4); x.fill(); }
      for (let k = 0; k < 4; k++) { roundRectPath(x, 1090 + k * 0, 520 + k * 20, 100, 8, 4); x.fill(); }

      /* copper pipes along the edges */
      function pipe(pts, w, colMid, colHi, flangeEvery) {
        x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
        x.strokeStyle = '#0a0705'; x.lineWidth = w + 6; x.beginPath(); smoothOpenPath(x, pts, true, 0.35); x.stroke();
        x.strokeStyle = colMid; x.lineWidth = w; x.beginPath(); smoothOpenPath(x, pts, true, 0.35); x.stroke();
        x.strokeStyle = colHi; x.lineWidth = w * 0.26; x.beginPath(); smoothOpenPath(x, pts, true, 0.35); x.stroke();
        // flanges as bolted collars at sampled points
        if (flangeEvery) {
          for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor(len / flangeEvery));
            for (let k = 1; k <= n; k++) {
              const q = k / n, cx = lerp(a[0], b[0], q), cy = lerp(a[1], b[1], q);
              const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
              x.save(); x.translate(cx, cy); x.rotate(ang);
              x.fillStyle = '#1a120c'; roundRectPath(x, -6, -w * 0.72, 12, w * 1.44, 3); x.fill();
              x.fillStyle = '#a7753a'; roundRectPath(x, -4.2, -w * 0.62, 8.4, w * 1.24, 2); x.fill();
              x.fillStyle = 'rgba(255,234,188,.45)'; x.fillRect(-3, -w * 0.52, 2, w * 1.04);
              bolt(x, 0, -w * 0.56, 2.2, '#e2b977', '#6f4a22'); bolt(x, 0, w * 0.56, 2.2, '#e2b977', '#6f4a22');
              x.restore();
            }
          }
        }
        x.restore();
      }
      pipe([[420, 56], [700, 58], [980, 56], [W - 26, 56], [W - 26, 260]], 18, '#8f522d', 'rgba(255,205,150,.34)', 130);
      pipe([[W - 26, 450], [W - 26, 640], [W - 120, 692]], 13, '#7b492b', 'rgba(255,205,150,.3)', 120);
      pipe([[70, 692], [360, 690], [640, 692]], 15, '#824c2c', 'rgba(255,205,150,.28)', 150);

      /* furnace boiler, left-bottom */
      x.save();
      x.fillStyle = '#0c1318'; roundRectPath(x, 58, 548, 176, 148, 14); x.fill();
      const bg1 = x.createLinearGradient(60, 548, 232, 696); bg1.addColorStop(0, '#2a3a42'); bg1.addColorStop(0.5, '#1a262d'); bg1.addColorStop(1, '#0e171c');
      x.fillStyle = bg1; roundRectPath(x, 62, 552, 168, 140, 12); x.fill();
      x.strokeStyle = 'rgba(160,210,220,.18)'; x.lineWidth = 1.5; roundRectPath(x, 66, 556, 160, 132, 10); x.stroke();
      for (const [bx, by] of [[74, 564], [218, 564], [74, 680], [218, 680]]) bolt(x, bx, by, 4.4, '#88a0a8', '#25353c');
      // round furnace door
      x.fillStyle = '#130b07'; x.beginPath(); x.arc(146, 636, 50, 0, TAU); x.fill();
      const fg = x.createRadialGradient(146, 644, 4, 146, 638, 48);
      fg.addColorStop(0, '#fff2b0'); fg.addColorStop(0.32, '#ffbe4e'); fg.addColorStop(0.68, '#e85b20'); fg.addColorStop(1, '#5c1d0d');
      x.fillStyle = fg; x.beginPath(); x.arc(146, 636, 42, 0, TAU); x.fill();
      // grate bars
      x.fillStyle = '#1b0e09';
      for (let k = -2; k <= 2; k++) { roundRectPath(x, 144 + k * 15 - 2.5, 600, 5, 72, 2); x.fill(); }
      // door ring
      x.strokeStyle = '#9c6c37'; x.lineWidth = 6; x.beginPath(); x.arc(146, 636, 47, 0, TAU); x.stroke();
      x.strokeStyle = 'rgba(255,226,170,.4)'; x.lineWidth = 1.6; x.beginPath(); x.arc(146, 636, 47, -2.6, -1.1); x.stroke();
      x.restore();
      // chimney stack on boiler
      x.fillStyle = '#17242b'; x.fillRect(176, 506, 30, 48); x.fillStyle = '#a06f39'; x.fillRect(172, 502, 38, 9);
      // pressure gauge (static bezel, live needle later)
      x.fillStyle = '#0b1115'; x.beginPath(); x.arc(1214, 276, 23, 0, TAU); x.fill();
      x.fillStyle = '#d1c29b'; x.beginPath(); x.arc(1214, 276, 17, 0, TAU); x.fill();
      x.strokeStyle = '#8f5f2d'; x.lineWidth = 4; x.beginPath(); x.arc(1214, 276, 21, 0, TAU); x.stroke();
      x.strokeStyle = '#3a2c1c'; x.lineWidth = 1.4;
      for (let k = 0; k < 9; k++) { const a = Math.PI * (0.8 + k * 0.175); x.beginPath(); x.moveTo(1214 + Math.cos(a) * 13, 276 + Math.sin(a) * 13); x.lineTo(1214 + Math.cos(a) * 16.5, 276 + Math.sin(a) * 16.5); x.stroke(); }

      // hanging chain (upper right)
      x.strokeStyle = '#33454c'; x.lineWidth = 4; x.setLineDash([10, 6]);
      x.beginPath(); x.moveTo(912, 58); x.lineTo(912, 190); x.stroke(); x.setLineDash([]);
      x.fillStyle = '#4d626a'; x.beginPath(); x.arc(912, 196, 9, 0, TAU); x.fill(); x.fillStyle = '#111a1f'; x.beginPath(); x.arc(912, 196, 4.5, 0, TAU); x.fill();

      // gear sockets (live gears are drawn over these)
      x.fillStyle = '#0a1116'; for (const [gx, gy, gr] of [[112, 166, 58], [1150, 614, 76], [1148, 110, 46], [70, 500, 44]]) { x.beginPath(); x.arc(gx, gy, gr, 0, TAU); x.fill(); }

      // hazard stripes along the very bottom corners
      function hazard(px, py, pw, ph, skew) {
        x.save(); x.beginPath(); x.rect(px, py, pw, ph); x.clip();
        x.fillStyle = '#d7a13c'; x.fillRect(px, py, pw, ph);
        x.fillStyle = '#15100b';
        for (let k = -ph; k < pw + ph; k += 30) { x.beginPath(); x.moveTo(px + k, py + ph); x.lineTo(px + k + 15, py + ph); x.lineTo(px + k + 15 + ph * skew, py); x.lineTo(px + k + ph * skew, py); x.closePath(); x.fill(); }
        x.restore();
      }
      hazard(24, H - 22, 210, 14, 0.8); hazard(W - 234, H - 22, 210, 14, 0.8);

      // fine grain / vignette
      for (let i = 0; i < 2200; i++) { x.fillStyle = r() > 0.5 ? 'rgba(200,225,230,' + (0.02 + r() * 0.05) + ')' : 'rgba(0,0,0,' + (0.05 + r() * 0.12) + ')'; x.fillRect(r() * W, r() * H, 1 + r(), 1 + r()); }
      const vg = x.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 800);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(2,5,8,.55)');
      x.fillStyle = vg; x.fillRect(0, 0, W, H);

      // riveted steel bezel frame
      x.strokeStyle = '#070c10'; x.lineWidth = 16; x.strokeRect(8, 8, W - 16, H - 16);
      x.strokeStyle = '#2a3b43'; x.lineWidth = 7; x.strokeRect(12, 12, W - 24, H - 24);
      x.strokeStyle = 'rgba(190,225,232,.28)'; x.lineWidth = 1.5; x.strokeRect(17, 17, W - 34, H - 34);
      for (let xx = 34; xx < W - 20; xx += 70) { bolt(x, xx, 12, 3.8, '#9db6bd', '#2a3d45'); bolt(x, xx, H - 12, 3.8, '#9db6bd', '#2a3d45'); }
      for (let yy = 44; yy < H - 30; yy += 70) { bolt(x, 12, yy, 3.8, '#9db6bd', '#2a3d45'); bolt(x, W - 12, yy, 3.8, '#9db6bd', '#2a3d45'); }
    });
  }

  /* -------------------------------------------------------- live background */
  function drawBackgroundLive(ctx, lt) {
    drawGear(ctx, 112, 166, 54, 19, lt * 0.46, 'brass');
    drawGear(ctx, 1150, 614, 72, 22, -lt * 0.32, 'copper');
    drawGear(ctx, 1148, 110, 40, 15, lt * 0.58, 'steel');
    drawGear(ctx, 70, 500, 38, 14, -lt * 0.5, 'brass');
    drawGear(ctx, 813, 190, 24, 11, lt * 0.9, 'dark');
    drawGear(ctx, 262, 430, 22, 10, -lt * 0.8, 'dark');
    // pressure gauge needle
    const na = -2.5 + (0.5 + 0.5 * Math.sin(lt * 1.7 + 0.6)) * 1.6 + 0.08 * Math.sin(lt * 7.3);
    ctx.save(); ctx.translate(1214, 276);
    ctx.strokeStyle = '#8f1e14'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(na) * 13, Math.sin(na) * 13); ctx.stroke();
    ctx.fillStyle = '#3b2a18'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, TAU); ctx.fill();
    ctx.restore();
    // two crank pistons along the bottom-left floor
    ctx.save();
    for (let k = 0; k < 2; k++) {
      const px = 322 + k * 62, ph = Math.sin(lt * 2.6 + k * Math.PI) * 0.5 + 0.5;
      const topY = 650 - ph * 22;
      line(ctx, [px, 692], [px, topY], '#070b0e', 19);
      line(ctx, [px, 692], [px, topY], k === 0 ? '#71868d' : '#a5773b', 12);
      line(ctx, [px - 2, 692], [px - 2, topY], 'rgba(255,240,205,.28)', 3);
      ctx.fillStyle = '#0c1318'; roundRectPath(ctx, px - 13, topY - 14, 26, 18, 4); ctx.fill();
      ctx.fillStyle = '#b17d3e'; roundRectPath(ctx, px - 10, topY - 11, 20, 12, 3); ctx.fill();
      bolt(ctx, px, topY - 5, 2.6, '#f1cf8c', '#6b4620');
    }
    line(ctx, [306, 692], [406, 692], '#0b1115', 8); line(ctx, [306, 690], [406, 690], '#5b7077', 2.4);
    ctx.restore();
    // furnace & pipe steam (soft)
    for (let k = 0; k < 4; k++) {
      const ph = fract(lt * 0.19 + k * 0.25), px = 190 + Math.sin(lt * 0.7 + k) * 12 + ph * 16, py = 500 - ph * 110;
      softBlob(ctx, px, py, 26 + ph * 44, '#d6e2e6', 0.12 * (1 - ph) * Math.sin(Math.min(1, ph * 4) * Math.PI / 2));
    }
    for (let k = 0; k < 3; k++) {
      const ph = fract(lt * 0.26 + k * 0.33), px = 1218 - ph * 30, py = 560 + Math.sin(k * 2.1 + lt) * 20;
      softBlob(ctx, px, py, 22 + ph * 38, '#cfe2e8', 0.1 * (1 - ph));
    }
  }

  function drawGaugeNeedleStatic() {}

  /* ----------------------------------------------------------------- dragon */
  const LEG_BRASS = { hi: '#fbe1a0', mid: '#c68a3f', low: '#69421c', shine: 'rgba(255,246,216,.6)', sleeve: '#8fa4aa', rod: '#c6d8dc' };
  const LEG_STEEL = { hi: '#c2d6db', mid: '#5e757d', low: '#27383f', shine: 'rgba(230,250,255,.48)', sleeve: '#7f6a48', rod: '#9fb5bb' };
  const LEG_COPPER = { hi: '#ffd0a0', mid: '#b06035', low: '#5c2c16', shine: 'rgba(255,235,205,.55)', sleeve: '#8fa4aa', rod: '#c6d8dc' };

  function drawLeg(ctx, leg, far, rig) {
    const sc = leg.sc, cols = far ? LEG_STEEL : (leg.front ? LEG_BRASS : LEG_COPPER);
    const w1 = leg.w1 * 0.74, w2 = leg.w2 * 0.76, w3 = leg.w3 * 0.86;
    // soft shadow / back strut
    // main struts (outline, metal, sheen)
    line(ctx, leg.root, leg.elbow, '#0d0906', w1 + 6.5);
    line(ctx, leg.root, leg.elbow, cols.mid, w1);
    line(ctx, leg.root, leg.elbow, cols.hi, w1 * 0.30);
    line(ctx, leg.elbow, leg.wrist, '#0d0906', w2 + 6);
    line(ctx, leg.elbow, leg.wrist, cols.mid, w2);
    line(ctx, leg.elbow, leg.wrist, cols.hi, w2 * 0.3);
    // hydraulic piston running alongside the upper strut
    const dx = leg.elbow[0] - leg.root[0], dy = leg.elbow[1] - leg.root[1], dl = Math.hypot(dx, dy) || 1;
    const nx = -dy / dl, ny = dx / dl, off = w1 * 0.5 + 10.5 * sc;
    const side = leg.front ? -1 : 1;
    const pa = [leg.root[0] + nx * off * side, leg.root[1] + ny * off * side];
    const pb = [leg.elbow[0] + nx * off * side, leg.elbow[1] + ny * off * side];
    const pm = [lerp(pa[0], pb[0], 0.52), lerp(pa[1], pb[1], 0.52)];
    line(ctx, pm, pb, '#0c0806', 6.4 * sc); line(ctx, pm, pb, cols.rod, 2.8 * sc);
    line(ctx, pa, pm, '#0c0806', 12 * sc); line(ctx, pa, pm, cols.sleeve, 7.4 * sc);
    line(ctx, pa, [lerp(pa[0], pm[0], 0.82), lerp(pa[1], pm[1], 0.82)], cols.hi, 1.8 * sc);
    ctx.beginPath(); ctx.arc(pa[0], pa[1], 4.6 * sc, 0, TAU); ctx.fillStyle = '#0c0806'; ctx.fill();
    ctx.beginPath(); ctx.arc(pa[0], pa[1], 2.6 * sc, 0, TAU); ctx.fillStyle = cols.hi; ctx.fill();
    // claws (steel / brass blades)
    for (const cl of leg.claws) {
      const cp = catmull(cl, 4);
      ribbonPath(ctx, cp, 12 * sc, 2.2 * sc, 0.86); ctx.fillStyle = '#0d0906'; ctx.fill();
      const cg = ctx.createLinearGradient(cl[0][0], cl[0][1], cl[2][0], cl[2][1]);
      if (far) { cg.addColorStop(0, '#9fb7bd'); cg.addColorStop(1, '#3c5158'); }
      else { cg.addColorStop(0, '#fff0c8'); cg.addColorStop(0.5, '#d2a45a'); cg.addColorStop(1, '#7d5626'); }
      ribbonPath(ctx, cp, 8.6 * sc, 1.2 * sc, 0.86); ctx.fillStyle = cg; ctx.fill();
    }
    // palm block
    ctx.beginPath(); ctx.arc(leg.hand[0], leg.hand[1], w3 * 0.78 + 2.4, 0, TAU); ctx.fillStyle = '#0d0906'; ctx.fill();
    ctx.beginPath(); ctx.arc(leg.hand[0], leg.hand[1], w3 * 0.78, 0, TAU); ctx.fillStyle = cols.mid; ctx.fill();
    ctx.beginPath(); ctx.arc(leg.hand[0] - 1.4 * sc, leg.hand[1] - 1.4 * sc, w3 * 0.38, 0, TAU); ctx.fillStyle = cols.hi; ctx.fill();
    bolt(ctx, leg.hand[0], leg.hand[1], w3 * 0.24, cols.hi, cols.low);
    // joint gears — they spin with travel, the clearest linked secondary motion
    const dirRot = (leg.front ? 1 : -1) * (far ? -1 : 1);
    drawGear(ctx, leg.elbow[0], leg.elbow[1], 10.2 * sc, 8, rig.t * 2.4 * dirRot + leg.cfg.po, far ? 'steel' : 'brass');
    drawGear(ctx, leg.wrist[0], leg.wrist[1], 7.0 * sc, 7, rig.t * 2.4 * dirRot + leg.cfg.po + 0.5, far ? 'steel' : 'copper');
  }

  function drawTail(ctx, rig) {
    const sc = rig.scale, tipF = rig.frames[rig.N - 3];
    // exhaust nozzle ring at the tail
    const ang = Math.atan2(tipF.fwdY, tipF.fwdX);
    ctx.save(); ctx.translate(tipF.x, tipF.y); ctx.rotate(ang);
    const ng = ctx.createLinearGradient(0, -14 * sc, 0, 14 * sc); ng.addColorStop(0, '#f7d48a'); ng.addColorStop(0.5, '#b87a36'); ng.addColorStop(1, '#5c3719');
    ctx.fillStyle = '#0d0906'; ctx.beginPath(); ctx.ellipse(0, 0, 9 * sc, 15 * sc, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = ng; ctx.beginPath(); ctx.ellipse(-1.5 * sc, 0, 6.2 * sc, 12 * sc, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#170c07'; ctx.beginPath(); ctx.ellipse(-3.2 * sc, 0, 3.6 * sc, 8.2 * sc, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(-3.8 * sc, 0, 1.8 * sc, 5.2 * sc, 0, 0, TAU); ctx.fill();
    ctx.restore();
    // flame locks
    for (const t of rig.tailTuft) {
      const cp = catmull(t.pts, 3);
      const p0 = cp[0], p1 = cp[cp.length - 1];
      const g = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
      g.addColorStop(0, 'rgba(255,236,160,.98)'); g.addColorStop(0.28, 'rgba(255,176,72,.92)');
      g.addColorStop(0.68, 'rgba(255,95,42,.62)'); g.addColorStop(1, 'rgba(255,60,26,0)');
      ribbonPath(ctx, cp, t.w * 0.95, 1.2 * sc, 0.9); ctx.fillStyle = g; ctx.fill();
      const ig = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
      ig.addColorStop(0, 'rgba(255,252,228,.95)'); ig.addColorStop(0.45, 'rgba(255,201,100,.55)'); ig.addColorStop(1, 'rgba(255,150,60,0)');
      ribbonPath(ctx, cp, t.w * 0.38, 0.6 * sc, 0.9); ctx.fillStyle = ig; ctx.fill();
    }
  }

  function drawMane(ctx, rig) {
    const sc = rig.scale;
    for (let j = 0; j < rig.mane.length; j++) {
      const m = rig.mane[j], cp = catmull(m.pts, 3);
      // ribbed exhaust hose
      ribbonPath(ctx, cp, m.w * 0.84, 2.6 * sc, 0.88); ctx.fillStyle = '#0c0907'; ctx.fill();
      ribbonPath(ctx, cp, m.w * 0.62, 1.5 * sc, 0.88); ctx.fillStyle = j % 2 ? '#465a61' : '#7c5a39'; ctx.fill();
      ribbonPath(ctx, cp, m.w * 0.2, 0.7 * sc, 0.88); ctx.fillStyle = 'rgba(255,236,200,.22)'; ctx.fill();
      // hose ribs
      ctx.strokeStyle = 'rgba(8,6,4,.55)'; ctx.lineWidth = 1.6 * sc; ctx.lineCap = 'round';
      for (let k = 1; k < m.pts.length - 1; k++) {
        const p = m.pts[k], q = m.pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
        const nx = -dy / l, ny = dx / l, hw = m.w * (1 - k / 11) * 0.26;
        ctx.beginPath(); ctx.moveTo(p[0] - nx * hw, p[1] - ny * hw); ctx.lineTo(p[0] + nx * hw, p[1] + ny * hw); ctx.stroke();
      }
      // glowing tip collar
      const tip = m.pts[8];
      ctx.beginPath(); ctx.arc(tip[0], tip[1], 6.6 * sc, 0, TAU); ctx.fillStyle = '#0d0906'; ctx.fill();
      const cg = ctx.createRadialGradient(tip[0] - 1.5 * sc, tip[1] - 1.5 * sc, 0.5 * sc, tip[0], tip[1], 5 * sc);
      cg.addColorStop(0, '#ffe4a3'); cg.addColorStop(0.6, '#bd7f39'); cg.addColorStop(1, '#5e3919');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(tip[0], tip[1], 5 * sc, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(tip[0], tip[1], 2.2 * sc, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff1c0'; ctx.beginPath(); ctx.arc(tip[0] - 0.5 * sc, tip[1] - 0.5 * sc, 1.0 * sc, 0, TAU); ctx.fill();
    }
  }

  function drawBody(ctx, rig) {
    const sc = rig.scale, fr = rig.frames;
    // dark chassis tube & copper spine conduit
    bodyPath(ctx, rig); ctx.fillStyle = '#0b0f12'; ctx.fill();
    const core = rig.frames;
    ctx.strokeStyle = '#5c4327'; ctx.lineWidth = 7 * sc; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); core.forEach((f, i) => i ? ctx.lineTo(f.x, f.y) : ctx.moveTo(f.x, f.y)); ctx.stroke();

    // segmented armour plates
    const SEG = 15, step = rig.L / SEG;
    const STYLES = ['brass', 'brass', 'copper', 'steel'];
    for (let j = 0; j < SEG; j++) {
      const sA = Math.max(0, j * step - 4 * sc), sB = Math.min(rig.L, (j + 1) * step + 6 * sc);
      const fc = rig.frameAt((j + 0.5) * step), cAng = Math.atan2(fc.fwdY, fc.fwdX);
      const top = [], bot = [], m = 5;
      for (let k = 0; k <= m; k++) {
        const q = k / m, s = lerp(sA, sB, q), f = rig.frameAt(s);
        const dx = f.x - fc.x, dy = f.y - fc.y;
        const lx = dx * fc.fwdX + dy * fc.fwdY, ly = dx * fc.downX + dy * fc.downY;
        const bulge = 0.60 + 0.52 * Math.pow(Math.sin(q * Math.PI), 0.42);
        const off = f.r * bulge + 3.6 * sc;
        top.push([lx, ly - off]); bot.push([lx, ly + off]);
      }
      const poly = top.concat(bot.reverse());
      const kind = STYLES[j % 4];
      const cols = kind === 'steel' ? ['#d4e4e8', '#7c969d', '#33474f'] : (kind === 'copper' ? ['#ffc693', '#b66638', '#5c2e18'] : ['#ffe0a0', '#c98d42', '#6c431c']);
      ctx.save(); ctx.translate(fc.x, fc.y); ctx.rotate(cAng);
      const rC = fc.r;
      ctx.beginPath(); smoothClosedPath(ctx, poly, 0.28);
      const gg = ctx.createLinearGradient(0, -(rC * 1.15 + 4 * sc), 0, rC * 1.15 + 4 * sc);
      gg.addColorStop(0, cols[0]); gg.addColorStop(0.42, cols[1]); gg.addColorStop(1, cols[2]);
      ctx.fillStyle = gg; ctx.fill();
      ctx.strokeStyle = 'rgba(14,9,5,.92)'; ctx.lineWidth = 2.6 * sc; ctx.lineJoin = 'round'; ctx.stroke();
      // clipped inner details
      ctx.save(); ctx.beginPath(); smoothClosedPath(ctx, poly, 0.28); ctx.clip();
      // warm reflected belly light
      const bl = ctx.createLinearGradient(0, rC * 0.25, 0, rC * 1.15 + 4 * sc);
      bl.addColorStop(0, 'rgba(255,160,70,0)'); bl.addColorStop(1, 'rgba(255,170,85,.20)');
      ctx.fillStyle = bl; ctx.fillRect(-step, 0, step * 2, rC * 1.3);
      // panel seam
      ctx.strokeStyle = 'rgba(22,13,7,.44)'; ctx.lineWidth = 1.4 * sc;
      ctx.beginPath(); ctx.moveTo(-step * 0.36, -rC * 0.34); ctx.quadraticCurveTo(0, -rC * 0.06, step * 0.36, -rC * 0.32); ctx.stroke();
      // highlight along upper edge
      ctx.beginPath(); top.forEach((p, i) => { if (!i) ctx.moveTo(p[0], p[1] + 2.4 * sc); else ctx.lineTo(p[0], p[1] + 2.4 * sc); });
      ctx.strokeStyle = kind === 'steel' ? 'rgba(235,252,255,.52)' : 'rgba(255,247,220,.58)'; ctx.lineWidth = 1.8 * sc; ctx.stroke();
      ctx.restore();
      // rivets
      const rvCols = kind === 'steel' ? ['#d9edf1', '#526a72'] : ['#ffe5ae', '#7b5227'];
      for (const fx of [-0.26, 0, 0.26]) bolt(ctx, fx * step, -rC * 0.66, 2.2 * sc, rvCols[0], rvCols[1]);
      // vents on some plates
      if (j % 3 === 1) {
        for (let k = 0; k < 3; k++) {
          roundRectPath(ctx, -step * 0.18, rC * 0.22 + k * 4.4 * sc, step * 0.42, 2.2 * sc, 1.1 * sc);
          ctx.fillStyle = 'rgba(12,8,5,.82)'; ctx.fill();
          if (j % 6 === 1) { ctx.fillStyle = 'rgba(92,242,232,.75)'; ctx.fillRect(-step * 0.05, rC * 0.22 + k * 4.4 * sc + 0.6 * sc, step * 0.16, 1.0 * sc); }
        }
      }
      // stencilled plate markings
      if (j === 6) { ctx.fillStyle = 'rgba(35,20,9,.48)'; ctx.font = '700 19px ' + FONT_SERIF; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('龍', 0, rC * 0.22); }
      if (j === 11) { ctx.fillStyle = 'rgba(20,12,7,.42)'; ctx.font = '700 8px ' + FONT_MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MK·IV', 0, rC * 0.3); }
      ctx.restore();
    }
    // glowing service lights down the spine joints
    for (let j = 1; j < SEG; j++) {
      const f = rig.frameAt(j * step);
      ctx.beginPath(); ctx.arc(f.x, f.y, 6.0 * sc, 0, TAU); ctx.fillStyle = '#0d0906'; ctx.fill();
      ctx.beginPath(); ctx.arc(f.x, f.y, 4.2 * sc, 0, TAU); ctx.fillStyle = (j % 4 === 0) ? '#b87634' : '#8f9fa3'; ctx.fill();
      ctx.beginPath(); ctx.arc(f.x, f.y, 1.9 * sc, 0, TAU); ctx.fillStyle = (j % 4 === 0) ? '#5cf2e8' : '#ffd27a'; ctx.fill();
    }

    // belly hydraulic linkages
    for (let i = 3; i <= rig.N - 4; i += 3) {
      const a = fr[i], b = fr[Math.min(rig.N, i + 3)];
      const A = [a.x + a.downX * (a.r * 0.94 + 5.5 * sc), a.y + a.downY * (a.r * 0.94 + 5.5 * sc)];
      const B = [b.x + b.downX * (b.r * 0.94 + 5.5 * sc), b.y + b.downY * (b.r * 0.94 + 5.5 * sc)];
      line(ctx, A, B, '#0c0906', 6.4 * sc);
      const S = [lerp(A[0], B[0], 0.42), lerp(A[1], B[1], 0.42)];
      line(ctx, S, B, '#aebfc3', 2.8 * sc);
      line(ctx, A, S, '#b06e37', 4.6 * sc);
      ctx.beginPath(); ctx.arc(A[0], A[1], 4.0 * sc, 0, TAU); ctx.fillStyle = '#0c0906'; ctx.fill();
      ctx.beginPath(); ctx.arc(A[0], A[1], 2.4 * sc, 0, TAU); ctx.fillStyle = '#ffd485'; ctx.fill();
    }

    // dorsal fins + spinning gears
    for (let k = 0; k < rig.ridge.length; k += 2) {
      const rd = rig.ridge[k], h = rd.h * 1.0;
      ctx.beginPath();
      ctx.moveTo(rd.x - rd.tx * 7.5 * sc, rd.y - rd.ty * 7.5 * sc);
      ctx.lineTo(rd.x + rd.ox * h + rd.tx * 3 * sc, rd.y + rd.oy * h + rd.ty * 3 * sc);
      ctx.lineTo(rd.x + rd.tx * 8.5 * sc, rd.y + rd.ty * 8.5 * sc);
      ctx.closePath();
      const fg = ctx.createLinearGradient(rd.x, rd.y, rd.x + rd.ox * h, rd.y + rd.oy * h);
      fg.addColorStop(0, '#60787f'); fg.addColorStop(1, '#1b2a31');
      ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = '#0c1216'; ctx.lineWidth = 1.6 * sc; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rd.x - rd.tx * 3 * sc, rd.y - rd.ty * 3 * sc); ctx.lineTo(rd.x + rd.ox * h * 0.78 + rd.tx * 2 * sc, rd.y + rd.oy * h * 0.78 + rd.ty * 2 * sc);
      ctx.strokeStyle = 'rgba(200,235,240,.4)'; ctx.lineWidth = 1.2 * sc; ctx.stroke();
    }
    for (const k of [1, 5, 9, 13, 17, 21, 25, 29]) {
      const rd = rig.ridge[k];
      const cx = rd.x + rd.ox * 6.5 * sc, cy = rd.y + rd.oy * 6.5 * sc;
      const gr = (10.2 + 4.2 * Math.sin(k / 29 * Math.PI) + (k % 3) * 0.8) * sc;
      const kind = k % 8 === 1 ? 'brass' : (k % 8 === 5 ? 'steel' : 'copper');
      drawGear(ctx, cx, cy, gr, 9, rig.t * 2.6 * (k % 4 === 1 ? 1 : -1) + k * 0.4, kind);
      // mounting bracket
      ctx.beginPath(); ctx.arc(rd.x, rd.y, 3.8 * sc, 0, TAU); ctx.fillStyle = '#0c0906'; ctx.fill();
      ctx.beginPath(); ctx.arc(rd.x, rd.y, 2.2 * sc, 0, TAU); ctx.fillStyle = '#ffd485'; ctx.fill();
    }
  }

  function drawPipeRibbon(ctx, pts, w0, w1, kind, s) {
    const cp = catmull(pts, 4);
    ribbonPath(ctx, cp, w0 + 4.4 / s, w1 + 3.4 / s, 0.86); ctx.fillStyle = '#140d08'; ctx.fill();
    const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1]);
    if (kind === 'steel') { g.addColorStop(0, '#d7e8ec'); g.addColorStop(0.5, '#7f98a0'); g.addColorStop(1, '#3e545c'); }
    else if (kind === 'copper') { g.addColorStop(0, '#ffc594'); g.addColorStop(0.5, '#b86539'); g.addColorStop(1, '#623019'); }
    else { g.addColorStop(0, '#ffe4a8'); g.addColorStop(0.5, '#c88a40'); g.addColorStop(1, '#72461e'); }
    ribbonPath(ctx, cp, w0, w1, 0.86); ctx.fillStyle = g; ctx.fill();
    ribbonPath(ctx, cp, w0 * 0.24, Math.max(0.7, w1 * 0.24), 0.86);
    ctx.fillStyle = kind === 'steel' ? 'rgba(236,252,255,.55)' : 'rgba(255,247,222,.55)'; ctx.fill();
  }

  function drawAntlers(ctx, rig) {
    for (const a of rig.antlers) {
      const near = !a.far;
      drawPipeRibbon(ctx, a.main, near ? 10.6 : 8.6, near ? 4.0 : 3.2, near ? 'brass' : 'steel', rig.head.scale);
      // collars along the beam
      for (const idx of [1, 3]) {
        const p = a.main[idx], q = a.main[Math.min(a.main.length - 1, idx + 1)];
        const ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang);
        ctx.fillStyle = '#150e09'; roundRectPath(ctx, -2.6, -6.4, 5.2, 12.8, 2); ctx.fill();
        ctx.fillStyle = near ? '#ffe0a0' : '#c6d8dc'; ctx.fillRect(-1.2, -5.2, 2.4, 10.4);
        ctx.restore();
      }
      for (const tn of a.tines) {
        drawPipeRibbon(ctx, tn, near ? 6.6 : 5.2, 2.4, near ? 'copper' : 'steel', rig.head.scale);
        // valve collar at tine root
        ctx.beginPath(); ctx.arc(tn[0][0], tn[0][1], 4.6, 0, TAU); ctx.fillStyle = '#140d08'; ctx.fill();
        ctx.beginPath(); ctx.arc(tn[0][0], tn[0][1], 3.1, 0, TAU); ctx.fillStyle = near ? '#f4cf88' : '#9fb6bc'; ctx.fill();
        ctx.beginPath(); ctx.arc(tn[0][0], tn[0][1], 1.3, 0, TAU); ctx.fillStyle = '#2a1b0e'; ctx.fill();
        // tip cap
        const tp = tn[tn.length - 1];
        ctx.beginPath(); ctx.arc(tp[0], tp[1], 3.0, 0, TAU); ctx.fillStyle = '#140d08'; ctx.fill();
        ctx.beginPath(); ctx.arc(tp[0], tp[1], 1.9, 0, TAU); ctx.fillStyle = near ? '#ffdf9c' : '#c2d8dc'; ctx.fill();
      }
    }
  }

  function drawMechHead(ctx, rig) {
    const h = rig.head, s = h.scale;
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.angle); ctx.scale(s, s);
    drawAntlers(ctx, rig);
    // mouth furnace glow
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.mouth, 0.45); ctx.fillStyle = '#1b0c08'; ctx.fill();
    const mg = ctx.createRadialGradient(42, 13, 1, 42, 13, 25);
    mg.addColorStop(0, 'rgba(255,190,90,.95)'); mg.addColorStop(0.5, 'rgba(255,120,45,.45)'); mg.addColorStop(1, 'rgba(255,90,30,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(42, 14, 24, 10, 0.08, 0, TAU); ctx.fill();

    // lower jaw — steel plate on a hinge gear
    ctx.save(); ctx.translate(HEAD.hinge[0], HEAD.hinge[1]); ctx.rotate(h.jaw); ctx.translate(-HEAD.hinge[0], -HEAD.hinge[1]);
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.jaw, 0.45);
    const jg = ctx.createLinearGradient(0, 9, 0, 31); jg.addColorStop(0, '#d5e4e7'); jg.addColorStop(0.45, '#7c959c'); jg.addColorStop(1, '#354950');
    ctx.fillStyle = jg; ctx.fill(); ctx.strokeStyle = '#150e09'; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(235,252,255,.45)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); smoothOpenPath(ctx, [[6, 19], [26, 23.5], [48, 23], [63, 18]], true, 0.45); ctx.stroke();
    // jaw hydraulic
    line(ctx, [6, 25], [28, 28.4], '#130c08', 4.4); line(ctx, [28, 28.4], [52, 27.6], '#c6d8dc', 2.0);
    line(ctx, [6, 25], [24, 27.9], '#b56b38', 3.4);
    bolt(ctx, 16, 22.5, 2.0, '#e6f1f3', '#4d636a'); bolt(ctx, 40, 25.5, 2.0, '#e6f1f3', '#4d636a');
    for (const tt of HEAD.teethLower) { ctx.beginPath(); polyPath(ctx, tt, true); ctx.fillStyle = '#eef2ea'; ctx.fill(); ctx.strokeStyle = '#23150d'; ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.restore();

    // upper skull — brass shell
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.upper, 0.48);
    const ug = ctx.createLinearGradient(0, -42, 0, 22);
    ug.addColorStop(0, '#ffe5a9'); ug.addColorStop(0.32, '#dba65a'); ug.addColorStop(0.7, '#9f662e'); ug.addColorStop(1, '#5f3a1a');
    ctx.fillStyle = ug; ctx.fill(); ctx.strokeStyle = '#150e09'; ctx.lineWidth = 3.8; ctx.lineJoin = 'round'; ctx.stroke();
    // inner panel work clipped to skull
    ctx.save(); ctx.beginPath(); smoothClosedPath(ctx, HEAD.upper, 0.48); ctx.clip();
    // snout plate (darker copper)
    ctx.beginPath(); ctx.moveTo(44, -28); ctx.quadraticCurveTo(66, -22, 84, -14); ctx.lineTo(84, 4); ctx.quadraticCurveTo(60, 2, 44, 4); ctx.quadraticCurveTo(36, -14, 44, -28); ctx.closePath();
    ctx.fillStyle = 'rgba(106,60,26,.42)'; ctx.fill(); ctx.strokeStyle = 'rgba(20,12,7,.65)'; ctx.lineWidth = 1.6; ctx.stroke();
    // long seam
    ctx.strokeStyle = 'rgba(22,13,7,.45)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-30, -5); ctx.quadraticCurveTo(-10, -14, 14, -9); ctx.quadraticCurveTo(30, -5, 42, -8); ctx.stroke();
    // forehead highlight
    ctx.strokeStyle = 'rgba(255,249,224,.55)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); smoothOpenPath(ctx, [[-22, -24], [-10, -33], [6, -35], [22, -30]], true, 0.5); ctx.stroke();
    ctx.restore();
    // brow armour
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#150e09'; ctx.lineWidth = 5.6; ctx.beginPath(); smoothOpenPath(ctx, HEAD.brow, true, 0.5); ctx.stroke();
    ctx.strokeStyle = '#f2c574'; ctx.lineWidth = 2.8; ctx.beginPath(); smoothOpenPath(ctx, HEAD.brow, true, 0.5); ctx.stroke();
    // cheek seam & nostril vent
    ctx.strokeStyle = 'rgba(20,12,7,.7)'; ctx.lineWidth = 2.4; ctx.beginPath(); smoothOpenPath(ctx, HEAD.cheek, true, 0.5); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,176,.42)'; ctx.lineWidth = 1.2; ctx.beginPath(); smoothOpenPath(ctx, HEAD.cheek, true, 0.5); ctx.stroke();
    ctx.save(); ctx.translate(70, -11); ctx.rotate(-0.25);
    ctx.fillStyle = '#160d08'; roundRectPath(ctx, -6, -3.2, 12, 6.4, 3); ctx.fill();
    ctx.fillStyle = '#ffb347'; roundRectPath(ctx, -3.2, -1.4, 6.4, 2.8, 1.4); ctx.fill();
    ctx.restore();
    // rivets
    for (const [bx, by, br] of [[-22, -17, 2.2], [-2, -27, 2.2], [16, -30, 2.0], [37, -20, 2.1], [61, -15, 1.9], [12, 8, 2.2], [30, 4, 2.0]]) bolt(ctx, bx, by, br, '#ffe7b2', '#704a22');
    // upper teeth
    for (const tt of HEAD.teethUpper) { ctx.beginPath(); polyPath(ctx, tt, true); ctx.fillStyle = '#f2f4e9'; ctx.fill(); ctx.strokeStyle = '#23150d'; ctx.lineWidth = 1.6; ctx.stroke(); }
    // glowing eye inside a steel socket
    ctx.save(); ctx.translate(HEAD.eye[0], HEAD.eye[1]); ctx.rotate(HEAD.eye[4]);
    ctx.beginPath(); ctx.arc(0, 0, 12.2, 0, TAU); ctx.fillStyle = '#130c08'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 10.2, 0, TAU); ctx.fillStyle = '#728990'; ctx.fill();
    ctx.beginPath(); ctx.arc(-0.5, -0.5, 8.6, 0, TAU); ctx.fillStyle = '#2c1a0c'; ctx.fill();
    const eg = ctx.createRadialGradient(-1.5, -1.8, 0.5, 0, 0, 7.8);
    eg.addColorStop(0, '#fffbe6'); eg.addColorStop(0.32, '#ffd166'); eg.addColorStop(0.72, '#ff8a2a'); eg.addColorStop(1, '#c24012');
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(0, 0, 7.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a1307'; ctx.beginPath(); ctx.ellipse(0.4, 0, 1.8, 5.6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,245,.92)'; ctx.beginPath(); ctx.arc(-2.6, -2.6, 1.7, 0, TAU); ctx.fill();
    ctx.restore();
    // jaw hinge gear
    drawGear(ctx, 2, 14, 8.4, 9, rig.t * 2.9, 'brass');
    ctx.restore();
  }

  function drawWhiskers(ctx, rig) {
    const sc = rig.scale;
    for (let w = 0; w < rig.whiskers.length; w++) {
      const wk = rig.whiskers[w], pts = catmull(wk.pts, 3), P = wk.pts;
      ribbonPath(ctx, pts, wk.w * 1.05 + 2.2 * sc, Math.max(2.2 * sc, wk.tip) + 2 * sc, 0.86); ctx.fillStyle = '#0d0a07'; ctx.fill();
      const g = ctx.createLinearGradient(P[0][0], P[0][1], P[12][0], P[12][1]);
      g.addColorStop(0, '#c8dadd'); g.addColorStop(0.55, '#80979e'); g.addColorStop(1, '#4e646c');
      ribbonPath(ctx, pts, wk.w * 0.82, Math.max(1.3 * sc, wk.tip * 0.8), 0.86); ctx.fillStyle = g; ctx.fill();
      ribbonPath(ctx, pts, wk.w * 0.22, 0.8 * sc, 0.86); ctx.fillStyle = 'rgba(240,252,255,.45)'; ctx.fill();
      // brass cable collars
      for (const idx of [2, 4, 6, 8, 10]) {
        const p = P[idx];
        ctx.beginPath(); ctx.arc(p[0], p[1], 3.8 * sc, 0, TAU); ctx.fillStyle = '#110b07'; ctx.fill();
        const cg = ctx.createRadialGradient(p[0] - sc, p[1] - sc, 0.4 * sc, p[0], p[1], 2.9 * sc);
        cg.addColorStop(0, '#ffe6ad'); cg.addColorStop(0.6, '#bd7f3a'); cg.addColorStop(1, '#62401d');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(p[0], p[1], 2.7 * sc, 0, TAU); ctx.fill();
        ctx.fillStyle = '#23150c'; ctx.beginPath(); ctx.arc(p[0], p[1], 1.05 * sc, 0, TAU); ctx.fill();
      }
      // glowing sensor tip
      const tp = P[12], glow = w === 0 ? '#5cf2e8' : '#ffb347';
      const tg = ctx.createRadialGradient(tp[0], tp[1], 0, tp[0], tp[1], 13 * sc);
      tg.addColorStop(0, rgba(glow, 0.65)); tg.addColorStop(0.45, rgba(glow, 0.22)); tg.addColorStop(1, rgba(glow, 0));
      ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(tp[0], tp[1], 14 * sc, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(tp[0], tp[1], 4.2 * sc, 0, TAU); ctx.fillStyle = '#150e09'; ctx.fill();
      ctx.beginPath(); ctx.arc(tp[0], tp[1], 2.9 * sc, 0, TAU); ctx.fillStyle = glow; ctx.fill();
      ctx.beginPath(); ctx.arc(tp[0] - 0.8 * sc, tp[1] - 0.8 * sc, 1.1 * sc, 0, TAU); ctx.fillStyle = '#fff9e8'; ctx.fill();
    }
    // beard hoses
    for (let b = 0; b < rig.beard.length; b++) {
      const bd = rig.beard[b], cp = catmull(bd.pts, 3);
      ribbonPath(ctx, cp, bd.w * 1.02, bd.tip + 1.6 * sc, 0.88); ctx.fillStyle = '#0d0906'; ctx.fill();
      ribbonPath(ctx, cp, bd.w * 0.72, bd.tip * 0.8, 0.88); ctx.fillStyle = b % 2 ? '#8f6a44' : '#6f868e'; ctx.fill();
      const tp = bd.pts[4];
      ctx.beginPath(); ctx.arc(tp[0], tp[1], 4.4 * sc, 0, TAU); ctx.fillStyle = '#140d08'; ctx.fill();
      ctx.beginPath(); ctx.arc(tp[0], tp[1], 2.8 * sc, 0, TAU); ctx.fillStyle = '#ffb347'; ctx.fill();
    }
  }

  function drawDragon(ctx, rig, lt) {
    drawTail(ctx, rig);
    for (const leg of rig.legs) if (leg.far) drawLeg(ctx, leg, true, rig);
    drawMane(ctx, rig);
    drawBody(ctx, rig);
    for (const leg of rig.legs) if (!leg.far) drawLeg(ctx, leg, false, rig);
    drawMechHead(ctx, rig);
    drawWhiskers(ctx, rig);

    // exhaust puffs & sparks shed by the engine
    const sc = rig.scale;
    for (let j = 0; j < rig.mane.length; j += 2) {
      const ph = fract(lt * 0.9 + j * 0.21), tp = rig.mane[j].pts[8];
      softBlob(ctx, tp[0] + 14 * sc + ph * 34, tp[1] - 8 * sc - ph * 24, (7 + ph * 20) * sc, '#cfe0e4', 0.2 * (1 - ph));
    }
    for (let k = 0; k < 18; k++) {
      const f = rig.frames[Math.min(rig.N - 1, Math.floor(hash1(k * 3.1) * rig.N))];
      const ph = fract(lt * (0.5 + hash1(k * 2.2) * 0.7) + hash1(k * 7.7));
      const px = f.x + (hash1(k * 4.4) - 0.5) * 80 * sc - ph * 60 * sc;
      const py = f.y - f.r - 10 * sc - ph * 52 * sc + Math.sin(lt * 3 + k) * 6;
      ctx.fillStyle = 'rgba(255,' + Math.round(150 + 70 * (1 - ph)) + ',70,' + (0.85 * (1 - ph)).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(px, py, (1.2 + hash1(k * 1.3) * 1.6) * (1 - ph * 0.5), 0, TAU); ctx.fill();
    }
  }

  function drawLabel(ctx) {
    ctx.save();
    const x0 = 44, y0 = 36, w = 386, h = 64;
    ctx.fillStyle = 'rgba(0,0,0,.45)'; roundRectPath(ctx, x0 + 4, y0 + 5, w, h, 6); ctx.fill();
    const g = ctx.createLinearGradient(x0, y0, x0, y0 + h);
    g.addColorStop(0, '#e8bd76'); g.addColorStop(0.45, '#b8813e'); g.addColorStop(1, '#80552a');
    roundRectPath(ctx, x0, y0, w, h, 6); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#1b110a'; ctx.lineWidth = 3; roundRectPath(ctx, x0, y0, w, h, 6); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,241,205,.42)'; ctx.lineWidth = 1.3; roundRectPath(ctx, x0 + 5, y0 + 5, w - 10, h - 10, 4); ctx.stroke();
    for (const [bx, by] of [[x0 + 13, y0 + 13], [x0 + w - 13, y0 + 13], [x0 + 13, y0 + h - 13], [x0 + w - 13, y0 + h - 13]]) bolt(ctx, bx, by, 3.4, '#ffe8b0', '#6c4820');
    ctx.fillStyle = '#21140a'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.font = '700 28px ' + FONT_SERIF;
    ctx.fillText('肆 · 机关木龙', x0 + 28, y0 + 26);
    ctx.font = '600 12.5px ' + FONT_MONO;
    ctx.fillStyle = 'rgba(28,17,9,.78)';
    ctx.fillText('MECHANICAL LOONG · MK.IV · 齿轮 / 活塞 / 甲片', x0 + 30, y0 + 48);
    ctx.fillStyle = 'rgba(255,244,214,.32)'; ctx.fillRect(x0 + 28, y0 + 35, w - 56, 1.4);
    ctx.restore();
  }

  function draw(ctx, lt, rig) {
    ctx.drawImage(bg, 0, 0, W, H);
    drawBackgroundLive(ctx, lt);
    drawDragon(ctx, rig, lt);
    drawLabel(ctx);
  }

  return { id: 'mech', init, draw, label: '机关木龙 · 机械' };
})();
WORLDS.push(MechWorld);

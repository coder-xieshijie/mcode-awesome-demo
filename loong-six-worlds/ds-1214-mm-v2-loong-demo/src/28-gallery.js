/* ==========================================================================
   28-gallery.js — ending 2×3 gallery wall of the six framed worlds
   ========================================================================== */
const Gallery = (() => {
  const META = [
    { num: '01', cn: '汉画像石 · 拓片', en: 'HAN STONE RUBBING', accent: '#d9c7a3' },
    { num: '02', cn: '宋人山水 · 水墨', en: 'SONG INK LANDSCAPE', accent: '#9db4b5' },
    { num: '03', cn: '北方剪纸 · 窗花', en: 'NORTHERN PAPER-CUT', accent: '#e0352b' },
    { num: '04', cn: '机关木龙 · 机械', en: 'CLOCKWORK DRAGON', accent: '#e2ad5b' },
    { num: '05', cn: '霓虹夜行 · 赛博', en: 'NEON NIGHT', accent: '#19e6ff' },
    { num: '06', cn: '八位游龙 · 像素', en: '8-BIT QUEST', accent: '#ffc83d' }
  ];
  const CELL_W = 320, IMG_W = 304, IMG_H = 171, CELL_H = 208, GAP_X = 36, GAP_Y = 22;
  const X0 = (W - (3 * CELL_W + 2 * GAP_X)) / 2, Y0 = 122;
  let bg = null, thumbs = [], shadowSprite = null;

  function init() {
    // render six hero snapshots from the shared rig + each world renderer
    thumbs = [];
    // cached soft drop shadow for the six frames (drawn once, never per-frame blur)
    shadowSprite = makeCanvas(420, 300);
    {
      const sx = shadowSprite.getContext('2d');
      sx.filter = 'blur(14px)'; sx.fillStyle = 'rgba(0,0,0,.78)';
      sx.fillRect(48, 46, CELL_W, CELL_H); sx.filter = 'none';
    }
    for (let i = 0; i < N_WORLDS; i++) {
      const c = makeCanvas(640, 360), x = c.getContext('2d');
      x.imageSmoothingEnabled = true;
      x.save(); x.scale(0.5, 0.5);
      const lt = THUMB_T[i];
      let rigT = worldStart(i) + lt, scale = 1;
      if (i === 1) scale = SongWorld.songScale(lt);
      if (i === 2) rigT = Math.floor((worldStart(i) + lt) * 12) / 12;
      const rig = buildRig(rigT, scale);
      WORLDS[i].draw(x, lt, rig);
      x.restore();
      thumbs.push(c);
    }

    bg = makeBgCache(x => {
      const r = rng(6606);
      // dark museum wall
      let g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0b1719'); g.addColorStop(0.5, '#0d1b1c'); g.addColorStop(0.84, '#091214'); g.addColorStop(1, '#050a0b');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // warm spotlight from above
      let rg = x.createRadialGradient(640, 30, 30, 640, 300, 760);
      rg.addColorStop(0, 'rgba(236,198,124,.25)'); rg.addColorStop(0.42, 'rgba(180,140,84,.10)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = rg; x.fillRect(0, 0, W, H);
      rg = x.createRadialGradient(260, 420, 10, 260, 420, 360);
      rg.addColorStop(0, 'rgba(70,150,145,.09)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = rg; x.fillRect(0, 0, W, H);
      // faint damask diamonds on the wall
      x.strokeStyle = 'rgba(214,182,120,.05)'; x.lineWidth = 1;
      for (let yy = 70; yy < 620; yy += 64) for (let xx = 40 + ((yy / 64) % 2) * 32; xx < W; xx += 64) {
        x.beginPath(); x.moveTo(xx, yy - 15); x.lineTo(xx + 15, yy); x.lineTo(xx, yy + 15); x.lineTo(xx - 15, yy); ctx_close(x); x.stroke();
      }
      // wall panel seams & picture rail
      x.strokeStyle = 'rgba(218,185,122,.16)'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(38, 110); x.lineTo(W - 38, 110); x.stroke();
      x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 3; x.beginPath(); x.moveTo(38, 114); x.lineTo(W - 38, 114); x.stroke();
      // wainscot rail and floor line
      x.fillStyle = 'rgba(3,8,9,.65)'; x.fillRect(0, 588, W, 132);
      x.strokeStyle = 'rgba(218,185,122,.22)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 588); x.lineTo(W, 588); x.stroke();
      x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 592); x.lineTo(W, 592); x.stroke();
      // wall grain
      for (let i = 0; i < 2600; i++) { x.fillStyle = r() > 0.5 ? 'rgba(255,240,210,' + (0.015 + r() * 0.035) + ')' : 'rgba(0,0,0,' + (0.04 + r() * 0.1) + ')'; x.fillRect(r() * W, r() * H, 1 + r() * 1.6, 1 + r() * 1.4); }
      const vg = x.createRadialGradient(W / 2, H / 2, 320, W / 2, H / 2, 820);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.58)');
      x.fillStyle = vg; x.fillRect(0, 0, W, H);
    });
  }
  function ctx_close(x) { x.closePath(); }

  function drawFrame(ctx, i, cx, cy, sc, alpha, g) {
    const m = META[i];
    ctx.save();
    const x = -CELL_W / 2, y = -CELL_H / 2;
    // cached soft shadow (no per-frame blur)
    ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(shadowSprite, x - 48, y - 46 + 14, 420, 300); ctx.restore();
    ctx.globalAlpha = alpha;
    // dark bronze frame
    const fg = ctx.createLinearGradient(x, y, x + CELL_W, y + CELL_H);
    fg.addColorStop(0, '#5a4528'); fg.addColorStop(0.25, '#c59b57'); fg.addColorStop(0.5, '#6f522c'); fg.addColorStop(0.78, '#d3aa64'); fg.addColorStop(1, '#513c22');
    roundRectPath(ctx, x, y, CELL_W, CELL_H, 3); ctx.fillStyle = fg; ctx.fill();
    ctx.strokeStyle = '#17110a'; ctx.lineWidth = 2; roundRectPath(ctx, x, y, CELL_W, CELL_H, 3); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,238,194,.42)'; ctx.lineWidth = 1; roundRectPath(ctx, x + 3, y + 3, CELL_W - 6, CELL_H - 6, 2); ctx.stroke();
    // inner black slip & mat
    ctx.fillStyle = '#1a130c'; ctx.fillRect(x + 7, y + 7, CELL_W - 14, IMG_H + 2);
    ctx.fillStyle = '#ece0c6'; ctx.fillRect(x + 8, y + 8, IMG_W, IMG_H);
    // image, clipped with a slow living zoom
    const ix = x + 8, iy = y + 8;
    ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, IMG_W, IMG_H); ctx.clip();
    const z = 1.035 + 0.018 * Math.sin(g * 0.33 + i * 1.7);
    ctx.translate(ix + IMG_W / 2, iy + IMG_H / 2); ctx.scale(z, z);
    ctx.drawImage(thumbs[i], -IMG_W / 2, -IMG_H / 2, IMG_W, IMG_H);
    ctx.restore();
    // glass sheen sweep
    ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, IMG_W, IMG_H); ctx.clip();
    const sp = wrap(g * 0.08 + i * 0.17, 1) * (IMG_W + 180) - 90;
    const sg = ctx.createLinearGradient(ix + sp - 60, iy, ix + sp + 60, iy + IMG_H);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,250,235,.12)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg; ctx.fillRect(ix, iy, IMG_W, IMG_H); ctx.restore();
    ctx.strokeStyle = 'rgba(20,13,8,.75)'; ctx.lineWidth = 1.5; ctx.strokeRect(ix + 0.5, iy + 0.5, IMG_W - 1, IMG_H - 1);
    // caption plaque
    const cy0 = iy + IMG_H + 2;
    ctx.fillStyle = '#12191a'; ctx.fillRect(x + 8, cy0, IMG_W, CELL_H - 8 - (cy0 - y));
    ctx.fillStyle = m.accent; ctx.fillRect(x + 8, cy0, 3, CELL_H - 8 - (cy0 - y));
    ctx.strokeStyle = 'rgba(214,182,120,.28)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 12, cy0 + 0.5); ctx.lineTo(x + 8 + IMG_W, cy0 + 0.5); ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = m.accent; ctx.font = '700 14px ' + FONT_LATIN;
    ctx.fillText(m.num, x + 18, cy0 + 13.5);
    ctx.fillStyle = '#efe2c8'; ctx.font = '700 15px ' + FONT_SERIF;
    ctx.fillText(m.cn, x + 44, cy0 + 13.5);
    ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(222,204,170,.55)'; ctx.font = '600 9px ' + FONT_SANS;
    ctx.fillText(m.en, x + 8 + IMG_W - 8, cy0 + 14);
    // corner pins
    for (const [px, py] of [[x + 4, y + 4], [x + CELL_W - 4, y + 4], [x + 4, y + CELL_H - 4], [x + CELL_W - 4, y + CELL_H - 4]]) {
      ctx.fillStyle = 'rgba(20,12,6,.8)'; ctx.beginPath(); ctx.arc(px, py, 2.2, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,236,190,.5)'; ctx.beginPath(); ctx.arc(px - 0.6, py - 0.6, 0.9, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  function draw(ctx, g) {
    ctx.drawImage(bg, 0, 0, W, H);
    // header
    const ph = easeOutCubic(clamp((g - 0.05) / 0.55));
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = ph * 0.6; ctx.fillStyle = '#d8bd8a'; ctx.font = '600 11px ' + FONT_LATIN;
    ctx.fillText(spaced('THE SIX WORLDS · ONE LOONG', 3), 640, 27);
    ctx.globalAlpha = ph;
    ctx.font = '700 46px ' + FONT_SERIF;
    const tg = ctx.createLinearGradient(0, 46, 0, 92);
    tg.addColorStop(0, '#fff0cf'); tg.addColorStop(0.55, '#e5c07c'); tg.addColorStop(1, '#b58845');
    ctx.fillStyle = tg; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
    ctx.fillText('龙 行 六 界', 640, 68);
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.globalAlpha = ph * 0.72; ctx.fillStyle = '#e2cfaa'; ctx.font = '600 13px ' + FONT_SERIF;
    ctx.fillText('一 龙 贯 六 界  ·  六 界 归 一 龙', 640, 102);
    // side rules
    const lw = 168 * ph;
    ctx.strokeStyle = 'rgba(220,190,130,.55)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(640 - 134 - lw, 68); ctx.lineTo(640 - 134, 68); ctx.moveTo(640 + 134, 68); ctx.lineTo(640 + 134 + lw, 68); ctx.stroke();
    ctx.fillStyle = 'rgba(226,197,138,.85)';
    ctx.save(); ctx.translate(640 - 150 - lw, 68); ctx.rotate(Math.PI / 4); ctx.fillRect(-3.2, -3.2, 6.4, 6.4); ctx.restore();
    ctx.save(); ctx.translate(640 + 150 + lw, 68); ctx.rotate(Math.PI / 4); ctx.fillRect(-3.2, -3.2, 6.4, 6.4); ctx.restore();
    ctx.restore();

    // 2×3 framed worlds, popping in one by one
    for (let i = 0; i < N_WORLDS; i++) {
      const start = 0.38 + i * 0.17, r = clamp((g - start) / 0.55);
      if (r <= 0) continue;
      const e = easeOutBack(r, 1.25), alpha = clamp(r * 2.6);
      const col = i % 3, row = Math.floor(i / 3);
      const cx = X0 + col * (CELL_W + GAP_X) + CELL_W / 2;
      const cy = Y0 + row * (CELL_H + GAP_Y) + CELL_H / 2 + (1 - e) * 18;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(0.86 + 0.14 * e, 0.86 + 0.14 * e);
      drawFrame(ctx, i, cx, cy, 1, alpha, g);
      ctx.restore();
    }

    // footer
    const pf = easeOutCubic(clamp((g - 1.15) / 0.6));
    if (pf > 0) {
      ctx.save(); ctx.globalAlpha = pf; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(220,190,130,.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(482, 596); ctx.lineTo(798, 596); ctx.stroke();
      ctx.fillStyle = 'rgba(236,220,186,.82)'; ctx.font = '600 15px ' + FONT_SERIF;
      ctx.fillText('全 片 由 代 码 逐 帧 生 成  ·  无 外 部 素 材', 640, 618);
      ctx.fillStyle = 'rgba(218,190,136,.62)'; ctx.font = '500 11.5px ' + FONT_SANS;
      ctx.fillText('同 一 副 龙 骨  ·  六 种 材 质  ·  51.5 秒', 640, 642);
      ctx.restore();
    }
  }

  return { init, draw, META };
})();

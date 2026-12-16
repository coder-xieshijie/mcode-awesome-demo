/* 20 代码编辑器 —— 一行行 SVG 被写出来 */
defineEra({
  id: 'code', title: '代码编辑器', sub: 'Source code · SVG paths, typed by hand · now',
  hud: '#d4d4d4', grain: 0, vig: .2,

  paint(g, w, h) {
    const bg = '#1e1e1e', panel = '#252526', line = '#2d2d30', txt = '#d4d4d4';
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    // 标题栏
    g.fillStyle = '#323233'; g.fillRect(0, 120, w, 44);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(150 + i * 26, 142, 8, 0, TAU); g.fill(); });
    g.fillStyle = '#d4d4d4'; g.font = `18px ${FONT.mono}`; g.fillText('pelican.p5.js', 260, 148);
    // 标签页
    g.fillStyle = bg; g.fillRect(120, 164, 260, 38);
    g.fillStyle = '#c8c8c8'; g.font = `17px ${FONT.mono}`; g.fillText('pelican.p5.js  ●', 144, 189);
    g.fillStyle = panel; g.fillRect(380, 164, 240, 38);
    g.fillStyle = '#8a8a8a'; g.fillText('audio.js', 404, 189);
    // 侧栏
    g.fillStyle = panel; g.fillRect(120, 202, 220, h - 202 - 120);
    g.fillStyle = '#9a9a9a'; g.font = `15px ${FONT.mono}`;
    ['EXPLORER', '', '▾ 20-worlds', '  01-rock.js', '  02-egypt.js', '  …', '  20-code.js', '', '▸ src', '▸ tools'].forEach((t, i) => g.fillText(t, 140, 238 + i * 24));
    // 代码区
    const glyphs = [
      ['// 白鹈鹕穿过二十幅画', ''],
      ['// 每一幅都由下面这些路径画出来', ''],
      ['const pelican = {', ''],
      ['  body: "M150,302 C…",', ''],
      ['  beak: "M610,82 L888,112",', ''],
      ['  pouch: "M608,112 Q726,192 860,144",', ''],
      ['  wheel: (x, y) => circle(x, y, 144),', ''],
      ['};', ''],
      ['const bike = buildFrame({', ''],
      ['  rear: [232, 516],', ''],
      ['  front: [742, 516],', ''],
      ['  crank: 46, chain: true,', ''],
      ['});', ''],
      ['for (const era of ERAS) {', ''],
      ['  era.paint(ctx, 1920, 1080);', ''],
      ['  era.bird(ctx, rigFrame(t));', ''],
      ['}', ''],
      ['// 20 个世界，0 张图片，0 秒录音', ''],
    ];
    g.font = `19px ${FONT.mono}`;
    let y = 236;
    for (let i = 0; i < glyphs.length; i++) {
      g.fillStyle = '#6a6a6a'; g.textAlign = 'right';
      g.fillText(String(i + 1).padStart(2, ' '), 400, y);
      g.textAlign = 'left';
      const [code, cmt] = glyphs[i];
      g.fillStyle = code.startsWith('//') ? '#6a9955' : '#d4d4d4';
      g.fillText(code, 420, y);
      if (cmt) { g.fillStyle = '#6a9955'; g.fillText(cmt, 420 + g.measureText(code).width + 16, y); }
      y += 30;
    }
    // 右侧小地图
    g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(w - 200, 202, 80, h - 322);
    g.fillStyle = 'rgba(148,148,148,.5)';
    for (let i = 0; i < 40; i++) g.fillRect(w - 190 + (i % 3) * 14, 214 + i * 18, 10 + (i % 5) * 6, 3);
    // 状态栏
    g.fillStyle = '#0a5fa8'; g.fillRect(120, h - 156, w - 240, 36);
    g.fillStyle = '#ffffff'; g.font = `16px ${FONT.mono}`;
    g.fillText('main*  ✓ 0 problems', 144, h - 132);
    g.fillText('Ln 19, Col 1   UTF-8   JavaScript', w - 640, h - 132);
    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#141414', groove: 'rgba(255,255,255,.08)', grooveW: 2, innerShadow: false });
  },

  bird(g, R, env) {
    const t0 = (FILM.switches[env.cur] ?? 0);
    const p = clamp((env.t - t0 - .15) / 2.1, 0, 1);
    const done = p >= 1;

    // 预览标记：只留角标，不压住画面
    g.save();
    g.strokeStyle = 'rgba(120,180,255,.35)'; g.lineWidth = 1.6;
    const bx = 130, by = 60, bw = 780, bh = 620, c = 26;
    [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]].forEach(([x, y, sx, sy]) => {
      g.beginPath(); g.moveTo(x + sx * c, y); g.lineTo(x, y); g.lineTo(x, y + sy * c); g.stroke();
    });
    g.fillStyle = 'rgba(120,180,255,.5)'; g.font = `17px ${FONT.mono}`;
    g.textAlign = 'right'; g.fillText('preview · 1000×720', 910, 676); g.textAlign = 'left';
    g.restore();

    const total = 22;
    let n = 0;
    const step = () => n++ / total <= p;
    const line = (pts, close, col = '#7ec8ff', lw = 2.6) => {
      if (!step()) return;
      g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      for (const q of pts) g.lineTo(q[0], q[1]);
      if (close) g.closePath();
      g.stroke(); g.restore();
    };
    const circle = (x, y, r, col = '#7ec8ff') => {
      if (!step()) return;
      g.save(); g.strokeStyle = col; g.lineWidth = 2.6;
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.restore();
    };

    // 顺序：车 → 腿 → 身体 → 翅 → 喙
    circle(R.bike.rear.x, R.bike.rear.y, R.bike.rear.r);
    circle(R.bike.front.x, R.bike.front.y, R.bike.front.r);
    for (const [a, b] of R.bike.tubes) line([a, b], false, '#9aa7c8', 3);
    line(R.bike.handle, false, '#9aa7c8', 3);
    for (const leg of R.bird.legs) line([leg.hip, leg.knee, leg.foot], false, '#f0b070', 4);
    line(closed(R.bird.body), true, '#ffffff', 3);
    line(R.bird.wingFold, true, '#c8d8ff', 2.2);
    line(R.bird.wingArm, false, '#c8d8ff', 2.2);
    line(R.bird.beak.upper, true, '#ffd070', 2.6);
    line(R.bird.beak.lower, false, '#ffd070', 2.2);
    line(R.bird.beak.pouch, true, '#ff9a70', 2.2);

    // 画笔位置
    if (!done) {
      const idx = Math.min(R.bird.body.length - 1, Math.floor(p * R.bird.body.length));
      const pt = R.bird.body[idx];
      g.save(); g.fillStyle = '#ffffff'; g.shadowColor = '#7ec8ff'; g.shadowBlur = 16;
      g.beginPath(); g.arc(pt[0], pt[1], 5, 0, TAU); g.fill(); g.restore();
    } else {
      // 完成：眼睛与光标
      g.save(); g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(R.bird.eye.x, R.bird.eye.y, 3.4, 0, TAU); g.fill(); g.restore();
      if (Math.floor(env.t * 2) % 2 === 0) {
        g.save(); g.fillStyle = '#aeafad';
        g.fillRect(430, 650, 10, 24); g.restore();
      }
    }
    // 底部正在输入的一行
    const msg = '> draw(pelican, 20 worlds, 0 images, 0 recordings)';
    const typed = Math.floor(clamp((env.t - t0 - 2.05) / .85, 0, 1) * msg.length);
    g.save(); g.fillStyle = '#4ec9b0'; g.font = `22px ${FONT.mono}`;
    g.fillText(msg.slice(0, typed), 160, 712);
    g.restore();
  },
});

/* 12 呐喊 —— 波浪形扭曲、血色天空、桥上惊呼 */
defineEra({
  id: 'scream', title: '呐喊', sub: 'Expressionism · The Scream · 1893',
  hud: '#f6e0d0', grain: .06, vig: .28, open: 1,

  brush(B, w, h) {
    // 天空的横向长笔
    B.set('crayon', '#f0a050', 12);
    for (let i = 0; i < 14; i++) B.line([[0, 150 + i * 44], [w, 130 + i * 44 + (i % 4) * 16]]);
    B.set('2B', '#8a2a1a', 5);
    for (let i = 0; i < 9; i++) B.line([[0, 180 + i * 62], [w, 200 + i * 62]]);
  },

  paint(g, w, h, layer) {
    // 血橙天空：横向波浪带
    for (let y = 0; y < 700; y += 6) {
      const t = y / 700;
      const r = lerp(214, 240, t), gg = lerp(78, 120, t), b = lerp(48, 70, t);
      g.fillStyle = `rgb(${r | 0},${gg | 0},${b | 0})`;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= w; x += 24) g.lineTo(x, y + Math.sin(x * .006 + y * .05) * 16);
      g.lineTo(w, y + 6); g.lineTo(0, y + 6); g.closePath(); g.fill();
    }
    if (layer) {
      g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .4;
      g.drawImage(layer, 0, 0); g.restore();
    }
    // 天空上的漩涡线
    g.save();
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = i % 2 ? 'rgba(250,190,120,.6)' : 'rgba(190,70,50,.6)';
      g.lineWidth = 3;
      g.beginPath();
      for (let x = 0; x <= w; x += 16) {
        const y = 60 + i * 22 + Math.sin(x * .007 + i * .8) * 26;
        x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
    g.restore();

    // 峡湾
    g.save();
    g.fillStyle = '#1c2a3a';
    g.beginPath(); g.moveTo(0, 620); g.quadraticCurveTo(500, 660, 980, 640); g.lineTo(w, 700); g.lineTo(w, 900); g.lineTo(0, 900); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,160,180,.5)'; g.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      g.beginPath();
      for (let x = 0; x < w; x += 20) g.lineTo(x, 660 + i * 14 + Math.sin(x * .01 + i) * 6);
      g.stroke();
    }
    g.restore();

    // 桥面与栏杆（斜线）
    g.save();
    g.fillStyle = '#7a4a2a';
    g.beginPath(); g.moveTo(0, 1080); g.lineTo(420, 700); g.lineTo(w, 760); g.lineTo(w, 1080); g.closePath(); g.fill();
    g.strokeStyle = '#f0c070'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(0, 960); g.lineTo(430, 690); g.lineTo(w, 720); g.stroke();
    g.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      const t = i / 8;
      g.beginPath(); g.moveTo(lerp(0, 430, t), lerp(960, 690, t)); g.lineTo(lerp(0, 430, t), lerp(1080, 820, t)); g.stroke();
    }
    // 远处两个人
    g.fillStyle = '#1a1410';
    g.beginPath(); g.ellipse(1500, 700, 14, 40, .1, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(1560, 706, 13, 38, -.05, 0, TAU); g.fill();
    g.restore();

    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#6a3a22', groove: 'rgba(240,190,120,.35)', grooveW: 3 });
    g.save(); g.globalAlpha = .35; g.strokeStyle = '#e8b060'; g.lineWidth = 2;
    for (let i = 0; i < h; i += 14) { g.beginPath(); g.moveTo(0, i); g.lineTo(120, i + 8); g.stroke(); }
    g.restore();
  },

  bird(g, R, env) {
    // 先画到临时画布，再按行波浪位移，得到呐喊式的扭动
    const tmp = this._tmp || (this._tmp = document.createElement('canvas'));
    tmp.width = 1000; tmp.height = 720;
    const tg = tmp.getContext('2d');
    tg.clearRect(0, 0, 1000, 720);

    drawBike(tg, R, { ink: '#2a1a14', frame: '#3a2418', tire: '#241612', lineW: 5, saddle: '#b04a2a', pedal: '#c86a3a', chain: 'rgba(40,24,16,.7)', hub: '#e0a050', spokeCount: 10 });
    drawBirdFlat(tg, R, {
      ink: '#2a1a14', body: '#e8c8a0', wing: '#d0a878', lineW: 5,
      bodyGrad: [[0, 'rgba(250,220,170,1)'], [1, 'rgba(160,110,80,1)']],
      pouch: 'rgba(180,60,40,.8)', beak: '#e8c060',
      legFill: '#d8a060', footColor: '#2a1a14',
      featherColor: 'rgba(60,30,20,.7)', featherAlpha: .8,
    });
    // 身体上的波纹（表现战栗）
    tg.save();
    tg.beginPath(); poly(tg, closed(R.bird.body)); tg.clip();
    tg.strokeStyle = 'rgba(120,60,40,.55)'; tg.lineWidth = 2.4;
    for (let i = 0; i < 18; i++) {
      tg.beginPath();
      for (let x = 140; x < 640; x += 12) tg.lineTo(x, 120 + i * 14 + Math.sin(x * .04 + i) * 5);
      tg.stroke();
    }
    tg.restore();

    // 翅膀捂住脸
    tg.save();
    tg.strokeStyle = '#d8b088'; tg.lineWidth = 16; tg.lineCap = 'round';
    tg.beginPath(); tg.moveTo(470, 230); tg.quadraticCurveTo(520, 150, 580, 120); tg.stroke();
    tg.strokeStyle = '#2a1a14'; tg.lineWidth = 3; tg.stroke();
    tg.restore();

    g.save();
    for (let y = 0; y < 720; y += 6) {
      const off = Math.sin(y * .022 + env.t * .8) * 20 + Math.sin(y * .006) * 12;
      g.drawImage(tmp, 0, y, 1000, 6, off, y, 1000, 6);
    }
    g.restore();
  },
});

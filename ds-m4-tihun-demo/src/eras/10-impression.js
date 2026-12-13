/* 10 印象派 —— 破碎笔触、互补阴影、空气感 */
function dab(g, x, y, len, ang, col, wdt = 9) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.fillStyle = col;
  g.beginPath(); g.ellipse(0, 0, len, wdt, 0, 0, TAU); g.fill();
  g.restore();
}

defineEra({
  id: 'impression', title: '印象派', sub: 'Impressionism · oil on canvas · 1874',
  hud: '#f6eed8', grain: .04, vig: .22,

  brush(B, w, h) {
    // 画布经纬：斜向长笔
    B.set('pastel', '#efe6c8', 10);
    for (let i = 0; i < 26; i++) B.line([[i * 78 - 200, 120], [i * 78 + 180, 960]]);
    B.set('crayon', '#cfd8c0', 7);
    for (let i = 0; i < 16; i++) B.line([[120, 200 + i * 52], [1800, 170 + i * 52]]);
  },

  paint(g, w, h, layer) {
    const cols = ['#cdd9c0', '#e8e0b8', '#a8c0b8', '#d8c89a', '#b8c8d0', '#e0cf9e'];
    g.fillStyle = '#d8d2b4'; g.fillRect(0, 0, w, h);
    if (layer) {
      g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .4;
      g.drawImage(layer, 0, 0); g.restore();
    }
    const rng = mulberry32(77);
    // 草地
    for (let i = 0; i < 2600; i++) {
      const x = rng() * w, y = 420 + rng() * 640;
      const col = cols[Math.floor(rng() * cols.length)];
      dab(g, x, y, 6 + rng() * 12, (rng() - .5) * .8, col, 3 + rng() * 4);
    }
    // 天空
    for (let i = 0; i < 900; i++) {
      const x = rng() * w, y = 120 + rng() * 380;
      const col = ['#c8d8e0', '#e8e4d0', '#b0c8d8', '#f0ead2'][Math.floor(rng() * 4)];
      dab(g, x, y, 10 + rng() * 16, (rng() - .5) * .3, col, 4 + rng() * 4);
    }
    // 远树
    for (let i = 0; i < 8; i++) {
      const x = 180 + i * 220, y = 520 + (i % 3) * 30;
      for (let k = 0; k < 130; k++) {
        dab(g, x + (rng() - .5) * 120, y - rng() * 150, 5 + rng() * 9, rng() * 3, ['#7f9a6a', '#5f7a52', '#93a878'][Math.floor(rng() * 3)], 4);
      }
    }
    // 小路
    for (let i = 0; i < 420; i++) {
      const y = 880 + rng() * 180, x = 200 + rng() * 1500;
      dab(g, x, y, 8 + rng() * 12, (rng() - .5) * .2, ['#d8c090', '#c8a878', '#e8d8a8'][Math.floor(rng() * 3)], 5);
    }
    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#dfd3ae', groove: 'rgba(120,100,60,.4)', grooveW: 2 });
    g.save();
    g.globalAlpha = .35;
    const rng = mulberry32(9);
    for (let i = 0; i < 300; i++) {
      dab(g, rng() * w, rng() < .5 ? rng() * 110 : h - rng() * 110, 8 + rng() * 10, rng(), 'rgba(200,180,120,.4)', 4);
    }
    g.restore();
  },

  bird(g, R, env) {
    const rng = mulberry32(31);
    // 没有黑线：用色块和小笔触堆出形体
    g.save(); g.globalAlpha = .3; g.fillStyle = '#7f8f6a';
    g.beginPath(); g.ellipse(492, 666, 320, 16, 0, 0, TAU); g.fill(); g.restore();

    // 车：蓝紫细线 + 亮点
    drawBike(g, R, { ink: 'rgba(70,80,100,.75)', frame: 'rgba(60,50,80,.8)', tire: 'rgba(50,55,75,.85)', lineW: 4, saddle: '#b06a4a', pedal: '#7a6a5a', chain: 'rgba(90,90,110,.5)', hub: '#c8b070', spokeCount: 12 });

    // 身体底色
    g.save();
    g.beginPath(); poly(g, closed(R.bird.body));
    g.fillStyle = '#f2ead2'; g.fill();
    g.clip();
    const grd = g.createLinearGradient(0, 60, 0, 380);
    grd.addColorStop(0, '#fffdf0'); grd.addColorStop(.5, '#f0e4c0'); grd.addColorStop(.8, '#c8b8a0'); grd.addColorStop(1, '#8a84a8');
    g.fillStyle = grd; g.fillRect(120, 40, 580, 380);
    // 笔触
    for (let i = 0; i < 220; i++) {
      const x = 160 + rng() * 460, y = 100 + rng() * 250;
      const c = ['#ffffff', '#f4e8c4', '#d8c8a0', '#9a94c0', '#e8d0a0', '#b8aed8'][Math.floor(rng() * 6)];
      dab(g, x, y, 6 + rng() * 10, (rng() - .5) * .9, c, 4 + rng() * 3);
    }
    g.restore();

    // 翅与喙用短笔触勾
    g.save();
    g.beginPath(); poly(g, R.bird.wingFold); g.fillStyle = 'rgba(210,196,170,.85)'; g.fill();
    for (let i = 0; i < 50; i++) {
      dab(g, 320 + rng() * 130, 240 + rng() * 70, 7 + rng() * 8, (rng() - .5) * 1.2, ['#b8a890', '#8f8fa8', '#d8ccb0'][Math.floor(rng() * 3)], 3.4);
    }
    g.restore();
    g.save();
    g.beginPath(); poly(g, R.bird.beak.pouch); g.fillStyle = 'rgba(210,150,120,.55)'; g.fill();
    g.beginPath(); poly(g, R.bird.beak.upper); g.fillStyle = '#e8d0a0'; g.fill();
    for (let i = 0; i < 26; i++) dab(g, 630 + rng() * 230, 96 + rng() * 36, 6 + rng() * 8, (rng() - .5) * .4, ['#f0d8a8', '#d8a878', '#b87858'][Math.floor(rng() * 3)], 3);
    g.restore();
    // 眼
    g.save(); g.fillStyle = '#3a3a4a'; g.beginPath(); g.arc(R.bird.eye.x, R.bird.eye.y, 3.4, 0, TAU); g.fill(); g.restore();
  },
});

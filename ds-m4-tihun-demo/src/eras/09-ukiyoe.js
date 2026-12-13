/* 09 浮世绘 —— 木版套色、主版墨线、ぼかし渐变 */
defineEra({
  id: 'ukiyoe', title: '浮世绘', sub: 'Ukiyo-e woodblock print · Edo · c. 1831',
  hud: '#f6ecd6', grain: .04, vig: .2,

  paint(g, w, h) {
    const indigo = '#1f3a5f', pale = '#e8dcc0', red = '#b23a2c';
    // ぼかし天空
    const sky = g.createLinearGradient(0, 120, 0, 640);
    sky.addColorStop(0, '#22436b'); sky.addColorStop(.55, '#5f7f9c'); sky.addColorStop(1, '#d8d2bc');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    // 云带
    g.save(); g.fillStyle = 'rgba(240,232,214,.5)';
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(900, 200 + i * 70);
      g.bezierCurveTo(1200, 160 + i * 70, 1500, 240 + i * 70, 1900, 190 + i * 70);
      g.lineTo(1900, 240 + i * 70);
      g.bezierCurveTo(1500, 280 + i * 70, 1180, 210 + i * 70, 900, 250 + i * 70);
      g.closePath(); g.fill();
    }
    g.restore();

    // 富士山
    g.save();
    g.fillStyle = '#4a5d70';
    g.beginPath(); g.moveTo(1280, 720); g.quadraticCurveTo(1430, 500, 1520, 470);
    g.quadraticCurveTo(1610, 500, 1760, 720); g.closePath(); g.fill();
    g.fillStyle = '#f2ece0';
    g.beginPath(); g.moveTo(1435, 528); g.quadraticCurveTo(1520, 470, 1605, 528);
    g.quadraticCurveTo(1560, 560, 1520, 548); g.quadraticCurveTo(1480, 566, 1435, 528); g.closePath(); g.fill();
    g.restore();

    // 巨浪
    g.save();
    g.fillStyle = '#1d3f63';
    g.beginPath();
    g.moveTo(120, 900);
    g.bezierCurveTo(160, 640, 420, 480, 620, 520);
    g.bezierCurveTo(520, 540, 420, 620, 400, 700);
    g.bezierCurveTo(560, 640, 760, 660, 860, 780);
    g.bezierCurveTo(760, 760, 620, 790, 560, 900);
    g.closePath(); g.fill();
    // 浪爪
    g.fillStyle = '#f2ece0';
    for (let i = 0; i < 9; i++) {
      const x = 300 + i * 52, y = 560 + Math.sin(i * 1.3) * 50;
      g.beginPath(); g.arc(x, y, 12 + (i % 3) * 5, 0, TAU); g.fill();
    }
    g.strokeStyle = '#1d3f63'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(180, 880); g.bezierCurveTo(280, 700, 480, 620, 640, 660); g.stroke();
    g.restore();

    // 题签
    g.save();
    g.fillStyle = '#e8dcc0'; g.fillRect(1660, 200, 96, 260);
    g.strokeStyle = '#1a1a18'; g.lineWidth = 3; g.strokeRect(1660, 200, 96, 260);
    g.fillStyle = '#1a1a18'; g.font = `34px ${FONT.serif}`; g.textAlign = 'center';
    ['鹈', '鹕', '骑', '车', '之', '图'].forEach((c, i) => g.fillText(c, 1708, 246 + i * 38));
    g.fillStyle = '#b23a2c'; g.fillRect(1690, 410, 34, 34);
    g.fillStyle = '#e8dcc0'; g.font = `20px ${FONT.serif}`; g.fillText('浮', 1707, 435);
    g.restore();

    // 地面与水面
    g.save();
    g.fillStyle = '#2d4a63'; g.fillRect(0, 880, w, 200);
    g.strokeStyle = 'rgba(232,220,192,.4)'; g.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      for (let x = 120 + i * 40; x < 1800; x += 12) g.lineTo(x, 900 + i * 12 + Math.sin(x * .02 + i) * 3);
      g.stroke();
    }
    g.restore();

    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#141210', innerShadow: false });
    g.save();
    g.strokeStyle = '#c9a227'; g.lineWidth = 2;
    g.strokeRect(132, 132, w - 264, h - 264);
    g.restore();
  },

  bird(g, R, env) {
    const ink = '#16130f';
    g.save(); g.globalAlpha = .18; g.fillStyle = '#0d1420';
    g.beginPath(); g.ellipse(492, 664, 330, 14, 0, 0, TAU); g.fill(); g.restore();

    drawBike(g, R, { ink, frame: ink, tire: ink, lineW: 5, saddle: '#b23a2c', pedal: '#b23a2c', chain: 'rgba(22,19,15,.8)', hub: ink, spokeCount: 10 });
    drawBirdFlat(g, R, {
      ink, body: '#f4ecdc', wing: '#e6dcc6', lineW: 6,
      pouch: 'rgba(178,58,44,.55)', beak: '#d9b45c',
      legFill: '#d9b45c', footColor: ink,
      featherColor: 'rgba(22,19,15,.8)', featherAlpha: .8,
    });
    // 翅上海波纹
    g.save();
    g.beginPath(); poly(g, R.bird.wingFold); g.clip();
    g.strokeStyle = '#2d4a63'; g.lineWidth = 2.2; g.globalAlpha = .7;
    for (let i = 0; i < 14; i++) {
      const x = 300 + (i % 5) * 30, y = 240 + Math.floor(i / 5) * 30;
      g.beginPath(); g.arc(x, y, 12, Math.PI, TAU); g.stroke();
      g.beginPath(); g.arc(x + 12, y, 12, Math.PI, TAU); g.stroke();
    }
    g.restore();
  },
});

/* 08 巴洛克 —— 明暗对照、一束光、烫金画框 */
defineEra({
  id: 'baroque', title: '巴洛克', sub: 'Baroque chiaroscuro · oil on canvas · c. 1650',
  hud: '#f4e6cc', grain: .08, vig: .5,

  brush(B, w, h) {
    // 墙面与帷幕的干笔
    B.set('crayon', '#3a2416', 14);
    for (let i = 0; i < 12; i++) B.line([[0, 150 + i * 78], [w, 120 + i * 78]]);
    B.set('pastel', '#8a6a3a', 16);
    for (let i = 0; i < 7; i++) B.line([[620 + i * 40, 150], [320 + i * 54, 880]]);
  },

  paint(g, w, h, layer) {
    // 深褐底
    const gr = g.createRadialGradient(w * .42, 300, 120, w * .5, 520, 1100);
    gr.addColorStop(0, '#4a3626'); gr.addColorStop(.45, '#241a14'); gr.addColorStop(1, '#0d0a08');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (layer) {
      g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .55;
      g.drawImage(layer, 0, 0); g.restore();
    }
    // 一束光
    g.save();
    g.translate(w * .52, 120);
    g.rotate(.18);
    const beam = g.createLinearGradient(0, 0, 0, 900);
    beam.addColorStop(0, 'rgba(255,226,170,.22)');
    beam.addColorStop(.55, 'rgba(255,214,150,.1)');
    beam.addColorStop(1, 'rgba(255,200,130,0)');
    g.fillStyle = beam;
    g.beginPath(); g.moveTo(-120, 0); g.lineTo(150, 0); g.lineTo(420, 900); g.lineTo(-380, 900); g.closePath(); g.fill();
    g.restore();
    // 帷幕
    g.save();
    g.fillStyle = '#5a1f1c';
    g.beginPath(); g.moveTo(120, 120); g.quadraticCurveTo(340, 300, 250, 620); g.quadraticCurveTo(210, 800, 150, 960);
    g.lineTo(120, 960); g.closePath(); g.fill();
    g.globalAlpha = .35; g.fillStyle = '#8c3a2c';
    for (let i = 0; i < 20; i++) {
      g.beginPath(); g.moveTo(130 + i * 5, 140); g.quadraticCurveTo(300 + i * 2, 500, 160 + i * 3, 940); g.lineWidth = 6; g.strokeStyle = '#8c3a2c'; g.stroke();
    }
    g.restore();
    // 台座
    g.save();
    const ledge = g.createLinearGradient(0, 840, 0, 1000);
    ledge.addColorStop(0, '#3a2a1e'); ledge.addColorStop(1, '#140f0c');
    g.fillStyle = ledge; g.fillRect(0, 860, w, 220);
    g.strokeStyle = 'rgba(255,220,160,.18)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 860); g.lineTo(w, 860); g.stroke();
    g.restore();
    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 130, base: '#1a120c', innerShadow: false });
    // 烫金框
    g.save();
    const gold = g.createLinearGradient(0, 0, w, h);
    gold.addColorStop(0, '#b98b3e'); gold.addColorStop(.3, '#e8c274'); gold.addColorStop(.55, '#9a6f2c'); gold.addColorStop(.8, '#e0b967'); gold.addColorStop(1, '#8a6224');
    g.strokeStyle = gold; g.lineWidth = 16;
    g.strokeRect(40, 40, w - 80, h - 80);
    g.lineWidth = 6; g.strokeRect(60, 60, w - 120, h - 120);
    g.fillStyle = gold;
    for (let x = 90; x < w - 60; x += 150) {
      for (const y of [52, h - 52]) {
        g.beginPath(); g.ellipse(x, y, 18, 10, 0, 0, TAU); g.fill();
      }
    }
    g.restore();
  },

  bird(g, R, env) {
    const ink = '#120d0a';
    // 地面阴影很重
    g.save(); g.globalAlpha = .55; g.fillStyle = '#080605';
    g.beginPath(); g.ellipse(492, 664, 340, 20, 0, 0, TAU); g.fill(); g.restore();

    drawBike(g, R, { ink: '#0d0a08', frame: '#241a12', tire: '#0d0a08', lineW: 5, saddle: '#0d0a08', pedal: '#b98b3e', chain: 'rgba(20,14,10,.9)', hub: '#b98b3e', spokeCount: 12 });
    drawBirdFlat(g, R, {
      ink: '#0d0a08', body: '#e8d4ae', wing: '#c9ae84', lineW: 2,
      bodyGrad: [[0, 'rgba(255,240,210,1)'], [.45, 'rgba(220,190,146,1)'], [1, 'rgba(70,50,34,1)']],
      pouch: 'rgba(120,80,50,.85)', beak: '#e8d4ae',
      legFill: '#d8bf94', footColor: '#2a1c12',
      featherColor: 'rgba(60,40,26,.8)', featherAlpha: .7,
    });
    // 轮廓光
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5;
    g.strokeStyle = '#ffe3ab'; g.lineWidth = 2.4;
    g.beginPath(); poly(g, closed(R.bird.body)); g.stroke();
    g.restore();
  },
});

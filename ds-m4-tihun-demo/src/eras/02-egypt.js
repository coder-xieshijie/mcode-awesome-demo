/* 02 古埃及墓室壁画 —— 侧面律、矿物颜料、横带构图 */
defineEra({
  id: 'egypt', title: '古埃及墓室壁画', sub: 'Egyptian tomb painting · Thebes · c. 1350 BCE',
  hud: '#f5e3bd', grain: .045, vig: .22,

  paint(g, w, h) {
    paper(g, w, h, '#d9b070', { tint: '#7a4a1e', blotches: 120, amt: .08, grain: .05, seed: 12 });
    const blue = '#1f5f7a', red = '#a33a28', green = '#3f7a5a', black = '#161614', gold = '#d3a63c', cream = '#e8d5a8';

    // 顶部带翼日轮
    g.save();
    g.translate(w / 2, 162);
    g.scale(.44, .44);
    g.fillStyle = red;
    g.beginPath(); g.arc(0, 0, 54, 0, TAU); g.fill();
    g.fillStyle = gold; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill();
    g.strokeStyle = black; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 54, 0, TAU); g.stroke();
    // 翼
    for (const dir of [-1, 1]) {
      g.save(); g.scale(dir, 1);
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 ? blue : cream;
        g.beginPath();
        g.moveTo(52, -26 + i * 7);
        g.quadraticCurveTo(210 + i * 6, -40 + i * 12, 330, -6 + i * 14);
        g.lineTo(320, 6 + i * 14);
        g.quadraticCurveTo(200, -16 + i * 12, 52, -10 + i * 7);
        g.closePath(); g.fill();
        g.strokeStyle = black; g.lineWidth = 1.4; g.stroke();
      }
      g.restore();
    }
    g.restore();

    // 横向岩层
    g.save();
    for (let i = 0; i < 12; i++) {
      g.globalAlpha = .06 + (i % 3) * .02;
      g.fillStyle = i % 2 ? blue : red;
      g.fillRect(0, 120 + i * 68, w, 30 + (i % 4) * 16);
    }
    g.restore();

    // 象形文字栏（左右）
    const glyphs = (x, y0, rows, flip) => {
      g.save();
      g.strokeStyle = black; g.fillStyle = black; g.lineWidth = 3;
      for (let r = 0; r < rows; r++) {
        const y = y0 + r * 108;
        const kind = (r * 7 + (flip ? 3 : 0)) % 6;
        if (kind === 0) { // 眼
          g.beginPath(); g.ellipse(x, y, 26, 13, 0, 0, TAU); g.stroke();
          g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill();
        } else if (kind === 1) { // 苇
          g.beginPath(); g.moveTo(x, y + 30); g.lineTo(x, y - 30); g.stroke();
          g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x + 18, y - 44, x + 26, y - 30); g.stroke();
        } else if (kind === 2) { // 水
          g.beginPath();
          for (let k = 0; k < 3; k++) { g.moveTo(x - 24 + k * 16, y - 6); g.lineTo(x - 16 + k * 16, y + 6); g.lineTo(x - 8 + k * 16, y - 6); }
          g.stroke();
        } else if (kind === 3) { // 鸟
          g.beginPath(); g.ellipse(x, y, 20, 12, -.2, 0, TAU); g.fill();
          g.beginPath(); g.moveTo(x + 16, y - 6); g.lineTo(x + 30, y - 16); g.stroke();
        } else if (kind === 4) { // 篮
          g.beginPath(); g.arc(x, y, 20, 0, Math.PI); g.stroke();
          g.beginPath(); g.moveTo(x - 20, y); g.lineTo(x + 20, y); g.stroke();
        } else { // 安卡
          g.beginPath(); g.arc(x, y - 18, 10, 0, TAU); g.stroke();
          g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x, y + 22); g.moveTo(x - 16, y + 2); g.lineTo(x + 16, y + 2); g.stroke();
        }
      }
      g.restore();
    };
    glyphs(214, 300, 6, false);
    glyphs(w - 214, 300, 6, true);
    // 分隔竖线
    g.save(); g.strokeStyle = black; g.lineWidth = 4;
    g.beginPath(); g.moveTo(250, 250); g.lineTo(250, 900); g.moveTo(w - 250, 250); g.lineTo(w - 250, 900); g.stroke();
    g.restore();

    // 尼罗河芦苇与莲花（地面两侧）
    const reed = (x, y, s2) => {
      g.save(); g.translate(x, y); g.scale(s2, s2);
      g.strokeStyle = green; g.lineWidth = 5;
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6, -60, 4, -120); g.stroke();
      g.fillStyle = green;
      g.beginPath(); g.ellipse(4, -128, 7, 18, .1, 0, TAU); g.fill();
      g.restore();
    };
    for (let i = 0; i < 5; i++) reed(240 + i * 26, 900, .9 + (i % 3) * .2);
    for (let i = 0; i < 5; i++) reed(w - 240 - i * 26, 900, .9 + (i % 2) * .2);

    // 地面线
    g.save(); g.strokeStyle = black; g.lineWidth = 4;
    g.beginPath(); g.moveTo(190, 902); g.lineTo(w - 190, 902); g.stroke();
    g.fillStyle = blue; g.globalAlpha = .35; g.fillRect(190, 906, w - 380, 14); g.restore();

    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#c99a55', groove: 'rgba(22,22,20,.55)', grooveW: 3 });
    // 彩色饰带
    const bands = ['#a33a28', '#d3a63c', '#1f5f7a', '#161614'];
    g.save();
    bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, 120 + i * 8, w, 8); g.fillRect(0, h - 152 + i * 8, w, 8); });
    // 竖边彩条
    bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(120 + i * 8, 0, 8, h); g.fillRect(w - 152 + i * 8, 0, 8, h); });
    // 柱头纹
    g.fillStyle = '#161614';
    for (let x = 40; x < w; x += 80) { g.fillRect(x, 156, 26, 10); }
    g.restore();
  },

  bird(g, R, env) {
    groundShadow(g, R, 'rgba(90,60,20,.22)');
    drawBike(g, R, {
      ink: '#161614', frame: '#161614', lineW: 3.6, tire: '#161614',
      saddle: '#a33a28', pedal: '#1f5f7a', chain: '#1f5f7a', hub: '#d3a63c',
    });
    drawBirdFlat(g, R, {
      ink: '#161614', body: '#efe2c0', wing: '#dfd0a6', lineW: 4.2,
      pouch: 'rgba(211,166,60,.55)', beak: '#d3a63c',
      legFill: '#d3a63c', legLine: true, footColor: '#161614',
      featherColor: '#a33a28', featherAlpha: .55,
    });
    // 宽项圈（埃及味道）
    g.save();
    g.translate(520, 200); g.rotate(-.35);
    g.fillStyle = '#1f5f7a'; g.fillRect(-16, -14, 70, 28);
    g.fillStyle = '#a33a28'; g.fillRect(-16, -14, 70, 9);
    g.fillStyle = '#d3a63c'; g.fillRect(-16, 5, 70, 9);
    g.strokeStyle = '#161614'; g.lineWidth = 2; g.strokeRect(-16, -14, 70, 28);
    g.restore();
    // 眼线
    g.save(); g.strokeStyle = '#161614'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(R.bird.eye.x - 14, R.bird.eye.y - 2); g.lineTo(R.bird.eye.x + 12, R.bird.eye.y - 6); g.stroke();
    g.restore();
  },
});

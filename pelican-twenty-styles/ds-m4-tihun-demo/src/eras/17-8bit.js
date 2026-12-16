/* 17 8-bit —— 低分辨率像素、NES 调色板、分数栏 */
defineEra({
  id: '8bit', title: '8-bit 游戏', sub: '8-bit console · 256×240 tiles · 1985',
  hud: '#ffffff', grain: 0, vig: .16,

  paint(g, w, h) {
    const sky = '#5c94fc', hill = '#00a800', ground = '#8c4a1c', brick = '#c84c0c', cloud = '#fcfcfc';
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    // 云（像素块）
    const px = 16;
    const cloudShape = (x, y) => {
      g.fillStyle = cloud;
      g.fillRect(x, y + px, px * 5, px * 2);
      g.fillRect(x + px, y, px * 3, px * 4);
      g.fillStyle = '#a8d8f8';
      g.fillRect(x + px, y + px * 4, px * 5, px);
    };
    cloudShape(240, 220); cloudShape(920, 160); cloudShape(1480, 300);
    // 远山
    g.fillStyle = hill;
    g.beginPath();
    g.moveTo(120, 760);
    for (let x = 120; x <= 1800; x += 80) g.lineTo(x, 760 - ((x * 7) % 160));
    g.lineTo(1800, 760); g.closePath(); g.fill();
    // 地面砖块
    g.fillStyle = ground; g.fillRect(120, 780, w - 240, 180);
    for (let y = 780; y < 960; y += px * 2) {
      for (let x = 120; x < w - 120; x += px * 2) {
        g.fillStyle = ((x / px + y / px) % 4 < 2) ? brick : ground;
        g.fillRect(x, y, px, px);
      }
    }
    // 草皮
    g.fillStyle = hill; g.fillRect(120, 760, w - 240, px * 2);
    // 灌木
    g.fillStyle = '#00d800';
    for (let i = 0; i < 6; i++) { const x = 200 + i * 300; g.fillRect(x, 720, px * 3, px * 3); g.fillRect(x + px, 704, px, px * 2); }
    // 分数栏
    g.save();
    g.fillStyle = '#000'; g.globalAlpha = .85; g.fillRect(120, 120, w - 240, 64);
    g.globalAlpha = 1; g.fillStyle = '#fff'; g.font = `28px ${FONT.mono}`;
    g.fillText('SCORE 001200', 160, 162);
    g.fillText('WORLD 20-1', 760, 162);
    g.fillText('× 03', w - 340, 162);
    g.fillText('TIME 400', w - 620, 162);
    g.restore();
    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#101010', innerShadow: false });
    g.save(); g.fillStyle = '#5c94fc';
    for (let i = 0; i < 8; i++) g.fillRect(120 + i * 22, 0, 12, 120);
    g.fillStyle = '#e0345c';
    for (let i = 0; i < 8; i++) g.fillRect(120 + i * 22, h - 120, 12, 120);
    g.restore();
  },

  bird(g, R, env) {
    // 250×180 的低分辨率缓冲，放大 4 倍并关闭插值
    const buf = this._buf || (this._buf = document.createElement('canvas'));
    buf.width = 250; buf.height = 180;
    const b = buf.getContext('2d');
    b.imageSmoothingEnabled = false;
    b.clearRect(0, 0, 250, 180);
    b.save();
    b.scale(.25, .25);
    drawBike(b, R, { ink: '#101010', frame: '#e8342c', tire: '#101010', lineW: 22, saddle: '#101010', pedal: '#e8342c', chain: '#404040', hub: '#f8b800', spokeCount: 6 });
    drawBirdFlat(b, R, {
      ink: '#101010', body: '#fcfcfc', wing: '#e8e8e8', lineW: 20,
      pouch: '#f8b800', beak: '#f8b800', legFill: '#f8b800', footColor: '#101010', eye: '#101010',
      feathers: false,
    });
    b.restore();
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(buf, 0, 0, 1000, 720);
    g.restore();
    // 币块飘起
    g.save(); g.fillStyle = '#f8b800';
    for (let i = 0; i < 3; i++) {
      const x = 700 + i * 46, y = 200 - ((env.t * 90 + i * 40) % 180);
      g.fillRect(x, y, 14, 18);
    }
    g.restore();
  },
});

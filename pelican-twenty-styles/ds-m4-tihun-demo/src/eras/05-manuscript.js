/* 05 泥金手抄本 —— 羊皮纸、群青、金箔、藤蔓边饰 */
defineEra({
  id: 'manuscript', title: '泥金手抄本', sub: 'Illuminated manuscript · gold leaf and ultramarine · c. 1200',
  hud: '#f6e9c8', grain: .04, vig: .24,

  paint(g, w, h) {
    const ultramarine = '#2a3f7a', gold = '#c9a227', red = '#9e2f22', green = '#3f6b3a', parch = '#ecdfc0';
    paper(g, w, h, parch, { tint: '#8a6a3a', blotches: 130, amt: .07, grain: .04, seed: 31 });

    // 群青天空
    g.save();
    g.beginPath(); g.rect(120, 120, w - 240, 470); g.clip();
    const sky = g.createLinearGradient(0, 120, 0, 590);
    sky.addColorStop(0, '#1d2f63'); sky.addColorStop(1, '#3a5490');
    g.fillStyle = sky; g.fillRect(120, 120, w - 240, 470);
    // 金箔星
    for (let i = 0; i < 40; i++) {
      const x = 150 + hash2(i, 1, 7) * (w - 300), y = 140 + hash2(i, 2, 7) * 420;
      const r = 2 + hash2(i, 3, 7) * 4;
      g.fillStyle = gold; g.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU, rr = k % 2 ? r : r * 2.4;
        const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
        k === 0 ? g.moveTo(px, py) : g.lineTo(px, py);
      }
      g.closePath(); g.fill();
    }
    // 金色日轮
    g.fillStyle = gold; g.beginPath(); g.arc(w * .72, 300, 60, 0, TAU); g.fill();
    g.strokeStyle = '#8a6a12'; g.lineWidth = 2; g.stroke();
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU;
      g.beginPath(); g.moveTo(w * .72 + Math.cos(a) * 66, 300 + Math.sin(a) * 66);
      g.lineTo(w * .72 + Math.cos(a) * 92, 300 + Math.sin(a) * 92); g.stroke();
    }
    g.restore();

    // 藤蔓边饰
    const vine = (x0, y0, x1, y1) => {
      g.save(); g.strokeStyle = green; g.lineWidth = 5; g.lineCap = 'round';
      const n = 26;
      for (let i = 0; i < n; i++) {
        const t = i / n, x = lerp(x0, x1, t), y = lerp(y0, y1, t) + Math.sin(t * 9) * 22;
        if (i === 0) { g.beginPath(); g.moveTo(x, y); }
        g.lineTo(x, y);
      }
      g.stroke();
      for (let i = 2; i < n; i += 3) {
        const t = i / n, x = lerp(x0, x1, t), y = lerp(y0, y1, t) + Math.sin(t * 9) * 22;
        for (const dir of [-1, 1]) {
          g.fillStyle = i % 2 ? green : red;
          g.beginPath(); g.ellipse(x + dir * 14, y - 12, 16, 8, dir * .5, 0, TAU); g.fill();
          g.fillStyle = gold; g.beginPath(); g.arc(x + dir * 6, y - 4, 3.2, 0, TAU); g.fill();
        }
      }
      g.restore();
    };
    vine(150, 640, w - 150, 640);
    vine(150, 900, w - 150, 900);
    // 两侧竖藤
    g.save();
    for (const x of [190, w - 190]) {
      g.strokeStyle = green; g.lineWidth = 4;
      g.beginPath(); g.moveTo(x, 620); g.lineTo(x, 900); g.stroke();
      for (let i = 0; i < 5; i++) {
        g.fillStyle = i % 2 ? red : green;
        g.beginPath(); g.ellipse(x + (i % 2 ? 14 : -14), 650 + i * 50, 14, 7, .4, 0, TAU); g.fill();
        g.fillStyle = gold; g.beginPath(); g.arc(x + (i % 2 ? 6 : -6), 656 + i * 50, 3, 0, TAU); g.fill();
      }
    }
    g.restore();

    // 哥特体文字块（抽象）
    g.save();
    g.fillStyle = '#2b2118';
    for (let col = 0; col < 2; col++) {
      const x = col === 0 ? 250 : w - 470;
      for (let r = 0; r < 9; r++) {
        const y = 680 + r * 20;
        g.globalAlpha = .75;
        g.fillRect(x, y, 130 + (r % 3) * 22, 7);
        g.globalAlpha = .45;
        g.fillRect(x, y + 10, 90 + (r % 4) * 18, 3);
      }
      // 首字母
      g.globalAlpha = 1; g.fillStyle = red;
      g.fillRect(x - 6, 664, 34, 40);
      g.fillStyle = gold; g.fillRect(x - 2, 668, 26, 32);
    }
    g.restore();

    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#7a1f18', groove: '#c9a227', grooveW: 4 });
    g.save();
    // 金线 + 宝石
    g.strokeStyle = '#c9a227'; g.lineWidth = 3;
    g.strokeRect(10, 10, w - 20, h - 20);
    for (let x = 60; x < w; x += 120) {
      for (const y of [60, h - 60]) {
        g.fillStyle = '#c9a227'; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill();
        g.fillStyle = '#2a3f7a'; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill();
      }
    }
    g.restore();
  },

  bird(g, R, env) {
    const gold = '#c9a227', red = '#9e2f22', ultramarine = '#2a3f7a';
    g.save(); g.globalAlpha = .12; g.fillStyle = '#2b2118';
    g.beginPath(); g.ellipse(492, 664, 330, 15, 0, 0, TAU); g.fill(); g.restore();

    // 头后金环（圣像光）
    g.save();
    g.fillStyle = 'rgba(201,162,39,.9)';
    g.beginPath(); g.arc(R.bird.eye.x + 2, R.bird.eye.y + 2, 58, 0, TAU); g.fill();
    g.strokeStyle = '#8a6a12'; g.lineWidth = 4; g.stroke();
    g.globalAlpha = .5; g.fillStyle = '#f0d98a';
    g.beginPath(); g.arc(R.bird.eye.x + 2, R.bird.eye.y + 2, 46, 0, TAU); g.fill();
    g.restore();

    drawBike(g, R, {
      ink: '#2b2118', frame: red, tire: '#2b2118', lineW: 4.4,
      saddle: ultramarine, pedal: ultramarine, chain: '#6b5a3a', hub: gold,
    });
    drawBirdFlat(g, R, {
      ink: '#2b2118', body: '#f4ead0', wing: '#efe2c2', lineW: 4,
      bodyGrad: [[0, 'rgba(255,252,240,.95)'], [1, 'rgba(226,212,178,.6)']],
      pouch: 'rgba(158,47,34,.45)', beak: '#d9b45c',
      legFill: '#d9b45c', footColor: '#2b2118',
      featherColor: 'rgba(42,63,122,.7)', featherAlpha: .8,
    });
    // 翅膀上的菱形纹
    g.save();
    g.beginPath(); poly(g, R.bird.wingFold); g.clip();
    g.strokeStyle = ultramarine; g.lineWidth = 2; g.globalAlpha = .65;
    for (let i = 0; i < 26; i++) {
      const x = 300 + (i % 7) * 26, y = 230 + Math.floor(i / 7) * 26;
      g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 10, y); g.lineTo(x, y + 10); g.lineTo(x - 10, y); g.closePath(); g.stroke();
    }
    g.globalAlpha = .9; g.fillStyle = gold;
    for (let i = 0; i < 12; i++) {
      g.beginPath(); g.arc(320 + (i % 6) * 26, 240 + Math.floor(i / 6) * 30, 3, 0, TAU); g.fill();
    }
    g.restore();
    // 颈部金线
    g.save(); g.strokeStyle = gold; g.lineWidth = 3; g.globalAlpha = .8;
    g.beginPath(); g.moveTo(508, 206); g.quadraticCurveTo(534, 168, 560, 140); g.stroke();
    g.restore();
  },
});

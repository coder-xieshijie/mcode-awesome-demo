/* 04 汉画像石 —— 减地平雕、拓片灰调、云气与车马 */
function relief(g, drawFn, o = {}) {
  const dx = o.dx ?? 5, dy = o.dy ?? 6;
  g.save();
  g.translate(-dx, -dy); g.fillStyle = o.hi ?? 'rgba(236,232,220,.85)'; g.strokeStyle = o.hi ?? 'rgba(236,232,220,.85)';
  drawFn('hi');
  g.restore();
  g.save();
  g.translate(dx, dy); g.fillStyle = o.lo ?? 'rgba(38,36,32,.55)'; g.strokeStyle = o.lo ?? 'rgba(38,36,32,.55)';
  drawFn('lo');
  g.restore();
  g.save(); g.fillStyle = o.mid ?? '#8b8880'; g.strokeStyle = o.mid ?? '#8b8880';
  drawFn('mid');
  g.restore();
}

defineEra({
  id: 'han', title: '汉画像石', sub: 'Han dynasty stone relief · rubbing ink on stone · c. 150 CE',
  hud: '#efe7d6', grain: .06, vig: .3,

  brush(B, w, h) {
    // 石面凿痕：横向长笔，深浅两层
    B.set('crayon', '#cfc9b8', 9);
    for (let i = 0; i < 22; i++) B.line([[0, 140 + i * 38], [w, 118 + i * 38 + (i % 3) * 22]]);
    B.set('2B', '#3a352c', 4);
    for (let i = 0; i < 16; i++) {
      const x = 120 + i * 120, y = 160 + (i * 97) % 700;
      B.line([[x, y], [x + 46, y + 64], [x + 70, y + 120]]);
    }
  },

  paint(g, w, h, layer) {
    paper(g, w, h, '#8f8c84', { tint: '#2c2a26', blotches: 150, amt: .1, grain: .09, seed: 21 });
    if (layer) {
      g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .7;
      g.drawImage(layer, 0, 0); g.restore();
    }
    // 石面凿痕
    g.save(); g.strokeStyle = 'rgba(40,38,34,.16)'; g.lineWidth = 1.2;
    for (let i = 0; i < 260; i++) {
      const x = hash2(i, 1, 4) * w, y = hash2(i, 2, 4) * h;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + hash2(i, 3, 4) * 14, y + 6); g.stroke();
    }
    g.restore();

    const ink = 'rgba(34,32,28,.85)';
    // 云气纹
    const cloud = (x, y, s) => {
      g.save(); g.translate(x, y); g.scale(s, s);
      g.strokeStyle = ink; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath();
      for (let i = 0; i < 80; i++) {
        const t = i / 80, a = t * TAU * 2.2, r = 20 + t * 60;
        const px = Math.cos(a) * r + Math.sin(t * 8) * 12, py = Math.sin(a) * r * .55;
        i === 0 ? g.moveTo(px, py) : g.lineTo(px, py);
      }
      g.stroke();
      g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.stroke();
      g.restore();
    };
    cloud(300, 320, 1.1); cloud(1420, 280, .9); cloud(1180, 520, .7); cloud(520, 560, .6);

    // 车马出行（远景，浅浮雕）
    g.save(); g.globalAlpha = .5;
    relief(g, (mode) => {
      for (let k = 0; k < 2; k++) {
        const x = 1180 + k * 300, y = 800;
        g.beginPath(); g.ellipse(x, y - 60, 62, 26, 0, 0, TAU); g.fill();
        g.fillRect(x - 50, y - 40, 10, 40); g.fillRect(x + 30, y - 40, 10, 40);
        g.beginPath(); g.arc(x - 56, y - 78, 18, 0, TAU); g.fill();
        // 车
        g.fillRect(x + 70, y - 96, 90, 52);
        g.beginPath(); g.arc(x + 92, y - 10, 18, 0, TAU); g.fill();
        g.beginPath(); g.arc(x + 148, y - 10, 18, 0, TAU); g.fill();
      }
    }, { dx: 3, dy: 4 });
    g.restore();

    // 边框内的减地
    g.save();
    g.strokeStyle = 'rgba(30,28,24,.35)'; g.lineWidth = 2;
    g.strokeRect(150, 150, w - 300, h - 300);
    g.restore();

    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#77746c', groove: 'rgba(30,28,24,.45)', grooveW: 3 });
    // 边框上的菱格纹
    g.save(); g.strokeStyle = 'rgba(30,28,24,.35)'; g.lineWidth = 2;
    for (let x = 0; x < w; x += 46) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 23, 60); g.lineTo(x + 46, 0); g.stroke();
      g.beginPath(); g.moveTo(x, h); g.lineTo(x + 23, h - 60); g.lineTo(x + 46, h); g.stroke();
    }
    g.restore();
  },

  bird(g, R, env) {
    const ink = '#2b2925';
    groundShadow(g, R, 'rgba(30,28,24,.3)');
    // 先画一层浮雕阴影，再压主体
    const drawAll = (mode) => {
      const col = mode === 'hi' ? 'rgba(230,226,214,.8)' : mode === 'lo' ? 'rgba(34,32,28,.5)' : null;
      if (col) {
        g.save(); g.strokeStyle = col; g.fillStyle = col;
        drawBike(g, R, { ink: col, frame: col, tire: col, lineW: 6, saddle: col, pedal: col, chain: col, hub: col, spokes: true, spokeCount: 8 });
        drawBirdFlat(g, R, { ink: col, body: col, wing: col, outline: false, pouch: col, beak: col, legColor: col, footColor: col, eye: col, feathers: false });
        g.restore();
      }
    };
    g.save(); g.translate(-5, -6); drawAll('hi'); g.restore();
    g.save(); g.translate(5, 6); drawAll('lo'); g.restore();

    drawBike(g, R, { ink, frame: ink, tire: ink, lineW: 5, saddle: ink, pedal: ink, chain: ink, hub: ink, spokes: true, spokeCount: 8 });
    drawBirdFlat(g, R, {
      ink, body: '#a5a199', wing: '#97938b', lineW: 4,
      pouch: 'rgba(120,116,108,.9)', beak: '#a5a199', legColor: ink, footColor: ink,
      featherColor: 'rgba(40,38,34,.5)', featherAlpha: .7,
    });
    // 凿点
    g.save(); g.fillStyle = 'rgba(30,28,24,.35)';
    for (let i = 0; i < 160; i++) {
      const p = R.bird.body[(i * 7) % R.bird.body.length];
      g.beginPath(); g.arc(p[0] + (hash2(i, 1, 6) - .5) * 40, p[1] + (hash2(i, 2, 6) - .5) * 40, 1.4, 0, TAU); g.fill();
    }
    g.restore();
  },
});

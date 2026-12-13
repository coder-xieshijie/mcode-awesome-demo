/* 01 撒哈拉岩画 —— 赭石、兽群、手印，画在风化的砂岩上 */
defineEra({
  id: 'rock', title: '撒哈拉岩画', sub: "Sahara rock art · Tassili n'Ajjer · c. 6000 BCE",
  hud: '#f0dcc0', grain: .07, vig: .3,

  brush(B, w, h) {
    B.set('pastel', '#c69a68', 22);
    for (let i = 0; i < 18; i++) {
      const x = (i * 271) % w, y = (i * 173) % h;
      B.line([[x, y], [x + 420 + (i % 5) * 90, y + 120 - (i % 3) * 80]]);
    }
    B.set('crayon', '#8d5a30', 12);
    for (let i = 0; i < 12; i++) {
      const y = 120 + (i * 137) % (h - 200);
      B.line([[0, y], [w, y + 40 - (i % 4) * 30]]);
    }
    B.set('2B', '#3b2314', 5);
    for (let i = 0; i < 10; i++) {
      const x = 60 + i * 190, y = 40 + (i * 211) % (h - 120);
      B.line([[x, y], [x + 60, y + 90], [x + 30, y + 190]]);
    }
  },

  paint(g, w, h, layer) {
    paper(g, w, h, '#b5875a', { tint: '#5c3318', blotches: 130, amt: .13, grain: .08, seed: 3, grainAlpha: .7 });
    if (layer) {
      g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .9;
      g.drawImage(layer, 0, 0); g.restore();
    }
    // 水痕
    for (let i = 0; i < 24; i++) {
      const x = hash2(i, 9, 3) * w, wd = 20 + hash2(i, 8, 3) * 90;
      const gr = g.createLinearGradient(x, 0, x + wd, 0);
      gr.addColorStop(0, 'rgba(60,32,14,0)');
      gr.addColorStop(.5, `rgba(60,32,14,${.05 + hash2(i, 7, 3) * .07})`);
      gr.addColorStop(1, 'rgba(60,32,14,0)');
      g.fillStyle = gr; g.fillRect(x, 0, wd, h);
    }

    const ochre = '#9a4420', ochre2 = '#7d3418';
    // 早期兽群
    for (let k = 0; k < 2; k++) {
      g.save();
      g.globalAlpha = k ? .5 : .34;
      g.strokeStyle = k ? ochre2 : '#b07a4e'; g.fillStyle = g.strokeStyle;
      g.lineWidth = k ? 7 : 9; g.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const x = 300 + i * 230 + k * 70, y = 300 + (i * 97 + k * 140) % 400, s = k ? .9 : 1.15;
        g.beginPath(); g.ellipse(x, y, 48 * s, 26 * s, 0, 0, TAU); g.fill();
        g.beginPath();
        for (let l = 0; l < 4; l++) {
          const lx = x - 32 * s + l * 22 * s;
          g.moveTo(lx, y + 18 * s); g.lineTo(lx + (l % 2 ? 8 : -6) * s, y + 54 * s);
        }
        g.stroke();
        g.beginPath(); g.moveTo(x + 44 * s, y - 12 * s);
        g.quadraticCurveTo(x + 68 * s, y - 26 * s, x + 70 * s, y - 46 * s);
        g.moveTo(x + 44 * s, y - 12 * s); g.quadraticCurveTo(x + 58 * s, y - 32 * s, x + 50 * s, y - 48 * s);
        g.stroke();
        // 角
        g.beginPath(); g.moveTo(x + 40 * s, y - 34 * s); g.quadraticCurveTo(x + 30 * s, y - 62 * s, x + 14 * s, y - 66 * s); g.stroke();
      }
      g.restore();
    }

    // 手印
    const hand = (x, y, s, col, al) => {
      g.save(); g.globalAlpha = al; g.fillStyle = col;
      g.beginPath(); g.ellipse(x, y + 26 * s, 30 * s, 34 * s, 0, 0, TAU); g.fill();
      for (let f = 0; f < 5; f++) {
        const a = -Math.PI * .92 + f * .38, len = (f === 0 || f === 4 ? 44 : 58) * s;
        g.save(); g.translate(x, y + 6 * s); g.rotate(a);
        g.beginPath(); g.ellipse(0, -len * .55, 9 * s, len * .55, 0, 0, TAU); g.fill();
        g.restore();
      }
      g.restore();
    };
    hand(330, 520, 1.15, ochre, .5);
    hand(1580, 380, .95, ochre2, .4);
    hand(1240, 760, .8, ochre, .32);

    // 旋涡
    const spiral = (x, y, r0, turns, al) => {
      g.save(); g.globalAlpha = al; g.strokeStyle = ochre; g.lineWidth = 6;
      g.beginPath();
      for (let a = 0; a < TAU * turns; a += .1) {
        const r = r0 * a / (TAU * turns);
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * .8;
        a === 0 ? g.moveTo(px, py) : g.lineTo(px, py);
      }
      g.stroke(); g.restore();
    };
    spiral(1590, 800, 62, 2.4, .42);
    spiral(720, 800, 34, 2, .3);

    // 小人
    const figure = (x, y, s, col, al) => {
      g.save(); g.globalAlpha = al; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 7 * s; g.lineCap = 'round';
      g.beginPath(); g.arc(x, y - 52 * s, 11 * s, 0, TAU); g.fill();
      g.beginPath();
      g.moveTo(x, y - 40 * s); g.lineTo(x, y + 6 * s);
      g.moveTo(x, y + 6 * s); g.lineTo(x - 20 * s, y + 44 * s);
      g.moveTo(x, y + 6 * s); g.lineTo(x + 18 * s, y + 46 * s);
      g.moveTo(x - 26 * s, y - 24 * s); g.lineTo(x + 24 * s, y - 18 * s);
      g.stroke(); g.restore();
    };
    figure(880, 470, 1.05, ochre2, .55);
    figure(946, 502, .85, ochre2, .42);

    this.frame(g, w, h);
  },

  frame(g, w, h) {
    const b = 120;
    g.save();
    // 边框：整圈压暗一层，再压一道凿刻线，让画框读得出来
    g.fillStyle = 'rgba(28,13,5,.34)';
    g.fillRect(0, 0, w, b); g.fillRect(0, h - b, w, b);
    g.fillRect(0, 0, b, h); g.fillRect(w - b, 0, b, h);
    g.strokeStyle = 'rgba(240,214,176,.28)'; g.lineWidth = 3;
    g.strokeRect(b + 6, b + 6, w - (b + 6) * 2, h - (b + 6) * 2);
    // 外圈岩壁更暗
    const gr = g.createLinearGradient(0, 0, 0, b);
    gr.addColorStop(0, 'rgba(50,26,10,.35)'); gr.addColorStop(1, 'rgba(50,26,10,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, b);
    const gr2 = g.createLinearGradient(0, h, 0, h - b);
    gr2.addColorStop(0, 'rgba(50,26,10,.3)'); gr2.addColorStop(1, 'rgba(50,26,10,0)');
    g.fillStyle = gr2; g.fillRect(0, h - b, w, b);
    // 画心边缘的凸起
    g.strokeStyle = 'rgba(60,32,14,.6)'; g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const t = i / 60, x = lerp(b, w - b, t);
      const y = b + (noise1(i * .7, 2) - .5) * 12;
      i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const t = i / 60, x = lerp(b, w - b, t);
      const y = h - b + (noise1(i * .7, 6) - .5) * 12;
      i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
    g.restore();
  },

  bird(g, R, env) {
    const ochre = '#8f3d1a', dark = '#3d1d0b';
    groundShadow(g, R, 'rgba(70,35,12,.22)');
    // 先画一遍深色底，再错位压上赭色，得到凿刻感
    g.save(); g.globalAlpha = .5;
    drawBike(g, R, { ink: dark, frame: dark, tire: dark, lineW: 11, saddle: dark, pedal: dark, chain: dark, hub: dark, spokes: true, spokeCount: 6 });
    drawBirdFlat(g, R, { ink: dark, body: dark, wing: dark, outline: false, pouch: dark, beak: dark, legColor: dark, footColor: dark, eye: dark, feathers: false, crest: false });
    g.restore();
    g.save(); g.translate(2, -2);
    drawBike(g, R, { ink: ochre, frame: ochre, tire: ochre, lineW: 8, saddle: ochre, pedal: ochre, chain: ochre, hub: ochre, spokes: true, spokeCount: 6 });
    drawBirdFlat(g, R, {
      ink: ochre, body: 'rgba(154,68,32,.35)', wing: 'rgba(154,68,32,.3)', lineW: 9,
      pouch: 'rgba(154,68,32,.45)', beak: 'rgba(154,68,32,.4)',
      legColor: ochre, footColor: ochre, eye: dark,
      featherColor: 'rgba(143,61,26,.6)', featherAlpha: .5,
    });
    g.restore();
    // 风化的缺口
    g.save(); g.globalAlpha = .3; g.fillStyle = '#c79a6a';
    for (let i = 0; i < 60; i++) {
      const p = R.bird.body[(i * 5) % R.bird.body.length];
      g.beginPath();
      g.arc(p[0] + (hash2(i, 1, 31) - .5) * 60, p[1] + (hash2(i, 2, 31) - .5) * 60, 1 + hash2(i, 3, 31) * 4, 0, TAU);
      g.fill();
    }
    g.restore();
  },
});

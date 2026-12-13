/* 06 宋代山水 —— 绢本水墨，远山淡影，留白为云 */
const SONG_RIDGES = (w) => {
  const make = (baseY, peaks, seed) => {
    const pts = [];
    for (let x = -80; x <= w + 80; x += 18) {
      let y = baseY;
      for (const pk of peaks) {
        const d = Math.abs(x - pk[0]) / pk[1];
        y -= pk[2] * Math.max(0, 1 - d) ** 1.7;
      }
      y -= fbm(x * .007, .5, 4, seed) * 30;
      pts.push([x, y]);
    }
    return pts;
  };
  return [
    make(470, [[300, 340, 170], [760, 300, 210], [1240, 360, 140], [1640, 260, 110]], 3),
    make(568, [[520, 330, 230], [1010, 380, 260], [1500, 300, 150]], 11),
    make(690, [[200, 380, 110], [1150, 440, 80]], 23),
  ];
};

const ERA_SONG = {
  id: 'song',
  title: '宋代山水',
  sub: 'Song dynasty landscape · ink and colour on silk · c. 1100',
  hud: '#f2e9d4', grain: .05, vig: .24, brushScale: 3.6,

  brush(B, w, h) {
    const R = SONG_RIDGES(w);
    // 树（长笔才不断成点）
    B.set('2B', '#33372f', 3);
    // 山体的长皴

  },

  paint(g, w, h, layer) {
    paper(g, w, h, '#debff0'.replace('debff0', 'dbcfb4'), { tint: '#7a6644', blotches: 130, amt: .055, grain: .035, seed: 8 });
    g.save(); g.globalAlpha = .04; g.strokeStyle = '#6b5638'; g.lineWidth = 1;
    for (let y = 0; y < h; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.restore();

    const ridges = SONG_RIDGES(w);
    const washes = [
      { col: '#8f948d', a: .30, bottom: 640 },
      { col: '#6d736c', a: .42, bottom: 760 },
      { col: '#565b55', a: .5, bottom: 900 },
    ];
    g.save();
    ridges.forEach((pts, i) => {
      const cfg = washes[i];
      const top = Math.min(...pts.map(p => p[1]));
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (const p of pts) g.lineTo(p[0], p[1]);
      g.lineTo(w + 80, cfg.bottom); g.lineTo(-80, cfg.bottom); g.closePath();
      const gr = g.createLinearGradient(0, top, 0, cfg.bottom);
      gr.addColorStop(0, rgba(cfg.col, cfg.a));
      gr.addColorStop(.35, rgba(cfg.col, cfg.a * .7));
      gr.addColorStop(1, rgba(cfg.col, 0));
      g.fillStyle = gr; g.fill();
    });
    g.restore();

    // 笔刷层（皴与松）
    if (layer) {
      g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .9;
      g.drawImage(layer, 0, 0); g.restore();
    }
    // 峰线与皴：二维墨线更准
    ridges.forEach((pts, i) => {
      inkStroke(g, pts, { w0: 3.2, w1: 2, color: 'rgba(58,63,58,.8)', jitter: .8, seed: 30 + i, taper: .35 });
      const off = 16 + i * 6;
      for (let k = 0; k < 26; k++) {
        const p = pts[(k * 17) % pts.length];
        inkStroke(g, [[p[0] - 8, p[1] + off], [p[0] - 30, p[1] + off + 40], [p[0] - 42, p[1] + off + 74]],
          { w0: 2.2, w1: .6, color: 'rgba(52,58,52,.28)', seed: 60 + k + i });
      }
    });

    const mist = (y, hh, a) => {
      const gr = g.createLinearGradient(0, y - hh, 0, y + hh);
      gr.addColorStop(0, 'rgba(226,216,194,0)');
      gr.addColorStop(.42, `rgba(233,223,202,${a})`);
      gr.addColorStop(1, 'rgba(226,216,194,0)');
      g.fillStyle = gr; g.fillRect(0, y - hh, w, hh * 2);
    };
    mist(600, 66, .95);
    mist(690, 44, .8);

    // 水
    g.save();
    g.globalAlpha = .32; g.strokeStyle = '#6d716a'; g.lineWidth = 1.2;
    for (let i = 0; i < 18; i++) {
      const y = 726 + i * 11, x0 = 1000 + (i % 5) * 46;
      g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(x0 + 140, y - 4, x0 + 300, y + 1); g.stroke();
    }
    g.restore();

    // 岸与土路
    const bank = catmull([[-60, 900], [200, 872], [460, 884], [780, 868], [1100, 880], [1420, 866], [1700, 878], [1980, 868]], 8);
    g.save();
    g.beginPath(); g.moveTo(-60, h); g.lineTo(-60, 900);
    for (const p of bank) g.lineTo(p[0], p[1]);
    g.lineTo(w + 60, h); g.closePath();
    g.fillStyle = '#cfc19e'; g.fill();
    g.restore();
    inkStroke(g, bank, { w0: 3.4, w1: 2.2, color: 'rgba(46,50,46,.7)', jitter: 1.2, seed: 12, taper: .4 });
    const road = catmull([[60, 906], [420, 892], [820, 900], [1220, 888], [1620, 896], [1880, 890]], 6);
    inkStroke(g, road, { w0: 9, w1: 7, color: 'rgba(150,128,92,.45)', jitter: 2, seed: 21, taper: .2 });
    for (let i = 0; i < 22; i++) {
      const x = 90 + i * 82, y = 912 + hash2(i, 1, 9) * 26;
      inkStroke(g, [[x, y], [x + 26 + hash2(i, 2, 9) * 36, y + 12]], { w0: 1.3, w1: .4, color: 'rgba(52,56,50,.26)', seed: i });
    }

    // 松
    const pine = (x, y, s) => {
      g.save(); g.translate(x, y); g.scale(s, s);
      inkStroke(g, [[0, 0], [-7, -58], [4, -112], [-3, -168]], { w0: 9, w1: 3, color: '#383c37', seed: 3 });
      for (let i = 0; i < 5; i++) {
        const yy = -52 - i * 26, dir = i % 2 ? 1 : -1;
        inkStroke(g, [[0, yy], [dir * 30, yy - 12], [dir * 54, yy - 4]], { w0: 3, w1: .8, color: '#383c37', seed: 10 + i });
        g.fillStyle = 'rgba(40,46,40,.42)';
        for (let k = 0; k < 9; k++) {
          g.beginPath(); g.arc(dir * (12 + k * 4), yy - 13 - (k % 3) * 5, 2, 0, TAU); g.fill();
        }
      }
      g.restore();
    };
    pine(186, 894, 1.35);
    pine(1560, 888, 1.0);

    // 远鸟
    g.save(); g.globalAlpha = .5; g.strokeStyle = '#3f443f'; g.lineWidth = 2; g.lineCap = 'round';
    [[1440, 250], [1484, 272], [1408, 284]].forEach(([x, y]) => {
      g.beginPath(); g.moveTo(x - 7, y); g.quadraticCurveTo(x - 3, y - 4, x, y); g.quadraticCurveTo(x + 3, y - 4, x + 7, y); g.stroke();
    });
    g.restore();

    // 题跋
    g.save();
    g.globalAlpha = .78; g.fillStyle = '#3a3a34'; g.font = `24px ${FONT.serif}`; g.textAlign = 'center';
    ['溪', '山', '行', '旅'].forEach((ch, i) => g.fillText(ch, 1702, 228 + i * 30));
    g.restore();
    g.save();
    g.fillStyle = '#a63a2c'; g.globalAlpha = .85; g.fillRect(1678, 372, 44, 44);
    g.globalAlpha = 1; g.fillStyle = '#ecdfc7'; g.font = `20px ${FONT.serif}`; g.textAlign = 'center';
    g.fillText('鹈', 1693, 392); g.fillText('鹕', 1709, 406);
    g.restore();

    this.frame(g, w, h);
  },

  frame(g, w, h) {
    const b = 120;
    g.save();
    g.fillStyle = '#49565a';
    g.fillRect(0, 0, w, b); g.fillRect(0, h - b, w, b);
    g.fillRect(0, 0, b, h); g.fillRect(w - b, 0, b, h);
    g.globalAlpha = .1; g.strokeStyle = '#c9d4d2';
    for (let i = 0; i < w; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, b); g.stroke(); g.beginPath(); g.moveTo(i, h - b); g.lineTo(i, h); g.stroke(); }
    g.globalAlpha = .95; g.strokeStyle = '#bda067'; g.lineWidth = 2;
    g.strokeRect(b - 6, b - 6, w - (b - 6) * 2, h - (b - 6) * 2);
    g.strokeStyle = 'rgba(24,30,30,.5)'; g.lineWidth = 10;
    g.strokeRect(b - 16, b - 16, w - (b - 16) * 2, h - (b - 16) * 2);
    g.fillStyle = '#dbcfb4'; g.globalAlpha = .9;
    g.fillRect(w / 2 - 92, 36, 184, 52);
    g.globalAlpha = 1; g.fillStyle = '#3a3a34'; g.font = `26px ${FONT.serif}`; g.textAlign = 'center';
    g.fillText('鹈 鹕 行 旅', w / 2, 72);
    g.restore();
  },

  bird(g, R, env) {
    groundShadow(g, R, 'rgba(60,50,30,.1)');
    drawBike(g, R, {
      ink: '#2c302c', lineW: 3, tire: '#2c302c', frame: '#2c302c',
      chain: 'rgba(44,48,44,.5)', saddle: '#3a3e38', pedal: '#3a3e38', hub: '#2c302c',
    });
    drawBirdFlat(g, R, {
      ink: '#2c302c', body: '#f4ebd2', wing: '#e9ddbe', lineW: 3.2,
      bodyGrad: [[0, 'rgba(255,253,244,.92)'], [.55, 'rgba(243,234,212,.7)'], [1, 'rgba(172,168,148,.32)']],
      pouch: 'rgba(198,174,142,.4)', beak: '#efe3c6',
      featherColor: 'rgba(44,48,44,.35)', featherAlpha: .45,
      legFill: '#f4ebd2', footColor: '#2c302c',
    });
  },

  live(g, t) {
    const y = 520 + Math.sin(t * .32) * 12;
    const gr = g.createLinearGradient(0, y - 60, 0, y + 60);
    gr.addColorStop(0, 'rgba(240,234,216,0)');
    gr.addColorStop(.5, 'rgba(240,234,216,.4)');
    gr.addColorStop(1, 'rgba(240,234,216,0)');
    g.save(); g.globalAlpha = .55; g.fillStyle = gr; g.fillRect(0, y - 60, W, 120); g.restore();
  },
};
defineEra(ERA_SONG);

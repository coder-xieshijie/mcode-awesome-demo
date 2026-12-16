/* 07 文艺复兴铜版画 —— 交叉排线、纸黄、椭圆画心 */
defineEra({
  id: 'engraving', title: '文艺复兴铜版画', sub: 'Renaissance engraving · burin on copper · c. 1514',
  hud: '#efe4cd', grain: .05, vig: .3,

  paint(g, w, h) {
    paper(g, w, h, '#e9dcc0', { tint: '#6a5330', blotches: 120, amt: .05, grain: .03, seed: 41 });
    const ink = 'rgba(40,32,22,.85)';
    // 椭圆画心
    g.save();
    g.beginPath(); g.ellipse(w / 2, 560, 700, 380, 0, 0, TAU); g.clip();
    g.fillStyle = 'rgba(232,222,198,.9)'; g.fillRect(0, 0, w, h);
    // 远景山丘排线
    for (let i = 0; i < 40; i++) {
      const y = 300 + i * 7;
      g.strokeStyle = `rgba(60,50,34,${.05 + (i % 4) * .03})`;
      g.lineWidth = 1.2;
      g.beginPath();
      for (let x = 0; x <= w; x += 20) g.lineTo(x, y + Math.sin(x * .004 + i) * 40);
      g.stroke();
    }
    // 树
    const tree = (x, y, s) => {
      g.save(); g.strokeStyle = ink; g.lineWidth = 2 * s;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4 * s, y - 60 * s); g.stroke();
      for (let i = 0; i < 22; i++) {
        const a = -Math.PI * .9 + (i / 22) * Math.PI * .8, r = 40 * s;
        g.beginPath(); g.moveTo(x - 4 * s, y - 60 * s);
        g.lineTo(x - 4 * s + Math.cos(a) * r, y - 60 * s - Math.sin(a) * r * .8); g.stroke();
      }
      // 树冠排线
      g.globalAlpha = .5;
      for (let i = 0; i < 12; i++) {
        g.beginPath(); g.arc(x - 4 * s, y - 78 * s, 26 * s, 0.4 + i * .1, 1.9 + i * .1); g.stroke();
      }
      g.restore();
    };
    tree(330, 800, 1.4); tree(1520, 780, 1.1); tree(1180, 700, .7);
    // 云：一排弧线
    g.strokeStyle = 'rgba(50,42,28,.35)';
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      for (let x = 460; x < 1320; x += 10) g.lineTo(x, 250 + Math.sin(x * .01 + i) * 14 + i * 16);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = ink; g.lineWidth = 3;
    g.beginPath(); g.ellipse(w / 2, 560, 700, 380, 0, 0, TAU); g.stroke();
    g.lineWidth = 1.2;
    g.beginPath(); g.ellipse(w / 2, 560, 688, 368, 0, 0, TAU); g.stroke();

    // 拉丁文横条
    g.save();
    g.fillStyle = '#e9dcc0'; g.fillRect(430, 176, 1060, 78);
    g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(430, 176, 1060, 78);
    g.fillStyle = 'rgba(40,32,22,.85)'; g.font = `30px ${FONT.latin}`; g.textAlign = 'center';
    g.fillText('PELECANVS · BICYCLVM · PER MVNDVM', w / 2, 226);
    g.restore();

    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: 'rgba(233,220,192,.6)', groove: 'rgba(40,32,22,.5)', grooveW: 2, innerShadow: false });
    g.save(); g.strokeStyle = 'rgba(40,32,22,.35)'; g.lineWidth = 6;
    g.strokeRect(30, 30, w - 60, h - 60); g.restore();
  },

  bird(g, R, env) {
    const ink = '#2b2418';
    // 影子：排线
    g.save(); g.globalAlpha = .5; g.strokeStyle = ink; g.lineWidth = 1.4;
    for (let i = 0; i < 12; i++) {
      g.beginPath(); g.moveTo(180, 660 + i * 2.2); g.lineTo(800, 660 + i * 2.2); g.stroke();
    }
    g.restore();

    drawBike(g, R, { ink, frame: ink, tire: ink, lineW: 3.2, saddle: ink, pedal: ink, chain: 'rgba(43,36,24,.7)', hub: ink, spokeCount: 16 });
    drawBirdFlat(g, R, {
      ink, body: '#efe4c8', wing: '#e5d8b8', lineW: 3,
      pouch: 'rgba(120,100,70,.25)', beak: '#efe4c8',
      legColor: ink, footColor: ink,
      featherColor: 'rgba(43,36,24,.55)', featherAlpha: .8,
    });
    // 交叉排线：身体暗面
    g.save();
    g.beginPath(); poly(g, closed(R.bird.body)); g.clip();
    g.strokeStyle = 'rgba(43,36,24,.4)'; g.lineWidth = 1;
    for (let i = -40; i < 60; i++) {
      g.beginPath(); g.moveTo(140 + i * 9, 60); g.lineTo(240 + i * 9, 380); g.stroke();
    }
    g.globalAlpha = .5;
    for (let i = 0; i < 40; i++) {
      g.beginPath(); g.moveTo(420 + i * 6, 60); g.lineTo(360 + i * 6, 380); g.stroke();
    }
    g.restore();
    // 单字签名
    g.save(); g.fillStyle = ink; g.font = `22px ${FONT.latin}`; g.fillText('AP', 300, 640); g.restore();
  },
});

/* 19 蒸汽波 —— 粉紫渐变、网格地平线、铬字、VHS 故障 */
defineEra({
  id: 'vaporwave', title: '蒸汽波', sub: 'Vaporwave · VHS and chrome · 2012',
  hud: '#ffd6f0', grain: .02, vig: .3,

  paint(g, w, h) {
    const pink = '#ff7ac8', teal = '#39e0d8', purple = '#6b3fa0';
    const sky = g.createLinearGradient(0, 120, 0, 700);
    sky.addColorStop(0, '#2a1a4a'); sky.addColorStop(.4, '#8a3f8f'); sky.addColorStop(.75, '#ff7ac8'); sky.addColorStop(1, '#ffd0a0');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    // 条纹落日
    g.save();
    const sun = g.createLinearGradient(0, 380, 0, 700);
    sun.addColorStop(0, '#fff2a0'); sun.addColorStop(.5, '#ff9a5a'); sun.addColorStop(1, '#ff5fa2');
    g.fillStyle = sun; g.beginPath(); g.arc(w / 2, 640, 210, Math.PI, 0); g.fill();
    const cut = g.createLinearGradient(0, 520, 0, 700);
    cut.addColorStop(0, '#8a3f8f'); cut.addColorStop(1, '#ff7ac2');
    g.fillStyle = cut;
    for (let i = 0; i < 8; i++) g.fillRect(w / 2 - 220, 520 + i * 18, 440, 4 + i * .8);
    g.restore();
    // 网格地面
    g.save();
    g.fillStyle = '#1a0f2a'; g.fillRect(0, 700, w, 380);
    g.strokeStyle = 'rgba(57,224,216,.7)'; g.lineWidth = 2;
    const hz = 700;
    for (let i = -16; i <= 16; i++) { g.beginPath(); g.moveTo(w / 2 + i * 40, hz); g.lineTo(w / 2 + i * 220, h); g.stroke(); }
    for (let k = 1; k <= 10; k++) {
      const y = hz + Math.pow(k / 10, 2.4) * (h - hz);
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    }
    g.restore();
    // 棕榈剪影
    const palm = (x, y, s) => {
      g.save(); g.translate(x, y); g.scale(s, s);
      g.strokeStyle = '#140a20'; g.lineWidth = 14; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-14, -160, 10, -320); g.stroke();
      g.lineWidth = 8;
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * .85 + i * .24;
        g.beginPath(); g.moveTo(10, -320);
        g.quadraticCurveTo(10 + Math.cos(a) * 70, -320 + Math.sin(a) * 70, 10 + Math.cos(a) * 130, -300 + Math.sin(a) * 110);
        g.stroke();
      }
      g.restore();
    };
    palm(230, 900, 1.3); palm(1700, 920, 1.1);
    // 竖排假名
    g.save();
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.font = `44px ${FONT.sans}`; g.textAlign = 'center';
    ['ペ', 'リ', 'カ', 'ン', '·', '2', '0', '1', '2'].forEach((c, i) => g.fillText(c, 1620, 260 + i * 52));
    g.restore();
    // 大字
    g.save();
    g.font = `900 96px ${FONT.sans}`;
    g.fillStyle = 'rgba(255,214,240,.9)'; g.fillText('V A P O R W A V E', 170, 250);
    g.fillStyle = 'rgba(57,224,216,.55)'; g.fillText('V A P O R W A V E', 176, 256);
    g.restore();
    // VHS 画面叠印
    g.save(); g.fillStyle = 'rgba(255,255,255,.8)'; g.font = `34px ${FONT.mono}`;
    g.fillText('▶ PLAY', 200, 880); g.fillText('SP  0:00:20', w - 460, 880);
    g.restore();
    this.frame(g, w, h);
  },

  frame(g, w, h) {
    panelFrame(g, w, h, { width: 120, base: '#1a0f2a', groove: 'rgba(255,122,200,.55)', grooveW: 3, innerShadow: false });
    g.save(); g.globalAlpha = .35;
    for (let i = 0; i < 30; i++) { g.fillStyle = i % 2 ? '#39e0d8' : '#ff7ac8'; g.fillRect(0, i * 40, 120, 20); }
    g.restore();
  },

  bird(g, R, env) {
    const drawIt = (dy, colBody, colLine, alpha) => {
      g.save(); g.translate(0, dy); g.globalAlpha = alpha;
      drawBike(g, R, { ink: colLine, frame: colLine, tire: colLine, lineW: 4, saddle: colLine, pedal: colLine, chain: colLine, hub: '#ffd6f0', spokeCount: 12 });
      drawBirdFlat(g, R, {
        ink: colLine, body: colBody, wing: colBody, lineW: 4,
        pouch: 'rgba(255,214,240,.5)', beak: colBody,
        legFill: colBody, footColor: colLine, eye: '#140a20',
        feathers: false,
      });
      g.restore();
    };
    // RGB 错位
    drawIt(0, 'rgba(57,224,216,.55)', 'rgba(57,224,216,.7)', .8);
    drawIt(0, 'rgba(255,122,200,.55)', 'rgba(255,122,200,.7)', .8);
    drawIt(0, '#f4e8ff', '#2a1030', 1);
    // 铬面高光
    g.save(); g.globalAlpha = .5;
    g.beginPath(); poly(g, closed(R.bird.body)); g.clip();
    const chrome = g.createLinearGradient(0, 80, 0, 360);
    chrome.addColorStop(0, 'rgba(255,255,255,.9)');
    chrome.addColorStop(.45, 'rgba(57,224,216,.5)');
    chrome.addColorStop(.55, 'rgba(255,122,200,.5)');
    chrome.addColorStop(1, 'rgba(255,255,255,.7)');
    g.fillStyle = chrome; g.fillRect(140, 60, 520, 320); g.restore();
    // 故障条
    g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .5;
    for (let i = 0; i < 4; i++) {
      const y = 120 + ((env.t * 120 + i * 180) % 800);
      g.fillStyle = i % 2 ? '#39e0d8' : '#ff7ac8';
      g.fillRect(0, y, 1000, 6);
    }
    g.restore();
  },
});

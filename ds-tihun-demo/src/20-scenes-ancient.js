/* 画风 01–07：撒哈拉岩画、古埃及、希腊黑绘、汉画像石、拜占庭马赛克、敦煌、宋山水 */
(function () {
  const T = window.T, W = T.W, H = T.H;

  // ---------- 小工具 ----------
  const speck = (rnd, n, x0, y0, x1, y1) => {
    const a = [];
    for (let i = 0; i < n; i++) a.push([x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), 0.5 + rnd() * 1.6]);
    return a;
  };
  const dust = (st, u, color, n) => {
    noStroke();
    for (let k = 0; k < n; k++) {
      const p = T.mod(u * 0.9 + k / n, 1);
      fill(T.rgba(color, 0.35 * (1 - p)));
      ellipse(st.x - 150 - p * 210, st.y - 6 - p * 26, 16 + p * 40, 10 + p * 24);
    }
  };
  const groundShadow = (st) => {
    noStroke(); fill('rgba(30,20,12,0.16)');
    ellipse(st.x - 8, st.y + 7, 330 * st.scale, 22 * st.scale);
  };

  // =====================================================================
  // 01 撒哈拉岩画
  // =====================================================================
  T.reg({
    id: 'sahara', zh: '撒哈拉岩画', name: "SAHARAN ROCK ART · TASSILI N'AJJER · c. 8000 BCE",
    paper: '#d8a76b', ink: '#3a1d0f', inkSoft: 'rgba(58,29,15,0.6)',
    frame: true, frameColor: '#c99055', frameInk: '#4b2a15',
    stage: { x: W * 0.43, y: H * 0.79, scale: 1.04 },
    init() {
      const rnd = T.rng(0x5A1A), s = this;
      s.mottle = [];
      for (let i = 0; i < 46; i++) s.mottle.push({ x: rnd() * W, y: rnd() * H, rx: 50 + rnd() * 180, ry: 26 + rnd() * 100, c: ['#c98f55', '#e3ba80', '#b87b46', '#d9a86b'][(rnd() * 4) | 0], a: 0.10 + rnd() * 0.16 });
      s.cracks = [];
      for (let i = 0; i < 8; i++) {
        let x = rnd() * W, y = rnd() * H * 0.9; const pts = [[x, y]];
        for (let k = 0; k < 7; k++) { x += (rnd() - 0.5) * 100; y += 20 + rnd() * 42; pts.push([x, y]); }
        s.cracks.push(pts);
      }
      s.figs = [];
      for (let i = 0; i < 18; i++) {
        const x = -20 + rnd() * (W + 80), y = H * (0.46 + rnd() * 0.22), h = 44 + rnd() * 44;
        s.figs.push({ x, y, h, kind: rnd() < 0.7 ? 'human' : 'cattle', w: 52 + rnd() * 44, red: rnd() < 0.5 });
      }
      s.hands = [{ x: 210, y: 250, s: 1.0, r: -0.2 }, { x: 1260, y: 210, s: 0.8, r: 0.25 }, { x: 780, y: 160, s: 0.6, r: 0.1 }];
      s.dots = speck(rnd, 46, 0, 170, W, 330);
      s.speck = speck(rnd, 260, 0, 0, W, H);
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 12, rnd = T.rng(3);
      noStroke(); fill('#d8a76b'); rect(0, 0, W, H);
      for (const m of this.mottle) { fill(T.rgba(m.c, m.a)); ellipse(m.x - drift * 0.3, m.y, m.rx * 2, m.ry * 2); }
      for (let k = 0; k < 7; k++) { fill(T.rgba('#5e3318', 0.05)); rect(0, k * 20, W, 30); }
      for (const c of this.cracks) T.strokePoly(c.map((p) => [p[0] - drift * 0.3, p[1]]), 'rgba(72,37,17,0.28)', 2, false);
      // 手印
      push(); translate(-drift * 0.5, 0);
      for (const h of this.hands) this.hand(h.x, h.y, h.s, h.r);
      pop();
      // 人群与牛群
      push(); translate(-drift * 0.7, 0);
      for (const f of this.figs) f.kind === 'human' ? this.human(f) : this.cattle(f);
      noStroke(); fill('rgba(109,44,23,0.6)');
      for (const d of this.dots) ellipse(d.x, d.y, d[2] * 2, d[2] * 2);
      // 太阳
      const sx = W * 0.8 - drift * 0.7, sy = 176;
      noFill(); stroke('#7a3520'); strokeWeight(4); circle(sx, sy, 52);
      for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; line(sx + Math.cos(a) * 34, sy + Math.sin(a) * 34, sx + Math.cos(a) * 48, sy + Math.sin(a) * 48); }
      pop();
      // 地面
      noStroke(); fill('rgba(96,50,22,0.14)'); rect(0, st.y + 4, W, H - st.y);
      groundShadow(st);
      dust(st, u, '#c08b53', 4);
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5.4, crank: u * 3.2, bob: Math.sin(t * 8.4) * 1.5, scarf: u * 6 });
      T.inkRig(rig, {
        colors: Object.assign({}, T.RIG_WHITE, {
          body: '#f2e5c9', wing: '#e6d4b0', tail: '#e6d4b0', beak: '#d99a4a', pouch: '#c8792f',
          scarf: '#a63b21', scarf2: '#8f2f1a', tire: 'rgba(0,0,0,0)', rim: 'rgba(0,0,0,0)', spokes: 'rgba(0,0,0,0)',
          frame: '#8a4a2a', fork: '#8a4a2a', bar: '#8a4a2a', saddle: '#6d3a20', head: '#8a4a2a',
          leg: '#d99a4a', legFar: '#b97e36', foot: '#d99a4a', crank: '#8a4a2a', crankring: '#8a4a2a', pedal: '#6d3a20', hub: '#8a4a2a',
        }),
        ink: '#6d2c17', brush: 'charcoal', w: 0.55, tireW: 0.8, spokeW: 0.3,
      });
      // 点状填充
      const body = rig.parts.find((p) => p.role === 'body');
      const bb = T.bbox(body.pts);
      fill('rgba(109,44,23,0.5)');
      for (let k = 0; k < 30; k++) {
        const x = T.lerp(bb.x0 + 10, bb.x1 - 10, rnd()), y = T.lerp(bb.y0 + 10, bb.y1 - 10, rnd());
        if (T.pointInPoly(x, y, body.pts)) ellipse(x, y, 2.4, 2.4);
      }
      noStroke(); fill('#f2e5c9'); circle(rig.eye[0], rig.eye[1], 9);
      fill('#6d2c17'); circle(rig.eye[0] + 1, rig.eye[1], 4.4);
      for (const sp of this.speck) { fill('rgba(90,45,20,0.10)'); ellipse(sp[0], sp[1], sp[2], sp[2]); }
    },
    human(f) {
      const { x, y, h, red } = f, c = red ? '#93381f' : '#6d2c17';
      stroke(c); noFill(); strokeWeight(4.6);
      circle(x, y - h, h * 0.2);
      line(x, y - h * 0.8, x, y - h * 0.4);
      line(x, y - h * 0.4, x - h * 0.2, y);
      line(x, y - h * 0.4, x + h * 0.2, y);
      line(x, y - h * 0.7, x - h * 0.24, y - h * 0.82);
      line(x, y - h * 0.7, x + h * 0.22, y - h * 0.84);
      if (red) line(x + h * 0.2, y - h * 0.9, x + h * 0.28, y + 2);
    },
    cattle(f) {
      const { x, y, w } = f;
      stroke('#6d2c17'); noFill(); strokeWeight(4.2);
      ellipse(x, y - w * 0.4, w, w * 0.5);
      circle(x + w * 0.45, y - w * 0.62, w * 0.18);
      line(x + w * 0.45, y - w * 0.7, x + w * 0.56, y - w * 0.9);
      line(x + w * 0.45, y - w * 0.7, x + w * 0.34, y - w * 0.9);
      for (const k of [-0.28, -0.08, 0.14, 0.3]) line(x + w * k, y - w * 0.18, x + w * k, y);
    },
    hand(x, y, s, rot) {
      push(); translate(x, y); rotate(rot); scale(s);
      noStroke(); fill('rgba(150,52,30,0.4)');
      ellipse(0, 0, 54, 62);
      for (let k = 0; k < 5; k++) {
        push(); rotate(-2.2 + k * 0.42);
        ellipse(0, -42, 12, 36);
        pop();
      }
      fill('rgba(216,167,107,0.5)'); ellipse(0, 6, 32, 40);
      pop();
    },
  });

  // =====================================================================
  // 02 古埃及
  // =====================================================================
  const EG = { lapis: '#1d4f8b', turq: '#2f8f86', red: '#a8412a', gold: '#d8a13c', black: '#211a13', cream: '#e8d8b2' };
  function ankh(x, y, s, c) {
    stroke(c); noFill(); strokeWeight(3 * s);
    circle(x, y - 22 * s, 16 * s);
    line(x, y - 12 * s, x, y + 18 * s);
    line(x - 14 * s, y - 2 * s, x + 14 * s, y - 2 * s);
  }
  function eyeOfHorus(x, y, s, c) {
    noStroke(); fill(c);
    push(); translate(x, y); scale(s);
    beginShape(); vertex(-26, 0); vertex(-8, -12); vertex(14, -10); vertex(26, 2); vertex(8, 4); vertex(-6, 8); endShape(CLOSE);
    fill('#e8d8b2'); ellipse(2, -2, 12, 8); fill(c); circle(2, -2, 6);
    triangle(-24, 2, -14, 6, -20, 18);
    pop();
  }
  T.reg({
    id: 'egypt', zh: '古埃及壁画', name: 'EGYPTIAN TOMB PAINTING · THEBES · c. 1350 BCE',
    paper: '#e6d5ae', ink: '#2a2014', inkSoft: 'rgba(42,32,20,0.6)',
    frame: true, frameColor: '#cbb387', frameInk: '#3b2f1e',
    stage: { x: W * 0.45, y: H * 0.775, scale: 1.03 },
    init() {
      const rnd = T.rng(0xE6), s = this;
      s.speck = speck(rnd, 160, 0, 0, W, H);
      s.cols = [90, W - 120];
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 18;
      noStroke(); fill('#e6d5ae'); rect(0, 0, W, H);
      for (const sp of this.speck) { fill('rgba(120,90,50,0.08)'); ellipse(sp[0], sp[1], sp[2], sp[2]); }
      // 顶部横带与翼日
      fill('#d9c393'); rect(0, 0, W, 96);
      stroke(EG.black); strokeWeight(2); line(0, 96, W, 96); line(0, 88, W, 88);
      const sunX = W / 2 - drift * 0.5;
      noStroke(); fill(EG.gold); circle(sunX, 62, 46);
      fill(EG.red); circle(sunX, 62, 36);
      fill(EG.lapis);
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        push(); translate(sunX + Math.cos(a) * 44, 62 + Math.sin(a) * 18); rotate(a);
        triangle(0, 0, 26, -7, 26, 7); pop();
      }
      // 柱
      for (const cx of this.cols) {
        fill('#d3bd8c'); rect(cx - 34, 100, 68, H - 200);
        fill(EG.lapis, 0.85); rect(cx - 34, 100, 8, H - 200);
        fill(EG.red, 0.8); rect(cx + 26, 100, 8, H - 200);
        stroke('rgba(42,32,20,0.45)'); strokeWeight(1.6); noFill();
        for (let k = -2; k <= 2; k++) line(cx + k * 12, 118, cx + k * 12, H - 118);
        // 纸莎草柱头
        noFill(); stroke(EG.turq); strokeWeight(3);
        for (let k = 0; k < 7; k++) {
          const bx = cx - 24 + k * 8;
          line(bx, 100, bx - 6, 66); line(bx, 100, bx + 6, 66);
        }
      }
      // 象形文字列
      push(); translate(-drift * 0.6, 0);
      const glyphX = [220, 268, 1350, 1398];
      for (const gx of glyphX) {
        ankh(gx, 210, 1.0, EG.black);
        eyeOfHorus(gx, 290, 0.9, EG.black);
        // 水波
        stroke(EG.lapis); strokeWeight(2.4); noFill();
        for (let k = 0; k < 3; k++) {
          beginShape();
          for (let x = -14; x <= 14; x += 2) vertex(gx + x, 356 + k * 9 + Math.sin(x * 0.5) * 3);
          endShape();
        }
        // 鸟
        noStroke(); fill(EG.turq);
        ellipse(gx - 2, 420, 20, 12);
        triangle(gx + 8, 420, gx + 22, 414, gx + 8, 426);
        fill(EG.black); circle(gx + 6, 416, 3);
      }
      pop();
      // 供桌
      push(); translate(-drift * 0.5, 0);
      noStroke(); fill(EG.red); rect(720, 520, 160, 10);
      fill(EG.gold); rect(760, 440, 80, 12);
      fill(EG.turq); circle(800, 424, 26);
      fill(EG.lapis); rect(780, 530, 10, 70); rect(810, 530, 10, 70);
      pop();
      // 地面
      noStroke(); fill('#d9c393'); rect(0, st.y + 60, W, H - st.y - 60);
      stroke(EG.lapis); strokeWeight(2);
      for (let x = 0; x < W; x += 34) { line(x, st.y + 74, x + 16, st.y + 74); }
      stroke(EG.black); strokeWeight(2); line(0, st.y + 60, W, st.y + 60);
      groundShadow(st);
      dust(st, u, '#c9b184', 3);
      // 鹈鹕
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5.3, crank: u * 3.15, bob: Math.sin(t * 8) * 1.2, scarf: u * 5 });
      T.inkRig(rig, {
        colors: Object.assign({}, T.RIG_WHITE, {
          body: '#f3e7c8', wing: EG.lapis, tail: EG.red, beak: EG.gold, pouch: '#c08a2c',
          scarf: EG.red, scarf2: '#8c3120', tire: EG.black, rim: EG.gold, spokes: EG.gold,
          frame: EG.turq, fork: EG.turq, bar: EG.turq, saddle: EG.red, head: EG.turq,
          leg: '#c58a3a', legFar: '#a46f2c', foot: '#c58a3a',
          crank: EG.gold, crankring: EG.gold, pedal: EG.black, hub: EG.gold,
          eye: '#f3e7c8', pupil: EG.black,
        }),
        ink: EG.black, brush: 'rotring', w: 0.46, tireW: 0.55, spokeW: 0.26,
      });
      // 侧视的翅膀纹样
      noStroke(); fill(EG.gold);
      for (let k = 0; k < 4; k++) ellipse(st.x - 40 + k * 18, st.y - 240 * st.scale, 12, 6);
      // 眼线
      stroke(EG.black); strokeWeight(3.5);
      line(rig.eye[0] - 8, rig.eye[1] - 2, rig.eye[0] + 14, rig.eye[1] - 6);
      noStroke(); fill('#f3e7c8'); circle(rig.eye[0] + 2, rig.eye[1] - 2, 11);
      fill(EG.black); circle(rig.eye[0] + 3, rig.eye[1] - 2, 5.5);
      // 王名圈
      noFill(); stroke(EG.gold); strokeWeight(5); ellipse(1290, 620, 132, 200);
      T.type.vertical('白鹈鹕', 1290, 556, { size: 28, color: EG.black, gap: 44 });
      T.type.text('c. 1350 BCE', 1290, 760, { size: 11, font: T.fonts.mono, color: T.rgba(EG.black, 0.6), align: 'center', letterSpacing: 2 });
    },
  });

  // =====================================================================
  // 03 希腊黑绘
  // =====================================================================
  T.reg({
    id: 'greek', zh: '希腊黑绘陶', name: 'GREEK BLACK-FIGURE VASE · ATTICA · c. 530 BCE',
    paper: '#c47a4c', ink: '#151110', inkSoft: 'rgba(21,17,16,0.62)',
    frame: true, frameColor: '#a4552e', frameInk: '#241512',
    stage: { x: W * 0.44, y: H * 0.79, scale: 1.02 },
    init() {
      const rnd = T.rng(0x6C0F), s = this;
      s.speck = speck(rnd, 200, 0, 0, W, H);
      s.frieze = [];
      for (let i = 0; i < 5; i++) s.frieze.push({ x: 150 + i * 320, y: H * 0.5, s: 0.8 + rnd() * 0.3 });
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 16;
      noStroke(); fill('#c47a4c'); rect(0, 0, W, H);
      for (const sp of this.speck) { fill('rgba(60,24,12,0.08)'); ellipse(sp[0], sp[1], sp[2], sp[2]); }
      // 上下黑带
      fill('#1a1512'); rect(0, 0, W, 74); rect(0, H - 84, W, 84);
      // 回纹
      this.meander(0, 18, W, 40, '#1a1512', '#c47a4c', -drift * 0.4);
      this.meander(0, H - 62, W, 40, '#1a1512', '#c47a4c', -drift * 0.4);
      // 陶瓶弧线
      noFill(); stroke('rgba(60,24,12,0.25)'); strokeWeight(2);
      for (let k = 0; k < 3; k++) ellipse(W / 2, H * 0.52, 1180 + k * 90, 700 + k * 40);
      // 黑绘横饰带：马与武士
      push(); translate(-drift * 0.75, 0);
      for (const f of this.frieze) this.horse(f.x, f.y, f.s);
      for (let i = 0; i < 4; i++) this.warrior(300 + i * 320, H * 0.56, 0.9);
      pop();
      // 装饰棕叶
      this.palmette(W * 0.12 - drift * 0.3, H * 0.3, 1.2);
      // 地面
      noStroke(); fill('rgba(40,16,8,0.18)'); rect(0, st.y + 8, W, H - st.y);
      groundShadow(st);
      // 鹈鹕（黑色剪影 + 刻线）
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5.5, crank: u * 3.2, bob: Math.sin(t * 8.2) * 1.4, scarf: u * 5.6 });
      T.silhouetteRig(rig, '#171210');
      // 刻线：翅、喙、颈、轮
      noFill(); stroke('#d99a6a'); strokeWeight(2.2);
      for (const part of rig.parts) {
        if (['wing', 'beak', 'pouch', 'tail', 'leg', 'foot', 'tire', 'saddle'].indexOf(part.role) >= 0) {
          if (part.lines) { for (const l of part.lines) T.poly(l, false); }
          else if (part.w) { strokeWeight(2.6); T.poly(part.pts, false); }
          else { strokeWeight(1.8); T.poly(part.pts, true); }
        }
      }
      // 辐条
      stroke('#d99a6a'); strokeWeight(1.4);
      for (const part of rig.parts) if (part.lines) for (const l of part.lines) T.poly(l, false);
      // 添加红：围巾、喙囊、轮圈
      fill('rgba(150,52,30,0.9)'); noStroke();
      const scarf = rig.parts.find((p) => p.role === 'scarf'); if (scarf) T.poly(scarf.pts, true);
      const pouch = rig.parts.find((p) => p.role === 'pouch'); if (pouch) T.poly(pouch.pts, true);
      noFill(); stroke('#8f2f1a'); strokeWeight(4);
      circle(rig.rear[0], rig.rear[1], rig.wheelR * 2 - 8);
      circle(rig.front[0], rig.front[1], rig.wheelR * 2 - 8);
      // 眼
      noStroke(); fill('#d99a6a'); circle(rig.eye[0], rig.eye[1], 7);
      fill('#171210'); circle(rig.eye[0] + 1, rig.eye[1], 3.4);
      T.type.text('ΑΘΗΝΑΙ · ΚΑΛΟΣ', 74, H - 106, { size: 13, font: T.fonts.serif, color: '#d99a6a', letterSpacing: 3 });
    },
    meander(x, y, w, h, bg, fg, off) {
      noStroke(); fill(bg); rect(x, y, w, h);
      stroke(fg); strokeWeight(3); noFill();
      const step = 46;
      for (let bx = (off % step) - step; bx < w; bx += step) {
        beginShape();
        vertex(bx + 6, y + h - 8); vertex(bx + 6, y + 10); vertex(bx + 34, y + 10);
        vertex(bx + 34, y + h - 16); vertex(bx + 16, y + h - 16); vertex(bx + 16, y + 24);
        vertex(bx + 26, y + 24); vertex(bx + 26, y + h - 26);
        endShape();
      }
    },
    horse(x, y, s) {
      push(); translate(x, y); scale(s);
      fill('#171210'); noStroke();
      ellipse(0, 0, 120, 46);
      ellipse(-46, -28, 34, 26);
      triangle(-60, -34, -78, -52, -66, -20);
      for (const k of [-38, -16, 22, 40]) rect(k, 16, 9, 46);
      triangle(56, -12, 78, -26, 58, 6);
      push(); translate(-52, -40); rotate(0.5); rect(0, 0, 26, 8); pop();
      pop();
    },
    warrior(x, y, s) {
      push(); translate(x, y); scale(s);
      fill('#171210'); noStroke();
      circle(0, -86, 24);
      ellipse(0, -48, 30, 54);
      rect(-16, -22, 10, 44); rect(6, -22, 10, 44);
      // 盾
      fill('#8f2f1a'); ellipse(-20, -50, 54, 54);
      fill('#171210'); ellipse(-20, -50, 40, 40);
      fill('#d99a6a'); circle(-20, -50, 12);
      // 矛
      fill('#171210'); push(); translate(16, -60); rotate(-0.3); rect(-3, -70, 6, 120); pop();
      pop();
    },
    palmette(x, y, s) {
      push(); translate(x, y); scale(s);
      fill('#171210'); noStroke();
      for (let k = 0; k < 7; k++) {
        push(); rotate(-0.9 + k * 0.3);
        ellipse(0, -40, 14, 80);
        pop();
      }
      ellipse(0, 6, 22, 26);
      pop();
    },
  });

  // =====================================================================
  // 04 汉画像石
  // =====================================================================
  T.reg({
    id: 'han', zh: '汉画像石', name: 'HAN STONE RELIEF · SHANDONG · c. 150 CE',
    paper: '#8f8a80', ink: '#211d17', inkSoft: 'rgba(33,29,23,0.62)',
    frame: true, frameColor: '#6f6a60', frameInk: '#17140f',
    stage: { x: W * 0.43, y: H * 0.79, scale: 1.0 },
    init() {
      const rnd = T.rng(0x4A4E), s = this;
      s.chisel = [];
      for (let i = 0; i < 900; i++) {
        const x = rnd() * W, y = rnd() * H, a = -0.6 + rnd() * 0.2;
        s.chisel.push([x, y, a, 4 + rnd() * 12]);
      }
      s.speck = speck(rnd, 240, 0, 0, W, H);
      s.clouds = [];
      for (let i = 0; i < 7; i++) s.clouds.push({ x: 60 + rnd() * W, y: 130 + rnd() * 90, s: 0.7 + rnd() * 0.8 });
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 14;
      noStroke(); fill('#8f8a80'); rect(0, 0, W, H);
      for (const c of this.chisel) {
        stroke('rgba(40,36,30,0.10)'); strokeWeight(1.2);
        line(c[0] - drift * 0.2, c[1], c[0] - drift * 0.2 + Math.cos(c[2]) * c[3], c[1] + Math.sin(c[2]) * c[3]);
      }
      for (const sp of this.speck) { fill('rgba(30,26,20,0.10)'); ellipse(sp[0], sp[1], sp[2], sp[2]); }
      // 石头接缝
      stroke('rgba(30,26,20,0.2)'); strokeWeight(2);
      line(0, 260, W, 268); line(0, 620, W, 612);
      // 云纹
      push(); translate(-drift * 0.5, 0);
      for (const c of this.clouds) this.cloud(c.x, c.y, c.s, drift * 0.5);
      pop();
      // 车马出行
      push(); translate(-drift * 0.65, 0);
      this.chariot(210, H * 0.54, 1.05);
      this.chariot(980, H * 0.545, 0.92);
      this.pavilion(1320, H * 0.56, 0.9);
      pop();
      // 地平线
      noStroke(); fill('rgba(30,26,20,0.16)'); rect(0, st.y + 10, W, H - st.y);
      groundShadow(st);
      dust(st, u, '#6f6a60', 3);
      // 鹈鹕：深色剪影 + 白刻线
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5.2, crank: u * 3.1, bob: Math.sin(t * 8) * 1.2, scarf: u * 5.2 });
      T.silhouetteRig(rig, '#26221b');
      // 刻线用画像石的“阴线”
      noFill(); stroke('#e0dac8'); strokeWeight(3);
      for (const part of rig.parts) {
        if (['wing', 'beak', 'pouch', 'tail', 'body', 'leg', 'foot', 'saddle'].indexOf(part.role) >= 0) T.poly(part.pts, true);
      }
      stroke('rgba(224,218,200,0.65)'); strokeWeight(1.6);
      const bodyP = rig.parts.find((p) => p.role === 'body');
      const bbP = T.bbox(bodyP.pts), rp = T.rng(44);
      for (let k = 0; k < 26; k++) {
        const q = T.samplePoly(bodyP.pts, 1, rp)[0];
        if (q) line(q[0] - 7, q[1] - 7, q[0] + 7, q[1] + 7);
      }
      for (const part of rig.parts) if (part.lines) for (const l of part.lines) { strokeWeight(1.6); T.poly(l, false); }
      noFill(); stroke('#c8c2b2'); strokeWeight(3);
      circle(rig.rear[0], rig.rear[1], rig.wheelR * 2 - 8);
      circle(rig.front[0], rig.front[1], rig.wheelR * 2 - 8);
      // 眼
      noStroke(); fill('#c8c2b2'); circle(rig.eye[0], rig.eye[1], 6);
      fill('#26221b'); circle(rig.eye[0] + 1, rig.eye[1], 3);
      // 边饰
      this.diamondBand(0, H - 46, W, 46, -drift * 0.3);
      // 题记与印章
      T.type.vertical('白鹈鹕出行图', W - 120, 150, { size: 27, color: '#d8d2c2', gap: 36 });
      noStroke(); fill('#8f2f1a'); rect(W - 166, 300, 42, 42);
      T.type.text('汉', W - 145, 330, { size: 24, font: T.fonts.cjkSerif, color: '#e8dcc2', align: 'center' });
    },
    cloud(x, y, s, drift) {
      push(); translate(x, y); scale(s);
      noFill(); stroke('#6b655a'); strokeWeight(3);
      // 云头：两个相扣的螺旋
      for (const dx of [-26, 18]) {
        beginShape();
        for (let a = 0; a < Math.PI * 3.1; a += 0.22) {
          const r = 4 + a * 5.2;
          vertex(dx + Math.cos(a) * r, Math.sin(a) * r * 0.62);
        }
        endShape();
      }
      // 云尾
      beginShape();
      for (let i = 0; i <= 10; i++) vertex(-54 - i * 9, -4 + Math.sin(i * 0.8) * 3);
      endShape();
      pop();
    },
    chariot(x, y, s) {
      push(); translate(x, y); scale(s);
      fill('#2a251e'); noStroke();
      // 马
      ellipse(0, 0, 120, 42);
      ellipse(-50, -30, 30, 22);
      triangle(-62, -38, -78, -56, -64, -22);
      for (const k of [-40, -18, 20, 38]) rect(k, 14, 8, 44);
      // 车
      ellipse(86, 6, 56, 56);
      fill('#8f8a80'); circle(86, 6, 26);
      rect(60, -34, 56, 26);
      // 御者
      fill('#2a251e'); circle(74, -62, 18); ellipse(74, -36, 20, 34);
      pop();
    },
    pavilion(x, y, s) {
      push(); translate(x, y); scale(s);
      fill('#2a251e'); noStroke();
      rect(-70, -10, 140, 10);
      for (const k of [-56, -20, 20, 56]) rect(k, -110, 9, 100);
      triangle(-92, -110, 92, -110, 0, -160);
      fill('#8f8a80'); rect(-58, -96, 116, 8);
      pop();
    },
    diamondBand(x, y, w, h, off) {
      noStroke(); fill('#7d786e'); rect(x, y, w, h);
      stroke('#b8b2a2'); strokeWeight(2); noFill();
      for (let bx = (off % 32) - 32; bx < w; bx += 32) {
        beginShape(); vertex(bx, y + h / 2); vertex(bx + 16, y + 6); vertex(bx + 32, y + h / 2); vertex(bx + 16, y + h - 6); endShape(CLOSE);
      }
    },
  });

  // =====================================================================
  // 05 拜占庭马赛克
  // =====================================================================
  T.reg({
    id: 'byzantine', zh: '拜占庭马赛克', name: 'BYZANTINE MOSAIC · RAVENNA · c. 547 CE',
    paper: '#a8801a', ink: '#f4e8c4', inkSoft: 'rgba(244,232,196,0.66)',
    frame: false, frameColor: '#c9a227',
    stage: { x: W * 0.44, y: H * 0.79, scale: 1.02 },
    init() {
      const rnd = T.rng(0xB7), s = this;
      s.gold = [];
      for (let y = 0; y < H; y += 13) {
        const row = [];
        for (let x = 0; x < W; x += 13) {
          const k = 0.82 + rnd() * 0.3;
          row.push([x, y, k]);
        }
        s.gold.push(row);
      }
      s.floor = [];
      for (let y = 0; y < 130; y += 13) {
        const row = [];
        for (let x = 0; x < W; x += 13) row.push([x, y]);
        s.floor.push(row);
      }
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 8;
      // 金底
      noStroke();
      for (const row of this.gold) for (const g of row) {
        fill(T.shade('#b8860b', (g[2] - 1) * 0.55 + 0.02));
        rect(g[0] - drift * 0.2, g[1], 12, 12);
      }
      // 拱：用一段段小镶嵌块拼出来
      noStroke();
      for (let k = 0; k < 120; k++) {
        const a = Math.PI + (k / 119) * Math.PI;
        const x = W / 2 + Math.cos(a) * 392, y = H * 0.8 + Math.sin(a) * 356;
        fill(k % 6 === 0 ? '#e8dcc0' : '#2f5f7a');
        rect(x - 11, y - 11, 23, 23);
      }
      for (let k = 0; k < 120; k++) {
        const a = Math.PI + (k / 119) * Math.PI;
        const x = W / 2 + Math.cos(a) * 368, y = H * 0.8 + Math.sin(a) * 332;
        fill(k % 5 === 0 ? '#c9a227' : '#26485e');
        rect(x - 6, y - 6, 13, 13);
      }
      // 十字
      noStroke(); fill('#2f5f7a'); rect(W / 2 - 14, 96, 28, 150); rect(W / 2 - 72, 140, 144, 26);
      fill('#d8a13c'); circle(W / 2, 130, 20);
      // 地面马赛克
      for (const row of this.floor) for (const g of row) {
        const k = 0.8 + ((g[0] * 7 + g[1] * 13) % 10) / 40;
        fill(T.shade('#2f5f5a', (k - 1) * 0.7));
        rect(g[0] - drift * 0.4, st.y + 10 + g[1], 12, 12);
      }
      // 边饰
      noStroke();
      for (let x = 0; x < W; x += 36) {
        fill('#8f2f1a'); triangle(x, 0, x + 18, 0, x + 9, 26);
        fill('#e8dcc0'); triangle(x + 18, 0, x + 36, 0, x + 27, 26);
      }
      // 光环
      noFill(); stroke('#e8dcc0'); strokeWeight(5); circle(st.x + 6, st.y - 300 * st.scale, 118);
      stroke('rgba(232,220,192,0.6)'); strokeWeight(2); circle(st.x + 6, st.y - 300 * st.scale, 134);
      // 鹈鹕：马赛克镶嵌
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5, crank: u * 3, bob: Math.sin(t * 8) * 1.2, scarf: u * 4.8 });
      this.mosaicRig(rig, {
        body: ['#f6efd8', '#e8dcc0', '#d0bc90', '#c9b184'], wing: ['#2f5f7a', '#3d7391', '#1f3f52'],
        beak: ['#e8b03c', '#d8a13c', '#f0c860'], pouch: ['#c07a2a', '#a8601e'], tail: ['#8f2f1a', '#a8412a'],
        scarf: ['#8f2f1a', '#b04a2c'], tire: ['#3a3327', '#4a4234'], rim: ['#c9a227', '#d8b23c'],
        frame: ['#2f5f5a', '#3d736c'], fork: ['#2f5f5a'], bar: ['#2f5f5a'], saddle: ['#5a3a22'],
        leg: ['#c98a35', '#b0762a'], legFar: ['#a0662a'], foot: ['#c98a35'], eye: ['#e8dcc0'], pupil: ['#1d1810'],
        crank: ['#8a7a4a'], crankring: ['#c9a227'], pedal: ['#3a3327'], hub: ['#c9a227'], head: ['#2f5f5a'],
        spokes: ['#c9a227'],
      }, 11);
      T.strokeRig(rig, 'rgba(58,42,20,0.85)', 2.6);
      // 金环与光圈
      noFill(); stroke('#e8c84a'); strokeWeight(9); circle(rig.head[0], rig.head[1], 132);
      stroke('rgba(232,220,192,0.5)'); strokeWeight(3); circle(rig.eye[0], rig.eye[1], 48);
    },
    mosaicRig(rig, palette, tile) {
      const box = rig.box;
      const byRole = {};
      for (const p of rig.parts) byRole[p.role] = p;
      const order = ['eye', 'pupil', 'beak', 'pouch', 'scarf', 'scarf2', 'wing', 'body', 'tail', 'leg', 'legFar', 'foot', 'saddle', 'frame', 'fork', 'bar', 'head', 'crank', 'pedal', 'hub', 'crankring'];
      // 暗底：让镶嵌块之间不留白
      T.silhouetteRig(rig, '#3a2f1e');
      const rnd = T.rng(0x51A);
      const nT = Math.max(6, tile);
      for (let y = box.y0; y < box.y1; y += nT) {
        for (let x = box.x0; x < box.x1; x += nT) {
          const cx = x + nT / 2, cy = y + nT / 2;
          let role = null;
          for (const r of order) {
            const part = byRole[r];
            if (!part || !part.pts) continue;
            if (T.pointInPoly(cx, cy, part.pts)) { role = r; break; }
          }
          if (!role) {
            const d1 = Math.hypot(cx - rig.rear[0], cy - rig.rear[1]);
            const d2 = Math.hypot(cx - rig.front[0], cy - rig.front[1]);
            if (Math.abs(d1 - rig.wheelR) < 7 || Math.abs(d2 - rig.wheelR) < 7) role = 'tire';
          }
          if (!role) continue;
          const pal = palette[role] || palette.body;
          fill(pal[(rnd() * pal.length) | 0]);
          rect(x + 0.7, y + 0.7, nT - 1.4, nT - 1.4);
        }
      }
      // 轮圈、轮辐、眼睛
      noFill(); stroke(palette.rim[0]); strokeWeight(5);
      circle(rig.rear[0], rig.rear[1], rig.wheelR * 2 - 14);
      circle(rig.front[0], rig.front[1], rig.wheelR * 2 - 14);
      stroke(palette.spokes[0]); strokeWeight(1.4);
      for (const p of rig.parts) if (p.lines) for (const l of p.lines) T.poly(l, false);
      noStroke(); fill('#e8dcc0'); circle(rig.eye[0], rig.eye[1], 8);
      fill('#1d1810'); circle(rig.eye[0] + 1, rig.eye[1], 4);
    },
  });

  // =====================================================================
  // 06 敦煌壁画
  // =====================================================================
  T.reg({
    id: 'dunhuang', zh: '敦煌壁画', name: 'DUNHUANG CAVE MURAL · MOGAO GROTTOES · c. 700 CE',
    paper: '#c9a06a', ink: '#3a2416', inkSoft: 'rgba(58,36,22,0.62)',
    frame: true, frameColor: '#b0824e', frameInk: '#3a2416',
    stage: { x: W * 0.44, y: H * 0.79, scale: 1.0 },
    init() {
      const rnd = T.rng(0xD0A), s = this;
      s.flake = [];
      for (let i = 0; i < 120; i++) s.flake.push({ x: rnd() * W, y: rnd() * H, r: 2 + rnd() * 14, a: 0.1 + rnd() * 0.25 });
      s.speck = speck(rnd, 220, 0, 0, W, H);
      s.apsaras = [{ x: 250, y: 210, s: 1.7, d: 0 }, { x: 1210, y: 180, s: 1.45, d: 1.6 }];
      s.lotus = [];
      for (let i = 0; i < 8; i++) s.lotus.push({ x: 80 + i * 210, y: H * 0.9 - rnd() * 14, s: 0.5 + rnd() * 0.4 });
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 14;
      noStroke(); fill('#c08a52'); rect(0, 0, W, H);
      for (let k = 0; k < 24; k++) {
        fill(T.rgba(k % 2 ? '#b07a44' : '#d0a068', 0.22));
        ellipse((k * 137) % W, (k * 211) % H, 180 + (k % 5) * 60, 90 + (k % 4) * 40);
      }
      // 烟熏与剥落
      for (const f of this.flake) { fill(T.rgba('#7a5230', f.a * 0.5)); ellipse(f.x, f.y, f.r, f.r * 0.7); }
      for (const f of this.flake) if (f.a > 0.25) { fill(T.rgba('#e8d0a8', 0.35)); ellipse(f.x + 6, f.y + 4, f.r * 0.7, f.r * 0.5); }
      for (let k = 0; k < 5; k++) { fill('rgba(50,28,14,0.05)'); rect(0, 0, W, 30 + k * 24); }
      // 背光：三层矿色环
      noFill();
      for (let k = 0; k < 5; k++) {
        stroke(['rgba(58,95,138,0.42)', 'rgba(78,138,106,0.5)', 'rgba(216,161,60,0.42)', 'rgba(176,106,58,0.4)', 'rgba(58,36,22,0.3)'][k]);
        strokeWeight(9 - k);
        circle(st.x + 8, st.y - 258 * st.scale, (250 + k * 42) * st.scale);
      }
      // 飞天
      push(); translate(-drift * 0.55, 0);
      for (const a of this.apsaras) this.apsara(a.x, a.y + Math.sin(t * 1.4 + a.d) * 6, a.s);
      pop();
      // 莲花池
      push(); translate(-drift * 0.7, 0);
      for (const l of this.lotus) this.lotusFlower(l.x, l.y, l.s);
      pop();
      // 卷草边饰
      noFill(); stroke('rgba(58,36,22,0.5)'); strokeWeight(3);
      for (let x = -drift * 0.3; x < W + 100; x += 90) {
        beginShape();
        for (let k = 0; k <= 14; k++) vertex(x + k * 6, 60 + Math.sin(k * 0.7) * 16);
        endShape();
      }
      // 地面
      noStroke(); fill('rgba(78,138,106,0.18)'); rect(0, st.y + 10, W, H - st.y);
      groundShadow(st);
      dust(st, u, '#b0824e', 3);
      // 鹈鹕：矿物色 + 飘带
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5.1, crank: u * 3.05, bob: Math.sin(t * 8) * 1.3, scarf: u * 5.4 });
      T.inkRig(rig, {
        colors: Object.assign({}, T.RIG_WHITE, {
          body: '#efe0bd', wing: '#4e8a6a', tail: '#b06a3a', beak: '#d8a13c', pouch: '#b06a3a',
          scarf: '#8f2f1a', scarf2: '#a8412a', tire: '#3a2a1a', rim: '#c9a227', spokes: '#8a6a3a',
          frame: '#6a5a2a', fork: '#6a5a2a', bar: '#6a5a2a', saddle: '#6a3a22', head: '#6a5a2a',
          leg: '#c98a35', legFar: '#a06a2a', foot: '#c98a35', crank: '#6a4a2a', crankring: '#c9a227',
          pedal: '#3a2a1a', hub: '#c9a227', eye: '#efe0bd', pupil: '#2a1a10',
        }),
        ink: '#3a2416', brush: 'HB', w: 0.6, tireW: 0.85, spokeW: 0.28,
      });
      // 飘带：从车尾甩出去的三条矿物色（有宽度）
      for (let k = 1; k <= 3; k++) {
        const pts = [];
        for (let i = 0; i <= 14; i++) {
          pts.push([st.x - 100 - i * 34, st.y - 190 - k * 24 + Math.sin(i * 0.4 + k * 1.7 + u * 2.4) * (8 + i * 1.4)]);
        }
        const rb = T.ribbon(pts, [10 - k * 2, 2]);
        noStroke(); fill(T.rgba(['#8f2f1a', '#3a5f8a', '#4e8a6a'][k - 1], 0.8)); T.poly(rb, true);
        noFill(); stroke('rgba(58,36,22,0.55)'); strokeWeight(1.6); T.poly(rb, true);
      }
      // 眼
      noStroke(); fill('#efe0bd'); circle(rig.eye[0], rig.eye[1], 9); fill('#2a1a10'); circle(rig.eye[0] + 1, rig.eye[1], 4);
      for (const sp of this.speck) { fill('rgba(80,50,30,0.1)'); ellipse(sp[0], sp[1], sp[2], sp[2]); }
    },
    apsara(x, y, s) {
      push(); translate(x, y); scale(s);
      // 飘带
      for (let k = 0; k < 2; k++) {
        noFill(); stroke(k ? 'rgba(58,95,138,0.75)' : 'rgba(78,138,106,0.8)'); strokeWeight(5 - k);
        beginShape();
        for (let i = 0; i <= 12; i++) vertex(-16 + i * 16, 6 + Math.sin(i * 0.7 + k * 2) * 16 + k * 10);
        endShape();
      }
      // 侧身剪影
      noStroke(); fill('#d8a13c');
      beginShape();
      vertex(-18, 4); vertex(6, -10); vertex(28, -6); vertex(16, 4); vertex(34, 10); vertex(4, 14); vertex(-20, 10);
      endShape(CLOSE);
      fill('#efe0bd'); circle(30, -10, 15);
      fill('#3a2416'); ellipse(28, -17, 15, 8);
      fill('#efe0bd'); ellipse(22, -4, 10, 20);
      stroke('#8f2f1a'); strokeWeight(3); noFill();
      line(12, 6, 34, 24);
      pop();
    },
    lotusFlower(x, y, s) {
      push(); translate(x, y); scale(s);
      noStroke();
      for (let k = 0; k < 7; k++) {
        push(); rotate(-1.1 + k * 0.36);
        fill(k % 2 ? '#b06a3a' : '#8f2f1a');
        ellipse(0, -22, 15, 34);
        pop();
      }
      fill('#d8a13c'); circle(0, -4, 12);
      pop();
    },
  });

  // =====================================================================
  // 07 宋代山水
  // =====================================================================
  T.reg({
    id: 'song', zh: '宋代山水', name: 'SONG DYNASTY LANDSCAPE · NORTHERN SONG · c. 1070',
    paper: '#d9cbaa', ink: '#2a2318', inkSoft: 'rgba(42,35,24,0.6)',
    frame: true, frameColor: '#b8a582', frameInk: '#3a3020',
    stage: { x: W * 0.34, y: H * 0.815, scale: 0.78 },
    init() {
      const rnd = T.rng(0x50A9), s = this;
      s.far = [];
      for (let k = 0; k < 5; k++) s.far.push(this.mountain(140 + k * 330, H * 0.42, 420 + rnd() * 120, 120 + rnd() * 90, rnd()));
      s.mid = [];
      for (let k = 0; k < 4; k++) s.mid.push(this.mountain(60 + k * 430, H * 0.56, 380 + rnd() * 90, 150 + rnd() * 80, rnd()));
      s.near = this.mountain(-60, H * 0.78, 520, 210, rnd());
      s.pines = [];
      for (let i = 0; i < 12; i++) s.pines.push({ x: 40 + rnd() * 420, y: H * (0.7 + rnd() * 0.12), h: 60 + rnd() * 60 });
      for (let i = 0; i < 6; i++) s.pines.push({ x: W - 420 + rnd() * 380, y: H * (0.72 + rnd() * 0.1), h: 50 + rnd() * 50 });
      s.speck = speck(rnd, 200, 0, 0, W, H);
    },
    mountain(cx, base, w, h, rnd) {
      const pts = [];
      const n = 22;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const x = cx - w / 2 + t * w;
        const peak = Math.sin(t * Math.PI) ** 0.6;
        const jag = (Math.sin(t * 17 + cx) * 0.5 + Math.sin(t * 41) * 0.3) * 0.12;
        pts.push([x, base - h * (peak + jag * peak)]);
      }
      pts.push([cx + w / 2, base + 40], [cx - w / 2, base + 40]);
      return { pts, cx, base, w, h };
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 6;
      noStroke(); fill('#d9cbaa'); rect(0, 0, W, H);
      for (const sp of this.speck) { fill('rgba(120,100,60,0.07)'); ellipse(sp[0], sp[1], sp[2], sp[2]); }
      // 远山
      push(); translate(-drift * 0.3, 0);
      for (const m of this.far) {
        fill('rgba(90,100,96,0.16)'); T.poly(m.pts, true);
        noFill(); stroke('rgba(60,70,66,0.22)'); strokeWeight(1.4);
        this.ridge(m);
      }
      pop();
      // 雾
      noStroke(); fill(T.rgba('#e3d8bb', 0.72)); rect(0, H * 0.42, W, 90);
      // 中山
      push(); translate(-drift * 0.55, 0);
      for (const m of this.mid) {
        fill('rgba(66,74,68,0.32)'); T.poly(m.pts, true);
        noFill(); stroke('rgba(40,46,40,0.42)'); strokeWeight(2);
        this.ridge(m);
        // 皴
        stroke('rgba(40,46,40,0.18)'); strokeWeight(1.2);
        const rnd = T.rng(m.cx);
        for (let i = 0; i < 40; i++) {
          const x = m.cx - m.w / 2 + rnd() * m.w, y = m.base - rnd() * m.h * 0.8;
          if (y < m.base - 20) line(x, y, x + 5, y + 14 + rnd() * 12);
        }
      }
      pop();
      noStroke(); fill(T.rgba('#e3d8bb', 0.5)); rect(0, H * 0.62, W, 70);
      // 近景与松
      push(); translate(-drift * 0.85, 0);
      fill('rgba(40,44,38,0.5)'); T.poly(this.near.pts, true);
      noFill(); stroke('rgba(30,34,28,0.6)'); strokeWeight(2.4); this.ridge(this.near);
      for (const p of this.pines) this.pine(p.x, p.y, p.h);
      pop();
      // 瀑布
      noStroke(); fill('rgba(240,236,220,0.6)'); rect(W - 300 - drift * 0.3, H * 0.44, 22, 180);
      stroke('rgba(255,252,240,0.75)'); strokeWeight(2);
      for (let k = 0; k < 4; k++) line(W - 296 + k * 5 - drift * 0.3, H * 0.45, W - 298 + k * 5 - drift * 0.3, H * 0.6);
      // 路与骑手
      noStroke(); fill('rgba(120,104,72,0.3)');
      beginShape(); vertex(0, st.y - 30); vertex(W, st.y - 60); vertex(W, st.y + 30); vertex(0, st.y + 20); endShape(CLOSE);
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 4.6, crank: u * 2.8, bob: Math.sin(t * 7) * 1, scarf: u * 4.2 });
      T.inkRig(rig, {
        colors: Object.assign({}, T.RIG_WHITE, {
          body: 'rgba(240,234,216,0.9)', wing: 'rgba(206,200,180,0.9)', tail: 'rgba(206,200,180,0.9)',
          beak: 'rgba(200,150,70,0.95)', pouch: 'rgba(176,120,52,0.95)', scarf: 'rgba(150,60,40,0.9)', scarf2: 'rgba(130,50,34,0.9)',
          tire: 'rgba(0,0,0,0)', rim: 'rgba(0,0,0,0)', spokes: 'rgba(0,0,0,0)',
          frame: 'rgba(50,46,36,0.9)', fork: 'rgba(50,46,36,0.9)', bar: 'rgba(50,46,36,0.9)', saddle: 'rgba(50,42,30,0.9)',
          leg: 'rgba(180,130,60,0.9)', legFar: 'rgba(150,105,50,0.9)', foot: 'rgba(180,130,60,0.9)',
          crank: 'rgba(60,54,42,0.9)', crankring: 'rgba(60,54,42,0.9)', pedal: 'rgba(40,36,28,0.9)', hub: 'rgba(40,36,28,0.9)',
          eye: 'rgba(240,234,216,0.9)', pupil: '#2a2318',
        }),
        ink: 'rgba(30,27,20,0.95)', brush: 'HB', w: 0.62, tireW: 0.7, spokeW: 0.26,
      });
      // 远处小亭
      this.pavilion(W * 0.62 - drift * 0.55, H * 0.56, 0.8);
      // 题款与印
      T.type.vertical('溪山行旅', W - 96, 120, { size: 22, color: '#3a3020', gap: 30 });
      noStroke(); fill('#8f2f1a'); rect(W - 122, 262, 34, 34);
      T.type.text('宋', W - 105, 287, { size: 20, font: T.fonts.cjkSerif, color: '#e8dcc2', align: 'center' });
    },
    ridge(m) {
      beginShape();
      for (const p of m.pts.slice(0, -2)) vertex(p[0], p[1]);
      endShape();
    },
    pine(x, y, h) {
      noFill(); stroke('rgba(34,38,30,0.75)'); strokeWeight(2.2);
      line(x, y, x, y - h);
      for (let k = 0; k < 4; k++) {
        const yy = y - h * (0.35 + k * 0.17);
        line(x, yy, x - 26 + k * 4, yy - 10);
        line(x, yy, x + 26 - k * 4, yy - 10);
        // 松针
        strokeWeight(1);
        for (let i = 0; i < 5; i++) {
          const px = x - 22 + i * 10;
          line(px, yy - 8, px - 4, yy - 18);
        }
        strokeWeight(2.2);
      }
    },
    pavilion(x, y, s) {
      push(); translate(x, y); scale(s);
      noFill(); stroke('rgba(40,46,40,0.7)'); strokeWeight(2);
      rect(-40, -30, 80, 30);
      triangle(-56, -30, 56, -30, 0, -58);
      line(-30, 0, -30, 26); line(30, 0, 30, 26);
      pop();
    },
  });

})();

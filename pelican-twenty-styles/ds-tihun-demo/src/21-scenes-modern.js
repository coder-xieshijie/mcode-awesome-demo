/* 画风 08–14：文艺复兴、波斯细密画、浮世绘、印象派、点彩派、星月夜、呐喊 */
(function () {
  const T = window.T, W = T.W, H = T.H;
  const dust = (st, u, color, n) => {
    noStroke();
    for (let k = 0; k < n; k++) {
      const p = T.mod(u * 0.9 + k / n, 1);
      fill(T.rgba(color, 0.3 * (1 - p)));
      ellipse(st.x - 150 - p * 210, st.y - 6 - p * 26, 16 + p * 40, 10 + p * 24);
    }
  };

  // =====================================================================
  // 08 文艺复兴
  // =====================================================================
  T.reg({
    id: 'renaissance', zh: '文艺复兴', name: 'RENAISSANCE STUDY · FLORENCE · c. 1490',
    paper: '#e9ddc2', ink: '#5a3a24', inkSoft: 'rgba(90,58,36,0.55)',
    frame: true, frameColor: '#cdbb98', frameInk: '#4a3520',
    stage: { x: W * 0.45, y: H * 0.79, scale: 1.02 },
    init() {
      const rnd = T.rng(0x1490), s = this;
      s.fiber = [];
      for (let i = 0; i < 900; i++) s.fiber.push([rnd() * W, rnd() * H, rnd()]);
      s.hatch = [];
      for (let i = 0; i < 260; i++) s.hatch.push([rnd() * W, rnd() * H, rnd() * 20]);
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t);
      noStroke(); fill('#e9ddc2'); rect(0, 0, W, H);
      // 纸纹
      for (const f of this.fiber) { fill(T.rgba(f[2] > 0.5 ? '#c8b58e' : '#f6efd9', 0.25)); rect(f[0], f[1], 1, 3); }
      // 透视网格
      noFill(); stroke('rgba(90,58,36,0.22)'); strokeWeight(1);
      const vx = W * 0.85, vy = H * 0.47;
      for (let k = -6; k <= 6; k++) line(vx + k * 90, H, vx, vy);
      for (let k = 1; k < 7; k++) { const yy = T.lerp(vy, H, k / 7); line(0, yy, W, yy); }
      // 维特鲁威圆方
      push(); translate(210, 300);
      noFill(); stroke('rgba(90,58,36,0.35)'); strokeWeight(2);
      circle(0, 0, 250); rect(-110, -110, 220, 220);
      stroke('rgba(90,58,36,0.55)'); strokeWeight(2.4);
      circle(0, -108, 26); line(0, -95, 0, 20); line(-46, -60, 46, -60); line(0, 20, -40, 96); line(0, 20, 40, 96);
      pop();
      // 穹顶草图
      push(); translate(W * 0.79, 250);
      noFill(); stroke('rgba(90,58,36,0.3)'); strokeWeight(2);
      arc(0, 40, 260, 240, Math.PI, Math.PI * 2);
      line(-130, 40, -130, 120); line(130, 40, 130, 120); line(-130, 120, 130, 120);
      for (let k = -2; k <= 2; k++) line(k * 40, 40, k * 46, -80 + Math.abs(k) * 16);
      pop();
      // 手写批注
      T.type.text('del moto e della penna', W * 0.55, 150, { size: 17, font: T.fonts.serif, italic: true, color: 'rgba(90,58,36,0.55)', rotate: -0.03 });
      T.type.text('p. 3', W - 120, 148, { size: 14, font: T.fonts.serif, italic: true, color: 'rgba(90,58,36,0.45)' });
      // 鹈鹕：赭石粉笔
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5, crank: u * 3, bob: Math.sin(t * 7.6) * 1, scarf: u * 4.6 });
      // 体内的排线
      noFill(); stroke('rgba(140,74,46,0.30)'); strokeWeight(1.2);
      const rnd = T.rng(9);
      for (const role of ['body', 'wing', 'pouch']) {
        const part = rig.parts.find((p) => p.role === role);
        if (!part) continue;
        const bb = T.bbox(part.pts);
        for (let k = 0; k < 70; k++) {
          const x = T.lerp(bb.x0, bb.x1, rnd()), y = T.lerp(bb.y0, bb.y1, rnd());
          if (!T.pointInPoly(x, y, part.pts)) continue;
          line(x, y, x + 14, y + 14);
        }
      }
      T.inkRig(rig, {
        colors: Object.assign({}, T.RIG_WHITE, {
          body: 'rgba(238,226,200,0.9)', wing: 'rgba(216,198,166,0.85)', tail: 'rgba(216,198,166,0.85)',
          beak: 'rgba(190,120,60,0.55)', pouch: 'rgba(170,100,50,0.45)',
          scarf: 'rgba(150,70,44,0.5)', scarf2: 'rgba(150,70,44,0.4)',
          tire: 'rgba(0,0,0,0)', rim: 'rgba(0,0,0,0)', spokes: 'rgba(0,0,0,0)',
          frame: 'rgba(120,70,40,0.55)', fork: 'rgba(120,70,40,0.55)', bar: 'rgba(120,70,40,0.55)', saddle: 'rgba(120,70,40,0.6)',
          leg: 'rgba(180,110,60,0.6)', legFar: 'rgba(160,96,52,0.6)', foot: 'rgba(180,110,60,0.6)',
          crank: 'rgba(120,70,40,0.6)', crankring: 'rgba(120,70,40,0.6)', pedal: 'rgba(120,70,40,0.6)', hub: 'rgba(120,70,40,0.6)',
          eye: 'rgba(238,226,200,0.9)', pupil: '#5a3a24',
        }),
        ink: 'rgba(74,30,16,0.98)', brush: 'HB', w: 1.05, tireW: 1.15, spokeW: 0.34,
      });
      // 构造线
      noFill(); stroke('rgba(140,74,46,0.35)'); strokeWeight(1);
      circle(rig.head[0], rig.head[1], 46);
      line(rig.head[0] - 34, rig.ground, rig.head[0] + 22, rig.head[1]);
      ellipse(rig.cx - 10, rig.cy, 150, 120);
      // 投影线
      line(rig.box.x0, rig.ground + 20, rig.box.x1, rig.ground + 20);
      // 暗部排线（车下与鸟腹）
      noFill(); stroke('rgba(120,58,34,0.45)'); strokeWeight(1.4);
      for (let k = 0; k < 26; k++) {
        const x = rig.box.x0 + k * 14;
        line(x, rig.ground + 8, x + 46, rig.ground + 8 + 26);
      }
      stroke('rgba(120,58,34,0.3)');
      const belly = rig.parts.find((p) => p.role === 'body');
      const bbb = T.bbox(belly.pts), rr2 = T.rng(5);
      for (let k = 0; k < 70; k++) {
        const q = T.samplePoly(belly.pts, 1, rr2)[0];
        if (q && q[1] > bbb.y1 - 60) line(q[0], q[1], q[0] + 12, q[1] + 12);
      }
      dust(st, u, '#c8b58e', 2);
    },
  });

  // =====================================================================
  // 09 波斯细密画
  // =====================================================================
  T.reg({
    id: 'persian', zh: '波斯细密画', name: 'PERSIAN MINIATURE · SAFAVID TABRIZ · c. 1530',
    paper: '#e8dcc0', ink: '#241a12', inkSoft: 'rgba(36,26,18,0.6)',
    frame: true, frameColor: '#c9a227', frameInk: '#3a2a16',
    stage: { x: W * 0.44, y: H * 0.79, scale: 1.12 },
    init() {
      const rnd = T.rng(0x1530), s = this;
      s.plants = [];
      for (let i = 0; i < 26; i++) s.plants.push({ x: 40 + rnd() * (W - 80), y: H * (0.55 + rnd() * 0.22), s: 0.5 + rnd() * 0.7 });
      s.cypress = [120, 260, W - 170, W - 300];
      s.stars = [];
      for (let i = 0; i < 26; i++) s.stars.push([60 + rnd() * (W - 120), 120 + rnd() * 220]);
      s.speck = [];
      for (let i = 0; i < 160; i++) s.speck.push([rnd() * W, rnd() * H]);
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 12;
      // 天：金与青金
      noStroke(); fill('#1b3a6b'); rect(0, 0, W, H * 0.56);
      fill('#c9a227'); rect(0, H * 0.3, W, H * 0.26);
      for (let k = 0; k < 12; k++) { fill('rgba(232,220,192,0.10)'); ellipse(80 + k * 150, H * 0.36 + Math.sin(k) * 20, 120, 40); }
      for (const p of this.stars) { fill('#f0e6cc'); circle(p[0], p[1], 3); }
      // 远山（圆顶）
      for (let k = 0; k < 5; k++) {
        fill(['#2f7a6a', '#3a5f8a', '#4e8a6a', '#2f5f7a', '#3a7a6a'][k]);
        ellipse(200 + k * 330 - drift * 0.3, H * 0.55, 420, 240);
      }
      // 草地
      noStroke(); fill('#4e7a4a'); rect(0, H * 0.52, W, H * 0.48);
      fill('#5f8a52'); rect(0, H * 0.62, W, H * 0.38);
      // 溪流
      noFill(); stroke('#3a7aa8'); strokeWeight(22);
      beginShape();
      for (let i = 0; i <= 12; i++) vertex(-20 + i * 140, H * 0.72 + Math.sin(i * 0.9) * 14);
      endShape();
      stroke('rgba(232,220,192,0.6)'); strokeWeight(2);
      for (let i = 0; i <= 12; i++) line(-20 + i * 140, H * 0.71 + Math.sin(i * 0.9) * 14, -20 + i * 140, H * 0.73 + Math.sin(i * 0.9) * 14);
      // 柏树
      push(); translate(-drift * 0.5, 0);
      for (const cx of this.cypress) this.cypressTree(cx, H * 0.66, 1.0);
      for (const p of this.plants) this.flower(p.x, p.y, p.s);
      pop();
      // 亭子
      this.pavilion(W * 0.72 - drift * 0.4, H * 0.55, 0.9);
      // 廷臣与鱼
      push(); translate(-drift * 0.5, 0);
      for (const c of [[W * 0.22, H * 0.7], [W * 0.3, H * 0.72], [W * 0.78, H * 0.71]]) this.courtier(c[0], c[1], 0.9);
      noFill(); stroke('#e8dcc0'); strokeWeight(3);
      for (let k = 0; k < 4; k++) { const fx = 240 + k * 300, fy = H * 0.72 + Math.sin(k + u) * 6; arc(fx, fy, 22, 12, 0, Math.PI * 1.6); }
      pop();
      // 边框
      this.border();
      // 拱门
      noFill(); stroke('#c9a227'); strokeWeight(10);
      arc(st.x + 10, st.y - 150, 460, 520, Math.PI, Math.PI * 2);
      stroke('#1b3a6b'); strokeWeight(3);
      arc(st.x + 10, st.y - 150, 436, 496, Math.PI, Math.PI * 2);
      // 地面影子
      noStroke(); fill('rgba(30,50,30,0.22)'); ellipse(st.x - 6, st.y + 8, 360, 22);
      dust(st, u, '#c9b884', 3);
      // 鹈鹕：金线与宝石色
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5.1, crank: u * 3.05, bob: Math.sin(t * 8) * 1.2, scarf: u * 5 });
      T.inkRig(rig, {
        colors: Object.assign({}, T.RIG_WHITE, {
          body: '#f0e6cc', wing: '#1b3a6b', tail: '#a8412a', beak: '#c9a227', pouch: '#b08a1e',
          scarf: '#a8412a', scarf2: '#8f2f1a', tire: '#2a2218', rim: '#c9a227', spokes: '#c9a227',
          frame: '#2f7a6a', fork: '#2f7a6a', bar: '#2f7a6a', saddle: '#7a3a22', head: '#2f7a6a',
          leg: '#c9a227', legFar: '#a8861e', foot: '#c9a227', crank: '#2a2218', crankring: '#c9a227',
          pedal: '#2a2218', hub: '#c9a227', eye: '#f0e6cc', pupil: '#241a12',
        }),
        ink: '#241a12', brush: 'HB', w: 0.55, tireW: 0.6, spokeW: 0.22,
      });
      // 身上的花纹
      noFill(); stroke('rgba(27,58,107,0.55)'); strokeWeight(1.6);
      const body = rig.parts.find((p) => p.role === 'body');
      const rr = T.rng(31);
      for (let k = 0; k < 16; k++) {
        const p = T.samplePoly(body.pts, 1, rr)[0];
        if (!p) continue;
        circle(p[0], p[1], 8); line(p[0] - 4, p[1], p[0] + 4, p[1]);
      }
      // 眼睛
      noStroke(); fill('#f0e6cc'); circle(rig.eye[0], rig.eye[1], 8); fill('#241a12'); circle(rig.eye[0] + 1, rig.eye[1], 3.6);
    },
    cypressTree(x, y, s) {
      push(); translate(x, y); scale(s);
      noStroke(); fill('#1f3a28');
      ellipse(0, -58, 46, 128);
      fill('#2f5a3a'); ellipse(-4, -64, 26, 104);
      fill('#3f6a44'); ellipse(-8, -74, 10, 70);
      fill('#241a12'); rect(-4, -6, 8, 16);
      pop();
    },
    flower(x, y, s) {
      push(); translate(x, y); scale(s);
      noFill(); stroke('#2f6a3a'); strokeWeight(2);
      line(0, 0, 0, -40);
      for (let k = 0; k < 3; k++) { line(0, -14 - k * 10, -10 - k * 2, -22 - k * 10); line(0, -14 - k * 10, 10 + k * 2, -22 - k * 10); }
      noStroke();
      for (let k = 0; k < 6; k++) {
        push(); rotate(k * Math.PI / 3);
        fill(k % 2 ? '#c9563a' : '#e8b84a'); ellipse(0, -8, 7, 12);
        pop();
      }
      pop();
    },
    pavilion(x, y, s) {
      push(); translate(x, y); scale(s);
      noStroke(); fill('#e8dcc0'); rect(-40, -30, 80, 40);
      fill('#2f7a6a'); triangle(-52, -30, 52, -30, 0, -62);
      fill('#c9a227'); rect(-44, -34, 88, 6);
      for (const k of [-30, 0, 30]) rect(k, 10, 6, 40);
      pop();
    },
    border() {
      noFill(); stroke('#c9a227'); strokeWeight(26);
      rect(13, 13, W - 26, H - 26);
      stroke('#1b3a6b'); strokeWeight(4);
      rect(30, 30, W - 60, H - 60);
      stroke('#3a2a16'); strokeWeight(1.2);
      rect(38, 38, W - 76, H - 76);
      // 角饰与边花
      noStroke(); fill('#1b3a6b');
      for (const c of [[46, 46], [W - 46, 46], [46, H - 46], [W - 46, H - 46]]) circle(c[0], c[1], 30);
      fill('#a8412a');
      for (let k = 0; k < 9; k++) { circle(120 + k * 180, 26, 9); circle(120 + k * 180, H - 26, 9); }
    },
    courtier(x, y, s) {
      push(); translate(x, y); scale(s);
      noStroke(); fill('#1b3a6b'); ellipse(0, -18, 26, 44);
      fill('#c9a227'); ellipse(0, 4, 30, 18);
      fill('#efe0bd'); circle(0, -44, 18);
      fill('#1b3a6b'); arc(0, -48, 20, 18, Math.PI, Math.PI * 2);
      fill('#a8412a'); rect(-3, -38, 6, 8);
      pop();
    },
  });

  // =====================================================================
  // 10 浮世绘
  // =====================================================================
  T.reg({
    id: 'ukiyoe', zh: '浮世绘', name: 'UKIYO-E · HOKUSAI, THE GREAT WAVE · c. 1831',
    paper: '#efe4c8', ink: '#1c2530', inkSoft: 'rgba(28,37,48,0.62)',
    frame: true, frameColor: '#d8c9a4', frameInk: '#1c2530',
    stage: { x: W * 0.46, y: H * 0.8, scale: 1.0 },
    init() {
      const rnd = T.rng(0x1831), s = this;
      s.seigaiha = [];
      for (let i = 0; i < 90; i++) s.seigaiha.push([rnd() * W, H * 0.55 + rnd() * H * 0.45, 18 + rnd() * 26]);
      s.foam = [];
      for (let i = 0; i < 26; i++) s.foam.push([rnd() * 420, 180 + rnd() * 260, 3 + rnd() * 7]);
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 10;
      // 空：ぼかし
      noStroke();
      for (let k = 0; k < 22; k++) { fill(T.mix('#8a9aa8', '#e8e0cc', k / 21)); rect(0, k * 18, W, 20); }
      // 富士
      fill('#6a7a86'); triangle(W * 0.72, H * 0.5, W * 0.86, H * 0.58, W * 0.58, H * 0.58);
      fill('#f2ece0'); triangle(W * 0.72, H * 0.5, W * 0.695, H * 0.53, W * 0.745, H * 0.53);
      // 红日
      noStroke(); fill('#c9563a'); circle(W * 0.2, H * 0.24, 120);
      // 海浪
      push(); translate(-drift * 0.5, 0);
      noStroke(); fill('#1c3a5e');
      beginShape();
      vertex(-40, H); vertex(-40, 420);
      vertex(80, 300); vertex(160, 380); vertex(230, 300); vertex(330, 360); vertex(420, 290);
      vertex(520, 400); vertex(620, 360); vertex(700, 470); vertex(760, 560);
      vertex(900, 640); vertex(1100, 700); vertex(1400, 740); vertex(1700, 780); vertex(1700, H);
      endShape(CLOSE);
      // 浪头泡沫爪
      fill('#f2ece0');
      for (let k = 0; k < 7; k++) {
        const bx = 90 + k * 58, by = 300 + Math.sin(k) * 20;
        beginShape();
        vertex(bx, by); vertex(bx + 16, by - 26); vertex(bx + 34, by - 6); vertex(bx + 46, by - 30);
        vertex(bx + 54, by + 4); vertex(bx + 40, by + 12); vertex(bx + 18, by + 10);
        endShape(CLOSE);
      }
      for (const f of s.foam) circle(f[0], f[1], f[2]);
      // 青海波
      noFill(); stroke('rgba(242,236,224,0.35)'); strokeWeight(2);
      for (const q of s.seigaiha) { arc(q[0], q[1], q[2] * 2, q[2] * 2, Math.PI, Math.PI * 2); }
      pop();
      // 水面
      noStroke(); fill('#2f5f7a'); rect(0, H * 0.82, W, H * 0.18);
      // 地面影
      fill('rgba(20,35,48,0.25)'); ellipse(st.x - 4, st.y + 6, 330, 18);
      dust(st, u, '#e8e0cc', 3);
      // 鹈鹕：平面色 + 主版线
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5.4, crank: u * 3.2, bob: Math.sin(t * 8) * 1.3, scarf: u * 5.2 });
      T.inkRig(rig, {
        colors: Object.assign({}, T.RIG_WHITE, {
          body: '#f6f0e0', wing: '#2f5f7a', tail: '#2f5f7a', beak: '#d8a13c', pouch: '#c08a2c',
          scarf: '#c9563a', scarf2: '#a8412a', tire: '#1c2530', rim: '#2f5f7a', spokes: '#2f5f7a',
          frame: '#1c2530', fork: '#1c2530', bar: '#1c2530', saddle: '#1c2530', head: '#1c2530',
          leg: '#d8a13c', legFar: '#b0822c', foot: '#d8a13c', crank: '#1c2530', crankring: '#1c2530',
          pedal: '#1c2530', hub: '#1c2530', eye: '#f6f0e0', pupil: '#1c2530',
        }),
        ink: '#1c2530', brush: 'rotring', w: 0.55, tireW: 0.7, spokeW: 0.26,
      });
      // 翅膀上的青海波
      noFill(); stroke('rgba(242,236,224,0.5)'); strokeWeight(1.6);
      const wing = rig.parts.find((p) => p.role === 'wing');
      const bb = T.bbox(wing.pts);
      for (let x = bb.x0; x < bb.x1; x += 22) for (let y = bb.y0; y < bb.y1; y += 12) arc(x, y, 20, 20, Math.PI, Math.PI * 2);
      // 题签
      noStroke(); fill('#efe4c8'); rect(W - 190, 92, 74, 210);
      stroke('#1c2530'); strokeWeight(2.5); noFill(); rect(W - 190, 92, 74, 210);
      T.type.vertical('白鹈鹕', W - 153, 130, { size: 30, color: '#1c2530', gap: 44 });
      T.type.vertical('東海道', W - 153, 230, { size: 18, color: '#1c2530', gap: 24 });
      // 落款
      noStroke(); fill('#c9563a'); rect(W - 176, 286, 30, 30);
      T.type.text('北', W - 161, 308, { size: 18, font: T.fonts.cjkSerif, color: '#f6f0e0', align: 'center' });
      // 广重式标题带
      fill('#1c2530'); rect(70, 96, 34, 190);
      T.type.vertical('冨嶽', 87, 118, { size: 24, color: '#efe4c8', gap: 30 });
    },
  });

  // =====================================================================
  // 11 印象派
  // =====================================================================
  T.reg({
    id: 'impressionism', zh: '印象派', name: 'IMPRESSIONISM · GIVERNY · c. 1874',
    paper: '#cfd8cc', ink: '#2c3a3a', inkSoft: 'rgba(44,58,58,0.6)',
    frame: true, frameColor: '#b9c4b4', frameInk: '#3a4a44',
    stage: { x: W * 0.45, y: H * 0.8, scale: 1.0 },
    init() {
      const rnd = T.rng(0x1874), s = this;
      s.dabs = [];
      // 树冠、草地、水面、睡莲
      for (let i = 0; i < 900; i++) {
        const y = rnd() * H;
        let c;
        if (y < H * 0.34) c = ['#a8c4d8', '#cfe0e8', '#e8d8b0', '#b8c8d8'][(rnd() * 4) | 0];
        else if (y < H * 0.62) c = ['#3a6a4a', '#5a8a52', '#2f5a3a', '#8aa86a'][(rnd() * 4) | 0];
        else if (y < H * 0.78) c = ['#6a9a8a', '#8ab8a0', '#4a7a6a', '#a8c8b0'][(rnd() * 4) | 0];
        else c = ['#8aa86a', '#b8c87a', '#5a8a52', '#d8d8a0'][(rnd() * 4) | 0];
        s.dabs.push({ x: rnd() * W, y, c, a: 0.62 + rnd() * 0.34, w: 18 + rnd() * 30, h: 7 + rnd() * 10, r: (rnd() - 0.5) * 0.7 });
      }
      s.lilies = [];
      for (let i = 0; i < 12; i++) s.lilies.push({ x: rnd() * W, y: H * (0.82 + rnd() * 0.14), s: 0.6 + rnd() * 0.6 });
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 14;
      noStroke(); fill('#cfe0e8'); rect(0, 0, W, H);
      // 背景短笔触
      for (const d of this.dabs) {
        fill(T.rgba(d.c, d.a)); push(); translate(d.x - drift * 0.3, d.y); rotate(d.r); ellipse(0, 0, d.w, d.h); pop();
      }
      // 桥
      noStroke(); fill('rgba(90,110,70,0.85)'); rect(W * 0.1 - drift * 0.2, H * 0.42, 380, 16);
      for (let k = 0; k < 6; k++) { fill('rgba(70,90,60,0.8)'); rect(W * 0.12 + k * 58 - drift * 0.2, H * 0.44, 10, 60); }
      // 水面反光
      for (let k = 0; k < 22; k++) {
        fill(T.rgba(k % 2 ? '#e8d8a0' : '#a8c8c0', 0.35));
        rect(0, H * 0.78 + k * 5, W, 2);
      }
      // 睡莲
      for (const l of s.lilies) {
        push(); translate(l.x - drift * 0.4, l.y); scale(l.s);
        noStroke(); fill('rgba(90,130,80,0.9)'); ellipse(0, 0, 46, 18);
        fill('rgba(230,180,190,0.9)'); ellipse(0, -4, 16, 8);
        fill('rgba(250,240,220,0.9)'); ellipse(-6, -6, 6, 5);
        pop();
      }
      // 地面影子：紫罗兰色的反光
      noStroke(); fill('rgba(110,90,140,0.28)'); ellipse(st.x - 4, st.y + 6, 360, 22);
      fill('rgba(240,220,140,0.22)'); ellipse(st.x + 60, st.y + 2, 160, 12);
      dust(st, u, '#c8d8c0', 3);
      // 鹈鹕：色块 + 短笔触
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5, crank: u * 3, bob: Math.sin(t * 8) * 1.2, scarf: u * 5 });
      T.paintRig(rig, Object.assign({}, T.RIG_WHITE, {
        body: '#f0ece0', wing: '#c8d0d8', tail: '#c8d0d8', beak: '#e8a860', pouch: '#d89050',
        scarf: '#c9563a', scarf2: '#b04a30', tire: 'rgba(40,50,58,0.92)', rim: 'rgba(70,85,95,0.85)', spokes: 'rgba(60,75,85,0.7)',
        frame: 'rgba(40,60,72,0.95)', fork: 'rgba(40,60,72,0.95)', bar: 'rgba(40,60,72,0.95)', saddle: 'rgba(60,50,40,0.95)',
        leg: '#e8a860', legFar: '#c88a50', foot: '#e8a860', crank: 'rgba(50,65,75,0.95)', crankring: 'rgba(50,65,75,0.95)',
        pedal: 'rgba(35,45,55,0.95)', hub: 'rgba(35,45,55,0.95)', eye: '#f0ece0', pupil: '#2c3a3a',
      }), {});
      // 叠加短笔触
      const rnd = T.rng(77);
      const cols = { body: ['#f6f2e6', '#e8e0cc', '#d8d8d0', '#c8ccd8'], wing: ['#b8c8d8', '#9ab0c8', '#d8e0e8'], beak: ['#f0b870', '#e8a860', '#d89050'], pouch: ['#e8a060', '#c88040'] };
      for (const role of ['body', 'wing', 'beak', 'pouch']) {
        const part = rig.parts.find((p) => p.role === role);
        if (!part) continue;
        const pts = T.samplePoly(part.pts, role === 'body' ? 160 : 70, rnd);
        for (const q of pts) {
          fill(cols[role][(rnd() * cols[role].length) | 0]);
          push(); translate(q[0], q[1]); rotate((rnd() - 0.5) * 0.9); ellipse(0, 0, 10 + rnd() * 14, 4 + rnd() * 5); pop();
        }
      }
      // 轮子用弧线
      noFill(); stroke('rgba(70,85,95,0.55)'); strokeWeight(5);
      circle(rig.rear[0], rig.rear[1], rig.wheelR * 2 - 10);
      circle(rig.front[0], rig.front[1], rig.wheelR * 2 - 10);
      // 眼
      noStroke(); fill('#f6f2e6'); circle(rig.eye[0], rig.eye[1], 9); fill('#2c3a3a'); circle(rig.eye[0] + 1, rig.eye[1], 4);
    },
  });

  // =====================================================================
  // 12 点彩派
  // =====================================================================
  T.reg({
    id: 'pointillism', zh: '点彩派', name: 'POINTILLISM · LA GRANDE JATTE · c. 1886',
    paper: '#e8e2cc', ink: '#3a3a2a', inkSoft: 'rgba(58,58,42,0.6)',
    frame: true, frameColor: '#cfc7ad', frameInk: '#3a3a2a',
    stage: { x: W * 0.43, y: H * 0.8, scale: 1.0 },
    init() {
      const rnd = T.rng(0x1886), s = this;
      s.dots = [];
      for (let i = 0; i < 13000; i++) {
        const x = rnd() * W, y = rnd() * H;
        let c;
        if (y < H * 0.42) c = ['#c8d8e8', '#a8c0d8', '#e0d8b8', '#98b8d0'][(rnd() * 4) | 0];
        else if (y < H * 0.52) c = ['#3a5a4a', '#5a7a4a', '#2a4a3a'][(rnd() * 3) | 0];
        else if (y < H * 0.68) c = ['#4a7a5a', '#6a9a5a', '#8ab86a', '#3a6a4a'][(rnd() * 4) | 0];
        else if (y < H * 0.84) c = ['#5a8a8a', '#7aa8a0', '#4a7a7a', '#a8c8b0'][(rnd() * 4) | 0];
        else c = ['#7aa05a', '#a8c070', '#5a8a4a', '#c8c880'][(rnd() * 4) | 0];
        s.dots.push({ x, y, c, r: 2.6 + rnd() * 2.6 });
      }
      s.figures = [{ x: W * 0.16, y: H * 0.62, s: 1.0 }, { x: W * 0.8, y: H * 0.6, s: 0.9 }];
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 10;
      noStroke(); fill('#d8d2bc'); rect(0, 0, W, H);
      for (const d of this.dots) { fill(T.shade(d.c, -0.12)); circle(d.x - drift * 0.25, d.y, d.r * 2); }
      // 暗角，让主体跳出来
      for (let k = 0; k < 5; k++) { fill('rgba(70,70,50,0.05)'); rect(0, 0, W, 20 + k * 10); rect(0, H - 20 - k * 10, W, 20 + k * 10); }
      // 树
      for (let k = 0; k < 5; k++) {
        const x = 120 + k * 330 - drift * 0.2, y = H * 0.44;
        fill('#2f4a3a'); rect(x - 8, y, 16, H * 0.26);
        for (let i = 0; i < 90; i++) {
          fill(['#3a6a4a', '#5a8a5a', '#2a5a3a', '#8ab86a'][(i % 4)]);
          circle(x + Math.cos(i * 2.3) * (30 + (i % 17) * 2), y - 40 + Math.sin(i * 1.7) * (30 + (i % 13) * 2), 6);
        }
      }
      // 人
      for (const f of this.figures) {
        push(); translate(f.x - drift * 0.25, f.y); scale(f.s);
        fill('#2a2a3a'); ellipse(0, 0, 16, 40); circle(0, -28, 14);
        fill('#c9563a'); ellipse(0, -6, 22, 30);
        pop();
      }
      // 帆船
      noStroke(); fill('#f0ece0'); triangle(W * 0.62, H * 0.5, W * 0.62, H * 0.58, W * 0.68, H * 0.56);
      fill('#8a5a3a'); rect(W * 0.605, H * 0.58, 60, 5);
      // 影子
      fill('rgba(80,90,70,0.18)'); ellipse(st.x - 4, st.y + 8, 340, 20);
      // 鹈鹕：点
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5, crank: u * 3, bob: Math.sin(t * 8) * 1.2, scarf: u * 5 });
      const rnd = T.rng(1234);
      const pal = {
        body: ['#f4efe0', '#e8e0cc', '#d8d8c8', '#c8c8c0'],
        wing: ['#b8c8d8', '#9ab0c8', '#7a90a8'],
        beak: ['#e8a860', '#d89050', '#f0c080'],
        pouch: ['#e09050', '#c8783a'],
        scarf: ['#c9563a', '#a8412a'],
        tire: ['#3a3a3a', '#2a2a2a'],
        frame: ['#4a5a5a', '#3a4a4a'],
        leg: ['#e0a060', '#c88040'], legFar: ['#b07030'],
        eye: ['#f4efe0'], pupil: ['#2a2a2a'],
      };
      for (const part of rig.parts) {
        if (part.lines) continue;
        const cols = pal[part.role];
        if (!cols) continue;
        if (part.w) {
          // 轮胎：沿圆点一圈
          const n = 70;
          for (let k = 0; k < n; k++) {
            const a = (k / n) * Math.PI * 2;
            const hub = part === rig.parts[0] || part === rig.parts[2] ? rig.rear : rig.front;
            const cx = (part.pts.reduce((s2, p) => s2 + p[0], 0) / part.pts.length);
            const cy = (part.pts.reduce((s2, p) => s2 + p[1], 0) / part.pts.length);
            fill(cols[(k % cols.length)]);
            circle(cx + Math.cos(a) * (rig.wheelR), cy + Math.sin(a) * (rig.wheelR), part.w * 0.5);
          }
          continue;
        }
        const n = part.role === 'body' ? 430 : 110;
        for (const q of T.samplePoly(part.pts, n, rnd)) {
          fill(cols[(rnd() * cols.length) | 0]);
          circle(q[0], q[1], 4 + rnd() * 3);
        }
      }
      // 轮廓点：沿每条边打深色点
      for (const part of rig.parts) {
        if (part.lines) continue;
        if (!part.pts) continue;
        for (let k = 0; k < part.pts.length; k += 2) {
          fill('rgba(40,40,40,0.75)');
          circle(part.pts[k][0], part.pts[k][1], 3.4);
        }
      }
      // 轮圈
      noFill(); stroke('rgba(40,40,40,0.55)'); strokeWeight(2.4);
      circle(rig.rear[0], rig.rear[1], rig.wheelR * 2 - 10);
      circle(rig.front[0], rig.front[1], rig.wheelR * 2 - 10);
      for (const p of rig.parts) if (p.lines) for (const l of p.lines) T.poly(l, false);
      noStroke(); fill('#f4efe0'); circle(rig.eye[0], rig.eye[1], 8); fill('#2a2a2a'); circle(rig.eye[0] + 1, rig.eye[1], 3.6);
    },
  });

  // =====================================================================
  // 13 星月夜
  // =====================================================================
  T.reg({
    id: 'starry', zh: '星月夜', name: 'POST-IMPRESSIONISM · THE STARRY NIGHT · 1889',
    paper: '#1b2c4a', ink: '#e8e0c0', inkSoft: 'rgba(232,224,192,0.65)',
    frame: true, frameColor: '#2a3f63', frameInk: '#0f1a2c',
    stage: { x: W * 0.44, y: H * 0.8, scale: 1.0 },
    init() {
      const rnd = T.rng(0x1889), s = this;
      s.swirls = [];
      for (let i = 0; i < 260; i++) {
        const cx = rnd() * W, cy = rnd() * H * 0.62, r = 20 + rnd() * 180;
        s.swirls.push({ cx, cy, r, a0: rnd() * 6.28, len: 0.8 + rnd() * 1.6, c: ['#2f4f7a', '#3a6a9a', '#87a8c8', '#e8c84a', '#c8d8e8'][(rnd() * 5) | 0], w: 2 + rnd() * 4 });
      }
      s.stars = [];
      for (let i = 0; i < 9; i++) s.stars.push({ x: 100 + rnd() * (W - 200), y: 90 + rnd() * H * 0.35, r: 18 + rnd() * 22 });
      s.houses = [];
      for (let i = 0; i < 12; i++) s.houses.push({ x: i * 140 + rnd() * 30, y: H * (0.74 + rnd() * 0.06), w: 70 + rnd() * 40, h: 50 + rnd() * 40 });
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 8;
      noStroke(); fill('#1b2c4a'); rect(0, 0, W, H);
      // 漩涡笔触
      for (const q of s.swirls) {
        noFill(); stroke(q.c); strokeWeight(q.w);
        beginShape();
        for (let k = 0; k <= 14; k++) {
          const a = q.a0 + (k / 14) * q.len + u * 0.05;
          vertex(q.cx - drift * 0.2 + Math.cos(a) * q.r, q.cy + Math.sin(a) * q.r * 0.7);
        }
        endShape();
      }
      // 星星
      for (const st2 of s.stars) {
        noStroke(); fill('rgba(232,200,74,0.25)'); circle(st2.x - drift * 0.2, st2.y, st2.r * 4);
        fill('#e8c84a'); circle(st2.x - drift * 0.2, st2.y, st2.r);
        fill('#f6ecc0'); circle(st2.x - drift * 0.2, st2.y, st2.r * 0.5);
      }
      // 月亮
      noStroke(); fill('rgba(232,200,74,0.35)'); circle(W - 210, 130, 150);
      fill('#e8c84a'); circle(W - 210, 130, 84);
      fill('#1b2c4a'); circle(W - 232, 116, 74);
      // 村庄
      for (const h of s.houses) {
        fill('#2a3a4a'); rect(h.x, h.y, h.w, h.h);
        fill('#1b2c4a'); triangle(h.x - 6, h.y, h.x + h.w + 6, h.y, h.x + h.w / 2, h.y - 26);
        fill('rgba(232,200,74,0.85)'); rect(h.x + 12, h.y + 16, 12, 12); rect(h.x + h.w - 26, h.y + 22, 10, 10);
      }
      // 柏树
      noStroke(); fill('#1a2a22');
      beginShape();
      vertex(120, H); vertex(150, H * 0.5); vertex(170, H * 0.18); vertex(196, H * 0.4); vertex(220, H * 0.62); vertex(240, H);
      endShape(CLOSE);
      // 地面
      noFill(); stroke('rgba(60,90,80,0.6)'); strokeWeight(3);
      beginShape(); for (let x = 0; x <= W; x += 40) vertex(x, H * 0.82 + Math.sin(x * 0.01) * 8); endShape();
      // 鹈鹕：厚笔触
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5, crank: u * 3, bob: Math.sin(t * 8) * 1.2, scarf: u * 5 });
      T.paintRig(rig, Object.assign({}, T.RIG_WHITE, {
        body: '#e8e0c0', wing: '#3a6a9a', tail: '#2f4f7a', beak: '#e8c84a', pouch: '#c8a83a',
        scarf: '#a8412a', scarf2: '#8f2f1a', tire: '#e8e0c0', rim: '#c8d8e8', spokes: '#c8d8e8',
        frame: '#87a8c8', fork: '#87a8c8', bar: '#87a8c8', saddle: '#2a3a4a', head: '#87a8c8',
        leg: '#e8c84a', legFar: '#c8a83a', foot: '#e8c84a', crank: '#c8d8e8', crankring: '#e8c84a',
        pedal: '#2a3a4a', hub: '#e8c84a', eye: '#e8e0c0', pupil: '#1b2c4a',
      }), {});
      // 笔触
      const rnd = T.rng(1889);
      for (const role of ['body', 'wing']) {
        const part = rig.parts.find((p) => p.role === role);
        const cols = role === 'body' ? ['#f0e8c8', '#d8d0b0', '#c8c8b8', '#a8b8c8'] : ['#2f4f7a', '#3a6a9a', '#87a8c8'];
        for (const q of T.samplePoly(part.pts, role === 'body' ? 140 : 60, rnd)) {
          stroke(cols[(rnd() * cols.length) | 0]); strokeWeight(2 + rnd() * 3);
          const a = rnd() * Math.PI;
          line(q[0] - Math.cos(a) * 8, q[1] - Math.sin(a) * 8, q[0] + Math.cos(a) * 8, q[1] + Math.sin(a) * 8);
        }
      }
      // 车轮：环状笔触
      noFill();
      for (let k = 0; k < 3; k++) {
        stroke('rgba(232,224,192,' + (0.5 - k * 0.12) + ')'); strokeWeight(4 - k);
        circle(rig.rear[0], rig.rear[1], rig.wheelR * 2 - 6 + k * 8);
        circle(rig.front[0], rig.front[1], rig.wheelR * 2 - 6 + k * 8);
      }
      noStroke(); fill('#e8e0c0'); circle(rig.eye[0], rig.eye[1], 9); fill('#1b2c4a'); circle(rig.eye[0] + 1, rig.eye[1], 4);
    },
  });

  // =====================================================================
  // 14 呐喊
  // =====================================================================
  T.reg({
    id: 'scream', zh: '呐喊', name: 'EXPRESSIONISM · THE SCREAM · 1893',
    paper: '#d9a05a', ink: '#2a1a18', inkSoft: 'rgba(42,26,24,0.68)',
    frame: true, frameColor: '#c08a4a', frameInk: '#3a2420',
    stage: { x: W * 0.45, y: H * 0.8, scale: 1.02 },
    init() {
      const rnd = T.rng(0x1893), s = this;
      s.bands = [];
      for (let i = 0; i < 18; i++) s.bands.push({ y: 60 + i * 42, c: ['#d24b2a', '#f0a03a', '#e8c84a', '#c9563a', '#2b4a63'][(rnd() * 5) | 0], a: 0.5 + rnd() * 0.4 });
      s.ripples = [];
      for (let i = 0; i < 5; i++) s.ripples.push({ x: W * 0.62, y: 190, r: 60 + i * 46 });
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 6;
      const wob = (x, y) => [x + Math.sin(y * 0.018 + t * 1.6) * 4, y + Math.sin(x * 0.012 + t * 1.3) * 6];
      noStroke(); fill('#d9a05a'); rect(0, 0, W, H);
      // 天空波纹带
      for (const b of s.bands) {
        noFill(); stroke(b.c); strokeWeight(26); stroke(T.rgba(b.c, b.a));
        beginShape();
        for (let x = -40; x <= W + 40; x += 40) {
          vertex(x, b.y + Math.sin(x * 0.008 + b.y * 0.02 + t * 0.9) * 20 - drift * 0.1);
        }
        endShape();
      }
      // 水面
      noStroke(); fill('#2b4a63');
      beginShape();
      for (let x = -40; x <= W + 40; x += 40) vertex(x, H * 0.62 + Math.sin(x * 0.01 + t) * 12);
      vertex(W + 40, H); vertex(-40, H);
      endShape(CLOSE);
      // 桥与栏杆（弯的）
      stroke('#5a3a2a'); strokeWeight(16); noFill();
      line(-20, H * 0.78, W * 0.4, H * 0.66);
      line(W * 0.4, H * 0.66, W + 20, H * 0.58);
      stroke('#3a2420'); strokeWeight(6);
      for (let k = 0; k < 8; k++) line(W * 0.44 + k * 70, H * 0.62 - k * 4, W * 0.44 + k * 70, H * 0.72 - k * 4);
      // 远处两个人
      noStroke(); fill('#2a1a18');
      ellipse(W * 0.66, H * 0.56, 18, 40); circle(W * 0.66, H * 0.53, 14);
      ellipse(W * 0.71, H * 0.57, 16, 36); circle(W * 0.71, H * 0.545, 12);
      // 声波
      noFill(); stroke('rgba(240,200,120,0.5)'); strokeWeight(3);
      for (const r of s.ripples) circle(st.x + 90, st.y - 260, r * 2 + Math.sin(t * 3) * 6);
      // 鹈鹕：扭曲 + 张嘴
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5, crank: u * 3, bob: Math.sin(t * 9) * 2, scarf: u * 6, beak: 1 });
      const wrig = { parts: rig.parts.map((p) => ({ role: p.role, pts: p.pts ? T.warp(p.pts, wob) : null, lines: p.lines ? p.lines.map((l) => T.warp(l, wob)) : null, w: p.w, closed: p.closed })), wheelR: rig.wheelR, ground: rig.ground, cx: rig.cx, cy: rig.cy, rear: wob(rig.rear[0], rig.rear[1]), front: wob(rig.front[0], rig.front[1]), eye: wob(rig.eye[0], rig.eye[1]), head: wob(rig.head[0], rig.head[1]), box: rig.box };
      T.inkRig(wrig, {
        colors: Object.assign({}, T.RIG_WHITE, {
          body: '#e8d8b0', wing: '#6a7a6a', tail: '#8a4a3a', beak: '#e8c84a', pouch: '#d24b2a',
          scarf: '#c9563a', scarf2: '#a8412a', tire: '#2a2a2a', rim: '#8a6a4a', spokes: '#5a4a3a',
          frame: '#3a5a5a', fork: '#3a5a5a', bar: '#3a5a5a', saddle: '#3a2420', head: '#3a5a5a',
          leg: '#e8a860', legFar: '#c88040', foot: '#e8a860', crank: '#3a3a3a', crankring: '#5a4a3a',
          pedal: '#2a1a18', hub: '#5a4a3a', eye: '#e8d8b0', pupil: '#2a1a18',
        }),
        ink: '#2a1a18', brush: 'charcoal', w: 0.7, tireW: 0.9, spokeW: 0.3,
      });
      noStroke(); fill('#e8d8b0'); circle(rig.eye[0], rig.eye[1], 10); fill('#2a1a18'); circle(rig.eye[0] + 2, rig.eye[1], 5);
    },
  });

})();

/* 画风 15–20：立体主义、包豪斯、示波器、8-bit、蒸汽波、代码编辑器 */
(function () {
  const T = window.T, W = T.W, H = T.H;

  // 通用：把骨架按网格像素化
  function pixelRig(rig, palette, cell, ink) {
    const byRole = {};
    for (const p of rig.parts) byRole[p.role] = p;
    const order = ['eye', 'pupil', 'beak', 'pouch', 'scarf', 'scarf2', 'wing', 'body', 'tail', 'leg', 'legFar', 'foot', 'saddle', 'frame', 'fork', 'bar', 'head', 'crank', 'pedal', 'hub', 'crankring'];
    const box = rig.box;
    const cells = [];
    for (let y = Math.floor(box.y0 / cell) * cell; y < box.y1; y += cell) {
      for (let x = Math.floor(box.x0 / cell) * cell; x < box.x1; x += cell) {
        const cx = x + cell / 2, cy = y + cell / 2;
        let role = null;
        for (const r of order) {
          const part = byRole[r];
          if (part && part.pts && T.pointInPoly(cx, cy, part.pts)) { role = r; break; }
        }
        if (!role) {
          const d1 = Math.hypot(cx - rig.rear[0], cy - rig.rear[1]);
          const d2 = Math.hypot(cx - rig.front[0], cy - rig.front[1]);
          if (Math.abs(d1 - rig.wheelR) < cell * 0.9 || Math.abs(d2 - rig.wheelR) < cell * 0.9) role = 'tire';
        }
        if (!role) continue;
        cells.push([x, y, role]);
      }
    }
    // 外描边
    if (ink) {
      const has = new Set(cells.map((c) => c[0] + ',' + c[1]));
      for (const [x, y] of cells) {
        for (const d of [[-cell, 0], [cell, 0], [0, -cell], [0, cell]]) {
          if (!has.has((x + d[0]) + ',' + (y + d[1]))) { fill(ink); rect(x + d[0], y + d[1], cell, cell); }
        }
      }
    }
    for (const [x, y, role] of cells) {
      const pal = palette[role] || palette.body;
      fill(pal[x / cell % pal.length | 0]);
      rect(x, y, cell, cell);
    }
  }

  // =====================================================================
  // 15 立体主义
  // =====================================================================
  T.reg({
    id: 'cubism', zh: '立体主义', name: 'CUBISM · PICASSO & BRAQUE · c. 1912',
    paper: '#c9b48a', ink: '#241c16', inkSoft: 'rgba(36,28,22,0.62)',
    frame: true, frameColor: '#a89268', frameInk: '#2a2018',
    stage: { x: W * 0.44, y: H * 0.8, scale: 1.0 },
    init() {
      const rnd = T.rng(0x1912), s = this;
      s.planes = [];
      for (let i = 0; i < 16; i++) {
        const x = rnd() * W, y = rnd() * H, w = 160 + rnd() * 380, h = 120 + rnd() * 280, a = (rnd() - 0.5) * 0.7;
        s.planes.push({ x, y, w, h, a, c: ['#8a7a5a', '#a89470', '#6a5a44', '#c0a878', '#7a6a50', '#b8a078'][(rnd() * 6) | 0], a2: 0.5 + rnd() * 0.4 });
      }
      s.wood = [];
      for (let i = 0; i < 60; i++) s.wood.push([rnd() * W, H * 0.6 + rnd() * H * 0.4, 20 + rnd() * 120]);
      s.speck = [];
      for (let i = 0; i < 300; i++) s.speck.push([rnd() * W, rnd() * H]);
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t);
      noStroke(); fill('#c9b48a'); rect(0, 0, W, H);
      // 平面切分
      for (const p of s.planes) {
        push(); translate(p.x, p.y); rotate(p.a);
        fill(T.rgba(p.c, p.a2)); rect(-p.w / 2, -p.h / 2, p.w, p.h);
        noFill(); stroke('rgba(36,28,22,0.25)'); strokeWeight(2); rect(-p.w / 2, -p.h / 2, p.w, p.h);
        pop();
      }
      // 报纸碎片
      push(); translate(W * 0.12, H * 0.2); rotate(-0.06);
      noStroke(); fill('#e0d6bc'); rect(0, 0, 230, 130);
      stroke('rgba(36,28,22,0.4)'); strokeWeight(1);
      for (let k = 0; k < 6; k++) line(12, 22 + k * 16, 218, 22 + k * 16);
      noStroke(); fill('#241c16');
      T.type.text('LE JOU', 16, 74, { size: 30, font: T.fonts.serif, color: '#241c16', letterSpacing: 2 });
      pop();
      // 木纹
      noFill(); stroke('rgba(90,70,50,0.35)'); strokeWeight(2);
      for (const w of s.wood) {
        beginShape();
        for (let k = 0; k <= 8; k++) vertex(w[0] + k * 12, w[1] + Math.sin(k * 0.9 + w[0]) * 6);
        endShape();
      }
      // 烟斗
      noStroke(); fill('#4a3a2a');
      ellipse(W * 0.82, H * 0.24, 80, 26); rect(W * 0.8, H * 0.22, 110, 8);
      // 鹈鹕：拆开重拼
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5, crank: u * 3, bob: Math.sin(t * 8) * 1.2, scarf: u * 5 });
      const pieces = rig.parts.map((p, i) => {
        const dx = ((i % 5) - 2) * 5, dy = ((i % 3) - 1) * 4;
        return { role: p.role, pts: p.pts ? p.pts.map((q) => [q[0] + dx, q[1] + dy]) : null, lines: p.lines ? p.lines.map((l) => l.map((q) => [q[0] + dx, q[1] + dy])) : null, w: p.w, closed: p.closed };
      });
      const frag = { parts: pieces, wheelR: rig.wheelR, rear: [rig.rear[0] + 6, rig.rear[1]], front: [rig.front[0] - 6, rig.front[1]], eye: rig.eye, head: rig.head, cx: rig.cx, cy: rig.cy, box: rig.box };
      const cols = { body: '#d8c8a8', wing: '#7a8a7a', tail: '#8a5a3a', beak: '#c8a040', pouch: '#b08030', scarf: '#a8412a', scarf2: '#8f2f1a', tire: '#2a2218', rim: '#8a7a5a', spokes: '#4a3a2a', frame: '#5a6a5a', fork: '#5a6a5a', bar: '#5a6a5a', saddle: '#3a2a1a', head: '#5a6a5a', leg: '#c8a040', legFar: '#a08030', foot: '#c8a040', crank: '#3a2a1a', crankring: '#8a7a5a', pedal: '#2a2218', hub: '#8a7a5a', eye: '#d8c8a8', pupil: '#241c16' };
      T.paintRig(frag, cols, {});
      // 粗描边 + 偏移的重影
      for (const off of [[0, 0], [7, -4]]) {
        noFill(); stroke(off[0] ? 'rgba(36,28,22,0.35)' : '#241c16'); strokeWeight(off[0] ? 2 : 3);
        for (const p of pieces) {
          if (p.lines) { for (const l of p.lines) T.poly(l.map((q) => [q[0] + off[0], q[1] + off[1]]), false); }
          else if (!p.w) T.poly(p.pts.map((q) => [q[0] + off[0], q[1] + off[1]]), true);
          else { strokeWeight(Math.max(2, p.w * 0.8)); T.poly(p.pts.map((q) => [q[0] + off[0], q[1] + off[1]]), false); strokeWeight(3); }
        }
      }
      // 眼睛错位
      noStroke(); fill('#241c16'); circle(rig.eye[0], rig.eye[1], 11);
      fill('#d8c8a8'); circle(rig.eye[0] + 3, rig.eye[1] - 2, 5);
      // 字母
      T.type.text('JOU', W * 0.06, H * 0.78, { size: 76, font: T.fonts.serif, color: 'rgba(36,28,22,0.7)', letterSpacing: 4 });
      T.type.text('12', W * 0.9, H * 0.86, { size: 30, font: T.fonts.mono, color: 'rgba(36,28,22,0.5)', letterSpacing: 4 });
      for (const sp of s.speck) { fill('rgba(36,28,22,0.05)'); rect(sp[0], sp[1], 2, 2); }
    },
  });

  // =====================================================================
  // 16 包豪斯
  // =====================================================================
  T.reg({
    id: 'bauhaus', zh: '包豪斯', name: 'BAUHAUS · DESSAU · 1923',
    paper: '#efe9d8', ink: '#1a1a1a', inkSoft: 'rgba(26,26,26,0.6)',
    frame: true, frameColor: '#dcd4bc', frameInk: '#1a1a1a', frameWidth: 18,
    stage: { x: W * 0.46, y: H * 0.8, scale: 1.0 },
    init() {
      const s = this;
      s.grid = 40;
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t);
      noStroke(); fill('#efe9d8'); rect(0, 0, W, H);
      // 大几何
      fill('#d8402a'); circle(W * 0.2, H * 0.3, 300);
      fill('#e8b02a'); rect(W * 0.62, H * 0.08, 360, 150);
      fill('#2a4a8a'); triangle(W * 0.78, H * 0.72, W * 0.98, H * 0.72, W * 0.88, H * 0.38);
      // 黑色网格与斜线
      stroke('#1a1a1a'); strokeWeight(2); noFill();
      line(0, H * 0.72, W, H * 0.72);
      line(W * 0.52, 0, W * 0.52, H);
      strokeWeight(10); line(0, H * 0.86, W, H * 0.86);
      // 圆与方
      noFill(); stroke('#1a1a1a'); strokeWeight(14); circle(W * 0.2, H * 0.3, 340);
      noStroke(); fill('#1a1a1a'); rect(W * 0.06, H * 0.12, 26, 26);
      // 骑手：几何化
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5, crank: u * 3, bob: Math.sin(t * 8) * 1, scarf: u * 5 });
      // 车轮
      noFill(); stroke('#1a1a1a'); strokeWeight(10);
      circle(rig.rear[0], rig.rear[1], rig.wheelR * 2);
      circle(rig.front[0], rig.front[1], rig.wheelR * 2);
      stroke('#d8402a'); strokeWeight(4);
      circle(rig.rear[0], rig.rear[1], rig.wheelR * 2 - 18);
      circle(rig.front[0], rig.front[1], rig.wheelR * 2 - 18);
      // 车架：直线
      stroke('#1a1a1a'); strokeWeight(9);
      const P = (x, y) => [st.x + x * st.scale, st.y + y * st.scale];
      const BB = P(-8, -70), SE = P(-42, -152), HT = P(76, -150), RE = P(-100, -58), FR = P(104, -58);
      line(BB[0], BB[1], RE[0], RE[1]); line(BB[0], BB[1], SE[0], SE[1]);
      line(SE[0], SE[1], HT[0], HT[1]); line(BB[0], BB[1], HT[0], HT[1]); line(HT[0], HT[1], FR[0], FR[1]);
      line(SE[0], SE[1], RE[0], RE[1]);
      line(HT[0], HT[1], HT[0] + 34, HT[1] - 12);
      // 鹈鹕：圆 + 三角 + 粗线
      noStroke(); fill('#efe9d8'); stroke('#1a1a1a'); strokeWeight(7);
      circle(rig.cx, rig.cy, 150);
      // 颈：粗线
      stroke('#1a1a1a'); strokeWeight(34); noFill();
      beginShape(); vertex(st.x - 2, st.y - 252 * st.scale); vertex(st.x + 18, st.y - 288 * st.scale); vertex(st.x + 44, st.y - 300 * st.scale); endShape();
      // 头
      noStroke(); fill('#efe9d8'); circle(rig.head[0], rig.head[1], 62);
      stroke('#1a1a1a'); strokeWeight(5); noFill(); circle(rig.head[0], rig.head[1], 62);
      // 喙：三角
      noStroke(); fill('#e8b02a');
      triangle(rig.head[0] + 18, rig.head[1] - 12, rig.head[0] + 120, rig.head[1] - 2, rig.head[0] + 18, rig.head[1] + 16);
      fill('#d8402a'); triangle(rig.head[0] + 18, rig.head[1] + 16, rig.head[0] + 96, rig.head[1] + 4, rig.head[0] + 30, rig.head[1] + 40);
      // 尾巴：三角
      fill('#2a4a8a'); triangle(st.x - 96, st.y - 210 * st.scale, st.x - 170, st.y - 240 * st.scale, st.x - 100, st.y - 170 * st.scale);
      // 眼睛
      noStroke(); fill('#1a1a1a'); circle(rig.eye[0], rig.eye[1], 12);
      // 围巾：红条
      fill('#d8402a'); rect(st.x - 40, st.y - 292 * st.scale, 130, 14);
      // 字体
      T.type.text('bauhaus', 64, H - 120, { size: 54, font: T.fonts.sans, color: '#1a1a1a', letterSpacing: -1, weight: '700' });
      T.type.text('FORM · FOLGE · FUNKTION', 66, H - 92, { size: 11, font: T.fonts.mono, color: 'rgba(26,26,26,0.7)', letterSpacing: 3 });
      T.type.vertical('1923', W - 84, 120, { size: 26, color: '#1a1a1a', gap: 30 });
      T.type.text('20', W * 0.88, H * 0.22, { size: 88, font: T.fonts.sans, color: '#2a4a8a', weight: '700', align: 'center' });
    },
  });

  // =====================================================================
  // 17 示波器
  // =====================================================================
  T.reg({
    id: 'oscilloscope', zh: '示波器', name: 'OSCILLOSCOPE · VECTOR TRACE · 1978',
    paper: '#06120a', ink: '#8affb0', inkSoft: 'rgba(138,255,176,0.55)',
    frame: false,
    stage: { x: W * 0.46, y: H * 0.78, scale: 1.0 },
    init() {},
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t);
      noStroke(); fill('#06120a'); rect(0, 0, W, H);
      // 网格
      stroke('rgba(60,140,90,0.25)'); strokeWeight(1);
      for (let x = 0; x <= W; x += 50) line(x, 0, x, H);
      for (let y = 0; y <= H; y += 50) line(0, y, W, y);
      stroke('rgba(90,200,130,0.4)');
      for (let x = 0; x <= W; x += 250) line(x, 0, x, H);
      for (let y = 0; y <= H; y += 250) line(0, y, W, y);
      // 波形
      noFill(); stroke('rgba(90,220,140,0.3)'); strokeWeight(2);
      beginShape(); for (let x = 0; x <= W; x += 8) vertex(x, H * 0.2 + Math.sin(x * 0.02 + t * 3) * 18); endShape();
      beginShape(); for (let x = 0; x <= W; x += 8) vertex(x, H * 0.9 + Math.cos(x * 0.014 + t * 2) * 10); endShape();
      // 李萨如
      noFill(); stroke('rgba(120,255,170,0.45)'); strokeWeight(1.6);
      beginShape();
      for (let k = 0; k <= 220; k++) { const a = (k / 220) * Math.PI * 2; vertex(W * 0.83 + Math.sin(a * 3 + t) * 62, H * 0.2 + Math.sin(a * 2 + t * 0.7) * 48); }
      endShape();
      // 鹈鹕：电子束
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5.2, crank: u * 3.1, bob: Math.sin(t * 8) * 1.2, scarf: u * 5 });
      for (const layer of [[14, 0.06], [7, 0.12], [2.4, 0.95]]) {
        noFill(); stroke('rgba(120,255,170,' + layer[1] + ')'); strokeWeight(layer[0]);
        for (const p of rig.parts) {
          if (p.lines) { strokeWeight(layer[2] == null ? 1 : Math.max(1, p.w * 0.5)); for (const l of p.lines) T.poly(l, false); }
          else { strokeWeight(p.w ? Math.max(1.2, p.w * 0.5) : layer[0] * 0.35); T.poly(p.pts, p.closed !== false); }
        }
      }
      // 亮点沿轮廓跑
      const body = rig.parts.find((p) => p.role === 'body');
      const idx = Math.floor(T.mod(t * 1.2, 1) * body.pts.length);
      noStroke(); fill('#eafff0'); circle(body.pts[idx][0], body.pts[idx][1], 12);
      fill('rgba(180,255,210,0.35)'); circle(body.pts[idx][0], body.pts[idx][1], 30);
      // 读数
      T.type.text('CH1  500mV', 46, 58, { size: 15, font: T.fonts.mono, color: '#8affb0', letterSpacing: 2 });
      T.type.text('CH2  2.0V', 46, 82, { size: 15, font: T.fonts.mono, color: 'rgba(138,255,176,0.6)', letterSpacing: 2 });
      T.type.text('TIME 5ms/div', 46, 106, { size: 15, font: T.fonts.mono, color: 'rgba(138,255,176,0.6)', letterSpacing: 2 });
      T.type.text('TRIG AUTO', W - 210, 58, { size: 15, font: T.fonts.mono, color: '#8affb0', letterSpacing: 2 });
      T.type.text('20 STYLES / CH1', W - 250, H - 40, { size: 13, font: T.fonts.mono, color: 'rgba(138,255,176,0.5)', letterSpacing: 2 });
      // 余晖扫描线
      for (let y = 0; y < H; y += 4) { fill('rgba(0,0,0,0.12)'); rect(0, y, W, 1); }
    },
  });

  // =====================================================================
  // 18 8-bit
  // =====================================================================
  T.reg({
    id: 'bit8', zh: '8-bit 游戏', name: '8-BIT PLATFORMER · 8-BIT ERA · 1988',
    paper: '#5c94fc', ink: '#f8f8f8', inkSoft: 'rgba(248,248,248,0.72)',
    frame: false,
    stage: { x: W * 0.44, y: H * 0.795, scale: 1.0 },
    init() {
      const rnd = T.rng(0x88), s = this;
      s.clouds = [];
      for (let i = 0; i < 5; i++) s.clouds.push({ x: 120 + i * 340 + rnd() * 60, y: 90 + rnd() * 90, w: 3 + (rnd() * 3 | 0) });
      s.bushes = [];
      for (let i = 0; i < 8; i++) s.bushes.push({ x: i * 240 + rnd() * 80, y: H * 0.795, s: 1 + (rnd() * 2 | 0) });
      s.coins = [];
      for (let i = 0; i < 6; i++) s.coins.push({ x: 300 + i * 220, y: H * 0.5 + (i % 2) * 40 });
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 40;
      const G = 5;
      // 天空与远山
      noStroke(); fill('#5c94fc'); rect(0, 0, W, H);
      fill('#3cb43c');
      for (let k = 0; k < 6; k++) { rect(k * 320 - drift * 0.3, H * 0.62, 200, 60); rect(k * 320 + 60 - drift * 0.3, H * 0.58, 90, 40); }
      // 云
      fill('#f8f8f8');
      for (const c of s.clouds) {
        const x = c.x - drift * 0.2;
        for (let k = 0; k < c.w; k++) rect(x + k * 30, c.y, 30, 30);
        rect(x + 30, c.y - 30, 30, 30);
      }
      // 地面
      fill('#c84c0c'); rect(0, H * 0.795, W, H * 0.205);
      fill('#e45c10'); for (let x = -((drift * 1) % 40); x < W; x += 40) rect(x, H * 0.795, 20, 10);
      fill('#883000'); for (let x = -((drift * 1) % 40); x < W; x += 40) rect(x + 20, H * 0.795, 20, 10);
      for (let x = -((drift * 1.4) % 60); x < W; x += 60) { fill('#a04000'); rect(x, H * 0.83, 30, 12); }
      // 灌木
      noStroke(); fill('#00a800');
      for (const b of s.bushes) {
        const x = b.x - drift * 1.05;
        for (let k = 0; k < 3 * b.s; k++) rect(x + k * 20, b.y - 20 - (k === b.s ? 20 : 0), 20, 20);
        rect(x + 10, b.y - 40, 20, 20);
      }
      // 金币
      fill('#f8b800');
      for (const c of s.coins) {
        const x = c.x - drift * 0.8, on = Math.sin(t * 6 + c.x) > 0;
        rect(x, c.y, on ? 12 : 6, 24);
      }
      // 问号砖
      fill('#f8b800'); rect(W * 0.72 - drift * 0.8, H * 0.42, 30, 30);
      fill('#883000'); rect(W * 0.72 - drift * 0.8 + 8, H * 0.42 + 8, 14, 14);
      // 角色
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 6, crank: u * 3.4, bob: Math.sin(t * 10) * 2, scarf: u * 7 });
      pixelRig(rig, {
        body: ['#f8f8f8', '#d8d8d8', '#f8f8f8'],
        wing: ['#d8d8d8', '#b8b8b8'],
        tail: ['#d8d8d8'],
        beak: ['#f8b800', '#e09000'],
        pouch: ['#e09000', '#c87000'],
        scarf: ['#d82800'], scarf2: ['#b01800'],
        tire: ['#181818', '#383838'],
        rim: ['#a8a8a8'],
        spokes: ['#686868'],
        frame: ['#00a8a8', '#008888'],
        fork: ['#00a8a8'], bar: ['#00a8a8'], saddle: ['#503000'], head: ['#00a8a8'],
        leg: ['#f8b800'], legFar: ['#c87000'], foot: ['#f8b800'],
        crank: ['#686868'], crankring: ['#a8a8a8'], pedal: ['#181818'], hub: ['#a8a8a8'],
        eye: ['#f8f8f8'], pupil: ['#181818'],
      }, G, '#101010');
      // HUD
      T.type.text('SCORE', 48, 52, { size: 14, font: T.fonts.mono, color: '#f8f8f8', letterSpacing: 3 });
      T.type.text('001980', 48, 86, { size: 26, font: T.fonts.mono, color: '#f8f8f8', letterSpacing: 4 });
      T.type.text('WORLD 1-1', W - 220, 52, { size: 14, font: T.fonts.mono, color: '#f8f8f8', letterSpacing: 3 });
      T.type.text('TIME 280', W - 220, 86, { size: 26, font: T.fonts.mono, color: '#f8f8f8', letterSpacing: 4 });
      T.type.text('× 20', W - 220, 124, { size: 20, font: T.fonts.mono, color: '#f8b800', letterSpacing: 2 });
      // 像素云边
      noStroke(); fill('#5c94fc'); rect(0, H - 10, W, 10);
    },
  });

  // =====================================================================
  // 19 蒸汽波
  // =====================================================================
  T.reg({
    id: 'vaporwave', zh: '蒸汽波', name: 'VAPORWAVE · VHS DREAM · 1995',
    paper: '#1a0a2a', ink: '#ffe6ff', inkSoft: 'rgba(255,230,255,0.62)',
    frame: false,
    stage: { x: W * 0.45, y: H * 0.79, scale: 1.0 },
    init() {
      const rnd = T.rng(0x1995), s = this;
      s.stars = [];
      for (let i = 0; i < 90; i++) s.stars.push([rnd() * W, rnd() * H * 0.5, rnd()]);
      s.palms = [{ x: 120, y: H * 0.72, s: 1.0 }, { x: W - 130, y: H * 0.7, s: 0.9 }];
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t), drift = u * 10;
      // 天空渐变
      noStroke();
      for (let k = 0; k < 40; k++) {
        fill(T.mix('#2a0a4a', '#ff7a5a', Math.pow(k / 39, 1.5)));
        rect(0, k * (H * 0.5 / 40), W, H * 0.5 / 40 + 1);
      }
      // 星
      for (const q of s.stars) { fill('rgba(255,230,255,' + (0.3 + q[2] * 0.6) + ')'); rect(q[0] - drift * 0.1, q[1], 2, 2); }
      // 太阳
      const sx = W / 2 - 60, sy = H * 0.34;
      fill('#ffd36a'); circle(sx, sy, 300);
      for (let k = 0; k < 7; k++) { fill('#ff7a5a'); rect(sx - 160, sy - 20 + k * 22, 320, 6); }
      // 海面网格
      fill('#1a0a2a'); rect(0, H * 0.5, W, H * 0.5);
      stroke('#ff44cc'); strokeWeight(2);
      for (let k = 0; k <= 18; k++) {
        const y = H * 0.5 + Math.pow(k / 18, 2) * H * 0.5;
        line(0, y, W, y);
      }
      for (let k = -12; k <= 12; k++) {
        line(W / 2 + k * 30, H * 0.5, W / 2 + k * 190, H);
      }
      stroke('rgba(68,255,255,0.65)'); strokeWeight(1.6);
      for (let k = -12; k <= 12; k += 2) line(W / 2 + k * 30 + 8, H * 0.5, W / 2 + k * 190 + 20, H);
      // 柱子
      for (const cx of [W * 0.14, W * 0.86]) {
        noStroke(); fill('#e8d8e8'); rect(cx - 34, H * 0.18, 68, H * 0.36);
        fill('#c8b8c8'); rect(cx - 34, H * 0.18, 10, H * 0.36);
        fill('#ffffff'); rect(cx - 44, H * 0.16, 88, 16); rect(cx - 44, H * 0.53, 88, 16);
        stroke('rgba(180,160,180,0.6)'); strokeWeight(1);
        for (let k = 0; k < 6; k++) line(cx - 30 + k * 12, H * 0.18, cx - 30 + k * 12, H * 0.54);
      }
      // 棕榈
      for (const p of s.palms) this.palm(p.x - drift * 0.3, p.y, p.s);
      // 骑手：车窗里的实体剪影 + 霓虹
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: u * 5, crank: u * 3, bob: Math.sin(t * 8) * 1.2, scarf: u * 5 });
      T.silhouetteRig(rig, 'rgba(26,6,44,0.88)');
      for (const layer of [[26, 'rgba(255,68,204,0.10)'], [12, 'rgba(68,255,255,0.16)'], [3, '#ffffff']]) {
        noFill(); stroke(layer[1]); strokeWeight(layer[0]);
        for (const p of rig.parts) {
          if (p.lines) { strokeWeight(1.4); for (const l of p.lines) T.poly(l, false); }
          else { strokeWeight(p.w ? 2.4 : layer[0] * 0.32); T.poly(p.pts, p.closed !== false); }
        }
      }
      noStroke(); fill('#ff44cc'); circle(rig.eye[0], rig.eye[1], 8); fill('#fff'); circle(rig.eye[0], rig.eye[1], 3);
      // 扫描线 + 色偏
      for (let y = 0; y < H; y += 4) { fill('rgba(10,0,20,0.22)'); rect(0, y, W, 1.6); }
      fill('rgba(255,0,80,0.06)'); rect(0, 0, W, H);
      fill('rgba(0,255,255,0.05)'); rect(0, 2, W, H);
      // 字
      T.type.text('白 鹈 鹕', 92, 210, { size: 40, font: T.fonts.cjkSerif, color: '#ffffff', letterSpacing: 12, alpha: 0.9 });
      T.type.vertical('夢', 92, 250, { size: 26, color: 'rgba(255,230,255,0.7)', gap: 30 });
      T.type.text('P E L I C A N', W - 120, H - 60, { size: 46, font: T.fonts.sans, gradient: ['#ffffff', '#ff44cc', '#44ffff'], align: 'right', letterSpacing: 4, weight: '700' });
      T.type.text('1995 · VHS · 20 STYLES', W - 120, H - 36, { size: 12, font: T.fonts.mono, color: 'rgba(255,230,255,0.65)', align: 'right', letterSpacing: 3 });
      T.type.text('PLAY ▶', 92, 150, { size: 13, font: T.fonts.mono, color: 'rgba(255,230,255,0.7)', letterSpacing: 3 });
    },
    palm(x, y, s) {
      push(); translate(x, y); scale(s);
      noFill(); stroke('#1a0a2a'); strokeWeight(12);
      beginShape(); vertex(0, 0); vertex(-10, -70); vertex(-4, -150); vertex(4, -200); endShape();
      stroke('#1a0a2a'); strokeWeight(10);
      for (let k = 0; k < 7; k++) {
        const a = -2.9 + k * 0.36;
        beginShape();
        for (let i = 0; i <= 8; i++) {
          const r = i * 20;
          vertex(4 + Math.cos(a) * r, -200 + Math.sin(a) * r + i * i * 1.1);
        }
        endShape();
      }
      pop();
    },
  });

  // =====================================================================
  // 20 代码编辑器
  // =====================================================================
  T.reg({
    id: 'code', zh: '代码编辑器', name: 'CODE EDITOR · SVG, LINE BY LINE · 2026',
    paper: '#16181d', ink: '#e8e8e8', inkSoft: 'rgba(232,232,232,0.55)',
    frame: false,
    captionHold: 2.2,
    stage: { x: W * 0.785, y: H * 0.73, scale: 0.94 },
    init() {
      const s = this;
      s.lines = [
        ['// one pelican, twenty styles', '#6a7a8a'],
        ['const rig = pelican.bicycle({', '#c8d0d8'],
        ['  style: "sahara",   wheels: 2,', '#9ad0a0'],
        ['  beak: "pouch",    scarf: "#c8452f",', '#9ad0a0'],
        ['});', '#c8d0d8'],
        ['', ''],
        ['for (let i = 0; i < 20; i++) {', '#c8d0d8'],
        ['  frame.draw(rig, t / 60);', '#d8c890'],
        ['  film.cut(FRAME[i]);', '#d8c890'],
        ['}', '#c8d0d8'],
        ['', ''],
        ['// 0 images · 0 recordings', '#6a7a8a'],
        ['// 1800 frames, all code', '#6a7a8a'],
      ];
    },
    draw(u, dur, t, s) {
      const st = T.stage(s, u, t);
      // 编辑器
      noStroke(); fill('#16181d'); rect(0, 0, W, H);
      fill('#1e2128'); rect(0, 0, W, 54);
      fill('#2a2f38'); rect(0, 54, W, 2);
      // 标签
      fill('#2a2f38'); rect(18, 12, 210, 42);
      fill('#e8e8e8'); rect(18, 12, 210, 3);
      T.type.text('pelican.svg', 34, 42, { size: 14, font: T.fonts.mono, color: '#e8e8e8', letterSpacing: 1 });
      T.type.text('sketch.js', 250, 42, { size: 14, font: T.fonts.mono, color: 'rgba(232,232,232,0.45)', letterSpacing: 1 });
      // 行号与代码
      const typing = T.clamp((u - 0.15) / 3.4, 0, 1);
      const total = s.lines.reduce((a, l) => a + l[0].length + 1, 0);
      let budget = Math.floor(typing * total * 1.25);
      let y = 100;
      for (let i = 0; i < s.lines.length; i++) {
        const [txt, col] = s.lines[i];
        T.type.text(String(i + 1).padStart(2, '0'), 24, y, { size: 15, font: T.fonts.mono, color: 'rgba(232,232,232,0.28)', align: 'right' });
        let show = txt;
        if (budget < txt.length) show = txt.slice(0, Math.max(0, budget));
        budget -= txt.length + 1;
        T.type.text(show, 52, y, { size: 15, font: T.fonts.mono, color: col, letterSpacing: 0.4 });
        if (budget > -1 && budget < 1 && txt.length) {
          fill('#ffd36a'); rect(52 + show.length * 8.4, y - 13, 8, 16);
        }
        y += 30;
      }
      // 预览窗
      push(); translate(W * 0.6, 96);
      noStroke(); fill('#0f1116'); rect(0, 0, W * 0.4 - 60, H - 190);
      stroke('#2a2f38'); strokeWeight(1.5); noFill(); rect(0, 0, W * 0.4 - 60, H - 190);
      pop();
      T.type.text('PREVIEW · svg', W * 0.6 + 18, 124, { size: 12, font: T.fonts.mono, color: 'rgba(232,232,232,0.45)', letterSpacing: 2 });
      // 画出来的鹈鹕
      const p = T.clamp((u - 0.5) / 4.2, 0, 1);
      const rig = T.rig({ x: st.x, y: st.y, scale: st.scale, wheel: 0, crank: 1.1, bob: 0, scarf: 2 });
      const order = rig.parts;
      noFill();
      let idx = 0;
      for (const part of order) {
        const local0 = idx / order.length;
        idx++;
        const lp = T.clamp((p - local0 * 0.72) / 0.28, 0, 1);
        if (lp <= 0) continue;
        stroke('#f2f2f2'); strokeWeight(1.8);
        if (part.lines) {
          for (const l of part.lines) {
            const n = Math.max(2, Math.floor(l.length * lp));
            beginShape(); for (let k = 0; k < n; k++) vertex(l[k][0], l[k][1]); endShape();
          }
        } else if (part.w) {
          const n = Math.max(2, Math.floor(part.pts.length * lp));
          strokeWeight(2.4); beginShape(); for (let k = 0; k < n; k++) vertex(part.pts[k][0], part.pts[k][1]); endShape();
        } else {
          const n = Math.max(2, Math.floor(part.pts.length * lp));
          beginShape(); for (let k = 0; k < n; k++) vertex(part.pts[k][0], part.pts[k][1]); endShape();
        }
        // 笔尖
        const tipPts = part.pts || (part.lines && part.lines[0]);
        if (tipPts && lp < 1) {
          const q = tipPts[Math.floor(tipPts.length * lp)];
          noStroke(); fill('#ffd36a'); circle(q[0], q[1], 7);
        }
      }
      // 状态栏
      noStroke(); fill('#2a4a6a'); rect(0, H - 32, W, 32);
      T.type.text('main*', 20, H - 11, { size: 12, font: T.fonts.mono, color: '#e8e8e8' });
      T.type.text('p5.js + p5.brush  ·  Web Audio  ·  1800 frames', W - 20, H - 11, { size: 12, font: T.fonts.mono, color: '#e8e8e8', align: 'right' });
      // 完成度
      const done = p >= 0.995;
      T.type.text(done ? '✓ 20 / 20' : Math.floor(p * 20) + ' / 20', W - 20, H - 58, { size: 12, font: T.fonts.mono, color: done ? '#9ad0a0' : 'rgba(232,232,232,0.6)', align: 'right', letterSpacing: 2 });
    },
  });

})();

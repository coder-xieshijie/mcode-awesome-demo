/* 配乐：全部用 Web Audio 现场合成，没有采样。
   全片 160 BPM，每幅画正好两小节；同一条五声主题在每一幅里换音阶、换音色重新演奏。
   画面和音乐共用一条时间线：画框越过鹈鹕的那一刻（每 3 秒）换段。 */
'use strict';

const SCENE_GAIN = [0.5, 0.76, 0.82, 0.88, 0.76, 0.54, 0.86, 0.79, 0.79, 1.3, 0.75, 1.06, 0.74, 0.56, 0.89, 0.74, 0.58, 0.55, 0.68, 0.87];   // 各段响度校正：按离线渲染实测的 RMS 折算
const BEAT = 0.375, E8 = BEAT / 2, S16 = BEAT / 4;
const MOTIF = [2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4, 5, 4, 3, 2, 1];          // 两小节主题，写成五声音级
const PENT7 = [0, 1, 2, 4, 5, 7, 8, 9, 11, 12];                          // 五声音级在七声音阶里的位置
const m2f = m => 440 * Math.pow(2, (m - 69) / 12);
const deg = (sc, i, seven) => { const k = seven ? PENT7[i] : i, n = sc.length; return sc[((k % n) + n) % n] + 12 * Math.floor(k / n); };

function buildScore() {
  const ev = [];
  const tone = (t, f, d, g, o = {}) => ev.push(Object.assign({ k: 'tone', t, f, d, g }, o));
  const pluck = (t, f, d, g, bright = 0.6, rev = 0.2) => ev.push({ k: 'pluck', t, f, d, g, bright, rev });
  const noise = (t, d, g, ft, f, o = {}) => ev.push(Object.assign({ k: 'noise', t, d, g, ft, f }, o));
  const drum = (t, f0, f1, d, g) => ev.push({ k: 'drum', t, f0, f1, d, g });
  const bell = (t, f, d, g, parts, rev = 0.3) => ev.push({ k: 'bell', t, f, d, g, parts, rev });
  const pad = (t, fs, d, g, lp, o = {}) => ev.push(Object.assign({ k: 'pad', t, fs, d, g, lp }, o));
  const flute = (t, f, d, g, rev = 0.4, breath = 0.06) => ev.push({ k: 'flute', t, f, d, g, rev, breath });
  const choir = (t, f, d, g, rev = 0.6) => ev.push({ k: 'choir', t, f, d, g, rev });
  const q = (m, sc, i, seven) => m2f(m + deg(sc, i, seven));              // 主音 + 音阶 → 频率
  const quarter = (m, sc, seven, oct) => [0, 2, 4, 6, 8, 10, 12, 14].map(i => q(m + oct, sc, MOTIF[i], seven));

  const scenes = [
    /* 01 撒哈拉岩画：手鼓、骨笛 */
    (t) => {
      const m = 45, sc = [0, 3, 5, 7, 10];
      [0, 1.5, 2.5, 4, 5.5, 6.5].forEach(b => drum(t + b * BEAT, 110, 55, 0.26, 0.9));
      [1, 3, 5, 7, 2.75, 6.75].forEach(b => drum(t + b * BEAT, 230, 150, 0.11, 0.45));
      for (let i = 0; i < 16; i++) noise(t + i * E8, 0.04, i % 2 ? 0.1 : 0.06, 'bandpass', 6000, { q: 1.5 });
      quarter(m, sc, false, 24).forEach((f, i) => flute(t + i * BEAT, f, 0.36, 0.3, 0.35, 0.12));
      tone(t, m2f(m - 12), 3.0, 0.1, { w: 'sawtooth', lp: 260, a: 0.4, r: 0.6 });
    },
    /* 02 古埃及壁画：竖琴琶音、簧管、叉铃 */
    (t) => {
      const m = 50, sc = [0, 1, 4, 5, 7, 8, 10];
      [0, 2, 4, 6, 4, 2, 0, 2, 1, 3, 5, 7, 5, 3, 1, 3].forEach((k, i) => pluck(t + i * E8, q(m + 12, sc, k), 0.5, 0.3, 0.7, 0.25));
      quarter(m, sc, true, 24).forEach((f, i) => tone(t + i * BEAT, f, 0.33, 0.15, { w: 'square', lp: 1700, a: 0.02, r: 0.08, vib: 5 }));
      [1, 3, 5, 7].forEach(b => noise(t + b * BEAT, 0.1, 0.11, 'highpass', 7000));
      [0, 2, 4, 6].forEach(b => drum(t + b * BEAT, 95, 60, 0.2, 0.55));
    },
    /* 03 汉画像石：编钟、大鼓 */
    (t) => {
      const m = 60, sc = [0, 2, 4, 7, 9];
      quarter(m, sc, false, 0).forEach((f, i) => bell(t + i * BEAT, f, 1.2, 0.26, [[1, 1, 1], [2.4, 0.45, 0.6], [3.0, 0.3, 0.45], [4.5, 0.18, 0.3]], 0.4));
      drum(t, 82, 45, 0.42, 0.85); drum(t + 4 * BEAT, 82, 45, 0.42, 0.85);
      [2, 6].forEach(b => drum(t + b * BEAT, 165, 110, 0.16, 0.5));
      bell(t, m2f(m - 12), 2.8, 0.14, [[1, 1, 1], [2.4, 0.4, 0.5]], 0.4);
    },
    /* 04 拜占庭镶嵌画：持续低音、平行五度的合唱 */
    (t) => {
      const m = 52, sc = [0, 2, 3, 5, 7, 8, 10];
      tone(t, m2f(m - 12), 3.0, 0.14, { w: 'sawtooth', lp: 380, a: 0.5, r: 0.5 });
      tone(t, m2f(m - 5), 3.0, 0.09, { w: 'sawtooth', lp: 380, a: 0.5, r: 0.5 });
      [0, 4, 8, 12].forEach((k, i) => { const f = q(m + 12, sc, MOTIF[k], true); choir(t + i * 2 * BEAT, f, 0.74, 0.2); choir(t + i * 2 * BEAT, f * 1.498, 0.74, 0.12); });
      bell(t, m2f(m + 36), 1.4, 0.1, [[1, 1, 1], [2.76, 0.4, 0.5]], 0.6); bell(t + 4 * BEAT, m2f(m + 36), 1.4, 0.1, [[1, 1, 1], [2.76, 0.4, 0.5]], 0.6);
    },
    /* 05 敦煌壁画：琵琶、笛、小鼓 */
    (t) => {
      const m = 55, sc = [0, 2, 4, 7, 9];
      MOTIF.forEach((k, i) => {
        if (i === 4 || i === 12) pluck(t + i * E8 - 0.05, q(m + 24, sc, k + 1), 0.2, 0.2, 0.9);
        pluck(t + i * E8, q(m + 12, sc, k), 0.5, 0.32, 0.9, 0.25);
      });
      flute(t, q(m + 24, sc, MOTIF[0]), 1.4, 0.15, 0.45); flute(t + 4 * BEAT, q(m + 24, sc, MOTIF[8]), 1.4, 0.15, 0.45);
      for (let i = 0; i < 8; i++) drum(t + (i + 0.5) * BEAT, 520, 400, 0.05, 0.2);
      drum(t, 100, 60, 0.25, 0.5); drum(t + 4 * BEAT, 100, 60, 0.25, 0.5);
    },
    /* 06 宋代山水：古琴、箫 */
    (t) => {
      const m = 50, sc = [0, 2, 4, 7, 9];
      [[0, 0], [1.5, 2], [3, 4], [4, 3], [5.5, 1], [7, 0]].forEach(([b, k]) => {
        pluck(t + b * BEAT, q(m, sc, k), 1.75, 0.42, 0.35, 0.55);
        pluck(t + b * BEAT + 0.09, q(m, sc, k + 1), 1.0, 0.14, 0.3, 0.55);
      });
      [0, 4, 8, 12].forEach((k, i) => flute(t + i * 2 * BEAT, q(m + 24, sc, MOTIF[k]), 0.74, 0.19, 0.6, 0.1));
      pad(t, [m2f(m - 12), m2f(m - 5)], 3.0, 0.05, 500, { a: 0.8, r: 0.8, rev: 0.5 });
    },
    /* 07 波斯细密画：桑图尔琴的轮音、持续音、手鼓 */
    (t) => {
      const m = 49, sc = [0, 1, 4, 5, 7, 8, 11];
      quarter(m, sc, true, 12).forEach((f, i) => { for (let r = 0; r < 4; r++) pluck(t + i * BEAT + r * S16, f, 0.25, 0.26 * (1 - r * 0.17), 0.95, 0.25); });
      pad(t, [m2f(m), m2f(m + 7)], 3.0, 0.1, 600, { a: 0.2, r: 0.4 });
      [0, 2, 4, 6].forEach(b => drum(t + b * BEAT, 95, 58, 0.22, 0.6));
      [1, 3, 5, 7, 3.5, 7.5].forEach(b => noise(t + b * BEAT, 0.05, 0.16, 'bandpass', 2400, { q: 2 }));
    },
    /* 08 文艺复兴湿壁画：鲁特琴分解和弦、竖笛 */
    (t) => {
      const m = 53, sc = [0, 2, 4, 5, 7, 9, 11];
      const chord = (b, root) => [0, 2, 4, 7, 4, 2, 0, 2].forEach((k, i) => pluck(t + b * BEAT + i * E8, q(m + root, sc, k), 0.5, 0.3, 0.5, 0.3));
      chord(0, 0); chord(4, 4); chord(6, 0);
      quarter(m, sc, true, 24).forEach((f, i) => flute(t + i * BEAT, f, 0.36, 0.2, 0.4, 0.03));
      [2, 6].forEach(b => noise(t + b * BEAT, 0.12, 0.07, 'highpass', 6000));
    },
    /* 09 巴洛克明暗法：羽管键琴的十六分音符、大提琴低音 */
    (t) => {
      const m = 50, sc = [0, 2, 3, 5, 7, 9, 10];
      const run = (b, root) => [0, 2, 4, 7, 9, 7, 4, 2].forEach((k, i) => pluck(t + b * BEAT + i * S16, q(m + 12 + root, sc, k), 0.25, 0.2, 1.0, 0.25));
      run(0, 0); run(2, 0); run(4, 3); run(6, 4);
      tone(t, m2f(m - 12), 1.45, 0.24, { w: 'sawtooth', lp: 480, a: 0.03, r: 0.2 });
      tone(t + 4 * BEAT, m2f(m - 9), 0.72, 0.24, { w: 'sawtooth', lp: 480, a: 0.03, r: 0.15 });
      tone(t + 6 * BEAT, m2f(m - 8), 0.72, 0.24, { w: 'sawtooth', lp: 480, a: 0.03, r: 0.15 });
      [0, 4, 8, 12].forEach((k, i) => { const f = q(m + 24, sc, MOTIF[k], true); tone(t + i * 2 * BEAT, f, 0.72, 0.13, { w: 'sawtooth', lp: 2400, a: 0.06, r: 0.12, vib: 6 }); });
    },
    /* 10 浮世绘：三味线、小鼓、筝 */
    (t) => {
      const m = 50, sc = [0, 1, 5, 7, 8];
      MOTIF.forEach((k, i) => { pluck(t + i * E8, q(m + 12, sc, k), 0.25, 0.34, 1.0, 0.2); noise(t + i * E8, 0.02, 0.08, 'bandpass', 3200, { q: 3 }); });
      [1, 3, 5, 7].forEach(b => drum(t + b * BEAT, 390, 300, 0.09, 0.34));
      drum(t, 120, 70, 0.2, 0.5); drum(t + 4 * BEAT, 120, 70, 0.2, 0.5);
      [0, 4].forEach(b => [0, 2, 3, 5].forEach((k, i) => pluck(t + b * BEAT + i * S16, q(m + 12, sc, k), 0.5, 0.2, 0.8, 0.3)));
    },
    /* 11 印象派：全音阶的闪烁琶音、柔和的长音 */
    (t) => {
      const m = 60, sc = [0, 2, 4, 6, 8, 10];
      [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 18, 16, 14, 12, 10].forEach((k, i) => { const f = q(m + 12, sc, k); tone(t + i * S16, f, 0.5, 0.12, { w: 'triangle', a: 0.005, r: 0.3, rev: 0.5 }); tone(t + i * S16, f * 2, 0.3, 0.035, { a: 0.005, r: 0.2, rev: 0.5 }); });
      pad(t, [m2f(m - 12), m2f(m + 4), m2f(m + 8), m2f(m + 10)], 3.0, 0.07, 900, { a: 0.6, r: 0.8, rev: 0.5 });
      [0, 4, 8, 12].forEach((k, i) => flute(t + i * 2 * BEAT, q(m + 24, sc, MOTIF[k]), 0.74, 0.13, 0.55, 0.02));
    },
    /* 12 点彩派：一个个短促的音点 */
    (t) => {
      const m = 57, sc = [0, 2, 4, 5, 7, 9, 11];
      for (let i = 0; i < 24; i++) { const f = q(m + 24 + (i % 2) * 12, sc, (i * 5) % 7); bell(t + i * 0.125 + (i % 2) * 0.03, f, 0.14, 0.17, [[1, 1, 1], [2, 0.3, 0.4]], 0.35); }
      quarter(m, sc, true, 24).forEach((f, i) => bell(t + i * BEAT, f, 0.6, 0.15, [[1, 1, 1], [2, 0.3, 0.5], [3.01, 0.2, 0.35], [5.2, 0.1, 0.2]], 0.4));
      pad(t, [m2f(m - 12), m2f(m + 4), m2f(m + 14)], 3.0, 0.05, 1200, { a: 0.5, r: 0.6, rev: 0.4 });
    },
    /* 13 星月夜：弦乐长音、旋转的琶音 */
    (t) => {
      const m = 58, sc = [0, 2, 4, 6, 7, 9, 11];
      pad(t, [m2f(m - 12), m2f(m - 5), m2f(m - 3), m2f(m + 2), m2f(m + 4)], 3.0, 0.11, 1200, { a: 0.8, r: 0.6, rev: 0.45 });
      [0, 2, 4, 6, 7, 9, 11, 12, 14, 12, 11, 9, 7, 6, 4, 2].forEach((k, i) => tone(t + i * S16, q(m + 12, sc, k), 0.3, 0.12, { w: 'triangle', a: 0.01, r: 0.15, vib: 5, rev: 0.45 }));
      quarter(m, sc, true, 24).forEach((f, i) => tone(t + i * BEAT, f, 0.37, 0.11, { w: 'sawtooth', lp: 2200, a: 0.05, r: 0.1, vib: 9, rev: 0.4 }));
    },
    /* 14 呐喊：小二度叠置、向上滑的尖啸 */
    (t) => {
      const m = 48;
      tone(t, m2f(m + 12), 3.0, 0.11, { w: 'sawtooth', lp: 1400, a: 0.4, r: 0.3, gl: m2f(m + 12) * 0.944, gt: 2.9 });
      tone(t, m2f(m + 13), 3.0, 0.09, { w: 'sawtooth', lp: 1400, a: 0.4, r: 0.3, gl: m2f(m + 13) * 0.944, gt: 2.9 });
      tone(t + 2 * BEAT, 520, 1.5, 0.12, { w: 'sawtooth', lp: 2600, a: 0.3, r: 0.4, gl: 430, gt: 1.1, vib: 22, rev: 0.5 });
      pad(t, [m2f(m - 12), m2f(m - 11), m2f(m - 6)], 3.0, 0.15, 320, { a: 0.3, r: 0.4 });
      [0, 1, 0, 3].forEach((k, i) => tone(t + i * BEAT, m2f(m + 24 + [0, 1, 0, 6][i]), 0.3, 0.09, { w: 'square', lp: 1500, a: 0.01, r: 0.1, dt: 18 }));
    },
    /* 15 立体主义：两条调性错开的旋律同时进行，不规则的木鱼 */
    (t) => {
      const sc = [0, 2, 4, 5, 7, 9, 11];
      MOTIF.forEach((k, i) => { tone(t + i * E8, q(72, sc, k, true), 0.13, 0.17, { w: 'triangle', a: 0.004, r: 0.05 }); tone(t + i * E8 + E8, q(66, sc, k, true), 0.13, 0.15, { w: 'triangle', a: 0.004, r: 0.05 }); });
      [0, 0.75, 1.5, 2.5, 3.25, 4, 4.75, 5.5, 6.5, 7.25].forEach(b => noise(t + b * BEAT, 0.045, 0.2, 'bandpass', 1800, { q: 6 }));
      [0, 2.5, 4, 6.5].forEach(b => drum(t + b * BEAT, 110, 55, 0.2, 0.55));
    },
    /* 16 波普艺术：鼓组、贝斯、风琴、切分和弦 */
    (t) => {
      const m = 55, sc = [0, 2, 4, 5, 7, 9, 11];
      for (let b = 0; b < 8; b++) {
        if (b % 2 === 0) drum(t + b * BEAT, 150, 50, 0.18, 0.8);
        else { noise(t + b * BEAT, 0.12, 0.26, 'bandpass', 1800, { q: 0.8 }); drum(t + b * BEAT, 200, 150, 0.1, 0.3); noise(t + b * BEAT + 0.012, 0.09, 0.14, 'bandpass', 1200, { q: 1.2 }); }
      }
      for (let i = 0; i < 16; i++) noise(t + i * E8, 0.03, i % 2 ? 0.07 : 0.04, 'highpass', 8000);
      [0, 0, 2, 2, 3, 3, 4, 4].forEach((k, i) => tone(t + i * E8, q(m - 12, sc, k), 0.17, 0.26, { w: 'sawtooth', lp: 600, a: 0.005, r: 0.04 }));
      [[0.5, 0], [1.5, 0], [2.5, 0], [3.5, 0], [4.5, 3], [5.5, 3], [6.5, 4], [7.5, 4]].forEach(([b, k]) => [0, 2, 4].forEach(d => tone(t + b * BEAT, q(m + 12, sc, k + d), 0.1, 0.07, { w: 'square', lp: 2500, a: 0.004, r: 0.03 })));
      MOTIF.forEach((k, i) => tone(t + i * E8, q(m + 24, sc, k, true), 0.17, 0.13, { w: 'square', lp: 3500, a: 0.004, r: 0.04 }));
    },
    /* 17 示波器：纯正弦、特雷门式的滑音、交流哼声 */
    (t) => {
      const m = 57, sc = [0, 2, 4, 7, 9];
      quarter(m, sc, false, 12).forEach((f, i) => tone(t + i * BEAT, f, 0.39, 0.2, { a: 0.03, r: 0.06, gl: f * 0.94, gt: 0.09, vib: 14, rev: 0.15 }));
      tone(t, 60, 3.0, 0.09, { a: 0.1, r: 0.2 }); tone(t, 120, 3.0, 0.05, { a: 0.1, r: 0.2 }); tone(t, 180, 3.0, 0.02, { a: 0.1, r: 0.2 });
      tone(t, 1000, 0.07, 0.09, { a: 0.002, r: 0.01 }); tone(t + 4 * BEAT, 1000, 0.07, 0.09, { a: 0.002, r: 0.01 });
      tone(t, m2f(m - 12), 3.0, 0.08, { a: 0.3, r: 0.3, vib: 0.7 }); tone(t, m2f(m - 5), 3.0, 0.08, { a: 0.3, r: 0.3, vib: 0.5 });
    },
    /* 18 8-bit 游戏：方波主旋律、三角波贝斯、噪声鼓 */
    (t) => {
      const m = 72, sc = [0, 2, 4, 5, 7, 9, 11];
      MOTIF.forEach((k, i) => tone(t + i * E8, q(m, sc, k, true), 0.17, 0.12, { w: 'square', a: 0.002, r: 0.02 }));
      for (let i = 0; i < 32; i++) tone(t + i * S16, q(m - 12, sc, [0, 2, 4, 7][i % 4]), 0.09, 0.05, { w: 'square', a: 0.002, r: 0.01 });
      for (let i = 0; i < 8; i++) tone(t + i * BEAT, m2f(48 + [0, 7, 0, 7, 5, 5, 7, 7][i]), 0.34, 0.24, { w: 'triangle', a: 0.003, r: 0.03 });
      for (let i = 0; i < 16; i++) noise(t + i * E8, i % 4 === 2 ? 0.07 : 0.02, i % 4 === 2 ? 0.16 : 0.06, 'highpass', i % 4 === 2 ? 1500 : 7000);
      [0, 2, 4, 6].forEach(b => tone(t + b * BEAT, 50, 0.1, 0.3, { w: 'triangle', gl: 170, gt: 0.06, a: 0.002, r: 0.02 }));
      tone(t + 6 * BEAT, m2f(83), 0.07, 0.1, { w: 'square', a: 0.002, r: 0.01 }); tone(t + 6 * BEAT + 0.07, m2f(88), 0.3, 0.1, { w: 'square', a: 0.002, r: 0.2 });
    },
    /* 19 蒸汽波：慢下来的锯齿波长音、侧链起伏、电钢琴 */
    (t) => {
      const m = 53, sc = [0, 2, 4, 5, 7, 9, 11];
      pad(t, [m2f(m), m2f(m + 4), m2f(m + 7), m2f(m + 11)], 3.0, 0.13, 700, { a: 0.25, r: 0.5, rev: 0.45, pump: true });
      [0, 4].forEach((b, i) => [0, 2, 4, 6].forEach(k => bell(t + b * BEAT, q(m + (i ? -3 : 0), sc, k, true), 1.3, 0.11, [[1, 1, 1], [2, 0.35, 0.6], [3, 0.15, 0.4], [14, 0.05, 0.12]], 0.5)));
      [0, 4, 8, 12].forEach((k, i) => { const f = q(m + 24, sc, MOTIF[k], true); tone(t + i * 2 * BEAT, f, 0.74, 0.11, { w: 'sawtooth', lp: 1200, a: 0.12, r: 0.25, vib: 4, dt: -18, rev: 0.5 }); });
      [2, 6].forEach(b => noise(t + b * BEAT, 0.2, 0.13, 'bandpass', 1500, { q: 0.7, rev: 0.6 }));
      [0, 4].forEach(b => drum(t + b * BEAT, 110, 45, 0.22, 0.6));
    },
    /* 20 代码编辑器：键盘敲击声、八音盒把主题再奏一遍 */
    (t) => {
      const m = 60, sc = [0, 2, 4, 7, 9], R = mulberry(2026);
      for (let i = 0; i < 52; i++) { const tt = t + 0.3 + i * (2.4 / 52) + rr(R, -0.012, 0.012); noise(tt, 0.014, 0.09 + R() * 0.05, 'bandpass', rr(R, 2400, 4200), { q: 2.5 }); tone(tt, rr(R, 1500, 2100), 0.012, 0.03, { a: 0.001, r: 0.006 }); }
      pad(t, [m2f(m - 12), m2f(m - 5), m2f(m + 2), m2f(m + 4)], 3.0, 0.06, 1400, { a: 0.6, r: 0.6, rev: 0.4 });
      quarter(m, sc, false, 24).forEach((f, i) => bell(t + i * BEAT, f, 0.5, 0.13, [[1, 1, 1], [3.0, 0.25, 0.5], [5.4, 0.12, 0.3]], 0.4));
      [0, 4, 7].forEach(k => bell(t + 2.75, q(m + 24, sc, k), 1.1, 0.14, [[1, 1, 1], [2, 0.3, 0.6], [3.01, 0.15, 0.4]], 0.5));
    },
  ];
  scenes.forEach((fn, i) => { const n = ev.length; fn(i * SCENE_DUR); for (let k = n; k < ev.length; k++) ev[k].s = i; });
  // 转场：画框扫过的一道风声，加一声低沉的鼓点
  for (let i = 1; i < N_SCENES; i++) { const t = i * SCENE_DUR; noise(t - 0.3, 0.6, 0.045, 'bandpass', 400, { f1: 2600, q: 1.2, rev: 0.3, s: i }); drum(t, 90, 48, 0.16, 0.2); ev[ev.length - 1].s = i; }
  ev.sort((a, b) => a.t - b.t);
  return ev;
}

/* ---------- 合成器 ---------- */
const ksCache = new Map();
function ksBuffer(ctx, f, d, bright) {
  const sr = ctx.sampleRate, dd = Math.min(2.0, Math.ceil(d * 4) / 4), key = sr + '|' + Math.round(f * 2) + '|' + dd + '|' + Math.round(bright * 10);
  let b = ksCache.get(key);
  if (b) return b;
  const N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * dd), R = mulberry(N * 131 + Math.round(f * 7));
  b = ctx.createBuffer(1, len, sr);
  const x = b.getChannelData(0), ring = new Float32Array(N);
  let prev = 0;
  for (let i = 0; i < N; i++) { const n = R() * 2 - 1; prev += (n - prev) * (0.2 + 0.8 * bright); ring[i] = prev; }
  const loss = Math.pow(0.001, 1 / (f * dd * 1.6));
  for (let i = 0; i < len; i++) { const k = i % N, a = ring[k], c = ring[(k + 1) % N]; x[i] = a; ring[k] = (a + c) * 0.5 * loss; }
  const fade = Math.min(len, Math.floor(sr * 0.02));
  for (let i = 0; i < fade; i++) x[len - 1 - i] *= i / fade;
  ksCache.set(key, b);
  return b;
}
function makeBus(ctx) {
  const dry = ctx.createGain(), rev = ctx.createGain(), comp = ctx.createDynamicsCompressor(), wet = ctx.createGain(), conv = ctx.createConvolver();
  comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18;
  wet.gain.value = 0.55;
  // 混响的脉冲响应：一段指数衰减的噪声
  const sr = ctx.sampleRate, len = Math.floor(sr * 2.4), ir = ctx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch), R = mulberry(77 + ch * 13); let lp = 0; for (let i = 0; i < len; i++) { const t = i / len; lp += ((R() * 2 - 1) - lp) * (0.55 - 0.4 * t); d[i] = lp * Math.pow(1 - t, 2.6); } }
  conv.buffer = ir;
  rev.connect(conv); conv.connect(wet); wet.connect(comp); dry.connect(comp); comp.connect(ctx.destination);
  return { ctx, dry, rev };
}
function envGain(ctx, when, a, d, peak, r) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + a);
  g.gain.setValueAtTime(Math.max(0.0002, peak), Math.max(when + a, when + d - r));
  g.gain.exponentialRampToValueAtTime(0.0001, when + d);
  return g;
}
function playVoice(bus, e, when) {
  const ctx = bus.ctx, G = e.g * SCENE_GAIN[e.s || 0];
  if (!(G > 0) || when < 0) return;
  const out = ctx.createGain(); out.gain.value = G; out.connect(bus.dry);
  if (e.rev) { const s = ctx.createGain(); s.gain.value = e.rev; out.connect(s); s.connect(bus.rev); }
  const stop = when + e.d + 0.05;
  if (e.k === 'tone' || e.k === 'flute' || e.k === 'choir') {
    const o = ctx.createOscillator(), g = envGain(ctx, when, e.a ?? (e.k === 'tone' ? 0.006 : 0.06), e.d, 1, e.r ?? (e.k === 'tone' ? 0.05 : 0.1));
    o.type = e.k === 'flute' ? 'sine' : e.k === 'choir' ? 'sawtooth' : (e.w || 'sine');
    if (e.gl) { o.frequency.setValueAtTime(e.gl, when); o.frequency.exponentialRampToValueAtTime(e.f, when + (e.gt || 0.06)); } else o.frequency.setValueAtTime(e.f, when);
    if (e.dt) o.detune.value = e.dt;
    if (e.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, when); lg.gain.linearRampToValueAtTime(e.vib, when + Math.min(0.25, e.d * 0.5)); l.connect(lg); lg.connect(o.detune); l.start(when); l.stop(stop); }
    let node = o;
    if (e.k === 'choir') { for (const [ff, q] of [[650, 5], [1100, 6]]) { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = ff; b.Q.value = q; node.connect(b); b.connect(g); } }
    else { if (e.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = e.lp; f.Q.value = e.q || 0.7; node.connect(f); node = f; } node.connect(g); }
    if (e.k === 'flute') {
      const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.type = 'triangle'; o2.frequency.setValueAtTime(e.f * 2, when); g2.gain.value = 0.12; o2.connect(g2); g2.connect(g); o2.start(when); o2.stop(stop);
      const n = noiseSrc(ctx, when, stop, e.f * 2.0), b = ctx.createBiquadFilter(), ng = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = e.f * 2.0; b.Q.value = 1.5; ng.gain.value = e.breath * 6; n.connect(b); b.connect(ng); ng.connect(g); n.start(when); n.stop(stop);
    }
    g.connect(out); o.start(when); o.stop(stop);
  } else if (e.k === 'pluck') {
    const s = ctx.createBufferSource(); s.buffer = ksBuffer(ctx, e.f, e.d, e.bright); s.connect(out); s.start(when);
  } else if (e.k === 'noise') {
    const n = noiseSrc(ctx, when, stop), f = ctx.createBiquadFilter(), g = envGain(ctx, when, 0.002, e.d, 1, e.d * 0.7);
    f.type = e.ft; f.frequency.setValueAtTime(e.f, when); if (e.f1) f.frequency.exponentialRampToValueAtTime(e.f1, when + e.d); f.Q.value = e.q || 0.7;
    n.connect(f); f.connect(g); g.connect(out); n.start(when, (e.t * 7.31) % 1.5); n.stop(stop);
  } else if (e.k === 'drum') {
    const o = ctx.createOscillator(), g = envGain(ctx, when, 0.002, e.d, 1, e.d * 0.9);
    o.frequency.setValueAtTime(e.f0, when); o.frequency.exponentialRampToValueAtTime(e.f1, when + e.d * 0.6);
    o.connect(g); g.connect(out); o.start(when); o.stop(stop);
  } else if (e.k === 'bell') {
    for (const [ratio, amp, dm] of e.parts) {
      const o = ctx.createOscillator(), g = envGain(ctx, when, 0.003, e.d * dm, amp, e.d * dm * 0.95);
      o.frequency.setValueAtTime(e.f * ratio, when); o.connect(g); g.connect(out); o.start(when); o.stop(when + e.d * dm + 0.05);
    }
  } else if (e.k === 'pad') {
    const f = ctx.createBiquadFilter(), g = e.pump ? ctx.createGain() : envGain(ctx, when, e.a ?? 0.3, e.d, 1, e.r ?? 0.4);
    f.type = 'lowpass'; f.frequency.value = e.lp; f.Q.value = 0.5; f.connect(g); g.connect(out);
    if (e.pump) {                                                   // 侧链：每一拍压下去再弹回来
      g.gain.setValueAtTime(0.0001, when);
      for (let b = 0; b < 8; b++) { const tt = when + b * BEAT; g.gain.linearRampToValueAtTime(0.4, tt + 0.04); g.gain.linearRampToValueAtTime(1, tt + 0.3); }
      g.gain.linearRampToValueAtTime(0.0001, when + e.d);
    }
    for (const hz of e.fs) for (const dt of [-7, 7]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz, when); o.detune.value = dt; o.connect(f); o.start(when); o.stop(stop); }
  }
}
let noiseBuf = null, noiseCtx = null;
function noiseSrc(ctx, when, stop) {
  if (noiseCtx !== ctx) {
    const len = Math.floor(ctx.sampleRate * 2), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0), R = mulberry(4242);
    for (let i = 0; i < len; i++) d[i] = R() * 2 - 1;
    noiseBuf = b; noiseCtx = ctx;
  }
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  return s;
}

const SCORE = buildScore();
window.FilmAudio = {
  ctx: null, bus: null, t0: 0, idx: 0, timer: 0, from: 0,
  start(from) {
    this.stop();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC(), bus = this.bus = makeBus(ctx);
    this.from = from; this.t0 = ctx.currentTime - from; this.idx = 0;
    while (this.idx < SCORE.length && SCORE[this.idx].t < from - 0.02) this.idx++;
    this.pump(); this.timer = setInterval(() => this.pump(), 120);
  },
  pump() {
    const ctx = this.ctx; if (!ctx) return;
    const horizon = ctx.currentTime + 0.6;
    while (this.idx < SCORE.length && this.t0 + SCORE[this.idx].t < horizon) { const e = SCORE[this.idx++]; playVoice(this.bus, e, Math.max(ctx.currentTime + 0.005, this.t0 + e.t)); }
  },
  time() { const c = this.ctx; return c.currentTime - this.t0 - (c.outputLatency || c.baseLatency || 0); },
  running() { return !!this.ctx && this.ctx.state === 'running'; },
  stop() { clearInterval(this.timer); if (this.ctx) { this.ctx.close(); this.ctx = null; } },
  // 离线渲染整条音轨（录制用）：返回 16 位立体声 PCM 的 base64 分块
  async renderOffline(sr = 48000) {
    const ctx = new OfflineAudioContext(2, Math.ceil(sr * TOTAL), sr), bus = makeBus(ctx);
    for (const e of SCORE) playVoice(bus, e, e.t);
    const buf = await ctx.startRendering(), L = buf.getChannelData(0), Rr = buf.getChannelData(1), n = L.length;
    let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(Rr[i]));
    const pcm = new Int16Array(n * 2), k = peak > 0.98 ? 0.98 / peak : 1;
    for (let i = 0; i < n; i++) { pcm[i * 2] = Math.round(Math.max(-1, Math.min(1, L[i] * k)) * 32767); pcm[i * 2 + 1] = Math.round(Math.max(-1, Math.min(1, Rr[i] * k)) * 32767); }
    const u8 = new Uint8Array(pcm.buffer), chunks = [];
    for (let i = 0; i < u8.length; i += 3 * 1024 * 1024) { let s = ''; const part = u8.subarray(i, i + 3 * 1024 * 1024); for (let j = 0; j < part.length; j += 32768) s += String.fromCharCode.apply(null, part.subarray(j, j + 32768)); chunks.push(btoa(s)); }
    return { sr, n, peak, events: SCORE.length, chunks };
  },
};

// 录制《小王子》交互插画演示素材：接管页面时钟，固定 1/60 秒一帧推进，按 30 fps 截图，
// 章节卡片的 CSS 淡入改由同一时钟驱动；按 ACTIONS 在指定的页面时间模拟滚轮、拖拽、按键和双击。
// 用法：node tools/record_demo.js [输出目录]，输出 frames/*.jpg 与 frames.jsonl（每帧的相机、聚焦场景、卡片状态）。
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'out', 'rec'));
const W = 1440, H = 900, DT = 1000 / 60;

// 页面时间（秒）上的操作。fly 用双击飞到指定场景，fit 按 0 回到整张画纸。
const ACTIONS = [
  [25.0, 'zoom', { x: 760, y: 470, ticks: 11 }],   // 滚轮放大到网点
  [28.6, 'drag', { from: [980, 520], to: [640, 430] }], // 拖拽平移，松手后惯性滑行
  [32.0, 'fit'],
  [33.6, 'fly', 'rose'],
  [39.0, 'fit'], [40.6, 'fly', 'king'],
  [46.0, 'fit'], [47.6, 'fly', 'lamplighter'],
  [53.0, 'fit'], [54.6, 'fly', 'fox'],
  [60.0, 'fit'], [61.6, 'fly', 'well'],
  [67.0, 'fit'], [68.6, 'fly', 'wall'],
  [74.0, 'fit'], [75.6, 'fly', 'star'],
];
const END = +process.env.END || 81;   // 结束时间（秒），试录时可用 END=10 缩短

const init = () => {
  let vnow = 1000;
  performance.now = () => vnow;
  let rafQ = [], rafId = 0;
  window.requestAnimationFrame = cb => { rafQ.push([++rafId, cb]); return rafId; };
  window.cancelAnimationFrame = id => { rafQ = rafQ.filter(x => x[0] !== id); };
  let p = 0;   // card visibility, eased like the page's CSS transition but on the virtual clock
  window.__step = (n, dt) => {
    for (let i = 0; i < n; i++) {
      vnow += dt;
      const q = rafQ; rafQ = [];
      for (const [, cb] of q) cb(vnow);
      const card = document.getElementById('card');
      if (card) {
        const on = card.classList.contains('on');
        p = Math.max(0, Math.min(1, p + (on ? 1 : -1) * dt / 500));
        const e = 1 - Math.pow(1 - p, 3);
        card.style.transition = 'none';
        card.style.opacity = String(e);
        card.style.transform = 'translateY(' + (16 * (1 - e)).toFixed(2) + 'px)';
      }
    }
  };
};

(async () => {
  fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errors = [], requests = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  page.on('request', r => requests.push(r.url()));
  await page.addInitScript(init);
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await page.waitForFunction('window.__lp && window.__step');
  const screenOf = id => page.evaluate(([id, W, H]) => {
    const L = window.__lp, m = L.metas.find(x => x.sc.id === id);
    return { x: (m.center.x - L.cam.x) * L.cam.zoom + W / 2, y: (m.center.y - L.cam.y) * L.cam.zoom + H / 2 };
  }, [id, W, H]);
  const log = fs.createWriteStream(path.join(OUT, 'frames.jsonl'));
  let step = 0, frame = 0, ai = 0;
  const t0 = Date.now();
  const advance = async n => { await page.evaluate(([n, dt]) => window.__step(n, dt), [n, DT]); step += n; };
  const shot = async () => {
    await page.screenshot({ path: path.join(OUT, 'frames', 'f' + String(frame).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 93 });
    const s = await page.evaluate(() => { const L = window.__lp, i = L.inspect ? L.inspect() : {}; const c = document.getElementById('card'); return { zoom: +L.cam.zoom.toFixed(3), focus: i.focus || null, tour: L.tour.index, card: c.classList.contains('on') ? c.querySelector('h2').textContent : null, errors: L.errors.length }; });
    log.write(JSON.stringify({ frame, vt: +(step * DT / 1000).toFixed(3), ...s }) + '\n');
    frame++;
  };
  while (step * DT / 1000 < END) {
    const vt = step * DT / 1000;
    while (ai < ACTIONS.length && vt >= ACTIONS[ai][0]) {
      const [, kind, arg] = ACTIONS[ai++];
      if (kind === 'fit') await page.keyboard.press('0');
      if (kind === 'fly') { const p = await screenOf(arg); await page.mouse.dblclick(p.x, p.y); }
      if (kind === 'zoom') {
        await page.mouse.move(arg.x, arg.y);
        for (let k = 0; k < arg.ticks; k++) { await page.mouse.wheel(0, -120); await advance(2); await shot(); }
      }
      if (kind === 'drag') {
        const [x0, y0] = arg.from, [x1, y1] = arg.to;
        await page.mouse.move(x0, y0); await page.mouse.down();
        for (let k = 1; k <= 10; k++) { await page.mouse.move(x0 + (x1 - x0) * k / 10, y0 + (y1 - y0) * k / 10); await advance(2); await shot(); }
        await page.mouse.up();
      }
    }
    await advance(2);
    await shot();
    if (frame % 300 === 0) console.log('frame', frame, 'vt', (step * DT / 1000).toFixed(1), 'real', ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  log.end();
  const errs = await page.evaluate(() => window.__lp.errors.slice());
  console.log('done frames', frame, 'vt', (step * DT / 1000).toFixed(2), 'real', ((Date.now() - t0) / 1000).toFixed(0) + 's');
  console.log('requests', JSON.stringify(requests), 'consoleErrors', JSON.stringify(errors), 'pageErrors', JSON.stringify(errs));
  await browser.close();
})();

// 从页面逐幅抽一帧，拼成 20 个场景的总览图：node tools/sheet.mjs docs/scenes.jpg
import { startServer, openApp, renderAt, ROOT } from './lib.mjs';
import fs from 'node:fs';
import path from 'node:path';
const out = path.resolve(process.argv[2] || path.join(ROOT, 'docs', 'scenes.jpg'));
const server = await startServer(0);
const { browser, page, errors } = await openApp(server, 0);
const meta = await page.evaluate(() => window.__meta());
const shots = [];
for (let i = 0; i < meta.scenes.length; i++) {
  const s = meta.scenes[i];
  const t = i === meta.scenes.length - 1 ? s.start + 10.35 : s.start + 1.4;
  await renderAt(page, t);
  const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
  shots.push('data:image/jpeg;base64,' + buf.toString('base64'));
}
const W = 2000, H = 900, CW = 400, CH = 225, cols = 5;
const p2 = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await p2.setContent('<body style="margin:0;background:#111"><canvas id="c" width="' + W + '" height="' + H + '"></canvas></body>');
const b64 = await p2.evaluate(async ({ shots, W, H, CW, CH, cols }) => {
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  ctx.fillStyle = '#141414'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < shots.length; i++) {
    const im = new Image(); im.src = shots[i]; await im.decode();
    const x = (i % cols) * CW, y = Math.floor(i / cols) * CH;
    ctx.drawImage(im, x + 2, y + 2, CW - 4, CH - 4);
    ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(x + 8, y + CH - 26, 46, 18);
    ctx.fillStyle = '#fff'; ctx.font = '700 11px Menlo, monospace'; ctx.fillText(String(i + 1).padStart(2, '0'), x + 15, y + CH - 13);
  }
  return cv.toDataURL('image/jpeg', 0.9).split(',')[1];
}, { shots, W, H, CW, CH, cols });
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.from(b64, 'base64'));
console.log(JSON.stringify({ out: path.relative(ROOT, out), scenes: shots.length, bytes: fs.statSync(out).size, pageErrors: errors.slice(0, 3) }));
await browser.close(); await server.close();

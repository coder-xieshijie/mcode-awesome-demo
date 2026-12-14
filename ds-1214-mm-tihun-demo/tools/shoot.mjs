// 截取任意时间点的一帧：node tools/shoot.mjs <秒> <输出.png>
import { startServer, openApp, renderAt } from './lib.mjs';
import path from 'node:path';
const t = parseFloat(process.argv[2] || '0');
const out = path.resolve(process.argv[3] || 'out/still.png');
const server = await startServer(0);
const { browser, page, errors } = await openApp(server, t);
await renderAt(page, t);
await page.screenshot({ path: out });
const meta = await page.evaluate(() => ({ errors: window.__errors ? window.__errors() : [], scenes: window.__meta ? window.__meta().scenes.length : 0 }));
console.log(JSON.stringify({ t, out, errors, runtimeErrors: meta.errors, scenes: meta.scenes }));
await browser.close(); await server.close();

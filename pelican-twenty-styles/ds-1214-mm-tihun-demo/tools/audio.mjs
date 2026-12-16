// 离线合成 60 秒配乐并写成 WAV：node tools/audio.mjs out/score.wav
import { startServer, openApp } from './lib.mjs';
import fs from 'node:fs';
import path from 'node:path';
const out = path.resolve(process.argv[2] || 'out/score.wav');
fs.mkdirSync(path.dirname(out), { recursive: true });
const server = await startServer(0);
const { browser, page, errors } = await openApp(server, 0);
const t0 = Date.now();
const res = await page.evaluate(() => window.__audioWav(48000));
fs.writeFileSync(out, Buffer.from(res.b64, 'base64'));
const ms = Date.now() - t0;
console.log(JSON.stringify({ out: path.relative(process.cwd(), out), bytes: fs.statSync(out).size, sampleRate: res.sampleRate, duration: res.duration, stats: res.stats, ms, errors: errors.slice(0, 5) }));
await browser.close(); await server.close();

// 从成片抽 20 个场景的中间帧，拼成 5×4 的总览图。
// 用法：node tools/sheet.mjs docs/demo.mp4 docs/scenes.jpg
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const input = path.resolve(process.argv[2] || 'docs/demo.mp4');
const out = path.resolve(process.argv[3] || 'docs/scenes.jpg');
fs.mkdirSync(path.dirname(out), { recursive: true });
if (!fs.existsSync(input)) { console.error('missing ' + input); process.exit(1); }
const frames = [];
for (let i = 0; i < 19; i++) frames.push((i + 1) * 75);   // 2.5s, 5.0s, ..., 47.5s
frames.push(1658);                                        // 55.27s，编辑器里已经画完
const expr = frames.map((n) => 'eq(n,' + n + ')').join('+');
const vf = "select='" + expr + "',scale=320:180,tile=5x4";
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', input, '-vf', vf, '-frames:v', '1', out], { stdio: 'inherit' });
process.exit(r.status || 0);

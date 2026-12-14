// 从成片抽 20 帧拼成 5×4 场景总览：node sheet.mjs docs/demo.mp4 docs/scenes.jpg
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const video = process.argv[2] || 'docs/demo.mp4';
const out = process.argv[3] || 'docs/scenes.jpg';
const tmp = path.resolve('out/sheet');
fs.mkdirSync(tmp, { recursive: true });
const times = [];
for (let k = 0; k < 20; k++) times.push(k < 19 ? 1.25 + k * 2.5 + 1.3 : 48.75 + 7.0);
times.forEach((t, i) => {
  const p = path.join(tmp, String(i + 1).padStart(2, '0') + '.jpg');
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', t.toFixed(3), '-i', video, '-frames:v', '1', '-vf', 'scale=480:270', '-q:v', '3', p], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status || 1);
});
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(tmp, '%02d.jpg'), '-vf', 'tile=5x4:padding=6:margin=6:color=0x14120f', '-frames:v', '1', '-q:v', '3', out], { stdio: 'inherit' });
process.exit(r.status || 0);

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const video = path.resolve(root, process.argv[2] || 'docs/demo.mp4');
const out = path.resolve(root, process.argv[3] || 'docs/scenes.jpg');
const times = [1.4, 2.62, 4.4, 6.62, 8.52, 10.6, 13.65, 15.35, 16.72];
const rawDir = path.resolve(root, 'out', 'sheet-raw');
fs.mkdirSync(rawDir, { recursive: true });
const shots = [];
for (const t of times) {
  const f = path.join(rawDir, 's-' + t.toFixed(2) + '.jpg');
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(t), '-i', video, '-frames:v', '1', '-q:v', '2', f]);
  if (r.status !== 0) throw new Error(r.stderr.toString());
  shots.push(f);
}
const r = spawnSync('python3', [path.join(root, 'tools', 'tile.py'), out, '3', '960', ...shots], { stdio: 'inherit' });
process.exit(r.status || 0);

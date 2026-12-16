import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const parts = [
  'src/00-head.html',
  'src/10-core.js',
  'src/20-world1-han.js',
  'src/21-world2-ink.js',
  'src/22-world3-cut.js',
  'src/23-world4-mech.js',
  'src/24-world5-cyber.js',
  'src/25-world6-pixel.js',
  'src/30-audio.js',
  'src/40-film.js',
  'src/99-tail.html'
];
let out = '';
for (const p of parts) out += fs.readFileSync(path.join(root, p), 'utf8') + '\n';
fs.writeFileSync(path.join(root, 'index.html'), out);
console.log('built index.html', (out.length / 1024).toFixed(1) + ' KiB');

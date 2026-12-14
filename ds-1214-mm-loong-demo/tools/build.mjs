import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const files = fs.readdirSync(src).filter(f => /^\d\d-.*\.(html|js)$/.test(f)).sort();
const out = files.map(f => {
  const body = fs.readFileSync(path.join(src, f), 'utf8');
  if (f.endsWith('.js')) return '\n/* ===== ' + f + ' ===== */\n' + body;
  return body;
}).join('\n');
fs.writeFileSync(path.join(root, 'index.html'), out);
console.log('built index.html', (out.length / 1024).toFixed(1) + ' KB from', files.length, 'files');

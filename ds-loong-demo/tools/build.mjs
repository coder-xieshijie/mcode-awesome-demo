import fs from 'fs';
import path from 'path';
const dir = path.dirname(new URL(import.meta.url).pathname);
const root = path.resolve(dir, '..');
const parts = ['00-head.html','10-core.js','20-worlds1.js','22-worlds2.js','23-worlds3.js','25-worlds4.js','26-worlds5.js','30-audio.js','40-film.js','99-tail.html'];
let out = '';
for (const p of parts) out += fs.readFileSync(path.join(root, 'src', p), 'utf8') + '\n';
fs.writeFileSync(path.join(root, 'index.html'), out);
console.log('built index.html', (out.length/1024).toFixed(1)+' KB');

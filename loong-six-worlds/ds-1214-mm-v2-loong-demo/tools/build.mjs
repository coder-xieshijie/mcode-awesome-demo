import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const order = fs.readdirSync(src).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
let js = '';
for (const f of order) { js += '\n/* ===== ' + f + ' ===== */\n' + fs.readFileSync(path.join(src, f), 'utf8') + '\n;\n'; }
const css = fs.readFileSync(path.join(src, 'style.css'), 'utf8');
let html = fs.readFileSync(path.join(src, 'template.html'), 'utf8');
html = html.replace('/*__CSS__*/', () => css).replace('/*__JS__*/', () => js);
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log('built index.html', (html.length / 1024).toFixed(1) + ' KB', 'from', order.length, 'JS modules:', order.join(', '));

import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outfile = path.join(root, 'index.html');

const result = await build({
  entryPoints: [path.join(root, 'src/main.js')],
  bundle: true,
  format: 'iife',
  minify: process.env.MINIFY !== '0',
  write: false,
  target: ['chrome110', 'safari16'],
  legalComments: 'none',
  logLevel: 'warning'
});
const js = result.outputFiles[0].text;
const css = await readFile(path.join(root, 'src/style.css'), 'utf8');
let html = await readFile(path.join(root, 'src/index.template.html'), 'utf8');
html = html.replace('/*__CSS__*/', () => css).replace('/*__JS__*/', () => js.replace(/<\/script/gi, '<\\/script'));
await writeFile(outfile, html);
console.log(`built index.html ${(html.length / 1024).toFixed(0)} KB`);

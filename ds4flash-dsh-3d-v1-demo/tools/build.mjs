import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'out');
await mkdir(outDir, { recursive: true });

await build({
  entryPoints: [resolve(root, 'src/main.js')],
  bundle: true,
  format: 'iife',
  minify: true,
  target: ['es2020'],
  outfile: resolve(outDir, 'app.js'),
  legalComments: 'none',
  logLevel: 'info',
});

const [template, css, js] = await Promise.all([
  readFile(resolve(root, 'src/index.template.html'), 'utf8'),
  readFile(resolve(root, 'src/style.css'), 'utf8'),
  readFile(resolve(outDir, 'app.js'), 'utf8'),
]);
const html = template
  .replace('/*__CSS__*/', () => css)
  .replace('/*__JS__*/', () => js.replace(/<\/script/gi, '<\\/script'));
await writeFile(resolve(root, 'index.html'), html);
console.log(`index.html written (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB)`);

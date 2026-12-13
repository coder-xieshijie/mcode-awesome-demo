import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const core = readFileSync(join(root, 'vendor/three.core.min.js'), 'utf8');
const lib = readFileSync(join(root, 'vendor/three.module.min.js'), 'utf8');
const game = ['src/game.js', 'src/hud.js', 'src/auto.js', 'src/main.js']
  .map((p) => readFileSync(join(root, p), 'utf8'))
  .join('\n\n');
const tpl = readFileSync(join(root, 'src/index.template.html'), 'utf8');

for (const [name, text] of [['three.core', core], ['three.module', lib], ['game code', game]]) {
  if (text.includes('</script')) throw new Error(name + ' contains a closing script tag');
  if (text.includes('/*__THREE')) throw new Error(name + ' contains a build marker');
}
const out = tpl
  .split('/*__THREE_CORE__*/').join(core)
  .split('/*__THREE__*/').join(lib)
  .split('/*__GAME__*/').join(game);
writeFileSync(join(root, 'index.html'), out);
console.log('built index.html: ' + (out.length / 1024).toFixed(0) + ' KB');

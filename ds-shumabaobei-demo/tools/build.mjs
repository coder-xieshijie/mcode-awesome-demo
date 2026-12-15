import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const files = fs.readdirSync(src).filter(f => /^\d\d-.*\.(html|js)$/.test(f)).sort();
let head = '';
let tail = '';
const js = [];
for (const f of files) {
  const body = fs.readFileSync(path.join(src, f), 'utf8');
  if (f.endsWith('-head.html')) head = body;
  else if (f.endsWith('-tail.html')) tail = body;
  else js.push('/* ===== ' + f + ' ===== */\n' + body);
}
const audioPath = path.join(root, 'assets', 'audio', 'final-mix.mp3');
let audioTag = '';
if (fs.existsSync(audioPath)) {
  const b64 = fs.readFileSync(audioPath).toString('base64');
  audioTag = '<script>window.__AUDIO_SRC="data:audio/mpeg;base64,' + b64 + '";</script>\n';
} else {
  audioTag = '<script>window.__AUDIO_SRC="";</script>\n';
}
const html = head + audioTag + '<script>\n' + js.join('\n') + '\n</script>\n' + tail;
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log('built index.html', (html.length / 1024).toFixed(1) + ' KB from', files.length, 'files; audio:', fs.existsSync(audioPath) ? 'embedded' : 'none');

// 把 p5、p5.brush、所有源头文件打成单文件 index.html（零外部请求）
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const core = ['src/core/util.js', 'src/core/rig.js', 'src/core/kit.js', 'src/core/brushlab.js', 'src/core/registry.js'];
const eras = fs.readdirSync(path.join(root, 'src/eras'))
  .filter(f => /^\d\d-.*\.js$/.test(f)).sort()
  .map(f => 'src/eras/' + f);
const tail = ['src/core/audio.js', 'src/core/film.js', 'src/main.js'];

const p5 = read('node_modules/p5/lib/p5.min.js');
const p5brush = read('node_modules/p5.brush/dist/p5.brush.js');
const css = read('src/style.css');
const script = [...core, ...eras, ...tail].map(f => `/* ==== ${f} ==== */\n` + read(f)).join('\n\n');

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>白鹈鹕穿过二十幅画 · Twenty Worlds for One Pelican</title>
<style>${css}</style>
</head>
<body>
<div id="stage">
  <canvas id="film"></canvas>
  <div id="loader">
    <div id="loader-title">白 鹈 鹕 穿 过 二 十 幅 画</div>
    <div id="loader-line"><div id="loader-bar"></div></div>
    <div id="loader-text">准备画笔…</div>
  </div>
  <div id="hint">空格 播放/暂停 · ←→ 换一幅 · M 静音 · H 字幕 · F 全屏 · 点击进度条跳转</div>
</div>
<script>/* 屏蔽 p5 2.x 对 ./<locale>.json 与 CDN 译文的请求，保证单文件零网络 */
(function(){const f=window.fetch;window.fetch=function(u){const s=String(u);if(/\\.json($|\\?)/.test(s))return Promise.reject(new Error('locale fetch disabled'));return f.apply(this,arguments);};})();</script>
<script>${p5}</script>
<script>${p5brush}</script>
<div id="brushhost" style="position:fixed;left:-99999px;top:0;width:1px;height:1px;overflow:hidden"></div>
<script>
(function(){
${script}
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(root, 'index.html'), html);
const kb = (Buffer.byteLength(html) / 1024).toFixed(0);
console.log(`index.html ${kb} KB · ${eras.length} eras`);

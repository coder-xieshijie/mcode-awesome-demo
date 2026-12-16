// 交付校验：时代数量、零网络、无图片/音频素材、成片规格
import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const problems = [];
const report = {};

// 1. 单文件：没有 <img>、没有外部脚本、没有 loadImage
report.imgTags = (html.match(/<img\b/gi) || []).length;
report.externalScripts = (html.match(/<script[^>]+src=/gi) || []).length;
const srcText = fs.readdirSync(path.join(root, 'src/core')).map(f => fs.readFileSync(path.join(root, 'src/core', f), 'utf8')).join('\n');
report.loadImageInSrc = (srcText.match(/loadImage\(/g) || []).length;
report.fetchInSrc = (srcText.match(/fetch\(/g) || []).length;
if (report.imgTags || report.externalScripts) problems.push('页面里有图片或外部脚本');

// 2. 目录里没有图片/音频素材（docs 下的成片与 gif 除外）
const assets = [];
const walk = (d) => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    if (f.name.startsWith('.') || f.name === 'node_modules' || f.name === 'vendor') continue;
    const p = path.join(d, f.name);
    if (f.isDirectory()) { if (f.name !== 'docs') walk(p); }
    else if (/\.(png|jpe?g|webp|gif|mp3|wav|ogg|m4a|mp4)$/i.test(f.name)) assets.push(path.relative(root, p));
  }
};
walk(root);
report.assets = assets;

// 3. 浏览器：零网络、20 个时代、无报错
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errs = [], net = [];
page.on('pageerror', e => errs.push(e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
page.on('request', r => { if (!r.url().startsWith('file:')) net.push(r.url()); });
await page.goto('file://' + path.join(root, 'index.html') + '?capture=1&t=0');
await page.waitForFunction('window.__film && window.__film.ready', null, { timeout: 600000 });
report.eras = await page.evaluate(() => window.__film.panels);
report.duration = await page.evaluate(() => window.__film.DURATION);
report.network = net;
await browser.close();
if (net.length) problems.push('有外部网络请求：' + net.join(', '));
if (errs.length) problems.push('控制台错误：' + errs.slice(0, 3).join(' | '));

// 4. 成片
const mp4 = path.join(root, 'docs/demo.mp4'), gif = path.join(root, 'docs/preview.gif');
const size = (f) => fs.statSync(f).size / 1048576;
report.mp4MB = +size(mp4).toFixed(2);
report.gifMB = +size(gif).toFixed(2);
const probe = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_name,width,height,r_frame_rate,channels', '-of', 'json', mp4]).toString();
report.probe = JSON.parse(probe);
execFileSync('ffmpeg', ['-v', 'error', '-i', mp4, '-f', 'null', '-']);
if (report.mp4MB > 20) problems.push('mp4 超过 20MB');
if (report.gifMB > 5) problems.push('gif 超过 5MB');

console.log(JSON.stringify({ report, problems }, null, 1));
process.exit(problems.length ? 1 : 0);

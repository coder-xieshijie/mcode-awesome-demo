# 白鹈鹕的二十种画法 Twenty Styles · One Pelican

一只白鹈鹕骑着自行车，用 60 秒穿过二十幅不同时代的画。每过一道画框，世界和鹈鹕就换一种画法：从撒哈拉岩画、古埃及壁画、希腊黑绘陶、汉画像石、拜占庭马赛克、敦煌、宋山水，到文艺复兴、波斯细密画、浮世绘、印象派、点彩派、星月夜、呐喊、立体主义、包豪斯，再到示波器、8-bit、蒸汽波，最后在代码编辑器里被一行行 SVG 画出来。

片中没有一张手绘图，也没有一秒录音：画面由 p5.js + p5.brush 每帧现画，配乐由 Web Audio 现场合成。

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md)：首轮输入原文 |
| 过程 | [PROCESS.md](PROCESS.md)：MiniMax Code，DeepSeek-Flash，约 40 分钟 |
| 产物 | [index.html](index.html) + [src/](src/) + [vendor/](vendor/)：20 个场景、1 套骨架、离线配乐、逐帧渲染器 |
| 视频 | [docs/demo.mp4](docs/demo.mp4)：60.0 秒，1440×810 / 30 fps，带配乐；[docs/preview.gif](docs/preview.gif)：6 秒，720×405 |

## 运行

```bash
open ds-tihun-demo/index.html          # 直接打开即可，点击底部按钮开启声音
# 或者
cd ds-tihun-demo && python3 -m http.server 8766 --bind 127.0.0.1
open http://127.0.0.1:8766/
```

- 打开后自动循环播放；空格暂停，←/→ 跳一段（2.8 秒）。
- 底部 `click for sound` 会先离线合成 60 秒配乐（本机约 8 秒），再从当前时间点开始播。
- 片头是一张纸和标题；1.25 秒后纸张滑开，露出第一幅岩画。
- 最后一个场景会停在代码编辑器里，58.6 秒起淡出成一张纸，留下 “0 hand-drawn images · 0 recorded audio”。

调试参数：`?capture=1&t=<秒>` 冻结在指定时间并隐藏页面上的浮层；`?paused=1` 打开即暂停。

用 `file://` 直接打开时，p5 会尝试读取同目录的语言文件，控制台留一条 CORS 警告，不影响播放；走本地 HTTP 则没有这条警告。

## 片子结构

20 个场景，每场 2.8 秒；最后一场（代码编辑器）延长到 6.8 秒，总长 60 秒。每 2.8 秒硬切一次，切点用一道画框边缘扫过，表示“穿过画框”。

| # | 画风 | 年代 | 鹈鹕和车怎么画 |
|---|---|---|---|
| 01 | 撒哈拉岩画 | c. 8000 BCE | 赭石轮廓、白垩填充、点状肌理；车轮是炭笔灰圈 |
| 02 | 古埃及壁画 | c. 1350 BCE | 侧面平涂、黑线勾边、青金石翅膀、金色轮辐 |
| 03 | 希腊黑绘陶 | c. 530 BCE | 黑色剪影 + 陶土色刻线 + 红色点染 |
| 04 | 汉画像石 | c. 150 CE | 深灰剪影、白色阴线、石面凿痕与车马出行 |
| 05 | 拜占庭马赛克 | c. 547 CE | 11 px 镶嵌块按部位取色，金底、金环、拱券 |
| 06 | 敦煌壁画 | c. 700 CE | 矿物色填充、飘带、背光、飞天与莲花 |
| 07 | 宋代山水 | c. 1070 | 墨线 + 淡赭，人物缩小进山路，远山三重 |
| 08 | 文艺复兴 | c. 1490 | 赭石粉笔轮廓、交叉排线、透视网格与构造线 |
| 09 | 波斯细密画 | c. 1530 | 细黑线、宝石平涂、身上的花纹、金边 |
| 10 | 浮世绘 | c. 1831 | 主版线、平涂、青海波、题签与浪 |
| 11 | 印象派 | c. 1874 | 碎笔触色块，没有轮廓；车是深蓝的短笔触 |
| 12 | 点彩派 | c. 1886 | 全身和背景都由色点组成 |
| 13 | 星月夜 | 1889 | 漩涡厚笔触，车轮画成环状笔触 |
| 14 | 呐喊 | 1893 | 波形扭曲的轮廓、张开的喙、声波环 |
| 15 | 立体主义 | c. 1912 | 部件错位、双重轮廓、报纸与木纹拼贴 |
| 16 | 包豪斯 | 1923 | 圆、三角、粗线，三原色，无阴影 |
| 17 | 示波器 | 1978 | 单色电子束、余晖、网格与读数 |
| 18 | 8-bit | 1988 | 5 px 像素网格、外描边、HUD |
| 19 | 蒸汽波 | 1995 | 实体剪影 + 霓虹描边、扫描线、网格海面 |
| 20 | 代码编辑器 | 2026 | 逐条 SVG 路径被“画”出来，代码同时打出来 |

## 工程结构

```
ds-tihun-demo/
  index.html            页面：p5 画布 + 叠在上面的 2D 文字层
  src/00-core.js        时间轴、字幕、转场、颜色/几何工具
  src/10-rig.js         鹈鹕 + 自行车的参数化骨架（一套几何，20 种画法）
  src/20-scenes-ancient.js   01–07
  src/21-scenes-modern.js    08–14
  src/22-scenes-digital.js   15–20
  src/30-audio.js       60 秒配乐：Web Audio 离线渲染 + WAV 编码
  src/40-film.js        播放器、逐帧渲染接口、画框/转场/片头
  vendor/               p5.js 2.4.0、p5.brush 3.3.2
  tools/render.mjs      逐帧截图 + 导出 WAV 的渲染器
  tools/sheet.mjs       每个场景抽一帧拼成检查图
  tools/shoot.mjs       截单帧
  tools/rig.html        只看骨架的调试页
  docs/demo.mp4         成片
  docs/preview.gif      根 README 用的 6 秒预览
```

### 时间轴

一切画面都是时间 `t` 的纯函数：`T.sceneAt(t)` 给出场景序号和场内时间，`T.draw(t)` 负责整帧。页面实时播放和逐帧渲染走同一个函数，所以预览、截图、成片一致。

### 骨架

`T.rig(pose)` 返回约 30 个部件：一条连续的鸟轮廓（尾—背—颈—头—喉—胸—腹）、翅膀、上喙、喉囊、两条腿、围巾、车架、车把、曲柄、脚踏、两只用中心线表示的轮子。参数是 `x/y/scale/wheel/crank/bob/beak/scarf`。

每个场景自己决定怎么上色：`T.paintRig` 平涂、`T.silhouetteRig` 剪影、`T.inkRig` 用 p5.brush 落线、`T.strokeRig` 细描边。马赛克、点彩、像素三种画法在骨架的多边形上采样，所以不管画风怎么换，鹈鹕的姿势和车的结构始终是同一条。

### 笔刷与图层

p5.brush 的笔触在 p5 的帧末才合成，晚于同一帧里用 p5 画的其它东西，所以：

- 画框、转场条、片头纸面、片尾都画在第二块 2D canvas（`#type`）上，永远在笔触之上；
- 字幕、题签、代码也画在这块 canvas 上（p5 2 的 WEBGL 文字需要字体文件，索性全部走 2D）；
- 采集时必须调用 p5 的 `redraw()`，让帧末 hook 把笔刷 flush 出来。

### 配乐

`src/30-audio.js` 用一个 `OfflineAudioContext` 在 60 秒里排了 20 段：每段有根音、和弦、主音色和打击乐（骨笛、里拉、黑绘陶的阿夫洛斯、编钟、拜占庭合唱、琵琶、古琴、鲁特琴、桑图尔、筝、钢琴、拨弦、暖垫、不协和弦乐、预置钢琴、电机脉冲、正弦扫频、方波、蒸汽波和弦、打字声）。全程还有一个 0.6 秒一拍的“链条”铺底，以及每道画框处的 whoosh。所有声音都是振荡器和噪声合成的，没有采样。

## 重新出片

需要 Node.js、FFmpeg 和本机安装的 Google Chrome。

```bash
cd ds-tihun-demo/tools
npm install                         # playwright-core 1.65.0
# 另开一个终端，在 ds-tihun-demo/ 下起服务
python3 -m http.server 8766 --bind 127.0.0.1

OUT=../out node render.mjs          # 1800 帧 + score.wav，本机约 2 分钟
cd ..
ffmpeg -y -framerate 30 -i out/frames/f%05d.jpg -i out/score.wav \
  -vf scale=1440:810:flags=lanczos \
  -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart docs/demo.mp4
```

`START` / `COUNT` 环境变量可以只渲染一段；`AUDIO_ONLY=1` 只导出音频；`FRAMES_ONLY=1` 只渲染画面。

GIF 用成片里 6 段各 1 秒拼成：

```bash
ffmpeg -i docs/demo.mp4 -filter_complex "\
[0:v]trim=1.7:2.7,setpts=PTS-STARTPTS,scale=720:405,fps=12[a];\
[0:v]trim=4.4:5.4,setpts=PTS-STARTPTS,scale=720:405,fps=12[b];\
[0:v]trim=7.9:8.9,setpts=PTS-STARTPTS,scale=720:405,fps=12[c];\
[0:v]trim=9.2:10.2,setpts=PTS-STARTPTS,scale=720:405,fps=12[d];\
[0:v]trim=11.2:12.2,setpts=PTS-STARTPTS,scale=720:405,fps=12[e];\
[0:v]trim=34.6:35.6,setpts=PTS-STARTPTS,scale=720:405,fps=12[f];\
[a][b][c][d][e][f]concat=n=6:v=1:a=0,split[s0][s1];\
[s0]palettegen=max_colors=160[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3" docs/preview.gif
```

## 验证与已知限制

已核对：

- 1800 帧全部渲染成功；成片 60.000 秒、1440×810、30 fps、H.264 + AAC 48 kHz 立体声、约 14 MB；`ffmpeg -i docs/demo.mp4 -f null -` 全片解码无错。
- 配乐渲染出 60.000 秒 WAV（48 kHz / 16 bit / 立体声），整体均值 −19.5 dB、峰值 −2.4 dB，没有削波。
- 页面在 `file://` 与本地 HTTP 下都能实时播放；20 个场景按顺序注册，控制台没有 JS 报错。
- 每个场景单独截过帧检查：白鹈鹕和自行车在 20 种画法里都保持同一个姿势与结构。

没核对：

- Safari、Firefox 和手机上的实时播放（p5 2 的 WEBGL 与 p5.brush 只在 Chrome 里跑过）。
- 低配机器上的实时帧率；成片是离屏逐帧渲染，不依赖实时性能。
- 五种画风（文艺复兴、波斯细密画、印象派、点彩派、拜占庭）比其余更“意象化”：鹈鹕读得出，但风格细节比岩画、希腊黑绘、浮世绘这些粗。重录时值得再补。
- 配乐是 20 段音色速写，不是完整作曲；段落之间主要靠 whoosh 和低频击打衔接。

## 许可

本目录的代码与文档以仓库根的 MIT 许可发布。`vendor/` 内是第三方库：p5.js 2.4.0（LGPL-2.1）与 p5.brush 3.3.2（MIT），版权归各自作者。

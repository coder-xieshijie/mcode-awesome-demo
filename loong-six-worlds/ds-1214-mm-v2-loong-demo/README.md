# 龙行六界 · Loong Through Six Worlds

一条东方龙沿一条连续的闭合航迹飞过六个带画框的世界：每跨过一道画框，世界和龙同时换成另一种材质，但脊柱相位与航迹不变，所以切线左右两半能对上。全片 51.5 秒，一个 `index.html` 文件，Canvas 2D + 原生 JS + Web Audio，零外部素材、零运行时网络请求。

![六界与结尾画廊](docs/gallery.jpg)

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md)：首轮输入原文 |
| 过程 | [PROCESS.md](PROCESS.md)：环境、阶段、调优与验证，约 30 分钟 |
| 产物 | [index.html](index.html)：单文件成片（约 300 KB）；[src/](src/) 为构建源 |
| 视频 | [docs/demo.mp4](docs/demo.mp4)：51.5 秒，1280×720 / 30 fps，带配乐；[docs/preview.gif](docs/preview.gif)：4.9 秒预览 |

## 运行

```bash
open loong-six-worlds/ds-1214-mm-v2-loong-demo/index.html
# 或
cd loong-six-worlds/ds-1214-mm-v2-loong-demo && python3 -m http.server 8787 --bind 127.0.0.1
open http://127.0.0.1:8787/
```

- 打开即自动播放，默认静音；点右下“开启声音”后由 Web Audio 现场合成配乐。
- 空格播放/暂停（结束后为“重播”），点击画面也可播放/暂停；`←` / `→` 快退/快进 2 秒；`M` 开关声音；`F` 或双击画面全屏；时间轴可拖动，刻度下的“汉 / 宋 / 剪纸 / 机关 / 霓虹 / 像素 / 画廊”可点击跳转。
- 播放 3 秒无操作后控件自动隐藏，移动鼠标或按键唤回；暂停时控件常驻。
- 调试/录制参数：`?capture=1` 隐藏控件并把舞台固定在 1280×720；`?capture=1&t=27.5` 冻结在指定时刻；`window.__loong.renderAt(t)` 可逐帧渲染。

## 六界与时间轴

| 时间 | 内容 | 龙怎么画 |
|---|---|---|
| 0.0–1.0 s | 片头 `《龙行六界》` | 同一副骨架的金线变体，在标题文字后方游动 |
| 1.0–8.5 s | 壹 · 汉画像石拓片 | 墨黑剪影 + 纸色阴刻线：双轮廓、瓦片弧、腹甲、背刺、点簇；纸纤维与凿痕底图 |
| 8.5–16.0 s | 贰 · 宋人山水 | 先从 1.0 缩到 0.5 倍隐入雾中，2.8–4.5 s 再放大到 1.08 倍显鳞；湿晕外扩、干笔鬃须、题字与朱印 |
| 16.0–23.5 s | 叁 · 北方剪纸窗花 | 16 段带铆钉的镂空纸片 + 锯齿背鳍 + 分节纸须；只用 4 个平涂色，严格 12 fps 步进 |
| 23.5–31.0 s | 肆 · 机关木龙 | 15 片铜/钢/青铜甲片，背部与关节齿轮旋转，液压活塞、烟管鬃毛、钢缆须、管道鹿角、尾喷口 |
| 31.0–38.5 s | 伍 · 霓虹夜行 | 深色玻璃体 + 青色轮廓/品红腹缝/发光鳞格，6 片全息背鳍、光纤须、漂浮字；湿街招牌与雨 |
| 38.5–46.0 s | 陆 · 八位游龙 | 320×180、16 色整数像素，HUD 心数/分数/波次/时间；沿途 5 枚金币，5.25 s 吃到珍珠触发 1UP! |
| 46.0–51.5 s | 结尾 | 2×3 画廊墙，六个金边画框依次弹入，每幅都是该世界真实渲染器在英雄时刻的 640×360 快照 |

每界 7.5 秒，正好是航迹周期（`RIG_PERIOD = 7.5`），所以每次切界都落在同一相位；换界的 0.85 秒里，一根雕花画框条从左扫到右，左侧是旧世界、右侧是新世界，两边用**同一个 rig 对象**绘制。剪纸界用 `floor(t·12)/12` 同时量化两侧的 rig，避免 12 fps 与平滑世界在切线处错位。片头也有龙（金线版），因此连“片头 → 汉界”的第一次切线也是左右对齐的。

## 一套骨架

`src/10-rig.js` 的 `buildRig(rigT, scale)` 输出：56 个脊柱采样帧（坐标、半径、切向、法向）、头部姿态与下颌开合、四条带爪的肢体（三段 + 四爪，按异相正弦划水）、10 缕鬃毛、4 缕尾焰、2 根长须、3 缕颌须、两副鹿角、30 个背脊挂点和驼峰状横向波。所有装饰位置都由脊柱弧长回溯得到；时间同时驱动关节、须、鬃、角、尾、波与齿轮。各世界的渲染器只消费这份 rig：不修改它，只决定用什么材质、线宽、光或像素去画。

## 配乐

- 一个 16 步五声主题动机在六界换乐器、换音阶、换节奏：汉（D 宫 · 编钟 + 框鼓）、宋（D 羽 · 古琴 + 箫 + 低音持续）、剪纸（G 宫 · 唢呐 + 琵琶 + 木鱼/小鼓）、机械（E 羽 · 金属音条 + 锯齿低音 + 棘轮）、赛博（F# 羽 · 锯齿/方波琶音 + 延迟回声 + 三和弦 Pad + 噪声军鼓）、像素（C 宫 · 方波主旋律 + 三角波和声/低音 + 噪声鼓）。
- 每次换界（1.0、8.5、16.0、23.5、31.0、38.5、46.0 s）都有一记木鱼 + 铜钟 + 低鼓；片头是低音大钟，结尾是 D 大调 Pad 与钟琴。
- 实时调度采用 0.16 s 预读；暂停、拖动、跳章都会重建总线并重排，旧总线的混响尾音保留 0.2 秒后断开。混响脉冲响应、白噪声缓冲与所有音符全部由代码生成。

## 工程结构

```
loong-six-worlds/ds-1214-mm-v2-loong-demo/
  index.html              单文件成片（由 tools/build.mjs 拼合 src/ 生成，不引用任何本地或网络资源）
  src/
    00-core.js            常量、数学、RNG、路径工具
    10-rig.js             共享龙骨、头部几何、7.5 s 周期闭合航迹
    20-title.js           1 s 片头 + 同一骨架的金线龙
    21-han.js             汉画像石拓片渲染器
    22-song.js            宋人山水渲染器（含 songScale / emerge）
    23-papercut.js        北方剪纸渲染器（纯平涂、镂空、铆钉、12 fps）
    24-mech.js            机械龙与工坊渲染器
    25-cyber.js           赛博夜城与霓虹龙渲染器
    26-pixel.js           320×180 像素缓冲、点阵字体与 8-bit 游戏渲染器
    28-gallery.js         结尾 2×3 画廊与缓存投影
    30-audio.js           Web Audio 合成器、实时调度、离线 WAV 渲染
    40-player.js          时间轴、换界条、自动播放、控件、键盘、录制 API
    template.html, style.css
  tools/
    build.mjs             拼合 src/ → index.html
    audio.mjs             离线渲染 48 kHz 立体声配乐 WAV
    render.mjs            无头 Chrome 逐帧截图 → ffmpeg H.264 + AAC
    gif.sh                从成片剪 4.9 s 预览 GIF
    check-sweep.mjs       全时间轴 25 ms 步进扫描（检查渲染异常与世界数量）
    check-ui.mjs          实时自动播放、暂停、声音、拖动、结尾状态检查
    check-perf.mjs        按世界/换界实测帧率与 JS 绘制耗时（可传 DPR 参数）
    package.json          playwright-core 依赖声明
  docs/
    demo.mp4              51.5 s，1280×720 / 30 fps，约 14 MB
    preview.gif           4.9 s 预览，约 1.7 MB
    gallery.jpg / title.jpg
  PROMPT.md, PROCESS.md, README.md
```

## 重新构建与出片

需要 Node.js、ffmpeg 和本机 Google Chrome。脚本使用相对路径。

```bash
# 修改 src/ 后重新生成单文件
node tools/build.mjs

# 安装录制依赖（本机已有 Playwright 缓存时可跳过）
cd tools && npm install --cache .npm-cache && cd ..

# 离线渲染配乐 → out/score.wav（约 6 s）
node tools/audio.mjs out/score.wav

# 逐帧渲染 1545 帧并合成成片（约 45 s）
node tools/render.mjs docs/demo.mp4

# 预览 GIF
sh tools/gif.sh
```

`out/` 与 `tools/node_modules` 已在 `.gitignore` 中排除。修改 `src/` 后必须重新运行 `node tools/build.mjs`，否则 `index.html` 不会变化。

## 验证

- 单文件：`index.html` 306,952 字节；grep 无 `http(s)://`、`<link>`、外链 `<script src>`、`url(`、`@import`、`fetch(`、`XMLHttpRequest`、`new Image`；无头 Chrome 访问日志只出现 `index.html` 本身。
- 全时间轴：以 25 ms 步长渲染 0–51.5 s 共 2061 帧，0 异常，`WORLDS.length === 6`，时长 51.5 s。
- 剪纸约束：`src/23-papercut.js` 无 `.stroke(`、`lineWidth`、`Gradient`、`rgba(`、`globalAlpha`；仅 4 个十六进制平涂色与 `fill` / `fillText`。
- 实时交互（无头 Chrome，`?t=27.5` 与自动播放两种入口）：2 秒后播放时钟 2.02 s；空格暂停生效；点声音按钮后进入开启态并持续播放，无控制台错误；滑杆 `input` 跳到 43.2 s；结尾停在 51.5 s、按钮变重播、时间读数 `00:52`。
- 帧率（headless Chrome 60 Hz，DPR 1 与 DPR 2 两轮）：片头、六界、五处世界换界、像素换画廊、画廊全部平均 60.0–60.6 fps；除片头首帧偶有一次 33.3 ms 外，最大帧间隔 16.8 ms；单帧 JS 绘制 0.09–0.90 ms。
- 成片 `docs/demo.mp4`：51.500 s，1280×720，30 fps，H.264 yuv420p bt709 tv range，AAC 48 kHz 立体声，14,629,415 字节；全片解码无错；音轨积分响度 -16.7 LUFS、LRA 5.2 LU；`ffmpeg` 生成，`out/score.wav` 原始离线渲染峰值 0.594、RMS 0.0509（归一化前）。
- 预览 GIF：4.91 s、640×360、12 fps、1.71 MB。

## 已知限制

- 配乐没有经过人工试听，只通过离线波形（分段 RMS、峰值、LUFS/LRA）和实时调度无报错做了核对。
- 只在 macOS 的 Chrome 158（无头）里验证；Safari、Firefox、手机和低配设备未测。
- 中文题签依赖系统的宋体 / 黑体回退，不同系统上字形会略有差别；像素世界用自绘 5×7 点阵字体，不依赖字体。
- 龙身沿航迹切线整体旋转，因此飞过向左的上弧段时呈翻卷/腹面朝上的姿态，没有做侧视镜像翻转；六个世界里这属于有意的盘旋构图。
- 结尾从像素世界擦入画廊时，换界条会先揭开半幅深色墙面，画框在约 0.4 s 内依次出现。
- 成片由无头 Chrome 的 CDP 截图（JPEG q95）经 ffmpeg 转 H.264 / yuv420p，与实时画布不是逐像素一致；实时页面在 DPR > 1.5 的设备上按 1.5× 封顶渲染。

## 许可

本目录的代码与文档以仓库根的 MIT 许可发布。没有第三方素材、字体文件或音频采样；`tools/node_modules` 里的 playwright-core 仅用于开发期录制，不随单文件分发。

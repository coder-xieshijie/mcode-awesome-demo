# mcode-awesome-demo

[English](README.md) | **简体中文**

用 MiniMax Code（MCode）制作的 demo 仓库。每个子目录是一个独立案例，留下四样东西：给模型的 prompt、执行过程、产物、演示视频，用于现场演示、录屏和回看。

| [余烬防线](pixel-game-demo/README.md) | [火把地牢](torchlight-depths/README.md) | [小王子](little-prince/README.md) | [转运军团复刻](slotbound-remake/README.md) | [葡萄建模](grape-blender/README.md) | [天空之城](sky-city-blender/README.md) | [葡萄 · three.js](grape-threejs/README.md) | [M4 看板娘 Live2D](nanobanana-live2d/README.md) | [第一人称马里奥](ds-m4-malia-demo/README.md) | [白鹈鹕的二十种画法](ds-tihun-demo/README.md) | [最后的灯](m4-light-demo/README.md) | [鹈鹕骑行 · 二十幅画](m4-tihun-demo/README.md) | [像素巫师](ds-m4-wizard-demo/README.md) | [最后一枚符文](ds-wizard-demo/README.md) | [龙行六界](ds-loong-demo/README.md) | [画框之间](ds-1214-tihun-demo/README.md) | [龙行六界 · 六材一骨](ds-1214-mm-loong-demo/README.md) | [二十道画框](ds-1214-mm-tihun-demo/README.md) | [白鹈鹕 · 二十种画法](ds-1214-mm-internal-tihun-demo/README.md) | [究极进化](ds-shumabaobei-demo/README.md) | [年度判决书](o55-year-demo/README.md) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ![余烬防线](pixel-game-demo/docs/preview.gif) | ![火把地牢](torchlight-depths/docs/preview.gif) | ![小王子](little-prince/docs/preview.gif) | ![转运军团复刻](slotbound-remake/docs/preview.gif) | ![葡萄建模](grape-blender/docs/preview.gif) | ![天空之城](sky-city-blender/docs/preview.gif) | ![葡萄 · three.js](grape-threejs/docs/preview.gif) | ![M4 看板娘 Live2D](nanobanana-live2d/docs/preview.gif) | ![第一人称马里奥](ds-m4-malia-demo/docs/preview.gif) | ![白鹈鹕的二十种画法](ds-tihun-demo/docs/preview.gif) | ![最后的灯](m4-light-demo/docs/preview.gif) | ![鹈鹕骑行](m4-tihun-demo/docs/preview.gif) | ![像素巫师](ds-m4-wizard-demo/docs/preview.gif) | ![最后一枚符文](ds-wizard-demo/docs/preview.gif) | ![龙行六界](ds-loong-demo/docs/preview.gif) | ![画框之间](ds-1214-tihun-demo/docs/preview.gif) | ![龙行六界 · 六材一骨](ds-1214-mm-loong-demo/docs/preview.gif) | ![二十道画框](ds-1214-mm-tihun-demo/docs/preview.gif) | ![白鹈鹕 · 二十种画法](ds-1214-mm-internal-tihun-demo/docs/preview.gif) | ![究极进化](ds-shumabaobei-demo/docs/preview.gif) | ![年度判决书](o55-year-demo/docs/preview.gif) |

## 索引

| 目录 | 作品 | 类别 | 模型与工具 | 日期 | prompt | 过程 | 产物 | 视频 |
|---|---|---|---|---|---|---|---|---|---|
| [`pixel-game-demo`](pixel-game-demo/README.md) | 余烬防线 Emberline | 2D 像素塔防 | MiniMax M4，Godot 4.7、Node.js（pixelfx） | 2026-11-30 | [PROMPT.md](pixel-game-demo/PROMPT.md) | [PROCESS.md](pixel-game-demo/PROCESS.md) · 约 4 小时 | [README](pixel-game-demo/README.md) | [demo.mp4](pixel-game-demo/docs/demo.mp4) |
| [`torchlight-depths`](torchlight-depths/README.md) | 火把地牢 TORCHLIGHT DEPTHS | 自动游玩的 3D 等距地牢探索（单 HTML） | MiniMax M4，three.js r187（内联）、Web Audio | 2026-12-02 | [PROMPT.md](torchlight-depths/PROMPT.md)（原题：Loktar） | [PROCESS.md](torchlight-depths/PROCESS.md) · 约 3 小时 | [index.html](torchlight-depths/index.html) · [线上版](https://itb5cu1qdcmzt.space.mcode.cn/) | [demo.mp4](torchlight-depths/docs/demo.mp4) |
| [`little-prince`](little-prince/README.md) | 小王子 The Little Prince, scene by scene | 孔版印刷风格交互插画（单 HTML） | MiniMax M4，Canvas 2D（零依赖） | 2026-12-02 | [PROMPT.md](little-prince/PROMPT.md) · [refs](little-prince/refs/) | [PROCESS.md](little-prince/PROCESS.md) · 约 3 小时 | [index.html](little-prince/index.html) · [线上版](https://q9fu4jdzqb9oc.space.mcode.cn/) | [demo.mp4](little-prince/docs/demo.mp4) |
| [`slotbound-remake`](slotbound-remake/README.md) | 转运军团 Slotbound 复刻 | 3×3 老虎机召唤 + 自动战斗（Godot 4.7） | MiniMax M4，Godot 4.7.2 | 2026-12-04 | [PROMPT.md](slotbound-remake/PROMPT.md) | [PROCESS.md](slotbound-remake/PROCESS.md) · 约 1.5 小时 | [dev/](slotbound-remake/dev/) | [demo.mp4](slotbound-remake/docs/demo.mp4) |
| [`grape-blender`](grape-blender/README.md) | 葡萄建模 | 按 B 站教程用 Blender 建模 | MiniMax M4，Blender 5.2.1（bpy）、ffmpeg、Pillow | 2026-12-06 | [PROMPT.md](grape-blender/PROMPT.md) | [PROCESS.md](grape-blender/PROCESS.md) · 约 2.5 小时 | [README](grape-blender/README.md) · [grape.blend](grape-blender/grape.blend) | [demo.mp4](grape-blender/docs/demo.mp4) |
| [`grape-threejs`](grape-threejs/README.md) | 葡萄 · three.js | 把 Blender 模型导入 three.js 实时渲染，观感对成片校准 | MiniMax M4，three.js r187、Blender 5.2.1（烘焙）、Playwright、ffmpeg | 2026-12-07 | [PROMPT.md](grape-threejs/PROMPT.md) | [PROCESS.md](grape-threejs/PROCESS.md) · 约 2 小时 | [index.html](grape-threejs/index.html) | [demo.mp4](grape-threejs/docs/demo.mp4) |
| [`sky-city-blender`](sky-city-blender/README.md) | 天空之城 | 按 B 站教程用 Blender 搭浮空岛 | MiniMax M4，Blender 5.2.1（bpy、numpy、openvdb）、ffmpeg、Pillow | 2026-12-06 | [PROMPT.md](sky-city-blender/PROMPT.md) | [PROCESS.md](sky-city-blender/PROCESS.md) · 约 2.5 小时 | [README](sky-city-blender/README.md) · [sky_city.blend](sky-city-blender/sky_city.blend) | [demo.mp4](sky-city-blender/docs/demo.mp4) |
| [`nanobanana-live2d`](nanobanana-live2d/README.md) | M4 看板娘 Live2D | 32 层拆分可动立绘 Rig Viewer（单 HTML） | Gemini 4 Carbon，Codex CLI、Nano Banana 3、WebGL、Pillow、Playwright、ffmpeg | 2026-12-09 | [PROMPT.md](nanobanana-live2d/PROMPT.md) · [refs](nanobanana-live2d/refs/) | [PROCESS.md](nanobanana-live2d/PROCESS.md) · 约 1.5 小时 | [index.html](nanobanana-live2d/index.html) | [demo.mp4](nanobanana-live2d/docs/demo.mp4) |
| [`ds-tihun-demo`](ds-tihun-demo/README.md) | 白鹈鹕的二十种画法 | 20 种画风 × 1 只鹈鹕，全代码生成的 60 秒动画 | DeepSeek-Flash，p5.js 2.4、p5.brush 3.3、Web Audio、Playwright、ffmpeg | 2026-12-13 | [PROMPT.md](ds-tihun-demo/PROMPT.md) | [PROCESS.md](ds-tihun-demo/PROCESS.md) · 约 40 分钟 | [index.html](ds-tihun-demo/index.html) | [demo.mp4](ds-tihun-demo/docs/demo.mp4) |
| [`ds-m4-malia-demo`](ds-m4-malia-demo/README.md) | 第一人称马里奥 | 第一人称 3D 平台跳跃（单 HTML） | DeepSeek-Flash，three.js r187（内联）、Web Audio、Playwright、ffmpeg | 2026-12-13 | [PROMPT.md](ds-m4-malia-demo/PROMPT.md) | [PROCESS.md](ds-m4-malia-demo/PROCESS.md) · 约 1 小时 | [index.html](ds-m4-malia-demo/index.html) | [demo.mp4](ds-m4-malia-demo/docs/demo.mp4) |
| [`ds4.1-malia-demo`](ds4.1-malia-demo/README.md) | 马里奥 3D | 第一人称 3D 平台跳跃（单 HTML） | DeepSeek v4.1（DeepSeek-Flash）、three.js r187（内联）、Web Audio、Playwright、ffmpeg | 2026-12-13 | [PROMPT.md](ds4.1-malia-demo/PROMPT.md) | [PROCESS.md](ds4.1-malia-demo/PROCESS.md) · 约 40 分钟 | [index.html](ds4.1-malia-demo/index.html) | [demo.mp4](ds4.1-malia-demo/docs/demo.mp4) |
| [`m4-light-demo`](m4-light-demo/README.md) | 最后的灯 Last Light | 浮世绘风格灯塔风暴游戏（单 HTML） | MiniMax M4，three.js r187（CDN）、Playwright、ffmpeg | 2026-12-13 | [PROMPT.md](m4-light-demo/PROMPT.md) | [PROCESS.md](m4-light-demo/PROCESS.md) · 约 1 小时 | [last-light.html](m4-light-demo/last-light.html) | [demo.mp4](m4-light-demo/docs/demo.mp4) |
| [`m4-tihun-demo`](m4-tihun-demo/README.md) | 鹈鹕骑行 · 二十幅画 | 20 个时代的代码绘画与配乐，60 秒动画 | MiniMax M4，p5.js 2.4、p5.brush 3.3、Web Audio、Playwright、ffmpeg | 2026-12-13 | [PROMPT.md](m4-tihun-demo/PROMPT.md) | [PROCESS.md](m4-tihun-demo/PROCESS.md) · 约 1 小时 | [index.html](m4-tihun-demo/index.html) | [demo.mp4](m4-tihun-demo/docs/demo.mp4) |
| [`ds-m4-wizard-demo`](ds-m4-wizard-demo/README.md) | 像素巫师 Pixel Wizard | 全代码绘制的 16 位像素精灵动画（单 HTML） | DeepSeek-Flash，Canvas 2D（零依赖）、Playwright、ffmpeg | 2026-12-13 | [PROMPT.md](ds-m4-wizard-demo/PROMPT.md) | [PROCESS.md](ds-m4-wizard-demo/PROCESS.md) · 约 20 分钟 | [index.html](ds-m4-wizard-demo/index.html) | [demo.mp4](ds-m4-wizard-demo/docs/demo.mp4) |
| [`ds-wizard-demo`](ds-wizard-demo/README.md) | 最后一枚符文 The Last Sigil | 128×96 像素巫师循环动画（单 HTML） | DeepSeek-Flash，Canvas 2D（零依赖）、Playwright、ffmpeg | 2026-12-13 | [PROMPT.md](ds-wizard-demo/PROMPT.md) | [PROCESS.md](ds-wizard-demo/PROCESS.md) · 约 30 分钟 | [index.html](ds-wizard-demo/index.html) | [demo.mp4](ds-wizard-demo/docs/demo.mp4) |
| [`ds-loong-demo`](ds-loong-demo/README.md) | 龙行六界 Loong: Six Worlds | 一条龙、六种材质、一条连续航迹（单 HTML） | DeepSeek-Flash，Canvas 2D、Web Audio、Playwright、ffmpeg | 2026-12-14 | [PROMPT.md](ds-loong-demo/PROMPT.md) | [PROCESS.md](ds-loong-demo/PROCESS.md) · 约 3 小时 | [index.html](ds-loong-demo/index.html) | [demo.mp4](ds-loong-demo/docs/demo.mp4) |
| [`ds-1214-tihun-demo`](ds-1214-tihun-demo/README.md) | 画框之间 Between Frames | 20 种画风 × 1 只鹈鹕，全代码生成的 60 秒动画 | DeepSeek-Flash，p5.js 2.4、p5.brush 3.3、Web Audio、Playwright、ffmpeg | 2026-12-14 | [PROMPT.md](ds-1214-tihun-demo/PROMPT.md) | [PROCESS.md](ds-1214-tihun-demo/PROCESS.md) · 约 30 分钟 | [index.html](ds-1214-tihun-demo/index.html) | [demo.mp4](ds-1214-tihun-demo/docs/demo.mp4) |
| [`ds-1214-mm-loong-demo`](ds-1214-mm-loong-demo/README.md) | 龙行六界 · 六材一骨 Loong: Six Mediums, One Bone | 一条东方龙、一具骨架、六种材质、50 秒连续飞行（单 HTML） | DeepSeek-Flash，Canvas 2D、Web Audio、Playwright、ffmpeg | 2026-12-14 | [PROMPT.md](ds-1214-mm-loong-demo/PROMPT.md) | [PROCESS.md](ds-1214-mm-loong-demo/PROCESS.md) · 约 1.5 小时 | [index.html](ds-1214-mm-loong-demo/index.html) | [demo.mp4](ds-1214-mm-loong-demo/docs/demo.mp4) |
| [`ds-1214-mm-tihun-demo`](ds-1214-mm-tihun-demo/README.md) | 二十道画框 Twenty Frames | 20 种画风 × 1 只白鹈鹕，穿过画框的 60 秒全代码动画 | DeepSeek-Flash，p5.js 2.4、p5.brush 3.3、Web Audio、Playwright、ffmpeg | 2026-12-14 | [PROMPT.md](ds-1214-mm-tihun-demo/PROMPT.md) | [PROCESS.md](ds-1214-mm-tihun-demo/PROCESS.md) · 约 35 分钟 | [index.html](ds-1214-mm-tihun-demo/index.html) | [demo.mp4](ds-1214-mm-tihun-demo/docs/demo.mp4) |
| [`ds-1214-mm-internal-tihun-demo`](ds-1214-mm-internal-tihun-demo/README.md) | 白鹈鹕 · 二十种画法 | 20 种画风 × 1 只白鹈鹕，全代码生成的 60 秒动画 | DeepSeek-Flash，p5.js 2.4、p5.brush 3.3、Web Audio、Playwright、ffmpeg | 2026-12-14 | [PROMPT.md](ds-1214-mm-internal-tihun-demo/PROMPT.md) | [PROCESS.md](ds-1214-mm-internal-tihun-demo/PROCESS.md) · 约 25 分钟 | [index.html](ds-1214-mm-internal-tihun-demo/index.html) | [demo.mp4](ds-1214-mm-internal-tihun-demo/docs/demo.mp4) |
| [`ds-shumabaobei-demo`](ds-shumabaobei-demo/README.md) | 数码宝贝 · 究极进化 Ultimate Evolution | 1999 赛璐璐风 18 秒进化动画：亚古兽 → 战斗暴龙兽（单 HTML，含原创摇滚配乐与旁白） | DeepSeek-Flash，Canvas 2D、Matrix TTS / 音乐生成、Node 音效合成与母带、Playwright、ffmpeg | 2026-12-15 | [PROMPT.md](ds-shumabaobei-demo/PROMPT.md) | [PROCESS.md](ds-shumabaobei-demo/PROCESS.md) · 约 35 分钟 | [index.html](ds-shumabaobei-demo/index.html) | [demo.mp4](ds-shumabaobei-demo/docs/demo.mp4) |
| [`o55-year-demo`](o55-year-demo/README.md) | MCode 特别法庭 · 年度判决书 | 读完本机 MCode 全部会话写成的年度锐评单页（单 HTML，三个交互机关 + 可截屏判词卡） | Claude Opus 5.5（Antigravity），SQLite、Python、Playwright、ffmpeg | 2026-12-15 | [PROMPT.md](o55-year-demo/PROMPT.md) | [PROCESS.md](o55-year-demo/PROCESS.md) · 约 40 分钟 | [index.html](o55-year-demo/index.html) | [demo.mp4](o55-year-demo/docs/demo.mp4) |

## 快速演示

在仓库根目录下运行（余烬防线需要本机 `godot` 为 4.7）：

```bash
# 余烬防线：演示视频 / 桌面运行 / 网页版服务（需先导出 build/web）
open pixel-game-demo/docs/demo.mp4
(cd pixel-game-demo && ./run.sh)
(cd pixel-game-demo && tools/serve_web.sh)

# 火把地牢：演示视频 / 浏览器直接打开
open torchlight-depths/docs/demo.mp4
open torchlight-depths/index.html

# 小王子交互插画：演示视频 / 浏览器直接打开
open little-prince/docs/demo.mp4
open little-prince/index.html

# 转运军团复刻：演示视频 / 运行游戏（需要本机 godot 为 4.7）
open slotbound-remake/docs/demo.mp4
(cd slotbound-remake && ./run.sh)

# 葡萄建模：演示视频 / 打开工程（需要 Blender 5.2）
open grape-blender/docs/demo.mp4
open grape-blender/grape.blend

# 葡萄 · three.js：演示视频 / 本地服务（ES 模块要走 http，服务另开一个终端跑）
open grape-threejs/docs/demo.mp4
(cd grape-threejs && python3 -m http.server 8765 --bind 127.0.0.1)
open http://127.0.0.1:8765/

# 天空之城：演示视频 / 打开工程（需要 Blender 5.2；clouds/ 目录要和工程放在一起）
open sky-city-blender/docs/demo.mp4
open sky-city-blender/sky_city.blend

# M4 看板娘 Live2D：演示视频 / 浏览器直接打开单文件 HTML
open nanobanana-live2d/docs/demo.mp4
open nanobanana-live2d/index.html

# 马里奥 3D：演示视频 / 浏览器直接打开单文件
open ds4.1-malia-demo/docs/demo.mp4
open ds4.1-malia-demo/index.html

# 最后的灯：演示视频 / 浏览器直接打开（需联网加载 three.js）
open m4-light-demo/docs/demo.mp4
open m4-light-demo/last-light.html

# 鹈鹕骑行：演示视频 / 浏览器直接打开
open m4-tihun-demo/docs/demo.mp4
open m4-tihun-demo/index.html

# 像素巫师：演示视频 / 浏览器直接打开单文件 HTML
open ds-m4-wizard-demo/docs/demo.mp4
open ds-m4-wizard-demo/index.html

# 最后一枚符文：演示视频 / 浏览器直接打开单文件 HTML
open ds-wizard-demo/docs/demo.mp4
open ds-wizard-demo/index.html

# 画框之间：演示视频 / 浏览器直接打开
open ds-1214-tihun-demo/docs/demo.mp4
open ds-1214-tihun-demo/index.html

# 龙行六界 · 六材一骨：演示视频 / 浏览器直接打开单文件 HTML
open ds-1214-mm-loong-demo/docs/demo.mp4
open ds-1214-mm-loong-demo/index.html

# 二十道画框：演示视频 / 浏览器直接打开
open ds-1214-mm-tihun-demo/docs/demo.mp4
open ds-1214-mm-tihun-demo/index.html

# 白鹈鹕 · 二十种画法：演示视频 / 浏览器直接打开
open ds-1214-mm-internal-tihun-demo/docs/demo.mp4
open ds-1214-mm-internal-tihun-demo/index.html

# 数码宝贝 · 究极进化：演示视频 / 浏览器直接打开单文件 HTML
open ds-shumabaobei-demo/docs/demo.mp4
open ds-shumabaobei-demo/index.html

# MCode 特别法庭 · 年度判决书：演示视频 / 浏览器直接打开单文件 HTML
open o55-year-demo/docs/demo.mp4
open o55-year-demo/index.html
```

## 约定

- 一个 demo 一个子目录，目录名用英文短名；demo 之间不互相引用，不共享代码。
- 每个 demo 留下四样东西，缺的在索引里写“未记录”：

| 项 | 位置 | 写什么 |
|---|---|---|---|
| prompt | `PROMPT.md` | 首轮输入原文和给定的素材；后续轮次的消息记在过程里 |
| 过程 | `PROCESS.md` | 运行环境（客户端版本、模型、用到的 Skill）、人工介入（后续消息原文、有没有手改）、关键阶段、成本（耗时、轮数、token） |
| 产物 | 工程代码与 `README.md` | 题目与内容、运行方式、工程结构与资产管线、验证方式与已知限制 |
| 视频 | `docs/demo.mp4`、`docs/preview.gif` | 一分钟左右的演示，控制在 20MB 内；从中截 5–6 秒做成 GIF 放根 README 首屏，控制在 5MB 内；`README.md` 里留重录命令 |

- 同一题交给多个模型对比时放在同一个 demo 子目录下，按模型再分子目录。
- 体积大、可重跑生成的产物（原始录像、渲染帧、`node_modules`、引擎导入缓存、构建导出包）不入库：写进该 demo 的 `.gitignore`，`README.md` 里留重跑命令。
- 脚本里不写死本机绝对路径，用相对路径。
- 新增或改动 demo 后，同步更新 [`README.md`](README.md) 与 `README.zh-CN.md` 的索引。

## 许可

本仓的代码和文档以 [MIT 许可](LICENSE) 发布，下面的第三方材料按各自的条款：

- `pixel-game-demo/assets/fx/`：从 [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx)（MIT）导出的精灵表，许可与声明见该目录下的文件。
- `little-prince/refs/The Little Prince - Jeff Mcneill.txt`：Jeff McNeill 的英译本（CC BY-NC-ND 4.0）。
- 别人写的 prompt 归原作者，出处写在各自的 `PROMPT.md`。
- `grape-blender/grape.blend` 打包了 Blender 自带的 `sunset.exr` 环境光（CC0，来自 Poly Haven）。
- `grape-threejs/`：`vendor/three/` 是 three.js r187（MIT）；模型、贴图和视图变换 LUT 由该目录下的脚本生成；`assets/grape.blend` 和 `assets/sunset.hdr` 带 Blender 自带的 `sunset.exr`（CC0，来自 Poly Haven）。
- `sky-city-blender/`：城堡、拱桥、植被、云等全部由该目录下的脚本生成，没有第三方素材。教程视频没有入库。
- `ds-m4-malia-demo/`：内联 three.js r187（MIT）；贴图、模型、音效和音乐全部由该目录下的代码生成，没有使用任天堂的任何素材。
- `slotbound-remake/dev/assets/`：角色、地块、界面、特效、音乐和音效来自 [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack)（CC0）；老虎机拉杆和心形图标来自 [0x72 DungeonTileset II](https://0x72.itch.io/dungeontileset-ii)（CC0）；符号图标来自 [Dungeon Crawl Stone Soup tiles](https://github.com/crawl/tiles)（CC0）；一个界面音来自 [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds)（CC0）；Fusion Pixel 12px 字体（OFL），从 `pixel-game-demo/assets/fonts/` 拷来。小丑符号是自绘的。许可文件在 `slotbound-remake/dev/assets/licenses/`。
- `m4-light-demo/`：three.js r187（MIT）在运行时从 CDN 加载，没有随仓库分发；贴图、模型和效果全部由该目录下的代码生成。
- `m4-tihun-demo/vendor/`：p5.js 2.4.0（LGPL-2.1）与 p5.brush 3.3.2（MIT），许可文件在同目录；画面与配乐全部由该目录的代码生成，没有其他第三方素材。
- `ds-loong-demo/`：画面、纹理和每一个音符都由该目录的代码生成，没有第三方素材。
- `ds-1214-tihun-demo/vendor/`：p5.js 2.4.0（LGPL-2.1）与 p5.brush 3.3.2（MIT），许可文件在同目录；画面与配乐全部由该目录的代码生成，没有其他第三方素材。
- `ds-1214-mm-loong-demo/`：画面、纹理和每一个音符都由该目录的代码生成，没有第三方素材。
- `ds-1214-mm-tihun-demo/vendor/`：p5.js 2.4.0（LGPL-2.1）与 p5.brush 3.3.2（MIT），许可文件在同目录；画面与配乐全部由该目录的代码生成，没有其他第三方素材。
- `ds-1214-mm-internal-tihun-demo/vendor/`：p5.js 2.4.0（LGPL-2.1）与 p5.brush 3.3.2（MIT），许可文件在同目录；画面与配乐全部由该目录的代码生成，没有其他第三方素材。
- `ds-shumabaobei-demo/`：画面、角色骨架、特效与全部音效由该目录代码生成；内嵌的 192 kbps 总轨混入了一段 Matrix 生成的原创摇滚配乐与热血少年音中文旁白（原件在 `assets/audio/`），没有其他第三方画面、音乐或配音素材。数码宝贝及相关角色名称归其权利人所有，本片为非商业、非官方的同人代码绘制致敬作品。
- `o55-year-demo/`：只有文字、数据和代码绘制的印章，无第三方图片或代码；字体从 Google Fonts 加载（Noto Serif SC、Ma Shan Zheng、Bodoni Moda、JetBrains Mono，SIL OFL），离线时回退系统字体；会话内容只以统计和短引文形式出现。

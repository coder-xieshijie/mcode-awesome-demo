# mcode-awesome-demo

[English](README.md) | **简体中文**

用 MiniMax Code（MCode）制作的 demo 仓库。每个子目录是一个独立案例，留下四样东西：给模型的 prompt、执行过程、产物、演示视频，用于现场演示、录屏和回看。同一题的多模型或多轮对比归档在同一个主题目录下。

| [余烬防线](pixel-game-demo/README.md) | [火把地牢](torchlight-depths/README.md) | [小王子](little-prince/README.md) | [转运军团复刻](slotbound-remake/README.md) | [葡萄建模](grape-blender/README.md) | [葡萄 · three.js](grape-threejs/README.md) | [白鹈鹕 · 二十种画法](pelican-twenty-styles/README.md) | [龙行六界](loong-six-worlds/README.md) | [2026 年度会话复盘](year-in-review-2026/README.md) | [宇航兔 · Novaboard 512×512](novaboard-bunny-512/README.md) |
|---|---|---|---|---|---|---|---|---|---|
| ![余烬防线](pixel-game-demo/docs/preview.gif) | ![火把地牢](torchlight-depths/docs/preview.gif) | ![小王子](little-prince/docs/preview.gif) | ![转运军团复刻](slotbound-remake/docs/preview.gif) | ![葡萄建模](grape-blender/docs/preview.gif) | ![葡萄 · three.js](grape-threejs/docs/preview.gif) | ![白鹈鹕 · 二十种画法](pelican-twenty-styles/m4-tihun-demo/docs/preview.gif) | ![龙行六界](loong-six-worlds/ds-1214-mm-loong-demo/docs/preview.gif) | ![2026 年度会话复盘](year-in-review-2026/o55-year-demo/docs/preview.gif) | ![宇航兔 · Novaboard 512×512](novaboard-bunny-512/docs/preview.gif) |

## 索引

| 目录 | 作品 | 类别 | 模型与工具 | 日期 | prompt | 过程 | 产物 | 视频 |
|---|---|---|---|---|---|---|---|---|
| [`pixel-game-demo`](pixel-game-demo/README.md) | 余烬防线 Emberline | 2D 像素塔防 | MiniMax M4，Godot 4.7、Node.js（pixelfx） | 2026-11-30 | [PROMPT.md](pixel-game-demo/PROMPT.md) | [PROCESS.md](pixel-game-demo/PROCESS.md) · 约 4 小时 | [README](pixel-game-demo/README.md) | [demo.mp4](pixel-game-demo/docs/demo.mp4) |
| [`torchlight-depths`](torchlight-depths/README.md) | 火把地牢 TORCHLIGHT DEPTHS | 自动游玩的 3D 等距地牢探索（单 HTML） | MiniMax M4，three.js r187（内联）、Web Audio | 2026-12-02 | [PROMPT.md](torchlight-depths/PROMPT.md)（原题：Loktar） | [PROCESS.md](torchlight-depths/PROCESS.md) · 约 3 小时 | [index.html](torchlight-depths/index.html) · [线上版](https://itb5cu1qdcmzt.space.mcode.cn/) | [demo.mp4](torchlight-depths/docs/demo.mp4) |
| [`little-prince`](little-prince/README.md) | 小王子 The Little Prince, scene by scene | 孔版印刷风格交互插画（单 HTML） | MiniMax M4，Canvas 2D（零依赖） | 2026-12-02 | [PROMPT.md](little-prince/PROMPT.md) · [refs](little-prince/refs/) | [PROCESS.md](little-prince/PROCESS.md) · 约 3 小时 | [index.html](little-prince/index.html) · [线上版](https://q9fu4jdzqb9oc.space.mcode.cn/) | [demo.mp4](little-prince/docs/demo.mp4) |
| [`slotbound-remake`](slotbound-remake/README.md) | 转运军团 Slotbound 复刻 | 3×3 老虎机召唤 + 自动战斗（Godot 4.7） | MiniMax M4，Godot 4.7.2 | 2026-12-04 | [PROMPT.md](slotbound-remake/PROMPT.md) | [PROCESS.md](slotbound-remake/PROCESS.md) · 约 1.5 小时 | [dev/](slotbound-remake/dev/) | [demo.mp4](slotbound-remake/docs/demo.mp4) |
| [`grape-blender`](grape-blender/README.md) | 葡萄建模 | 按 B 站教程用 Blender 建模 | MiniMax M4，Blender 5.2.1（bpy）、ffmpeg、Pillow | 2026-12-06 | [PROMPT.md](grape-blender/PROMPT.md) | [PROCESS.md](grape-blender/PROCESS.md) · 约 2.5 小时 | [README](grape-blender/README.md) · [grape.blend](grape-blender/grape.blend) | [demo.mp4](grape-blender/docs/demo.mp4) |
| [`grape-threejs`](grape-threejs/README.md) | 葡萄 · three.js | 把 Blender 模型导入 three.js 实时渲染，观感对成片校准 | MiniMax M4，three.js r187、Blender 5.2.1（烘焙）、Playwright、ffmpeg | 2026-12-07 | [PROMPT.md](grape-threejs/PROMPT.md) | [PROCESS.md](grape-threejs/PROCESS.md) · 约 2 小时 | [index.html](grape-threejs/index.html) | [demo.mp4](grape-threejs/docs/demo.mp4) |
| [`pelican-twenty-styles`](pelican-twenty-styles/README.md) | 白鹈鹕的二十种画法（6 版本合集） | 20 种画风 × 1 只白鹈鹕，全代码生成的 60 秒动画合集 | MiniMax M4、DeepSeek-Flash，p5.js 2.4、p5.brush 3.3、Web Audio、Playwright、ffmpeg | 2026-12-13 – 12-14 | [PROMPT.md](pelican-twenty-styles/m4-tihun-demo/PROMPT.md) | [6 次运行](pelican-twenty-styles/README.md) · 25 分钟 – 3 小时 | [6 个版本](pelican-twenty-styles/README.md) | [demo.mp4](pelican-twenty-styles/m4-tihun-demo/docs/demo.mp4) |
| [`loong-six-worlds`](loong-six-worlds/README.md) | 龙行六界（6 版本合集） | 一条东方龙、一具骨架、六种材质、连续飞行动画合集 | MiniMax M4、DeepSeek-Flash，Canvas 2D、Web Audio、Playwright、ffmpeg | 2026-12-14 | [PROMPT.md](loong-six-worlds/ds-1214-mm-loong-demo/PROMPT.md) | [6 次运行](loong-six-worlds/README.md) · 30 分钟 – 3 小时 | [6 个版本](loong-six-worlds/README.md) | [demo.mp4](loong-six-worlds/ds-1214-mm-loong-demo/docs/demo.mp4) |
| [`year-in-review-2026`](year-in-review-2026/README.md) | 2026 年度会话复盘（5 版本合集） | 基于全年 AI 协作记录生成的年度锐评互动单页合集 | MiniMax M4、Claude Opus 5.5、GPT-6、Gemini 4 Carbon、DeepSeek-Flash，HTML/CSS/JS、SQLite、Playwright、ffmpeg | 2026-12-15 | [PROMPT.md](year-in-review-2026/o55-year-demo/PROMPT.md) | [5 次运行](year-in-review-2026/README.md) · 17 – 40 分钟 | [5 个版本](year-in-review-2026/README.md) | [demo.mp4](year-in-review-2026/o55-year-demo/docs/demo.mp4) |
| [`novaboard-bunny-512`](novaboard-bunny-512/README.md) | 宇航兔 · Novaboard 512×512 | 在浏览器像素画编辑器里按 512×512 真实指针绘制，录成 2 分钟延时 | MiniMax M4，Novaboard（WebGL）、内置浏览器、Pillow、ffmpeg | 2026-12-15 | [PROMPT.md](novaboard-bunny-512/PROMPT.md) | [PROCESS.md](novaboard-bunny-512/PROCESS.md) · 约 1.25 小时 | [bunny-512x512.png](novaboard-bunny-512/docs/bunny-512x512.png) | [demo.mp4](novaboard-bunny-512/docs/demo.mp4) |

## 快速演示

在仓库根目录下运行（余烬防线和转运军团复刻需要本机 `godot` 为 4.7）：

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

# 白鹈鹕的二十种画法（全部 6 个版本见 pelican-twenty-styles/README.md）
open pelican-twenty-styles/m4-tihun-demo/docs/demo.mp4
open pelican-twenty-styles/m4-tihun-demo/index.html

# 龙行六界（全部 6 个版本见 loong-six-worlds/README.md）
open loong-six-worlds/ds-1214-mm-loong-demo/docs/demo.mp4
open loong-six-worlds/ds-1214-mm-loong-demo/index.html

# 2026 年度会话复盘（全部 5 个版本见 year-in-review-2026/README.md）
open year-in-review-2026/o55-year-demo/docs/demo.mp4
open year-in-review-2026/o55-year-demo/index.html

# 宇航兔 · Novaboard 512×512：演示视频 / 导出的画布
open novaboard-bunny-512/docs/demo.mp4
open novaboard-bunny-512/docs/bunny-512x512.png
```

## 约定

- 一个 demo 一个子目录，目录名用英文短名；demo 之间不互相引用，不共享代码。
- 每个 demo 留下四样东西，缺的在索引里写“未记录”：

| 项 | 位置 | 写什么 |
|---|---|---|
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
- `slotbound-remake/dev/assets/`：角色、地块、界面、特效、音乐和音效来自 [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack)（CC0）；老虎机拉杆和心形图标来自 [0x72 DungeonTileset II](https://0x72.itch.io/dungeontileset-ii)（CC0）；符号图标来自 [Dungeon Crawl Stone Soup tiles](https://github.com/crawl/tiles)（CC0）；一个界面音来自 [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds)（CC0）；Fusion Pixel 12px 字体（OFL），从 `pixel-game-demo/assets/fonts/` 拷来。小丑符号是自绘的。许可文件在 `slotbound-remake/dev/assets/licenses/`。
- `grape-blender/grape.blend` 打包了 Blender 自带的 `sunset.exr` 环境光（CC0，来自 Poly Haven）。
- `grape-threejs/`：`vendor/three/` 是 three.js r187（MIT）；模型、贴图和视图变换 LUT 由该目录下的脚本生成；`assets/grape.blend` 和 `assets/sunset.hdr` 带 Blender 自带的 `sunset.exr`（CC0，来自 Poly Haven）。
- `pelican-twenty-styles/`：各子目录 `vendor/`（或内联代码）包含 p5.js 2.4.0（LGPL-2.1）与 p5.brush 3.3.2（MIT），许可文件在同目录；画面与配乐全部由各子目录代码生成，没有其他第三方素材。
- `loong-six-worlds/`：各子目录的画面、纹理和每一个音符都由其代码生成，没有第三方素材。
- `year-in-review-2026/`：只含文字、统计与代码绘制图形，无第三方图片、代码库或原始语料包；用到 Google Fonts（SIL OFL）的版本在离线时自动回退系统字体；会话内容只以聚合统计和脱敏短引文形式出现。

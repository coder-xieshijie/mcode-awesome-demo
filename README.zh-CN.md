# mcode-awesome-demo

[English](README.md) | **简体中文**

用 AI Coding Agent 制作的公开 Awesome Demo 作品集，不限制必须是 MiniMax 的模型，也不限制必须是 MiniMax Code（MCode）客户端。每个子目录是一个独立案例，留下四样东西：给模型的 prompt、执行过程（所用客户端、模型与关键阶段）、可运行产物、演示视频，用于现场演示、录屏和回看。同一题跨模型、跨客户端或多轮对比归档在同一个主题目录下。

| [余烬防线](pixel-game-demo/README.md) | [火把地牢](torchlight-depths/README.md) | [小王子](little-prince/README.md) | [葡萄建模](grape-blender/README.md) | [葡萄 · three.js](grape-threejs/README.md) | [白鹈鹕 · 二十种画法](pelican-twenty-styles/README.md) | [龙行六界](loong-six-worlds/README.md) | [古罗马石拱 · Physika](physika-roman-arch/README.md) | [方块能源都市](energy-cube-city/README.md) |
|---|---|---|---|---|---|---|---|---|
| ![余烬防线](pixel-game-demo/docs/preview.gif) | ![火把地牢](torchlight-depths/docs/preview.gif) | ![小王子](little-prince/docs/preview.gif) | ![葡萄建模](grape-blender/docs/preview.gif) | ![葡萄 · three.js](grape-threejs/docs/preview.gif) | ![白鹈鹕 · 二十种画法](pelican-twenty-styles/m4-tihun-demo/docs/preview.gif) | ![龙行六界](loong-six-worlds/ds-1214-mm-loong-demo/docs/preview.gif) | ![古罗马石拱 · Physika](physika-roman-arch/docs/preview.gif) | ![方块能源都市](energy-cube-city/docs/preview.gif) |

## 索引

| 目录 | 作品 | 类别 | 客户端、模型与工具 | 日期 | prompt | 过程 | 产物 | 视频 |
|---|---|---|---|---|---|---|---|---|
| [`pixel-game-demo`](pixel-game-demo/README.md) | 余烬防线 Emberline | 2D 像素塔防 | MCode · MiniMax M4，Godot 4.7、Node.js（pixelfx） | 2026-11-30 | [PROMPT.md](pixel-game-demo/PROMPT.md) | [PROCESS.md](pixel-game-demo/PROCESS.md) · 约 4 小时 | [README](pixel-game-demo/README.md) | [demo.mp4](pixel-game-demo/docs/demo.mp4) |
| [`torchlight-depths`](torchlight-depths/README.md) | 火把地牢 TORCHLIGHT DEPTHS | 自动游玩的 3D 等距地牢探索（单 HTML） | MCode · MiniMax M4，three.js r187（内联）、Web Audio | 2026-12-02 | [PROMPT.md](torchlight-depths/PROMPT.md)（原题：Loktar） | [PROCESS.md](torchlight-depths/PROCESS.md) · 约 3 小时 | [index.html](torchlight-depths/index.html) · [线上版](https://itb5cu1qdcmzt.space.mcode.cn/) | [demo.mp4](torchlight-depths/docs/demo.mp4) |
| [`little-prince`](little-prince/README.md) | 小王子 The Little Prince, scene by scene | 孔版印刷风格交互插画（单 HTML） | MCode · MiniMax M4，Canvas 2D（零依赖） | 2026-12-02 | [PROMPT.md](little-prince/PROMPT.md) · [refs](little-prince/refs/) | [PROCESS.md](little-prince/PROCESS.md) · 约 3 小时 | [index.html](little-prince/index.html) · [线上版](https://q9fu4jdzqb9oc.space.mcode.cn/) | [demo.mp4](little-prince/docs/demo.mp4) |
| [`grape-blender`](grape-blender/README.md) | 葡萄建模 | 按 B 站教程用 Blender 建模 | MCode · MiniMax M4，Blender 5.2.1（bpy）、ffmpeg、Pillow | 2026-12-06 | [PROMPT.md](grape-blender/PROMPT.md) | [PROCESS.md](grape-blender/PROCESS.md) · 约 2.5 小时 | [README](grape-blender/README.md) · [grape.blend](grape-blender/grape.blend) | [demo.mp4](grape-blender/docs/demo.mp4) |
| [`grape-threejs`](grape-threejs/README.md) | 葡萄 · three.js | 把 Blender 模型导入 three.js 实时渲染，观感对成片校准（单 HTML） | MCode · MiniMax M4、gemini-4-carbon，three.js r187（内联）、Blender 5.2.1（烘焙）、Playwright、ffmpeg | 2026-12-07 | [PROMPT.md](grape-threejs/PROMPT.md) | [PROCESS.md](grape-threejs/PROCESS.md) · 约 2.5 小时 | [index.html](grape-threejs/index.html) | [demo.mp4](grape-threejs/docs/demo.mp4) |
| [`pelican-twenty-styles`](pelican-twenty-styles/README.md) | 白鹈鹕的二十种画法（6 版本合集） | 20 种画风 × 1 只白鹈鹕，全代码生成的 60 秒动画合集 | MCode / DSH · MiniMax M4、DeepSeek-Flash，p5.js 2.4、p5.brush 3.3、Web Audio、Playwright、ffmpeg | 2026-12-13 – 12-14 | [PROMPT.md](pelican-twenty-styles/m4-tihun-demo/PROMPT.md) | [6 次运行](pelican-twenty-styles/README.md) · 25 分钟 – 3 小时 | [6 个版本](pelican-twenty-styles/README.md) | [demo.mp4](pelican-twenty-styles/m4-tihun-demo/docs/demo.mp4) |
| [`loong-six-worlds`](loong-six-worlds/README.md) | 龙行六界（6 版本合集） | 一条东方龙、一具骨架、六种材质、连续飞行动画合集 | MCode · MiniMax M4、DeepSeek-Flash，Canvas 2D、Web Audio、Playwright、ffmpeg | 2026-12-14 | [PROMPT.md](loong-six-worlds/ds-1214-mm-loong-demo/PROMPT.md) | [6 次运行](loong-six-worlds/README.md) · 30 分钟 – 3 小时 | [6 个版本](loong-six-worlds/README.md) | [demo.mp4](loong-six-worlds/ds-1214-mm-loong-demo/docs/demo.mp4) |
| [`ds4flash-3d-v1-demo`](ds4flash-3d-v1-demo/README.md) | 夜行地铁 · Beneath the City | 程序化 3D 剖面地铁站立体模型（单 HTML、WebGL2） | MCode · DeepSeek-Flash，three.js r187（内联）、esbuild、Canvas 2D 程序化贴图 | 2026-12-17 | [PROMPT.md](ds4flash-3d-v1-demo/PROMPT.md) | [PROCESS.md](ds4flash-3d-v1-demo/PROCESS.md) · 约 1 小时 | [README](ds4flash-3d-v1-demo/README.md) | [demo.mp4](ds4flash-3d-v1-demo/docs/demo.mp4) |
| [`ds4flash-dsh-3d-v1-demo`](ds4flash-dsh-3d-v1-demo/README.md) | 午夜地铁 · Midnight Line | 程序化 3D 剖面地铁站立体模型（单 HTML、WebGL2） | DSH · DeepSeek-Flash，three.js r187（内联）、esbuild、Canvas 2D 程序化贴图 | 2026-12-18 | [PROMPT.md](ds4flash-dsh-3d-v1-demo/PROMPT.md) | [PROCESS.md](ds4flash-dsh-3d-v1-demo/PROCESS.md) · 约 50 分钟 | [README](ds4flash-dsh-3d-v1-demo/README.md) | [demo.mp4](ds4flash-dsh-3d-v1-demo/docs/demo.mp4) |
| [`physika-roman-arch`](physika-roman-arch/README.md) | 古罗马石拱敲碎拱顶石 · Blender vs Physika | 3,254 块砌石双层渡槽物理与破坏同源 A/B 对比 | MCode · gemini-4-carbon，Blender 5.2.1（bpy、Cycles Metal）、Physika 0.2.1（Jolt）、ffmpeg、Pillow | 2026-12-17 | [PROMPT.md](physika-roman-arch/PROMPT.md) | [PROCESS.md](physika-roman-arch/PROCESS.md) · 约 1.5 小时 | [README](physika-roman-arch/README.md) | [demo.mp4](physika-roman-arch/docs/demo.mp4) |
| [`energy-cube-city`](energy-cube-city/README.md) | 方块能源都市 Energy Cube City | 按 B 站 1 小时 51 分教程用 Blender 全流程复刻的赛博方块能源都市（几何节点楼群、方块领域等离子体、体积雾、打光与后期合成） | MCode · DeepSeek-Flash，Blender 5.2.1（bpy、Cycles）、yt-dlp、mlx_whisper、ffmpeg、Pillow | 2026-12-17 | [PROMPT.md](energy-cube-city/PROMPT.md) | [PROCESS.md](energy-cube-city/PROCESS.md) · 约 1 小时 | [README](energy-cube-city/README.md) · [energy_cube_city.blend](energy-cube-city/energy_cube_city.blend) | [demo.mp4](energy-cube-city/docs/demo.mp4) |
| [`m4-blender-city-demo`](m4-blender-city-demo/README.md) | 方块能源都市 · M4 复刻 | 按 B 站 1 小时 51 分教程用 Blender 全流程复刻的赛博方块能源都市（几何节点楼群、方块领域等离子体、体积雾、打光与后期合成） | MCode · MiniMax M4，Blender 5.2.1（bpy、Cycles Metal）、yt-dlp、mlx_whisper、ffmpeg、Pillow | 2026-12-18 | [PROMPT.md](m4-blender-city-demo/PROMPT.md) | [PROCESS.md](m4-blender-city-demo/PROCESS.md) · 约 2.5 小时 | [README](m4-blender-city-demo/README.md) · [m4_city.blend](m4-blender-city-demo/m4_city.blend) | [demo.mp4](m4-blender-city-demo/docs/demo.mp4) |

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

# 葡萄建模：演示视频 / 打开工程（需要 Blender 5.2）
open grape-blender/docs/demo.mp4
open grape-blender/grape.blend

# 葡萄 · three.js：演示视频 / 浏览器直接打开
open grape-threejs/docs/demo.mp4
open grape-threejs/index.html

# 白鹈鹕的二十种画法（全部 6 个版本见 pelican-twenty-styles/README.md）
open pelican-twenty-styles/m4-tihun-demo/docs/demo.mp4
open pelican-twenty-styles/m4-tihun-demo/index.html

# 龙行六界（全部 6 个版本见 loong-six-worlds/README.md）
open loong-six-worlds/ds-1214-mm-loong-demo/docs/demo.mp4
open loong-six-worlds/ds-1214-mm-loong-demo/index.html

# 夜行地铁 Beneath the City：演示视频 / 一条命令本地运行（构建并启动 http://127.0.0.1:4173/）
open ds4flash-3d-v1-demo/docs/demo.mp4
(cd ds4flash-3d-v1-demo && ./run.sh)

# 午夜地铁 Midnight Line：演示视频 / 一条命令本地运行（构建并启动 http://127.0.0.1:4174/）
open ds4flash-dsh-3d-v1-demo/docs/demo.mp4
(cd ds4flash-dsh-3d-v1-demo && ./run.sh)

# 古罗马石拱敲碎拱顶石（原生 Blender Bullet vs Physika）：对比视频 / 对比海报
open physika-roman-arch/docs/demo.mp4
open physika-roman-arch/docs/comparison.png
# 方块能源都市：演示视频 / 打开 Blender 工程
open energy-cube-city/docs/demo.mp4
open energy-cube-city/energy_cube_city.blend

# 方块能源都市 · M4 复刻：演示视频 / 打开 Blender 工程
open m4-blender-city-demo/docs/demo.mp4
open m4-blender-city-demo/m4_city.blend
```

## 约定

- 一个 demo 一个子目录，目录名用英文短名；demo 之间不互相引用，不共享代码。
- 不限客户端、不限模型，在 `PROCESS.md` 中如实记录实际使用的客户端与模型。
- 每个 demo 留下四样东西，缺的在索引里写“未记录”：

| 项 | 位置 | 写什么 |
|---|---|---|
| prompt | `PROMPT.md` | 首轮输入原文和给定的素材；后续轮次的消息记在过程里 |
| 过程 | `PROCESS.md` | 运行环境（客户端及版本、模型、用到的 Skill）、人工介入（后续消息原文、有没有手改）、关键阶段、成本（耗时、轮数、token） |
| 产物 | 工程代码与 `README.md` | 题目与内容、运行方式、工程结构与资产管线、验证方式与已知限制 |
| 视频 | `docs/demo.mp4`、`docs/preview.gif` | 一分钟左右的演示，控制在 20MB 内；从中截 5–6 秒做成 GIF 放根 README 首屏，控制在 5MB 内；`README.md` 里留重录命令 |

- 同一题跨模型、跨客户端或多轮对比时，放在同一个主题子目录下，按版本再分子目录。
- 体积大、可重跑生成的产物（原始录像、渲染帧、`node_modules`、引擎导入缓存、构建导出包）不入库：写进该 demo 的 `.gitignore`，`README.md` 里留重跑命令。
- 脚本里不写死本机绝对路径，用相对路径。
- 新增或改动 demo 后，同步更新 [`README.md`](README.md) 与 `README.zh-CN.md` 的索引。

## 许可

本仓的代码和文档以 [MIT 许可](LICENSE) 发布，下面的第三方材料按各自的条款：

- `pixel-game-demo/assets/fx/`：从 [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx)（MIT）导出的精灵表，许可与声明见该目录下的文件；`pixel-game-demo/assets/fonts/` 下的 Fusion Pixel 12px 字体按 SIL OFL 许可。
- `little-prince/refs/The Little Prince - Jeff Mcneill.txt`：Jeff McNeill 的英译本（CC BY-NC-ND 4.0）。
- 别人写的 prompt 归原作者，出处写在各自的 `PROMPT.md`。
- `grape-blender/grape.blend` 打包了 Blender 自带的 `sunset.exr` 环境光（CC0，来自 Poly Haven）。
- `grape-threejs/`：`vendor/three/` 是 three.js r187（MIT）；模型、贴图和视图变换 LUT 由该目录下的脚本生成；`assets/grape.blend` 和 `assets/sunset.hdr` 带 Blender 自带的 `sunset.exr`（CC0，来自 Poly Haven）。
- `pelican-twenty-styles/`：各子目录 `vendor/`（或内联代码）包含 p5.js 2.4.0（LGPL-2.1）与 p5.brush 3.3.2（MIT），许可文件在同目录；画面与配乐全部由各子目录代码生成，没有其他第三方素材。
- `loong-six-worlds/`：各子目录的画面、纹理和每一个音符都由其代码生成，没有第三方素材。
- `ds4flash-3d-v1-demo/`：内联打包了 three.js r187（MIT 许可，全文见 `ds4flash-3d-v1-demo/licenses/three.js-MIT.txt`）；所有几何体、贴图、招牌、界面与动画帧均由该目录代码程序化生成。
- `ds4flash-dsh-3d-v1-demo/`：内联打包了 three.js r187（MIT 许可，全文见 `ds4flash-dsh-3d-v1-demo/licenses/three.js-MIT.txt`）；所有几何体、贴图、招牌、界面与动画帧均由该目录代码程序化生成。
- `physika-roman-arch/`：石拱渡槽几何体、程序化材质、机位与碰撞音效均由该目录脚本生成；渲染时直接调用本机 Blender 5.2 自带的 `sunrise.exr` 环境光（CC0，来自 Poly Haven），未在仓库内打包第三方二进制资产。
- `energy-cube-city/`：所有几何体、材质、替身模型、动画与画面均由该目录代码生成；教程视频与 UP 素材包没有入库。
- `m4-blender-city-demo/`：所有几何体、材质、替身模型、动画与画面均由该目录代码生成；教程视频、转写与 UP 素材包没有入库。

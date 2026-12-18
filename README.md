# mcode-awesome-demo

**English** | [简体中文](README.zh-CN.md)

A curated showcase of awesome demos built with AI coding agents—not limited to MiniMax models or to MiniMax Code (MCode). Each subdirectory is a self-contained case study that records four artifacts: the original prompt, execution process (client, model, and workflow), runnable deliverable, and demo video—designed for live demos, screen recordings, and side-by-side review. Multi-run, multi-model, and multi-client comparisons on the same prompt are grouped under a single theme directory.

| [Emberline](pixel-game-demo/README.md) | [TORCHLIGHT DEPTHS](torchlight-depths/README.md) | [The Little Prince, scene by scene](little-prince/README.md) | [Grape Bunch](grape-blender/README.md) | [Grape Bunch · three.js](grape-threejs/README.md) | [Pelican · Twenty Styles](pelican-twenty-styles/README.md) | [Loong: Six Worlds](loong-six-worlds/README.md) | [Roman Arch · Physika](physika-roman-arch/README.md) | [Energy Cube City](energy-cube-city/README.md) |
|---|---|---|---|---|---|---|---|---|
| ![Emberline](pixel-game-demo/docs/preview.gif) | ![TORCHLIGHT DEPTHS](torchlight-depths/docs/preview.gif) | ![The Little Prince, scene by scene](little-prince/docs/preview.gif) | ![Grape Bunch](grape-blender/docs/preview.gif) | ![Grape Bunch · three.js](grape-threejs/docs/preview.gif) | ![Pelican · Twenty Styles](pelican-twenty-styles/m4-tihun-demo/docs/preview.gif) | ![Loong: Six Worlds](loong-six-worlds/ds-1214-mm-loong-demo/docs/preview.gif) | ![Roman Arch · Physika](physika-roman-arch/docs/preview.gif) | ![Energy Cube City](energy-cube-city/docs/preview.gif) |

## Demos

| Directory | Project | Category | Client, Model & Tools | Date | Prompt | Process | Deliverable | Video |
|---|---|---|---|---|---|---|---|---|
| [`pixel-game-demo`](pixel-game-demo/README.md) | Emberline | 2D Pixel Tower Defense | MCode · MiniMax M4; Godot 4.7, Node.js (pixelfx) | 2026-11-30 | [PROMPT.md](pixel-game-demo/PROMPT.md) | [PROCESS.md](pixel-game-demo/PROCESS.md) · ~4 h | [README](pixel-game-demo/README.md) | [demo.mp4](pixel-game-demo/docs/demo.mp4) |
| [`torchlight-depths`](torchlight-depths/README.md) | TORCHLIGHT DEPTHS | Self-Playing 3D Isometric Dungeon Explorer (Single HTML) | MCode · MiniMax M4; three.js r187 (inlined), Web Audio | 2026-12-02 | [PROMPT.md](torchlight-depths/PROMPT.md) (by Loktar) | [PROCESS.md](torchlight-depths/PROCESS.md) · ~3 h | [index.html](torchlight-depths/index.html) · [Live](https://itb5cu1qdcmzt.space.mcode.cn/) | [demo.mp4](torchlight-depths/docs/demo.mp4) |
| [`little-prince`](little-prince/README.md) | The Little Prince, scene by scene | Risograph-Style Interactive Illustration (Single HTML) | MCode · MiniMax M4; Canvas 2D (zero dependencies) | 2026-12-02 | [PROMPT.md](little-prince/PROMPT.md) · [refs](little-prince/refs/) | [PROCESS.md](little-prince/PROCESS.md) · ~3 h | [index.html](little-prince/index.html) · [Live](https://q9fu4jdzqb9oc.space.mcode.cn/) | [demo.mp4](little-prince/docs/demo.mp4) |
| [`grape-blender`](grape-blender/README.md) | Grape Bunch | Blender Modeling from a Video Tutorial | MCode · MiniMax M4; Blender 5.2.1 (bpy), ffmpeg, Pillow | 2026-12-06 | [PROMPT.md](grape-blender/PROMPT.md) | [PROCESS.md](grape-blender/PROCESS.md) · ~2.5 h | [README](grape-blender/README.md) · [grape.blend](grape-blender/grape.blend) | [demo.mp4](grape-blender/docs/demo.mp4) |
| [`grape-threejs`](grape-threejs/README.md) | Grape Bunch · three.js | Blender Model in three.js, Matched to Cycles (Single HTML) | MCode · MiniMax M4, gemini-4-carbon; three.js r187 (inlined), Blender 5.2.1 (bake), Playwright, ffmpeg | 2026-12-07 | [PROMPT.md](grape-threejs/PROMPT.md) | [PROCESS.md](grape-threejs/PROCESS.md) · ~2.5 h | [index.html](grape-threejs/index.html) | [demo.mp4](grape-threejs/docs/demo.mp4) |
| [`pelican-twenty-styles`](pelican-twenty-styles/README.md) | Pelican · Twenty Styles (6 versions) | 20 Art Styles × 1 Pelican, Code-Generated 60 s Film Archive | MCode / DSH · MiniMax M4, DeepSeek-Flash; p5.js 2.4, p5.brush 3.3, Web Audio, Playwright, ffmpeg | 2026-12-13 – 12-14 | [PROMPT.md](pelican-twenty-styles/m4-tihun-demo/PROMPT.md) | [6 runs](pelican-twenty-styles/README.md) · 25 min – 3 h | [6 versions](pelican-twenty-styles/README.md) | [demo.mp4](pelican-twenty-styles/m4-tihun-demo/docs/demo.mp4) |
| [`loong-six-worlds`](loong-six-worlds/README.md) | Loong: Six Worlds (6 versions) | One Eastern Dragon, Six Mediums, One Continuous Flight Archive | MCode · MiniMax M4, DeepSeek-Flash; Canvas 2D, Web Audio, Playwright, ffmpeg | 2026-12-14 | [PROMPT.md](loong-six-worlds/ds-1214-mm-loong-demo/PROMPT.md) | [6 runs](loong-six-worlds/README.md) · 30 min – 3 h | [6 versions](loong-six-worlds/README.md) | [demo.mp4](loong-six-worlds/ds-1214-mm-loong-demo/docs/demo.mp4) |
| [`ds4flash-3d-v1-demo`](ds4flash-3d-v1-demo/README.md) | Beneath the City | Procedural 3D Cutaway Subway Diorama (Single HTML, WebGL2) | MCode · DeepSeek-Flash; three.js r187 (inlined), esbuild, Canvas 2D procedural textures | 2026-12-17 | [PROMPT.md](ds4flash-3d-v1-demo/PROMPT.md) | [PROCESS.md](ds4flash-3d-v1-demo/PROCESS.md) · ~1 h | [README](ds4flash-3d-v1-demo/README.md) | [demo.mp4](ds4flash-3d-v1-demo/docs/demo.mp4) |
| [`ds4flash-dsh-3d-v1-demo`](ds4flash-dsh-3d-v1-demo/README.md) | Midnight Line | Procedural 3D Cutaway Subway Diorama (Single HTML, WebGL2) | DSH · DeepSeek-Flash; three.js r187 (inlined), esbuild, Canvas 2D procedural textures | 2026-12-18 | [PROMPT.md](ds4flash-dsh-3d-v1-demo/PROMPT.md) | [PROCESS.md](ds4flash-dsh-3d-v1-demo/PROCESS.md) · ~50 min | [README](ds4flash-dsh-3d-v1-demo/README.md) | [demo.mp4](ds4flash-dsh-3d-v1-demo/docs/demo.mp4) |
| [`physika-roman-arch`](physika-roman-arch/README.md) | Roman Arch Keystone · Blender vs Physika | 3,254-Stone Roman Aqueduct A/B Physics & Destruction Benchmark | MCode · gemini-4-carbon; Blender 5.2.1 (bpy, Cycles Metal), Physika 0.2.1 (Jolt), ffmpeg, Pillow | 2026-12-17 | [PROMPT.md](physika-roman-arch/PROMPT.md) | [PROCESS.md](physika-roman-arch/PROCESS.md) · ~1.5 h | [README](physika-roman-arch/README.md) | [demo.mp4](physika-roman-arch/docs/demo.mp4) |
| [`energy-cube-city`](energy-cube-city/README.md) | Energy Cube City | Blender Replica of a 1 h 51 min Tutorial (Geometry Nodes, Plasma Cube, Volume Fog, Compositing) | MCode · DeepSeek-Flash; Blender 5.2.1 (bpy, Cycles), yt-dlp, mlx_whisper, ffmpeg, Pillow | 2026-12-17 | [PROMPT.md](energy-cube-city/PROMPT.md) | [PROCESS.md](energy-cube-city/PROCESS.md) · ~1 h | [README](energy-cube-city/README.md) · [energy_cube_city.blend](energy-cube-city/energy_cube_city.blend) | [demo.mp4](energy-cube-city/docs/demo.mp4) |
| [`m4-blender-city-demo`](m4-blender-city-demo/README.md) | Energy Cube City · M4 | Blender Replica of a 1 h 51 min Tutorial (Geometry Nodes, Plasma Cube, Volume Fog, Compositing) | MCode · MiniMax M4; Blender 5.2.1 (bpy, Cycles Metal), yt-dlp, mlx_whisper, ffmpeg, Pillow | 2026-12-18 | [PROMPT.md](m4-blender-city-demo/PROMPT.md) | [PROCESS.md](m4-blender-city-demo/PROCESS.md) · ~2.5 h | [README](m4-blender-city-demo/README.md) · [m4_city.blend](m4-blender-city-demo/m4_city.blend) | [demo.mp4](m4-blender-city-demo/docs/demo.mp4) |

## Quick Start

Run from the repository root (Emberline requires Godot 4.7 on `PATH`):

```bash
# Emberline: demo video / desktop build / local web server (requires exported build/web)
open pixel-game-demo/docs/demo.mp4
(cd pixel-game-demo && ./run.sh)
(cd pixel-game-demo && tools/serve_web.sh)

# TORCHLIGHT DEPTHS: demo video / open directly in browser
open torchlight-depths/docs/demo.mp4
open torchlight-depths/index.html

# The Little Prince, scene by scene: demo video / open directly in browser
open little-prince/docs/demo.mp4
open little-prince/index.html

# Grape Bunch: demo video / open the .blend (requires Blender 5.2)
open grape-blender/docs/demo.mp4
open grape-blender/grape.blend

# Grape Bunch · three.js: demo video / open directly in browser
open grape-threejs/docs/demo.mp4
open grape-threejs/index.html

# Pelican · Twenty Styles (see pelican-twenty-styles/README.md for all 6 versions)
open pelican-twenty-styles/m4-tihun-demo/docs/demo.mp4
open pelican-twenty-styles/m4-tihun-demo/index.html

# Loong: Six Worlds (see loong-six-worlds/README.md for all 6 versions)
open loong-six-worlds/ds-1214-mm-loong-demo/docs/demo.mp4
open loong-six-worlds/ds-1214-mm-loong-demo/index.html

# Beneath the City: demo video / one-command local run (builds and serves http://127.0.0.1:4173/)
open ds4flash-3d-v1-demo/docs/demo.mp4
(cd ds4flash-3d-v1-demo && ./run.sh)

# Midnight Line: demo video / one-command local run (builds and serves http://127.0.0.1:4174/)
open ds4flash-dsh-3d-v1-demo/docs/demo.mp4
(cd ds4flash-dsh-3d-v1-demo && ./run.sh)

# Roman Arch Keystone (Blender Bullet vs Physika): demo video / comparison poster
open physika-roman-arch/docs/demo.mp4
open physika-roman-arch/docs/comparison.png
# Energy Cube City: demo video / open the Blender project
open energy-cube-city/docs/demo.mp4
open energy-cube-city/energy_cube_city.blend

# Energy Cube City · M4: demo video / open the Blender project
open m4-blender-city-demo/docs/demo.mp4
open m4-blender-city-demo/m4_city.blend
```

## Conventions

- One demo per subdirectory with a short English directory name; demos never reference or share code with each other.
- Any AI coding agent and any model may be used; record the actual client and model in `PROCESS.md`.
- Every demo records four items (mark missing ones as `Unrecorded` in the index):

| Item | Location | Contents |
|---|---|---|
| Prompt | `PROMPT.md` | Verbatim first-turn prompt and provided reference assets; follow-up user messages go in the process log |
| Process | `PROCESS.md` | Runtime environment (client & version, model, skills used), human intervention (verbatim follow-ups, manual edits), key phases, and cost (duration, turns, tokens) |
| Deliverable | Source code & `README.md` | Overview, how to run, project structure & asset pipeline, verification checks, and known limitations |
| Video | `docs/demo.mp4`, `docs/preview.gif` | ~1-minute showcase kept under 20 MB, plus a 5–6 s GIF clip of it (under 5 MB) for the root README; include re-recording commands in `README.md` |

- When comparing multiple models, clients, or runs on the same prompt, place them under one theme directory with one subdirectory per version.
- Large or regenerable artifacts (raw captures, rendered frames, `node_modules`, engine import caches, build exports) stay out of Git: list them in the demo's `.gitignore` and document regeneration commands in `README.md`.
- Never hardcode local absolute paths in scripts; use relative paths.
- Keep both `README.md` and [`README.zh-CN.md`](README.zh-CN.md) in sync whenever adding or updating a demo.

## License

Code and documentation in this repository are released under the [MIT License](LICENSE), except for the third-party material below, which keeps its own terms:

- `pixel-game-demo/assets/fx/`: sprite sheets exported from [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) (MIT); see the license and notice files in that directory; Fusion Pixel 12px font under `pixel-game-demo/assets/fonts/` (SIL OFL).
- `little-prince/refs/The Little Prince - Jeff Mcneill.txt`: English translation by Jeff McNeill (CC BY-NC-ND 4.0).
- Prompts written by others keep their authors' rights; each `PROMPT.md` credits its source.
- `grape-blender/grape.blend` packs Blender's bundled `sunset.exr` studio light (CC0, from Poly Haven) as the world lighting.
- `grape-threejs/`: three.js r187 (MIT) under `vendor/three/`; the model, textures and view-transform LUT are generated by the scripts in that directory; `assets/grape.blend` and `assets/sunset.hdr` carry Blender's bundled `sunset.exr` (CC0, from Poly Haven).
- `pelican-twenty-styles/`: `vendor/` (or inlined bundle) in each version includes p5.js 2.4.0 (LGPL-2.1) and p5.brush 3.3.2 (MIT) with their license files alongside; every frame and all music are generated by the code in each subdirectory, with no other third-party material.
- `loong-six-worlds/`: every frame, texture and note in each version is generated by the code in its subdirectory; there is no third-party material.
- `ds4flash-3d-v1-demo/`: three.js r187 is bundled inline under the MIT license (see `ds4flash-3d-v1-demo/licenses/three.js-MIT.txt`); every geometry, texture, sign, UI and animation frame is generated procedurally by the code in that directory.
- `ds4flash-dsh-3d-v1-demo/`: three.js r187 is bundled inline under the MIT license (see `ds4flash-dsh-3d-v1-demo/licenses/three.js-MIT.txt`); every geometry, texture, sign, UI and animation frame is generated procedurally by the code in that directory.
- `physika-roman-arch/`: all aqueduct geometry, procedural shaders, camera scripts and synthesized impact audio are generated by the scripts in that directory; rendering uses Blender 5.2's bundled `sunrise.exr` studio light (CC0, from Poly Haven) at runtime without bundling third-party binary assets.
- `energy-cube-city/`: every geometry, material, stand-in model, animation and frame is generated by the code in that directory; the tutorial video and the author's asset pack are not bundled.
- `m4-blender-city-demo/`: every geometry, material, stand-in model, animation and frame is generated by the code in that directory; the tutorial video, its transcript and the author's asset pack are not bundled.

# mcode-awesome-demo

**English** | [简体中文](README.zh-CN.md)

A curated showcase of demos built with MiniMax Code (MCode). Each subdirectory is a self-contained case study that records four artifacts: the original prompt, execution process, runnable deliverable, and demo video—designed for live demos, screen recordings, and side-by-side review. Multi-run and multi-model comparisons on the same prompt are grouped under a single theme directory.

| [Emberline](pixel-game-demo/README.md) | [TORCHLIGHT DEPTHS](torchlight-depths/README.md) | [The Little Prince, scene by scene](little-prince/README.md) | [Slotbound Remake](slotbound-remake/README.md) | [Grape Bunch](grape-blender/README.md) | [Grape Bunch · three.js](grape-threejs/README.md) | [Pelican · Twenty Styles](pelican-twenty-styles/README.md) | [Loong: Six Worlds](loong-six-worlds/README.md) | [Year in Review 2026](year-in-review-2026/README.md) | [Space Bunny · Novaboard 512×512](novaboard-bunny-512/README.md) |
|---|---|---|---|---|---|---|---|---|---|
| ![Emberline](pixel-game-demo/docs/preview.gif) | ![TORCHLIGHT DEPTHS](torchlight-depths/docs/preview.gif) | ![The Little Prince, scene by scene](little-prince/docs/preview.gif) | ![Slotbound Remake](slotbound-remake/docs/preview.gif) | ![Grape Bunch](grape-blender/docs/preview.gif) | ![Grape Bunch · three.js](grape-threejs/docs/preview.gif) | ![Pelican · Twenty Styles](pelican-twenty-styles/m4-tihun-demo/docs/preview.gif) | ![Loong: Six Worlds](loong-six-worlds/ds-1214-mm-loong-demo/docs/preview.gif) | ![Year in Review 2026](year-in-review-2026/o55-year-demo/docs/preview.gif) | ![Space Bunny · Novaboard 512×512](novaboard-bunny-512/docs/preview.gif) |

## Demos

| Directory | Project | Category | Model & Tools | Date | Prompt | Process | Deliverable | Video |
|---|---|---|---|---|---|---|---|---|
| [`pixel-game-demo`](pixel-game-demo/README.md) | Emberline | 2D Pixel Tower Defense | MiniMax M4; Godot 4.7, Node.js (pixelfx) | 2026-11-30 | [PROMPT.md](pixel-game-demo/PROMPT.md) | [PROCESS.md](pixel-game-demo/PROCESS.md) · ~4 h | [README](pixel-game-demo/README.md) | [demo.mp4](pixel-game-demo/docs/demo.mp4) |
| [`torchlight-depths`](torchlight-depths/README.md) | TORCHLIGHT DEPTHS | Self-Playing 3D Isometric Dungeon Explorer (Single HTML) | MiniMax M4; three.js r187 (inlined), Web Audio | 2026-12-02 | [PROMPT.md](torchlight-depths/PROMPT.md) (by Loktar) | [PROCESS.md](torchlight-depths/PROCESS.md) · ~3 h | [index.html](torchlight-depths/index.html) · [Live](https://itb5cu1qdcmzt.space.mcode.cn/) | [demo.mp4](torchlight-depths/docs/demo.mp4) |
| [`little-prince`](little-prince/README.md) | The Little Prince, scene by scene | Risograph-Style Interactive Illustration (Single HTML) | MiniMax M4; Canvas 2D (zero dependencies) | 2026-12-02 | [PROMPT.md](little-prince/PROMPT.md) · [refs](little-prince/refs/) | [PROCESS.md](little-prince/PROCESS.md) · ~3 h | [index.html](little-prince/index.html) · [Live](https://q9fu4jdzqb9oc.space.mcode.cn/) | [demo.mp4](little-prince/docs/demo.mp4) |
| [`slotbound-remake`](slotbound-remake/README.md) | Slotbound Remake | 3×3 Slot Summon + Auto-Battle (Godot 4.7) | MiniMax M4; Godot 4.7.2 | 2026-12-04 | [PROMPT.md](slotbound-remake/PROMPT.md) | [PROCESS.md](slotbound-remake/PROCESS.md) · ~1.5 h | [dev/](slotbound-remake/dev/) | [demo.mp4](slotbound-remake/docs/demo.mp4) |
| [`grape-blender`](grape-blender/README.md) | Grape Bunch | Blender Modeling from a Video Tutorial | MiniMax M4; Blender 5.2.1 (bpy), ffmpeg, Pillow | 2026-12-06 | [PROMPT.md](grape-blender/PROMPT.md) | [PROCESS.md](grape-blender/PROCESS.md) · ~2.5 h | [README](grape-blender/README.md) · [grape.blend](grape-blender/grape.blend) | [demo.mp4](grape-blender/docs/demo.mp4) |
| [`grape-threejs`](grape-threejs/README.md) | Grape Bunch · three.js | Blender Model in three.js, Matched to Cycles | MiniMax M4; three.js r187, Blender 5.2.1 (bake), Playwright, ffmpeg | 2026-12-07 | [PROMPT.md](grape-threejs/PROMPT.md) | [PROCESS.md](grape-threejs/PROCESS.md) · ~2 h | [index.html](grape-threejs/index.html) | [demo.mp4](grape-threejs/docs/demo.mp4) |
| [`pelican-twenty-styles`](pelican-twenty-styles/README.md) | Pelican · Twenty Styles (6 versions) | 20 Art Styles × 1 Pelican, Code-Generated 60 s Film Archive | MiniMax M4, DeepSeek-Flash; p5.js 2.4, p5.brush 3.3, Web Audio, Playwright, ffmpeg | 2026-12-13 – 12-14 | [PROMPT.md](pelican-twenty-styles/m4-tihun-demo/PROMPT.md) | [6 runs](pelican-twenty-styles/README.md) · 25 min – 3 h | [6 versions](pelican-twenty-styles/README.md) | [demo.mp4](pelican-twenty-styles/m4-tihun-demo/docs/demo.mp4) |
| [`loong-six-worlds`](loong-six-worlds/README.md) | Loong: Six Worlds (6 versions) | One Eastern Dragon, Six Mediums, One Continuous Flight Archive | MiniMax M4, DeepSeek-Flash; Canvas 2D, Web Audio, Playwright, ffmpeg | 2026-12-14 | [PROMPT.md](loong-six-worlds/ds-1214-mm-loong-demo/PROMPT.md) | [6 runs](loong-six-worlds/README.md) · 30 min – 3 h | [6 versions](loong-six-worlds/README.md) | [demo.mp4](loong-six-worlds/ds-1214-mm-loong-demo/docs/demo.mp4) |
| [`year-in-review-2026`](year-in-review-2026/README.md) | Year in Review 2026 (5 versions) | Annual Session Review & Interactive Editorial Single Pages | MiniMax M4, Claude Opus 5.5, GPT-6, Gemini 4 Carbon, DeepSeek-Flash; HTML/CSS/JS, SQLite, Playwright, ffmpeg | 2026-12-15 | [PROMPT.md](year-in-review-2026/o55-year-demo/PROMPT.md) | [5 runs](year-in-review-2026/README.md) · 17 – 40 min | [5 versions](year-in-review-2026/README.md) | [demo.mp4](year-in-review-2026/o55-year-demo/docs/demo.mp4) |
| [`novaboard-bunny-512`](novaboard-bunny-512/README.md) | Space Bunny · Novaboard 512×512 | 512×512 Pixel Painting in a Browser Editor, Recorded and Time-Lapsed | MiniMax M4; Novaboard (WebGL), in-app Browser, Pillow, ffmpeg | 2026-12-15 | [PROMPT.md](novaboard-bunny-512/PROMPT.md) | [PROCESS.md](novaboard-bunny-512/PROCESS.md) · ~1.25 h | [bunny-512x512.png](novaboard-bunny-512/docs/bunny-512x512.png) | [demo.mp4](novaboard-bunny-512/docs/demo.mp4) |

## Quick Start

Run from the repository root (Emberline and Slotbound Remake require Godot 4.7 on `PATH`):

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

# Slotbound Remake: demo video / run the game (requires Godot 4.7 on PATH)
open slotbound-remake/docs/demo.mp4
(cd slotbound-remake && ./run.sh)

# Grape Bunch: demo video / open the .blend (requires Blender 5.2)
open grape-blender/docs/demo.mp4
open grape-blender/grape.blend

# Grape Bunch · three.js: demo video / local server (ES modules need http; run the server in another terminal)
open grape-threejs/docs/demo.mp4
(cd grape-threejs && python3 -m http.server 8765 --bind 127.0.0.1)
open http://127.0.0.1:8765/

# Pelican · Twenty Styles (see pelican-twenty-styles/README.md for all 6 versions)
open pelican-twenty-styles/m4-tihun-demo/docs/demo.mp4
open pelican-twenty-styles/m4-tihun-demo/index.html

# Loong: Six Worlds (see loong-six-worlds/README.md for all 6 versions)
open loong-six-worlds/ds-1214-mm-loong-demo/docs/demo.mp4
open loong-six-worlds/ds-1214-mm-loong-demo/index.html

# Year in Review 2026 (see year-in-review-2026/README.md for all 5 versions)
open year-in-review-2026/o55-year-demo/docs/demo.mp4
open year-in-review-2026/o55-year-demo/index.html

# Space Bunny · Novaboard 512×512: demo video / exported canvas
open novaboard-bunny-512/docs/demo.mp4
open novaboard-bunny-512/docs/bunny-512x512.png
```

## Conventions

- One demo per subdirectory with a short English directory name; demos never reference or share code with each other.
- Every demo records four items (mark missing ones as `Unrecorded` in the index):

| Item | Location | Contents |
|---|---|---|
| Prompt | `PROMPT.md` | Verbatim first-turn prompt and provided reference assets; follow-up user messages go in the process log |
| Process | `PROCESS.md` | Runtime environment (client version, model, skills used), human intervention (verbatim follow-ups, manual edits), key phases, and cost (duration, turns, tokens) |
| Deliverable | Source code & `README.md` | Overview, how to run, project structure & asset pipeline, verification checks, and known limitations |
| Video | `docs/demo.mp4`, `docs/preview.gif` | ~1-minute showcase kept under 20 MB, plus a 5–6 s GIF clip of it (under 5 MB) for the root README; include re-recording commands in `README.md` |

- When comparing multiple models on the same prompt, place them under the same demo directory with one subdirectory per model.
- Large or regenerable artifacts (raw captures, rendered frames, `node_modules`, engine import caches, build exports) stay out of Git: list them in the demo's `.gitignore` and document regeneration commands in `README.md`.
- Never hardcode local absolute paths in scripts; use relative paths.
- Keep both `README.md` and [`README.zh-CN.md`](README.zh-CN.md) in sync whenever adding or updating a demo.

## License

Code and documentation in this repository are released under the [MIT License](LICENSE), except for the third-party material below, which keeps its own terms:

- `pixel-game-demo/assets/fx/`: sprite sheets exported from [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) (MIT); see the license and notice files in that directory.
- `little-prince/refs/The Little Prince - Jeff Mcneill.txt`: English translation by Jeff McNeill (CC BY-NC-ND 4.0).
- Prompts written by others keep their authors' rights; each `PROMPT.md` credits its source.
- `slotbound-remake/dev/assets/`: sprites, tiles, UI, effects, music and sound effects from [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) (CC0); the slot lever and heart icon from [0x72 DungeonTileset II](https://0x72.itch.io/dungeontileset-ii) (CC0); symbol icons from [Dungeon Crawl Stone Soup tiles](https://github.com/crawl/tiles) (CC0); one UI sound from [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds) (CC0); Fusion Pixel 12px font (OFL), copied from `pixel-game-demo/assets/fonts/`. The joker symbol is original. License files are in `slotbound-remake/dev/assets/licenses/`.
- `grape-blender/grape.blend` packs Blender's bundled `sunset.exr` studio light (CC0, from Poly Haven) as the world lighting.
- `grape-threejs/`: three.js r187 (MIT) under `vendor/three/`; the model, textures and view-transform LUT are generated by the scripts in that directory; `assets/grape.blend` and `assets/sunset.hdr` carry Blender's bundled `sunset.exr` (CC0, from Poly Haven).
- `pelican-twenty-styles/`: `vendor/` (or inlined bundle) in each version includes p5.js 2.4.0 (LGPL-2.1) and p5.brush 3.3.2 (MIT) with their license files alongside; every frame and all music are generated by the code in each subdirectory, with no other third-party material.
- `loong-six-worlds/`: every frame, texture and note in each version is generated by the code in its subdirectory; there is no third-party material.
- `year-in-review-2026/`: text, statistics and code-drawn graphics only, with no third-party images, libraries or raw datasets bundled; fonts load from Google Fonts (SIL OFL) where used and fall back to system fonts offline; session content appears only as aggregate statistics and short sanitized quotes.

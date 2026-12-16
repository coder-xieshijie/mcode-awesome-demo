# PROMPT

## 首轮输入（原文）

> Create a self-contained single-file HTML (Canvas 2D and/or SVG + vanilla JS; Three.js only via a public CDN if truly needed; optional Web Audio). No external images, fonts, audio samples, or other network requests at runtime.
>
> Story: one Eastern Chinese dragon flies along one continuous path through exactly SIX framed worlds. At every frame border, the world AND the dragon change medium, but the spine phase and flight path stay continuous so the left and right halves match across the cut.
>
> The dragon must stay recognisably a Chinese dragon in every world: deer-like antlers, long whiskers, flowing mane, serpentine body, four clawed limbs, no Western bat wings unless the cyber/mech world stylises thrusters as wing-analogs attached to a still-serpentine body.
>
> Six worlds in this exact order (about 6–8 seconds each; total ~45–55s):
>
> 1. Han dynasty stone relief rubbing (汉画像石拓片) — ink-black on grainy paper, engraved line, limited stipple.
> 2. Song ink landscape (宋代水墨) — wet wash, negative space, distant mountains; the dragon is small in the mist then reveals scale.
> 3. Northern-style red paper-cut (剪纸窗花) — ONLY cut voids and paper islands; no gradients, no outline strokes; jointed paper pieces; hard 12 fps steps.
> 4. Procedural mechanical dragon (机械) — gears, pistons, segmented armour plates; secondary motion through linked parts; thruster or clockwork wing panels OK.
> 5. Cyberpunk neon night (赛博) — wet streets, glyph signage, holographic fins/whiskers, emissive seams; still a Chinese dragon silhouette.
> 6. 8-bit pixel game (像素) — integer pixels, limited palette, HUD; collect a pearl / 1UP moment.
>
> Hard requirements:
>
> * Autoplay on load (muted OK), 16:9, aim 60fps (paper-cut world may step at 12fps inside the same clock), play/pause + scrub.
> * Shared skeletal rig for the dragon; each world only changes the renderer / materials.
> * Title card 1s 《龙行六界》; ending 2×3 gallery wall of the six frames.
> * If audio: synthesize a short motif that re-instruments each world + a woodblock/bell hit on every frame crossing. No sample files.
> * Return ONLY the HTML file contents. One shot. No questions.
>
> 创建一个 ds-1214-mm-loong-demo 目录, 所有内容和过程都在这个目录执行

## 从原文落下来的边界

- 单个 `index.html`，运行时零网络请求；全部画面由 Canvas 2D 绘制，配乐由 Web Audio 合成，无图片、字体、音频样本文件。
- 六界顺序固定：汉画像石拓片 → 宋代水墨 → 北方剪纸 → 机械 → 赛博霓虹 → 8-bit 像素。
- 一条 48 节脊柱的东方龙沿同一条闭合 Catmull-Rom 航迹飞行；一具骨架，六套渲染器。
- 时长取 50.0 秒：片头 1.0s + 六界 × 7.2s + 片尾画廊 5.8s。五次界间换框各用 0.64s 的竖向"框线"扫过，左右两半用同一时刻的同一具骨架。
- 剪纸界整界按 12fps 步进；遇到与剪纸界相邻的两次换框时，左右两侧一起用同一个 12fps 量化时刻，保证接缝仍然对齐。
- 宋代水墨在换框期间保持 1:1 镜头对齐，过框后先拉远让龙变小入雾，再推近显露鳞甲，片尾前回到 1:1 准备下一次换框。
- 像素界在 320×180 离屏画布上用整数像素与 16 色调色板绘制，HUD 自写 5×7 点阵字，龙头越过珍珠时加分并弹出 1UP。

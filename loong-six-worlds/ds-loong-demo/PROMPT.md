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
> 创建一个 ds-loong-demo 目录, 所有内容和过程都在这个目录执行

## 从原文读出的硬要求

- 单个 HTML，运行时不发任何网络请求；不引外部图片、字体、音频样本。
- 一条连续的航迹穿六个"框内的世界"；过框时世界与龙同时换材质，脊柱相位与航迹连续，接缝左右两半对得上。
- 每一界都要认得出是东方龙：鹿角、长须、飘鬃、蛇身、四只带爪的肢。
- 世界顺序固定：汉画像石拓片 → 宋代水墨 → 北方剪纸 → 机械 → 赛博霓虹 → 8-bit 像素。
- 剪纸界只允许"剪掉的孔"和"纸的岛"，不许渐变、不许描边，关节分片，12fps 步进。
- 像素界整数像素、有限调色板、HUD、吃珠 1UP。
- 自动播放、16:9、瞄准 60fps、播放/暂停 + 拖动进度。
- 一套骨架，六种渲染器。
- 片头 1 秒《龙行六界》，片尾 2×3 六帧画廊墙。
- 有声音就现场合成，每界换配器，过框打一下木鱼/钟。

## 没有提供的

- 没有参考图、分镜、字体或音频素材。
- 没有指定总时长与节奏。实现取：片头 1.0s + 六界 × 7.5s + 片尾 6.8s = 52.5s；过框用 0.62s 的竖向"画框"扫过。
- 没有指定龙的具体造型比例。实现取 44 节脊柱、节点间距 20px、身长 860px（画布 1600×900），头部另画。
- 没有指定"small in the mist then reveals scale"怎么落到时间轴上。实现取：接缝处保持原大保证对齐，随后 1 秒内退到 0.6 倍没入雾中，再用 3.5 秒靠近、显清。

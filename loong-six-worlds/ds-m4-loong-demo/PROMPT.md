# PROMPT

原始需求（一次给全，单轮实现）：

> Create a self-contained single-file HTML (Canvas 2D and/or SVG + vanilla JS; Three.js only via a public CDN if truly needed; optional Web Audio). No external images, fonts, audio samples, or other network requests at runtime.
>
> Story: one Eastern Chinese dragon flies along one continuous path through exactly SIX framed worlds. At every frame border, the world AND the dragon change medium, but the spine phase and flight path stay continuous so the left and right halves match across the cut.
>
> The dragon must stay recognisably a Chinese dragon in every world: deer-like antlers, long whiskers, flowing mane, serpentine body, four clawed limbs, no Western bat wings unless the cyber/mech world stylises thrusters as wing-analogs attached to a still-serpentine body.
>
> Six worlds in this exact order (about 6–8 seconds each; total ~45–55s):
> 1. Han dynasty stone relief rubbing (汉画像石拓片) — ink-black on grainy paper, engraved line, limited stipple.
> 2. Song ink landscape (宋代水墨) — wet wash, negative space, distant mountains; the dragon is small in the mist then reveals scale.
> 3. Northern-style red paper-cut (剪纸窗花) — ONLY cut voids and paper islands; no gradients, no outline strokes; jointed paper pieces; hard 12 fps steps.
> 4. Procedural mechanical dragon (机械) — gears, pistons, segmented armour plates; secondary motion through linked parts; thruster or clockwork wing panels OK.
> 5. Cyberpunk neon night (赛博) — wet streets, glyph signage, holographic fins/whiskers, emissive seams; still a Chinese dragon silhouette.
> 6. 8-bit pixel game (像素) — integer pixels, limited palette, HUD; collect a pearl / 1UP moment.
>
> Hard requirements:
> * Autoplay on load (muted OK), 16:9, aim 60fps (paper-cut world may step at 12fps inside the same clock), play/pause + scrub.
> * Shared skeletal rig for the dragon; each world only changes the renderer / materials.
> * Title card 1s 《龙行六界》; ending 2×3 gallery wall of the six frames.
> * If audio: synthesize a short motif that re-instruments each world + a woodblock/bell hit on every frame crossing. No sample files.
> * Return ONLY the HTML file contents. One shot. No questions.

补充约束（同轮给出）：创建一个 `ds-m4-loong-demo` 目录，所有内容和过程都在这个目录里。

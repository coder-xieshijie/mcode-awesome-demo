# Process

| Item | Record |
|---|---|
| Environment | MiniMax Code desktop, model DeepSeek-Flash; macOS 26.6 (Apple Silicon); Node 24.21, system Google Chrome driven by playwright-core 1.66, ffmpeg 9.0 |
| Duration | about 40 minutes of wall clock from the first message to the recorded video |
| Human intervention | none beyond the first message and its closing instruction to keep everything inside `ds-m4-light-demo/` |
| Turns | one user turn; the work is a long series of tool calls inside it |
| Cost | tokens not recorded |
| Skills | none loaded; the build is plain HTML/CSS/JS plus two harness scripts |

The first-turn prompt is in [PROMPT.md](PROMPT.md).

## Phases

1. **Skeleton.** `src/` split into ordered parts (shell and CSS, boot, core, sky, sea, coast, lighthouse, effects, ships, game, UI, loop) concatenated by `tools/build.mjs` into the single deliverable. Three.js r169 is imported from jsDelivr with unpkg and esm.sh as fallbacks; the import happens after the error handlers are installed.
2. **Art direction, several passes.** The first render was muddy grey: custom shaders were converting colour twice, and the first "paper grain" pass used `MultiplyBlending` but behaved like a light wash. Custom shaders now author colours directly in sRGB (`srgb()` helper), and the post pass is a normal alpha overlay (paper veil, ink flecks, vignette). Outlines are inverted hulls for smooth meshes and scaled instanced shells for rocks.
3. **Water.** Three attempts at the curling crests: a parametric spiral sheet read as a striped plank, a filled claw read as a hill, and the final version is an extruded crescent silhouette with a cream lip tube and foam fingers. The surface itself is a custom shader fed by the same four-wave sum the CPU uses for buoyancy; foam is a procedural brush-stroke texture sampled in world space, so the white line-work is drawn rather than thresholded.
4. **Readability.** Ships originally sat almost entirely underwater and read as floating boxes; the waterline was raised, the ships scaled up, and the lit/unlit colour lerp now runs on toon material colours (no shader patching), so a dark hull really is a silhouette and a lit one really is paper with a vermilion sun.
5. **Game logic.** First soak test docked nothing: the beam's sweep did not reach the harbor approach, the approach itself ran through a rock field, and the test autopilot used the wrong sweep constant. The sweep was widened to 195°, the rocks were moved off the fairway, a 1.5 s afterglow was added, and the docking radius was opened to 12.
6. **Verification.** `tools/qa.mjs` drives real mouse and keyboard input and asserts the panel, both end states, restart and a zero error count (16 checks, all passing). `tools/playtest.mjs` runs a scripted keeper for 80 s to check pacing.
7. **Video.** `tools/record.mjs` records the screen through CDP `Page.startScreencast` while a scripted keeper plays, then encodes at the measured capture rate so the video runs in real time. The preview GIF is cut from the middle of that take.

## Things that were thrown away

- A pre-multiplied `MultiplyBlending` grain pass (blew out the palette).
- A `MeshToonMaterial` `flatShading` flag (not supported; the icosahedron geometry is already non-indexed).
- The first "wave crest" mesh (see above), and a slab of the old reflection panel.

## Known rough edges at hand-off

- The video's scripted keeper is better than a first-time human at sweeping but worse at barrel timing; the score it reaches is modest.
- The wave crests still read as dark hills from some angles; the ocean shader carries most of the water's character.

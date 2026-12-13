# Last Light — 灯守

A playable 3D lighthouse game in one HTML file, drawn as a living ukiyo-e print: toon shading, ink outlines, indigo and Prussian blue water, off-white paper and a single vermilion accent.

The keeper's job is simple and merciless. Ships come in out of the storm with no lights of their own. Sweep the beam across them and they turn for the harbor; leave them in the dark and the current walks them onto the rocks. The lamp drinks oil the whole time, and the only oil is in barrels drifting past — click them, but the cursor is also your hand on the lens.

![Last Light](docs/preview.gif)

## Run it

Open `last-light.html` in a current desktop browser (Chrome, Edge, Firefox or Safari with WebGL2). No server, no build step, no assets. The page fetches the pinned three.js module (r169) from jsDelivr the first time, with unpkg and esm.sh as fallbacks, so it needs a network connection to start.

```bash
open last-light.html
# or, if you prefer http:
python3 -m http.server 8010 --bind 127.0.0.1   # then open http://127.0.0.1:8010/last-light.html
```

## Controls

| Input | Action |
|---|---|
| Move the mouse | Swings the beam through 195° of the sea; the cursor's height tilts the cone slightly |
| Click a drifting barrel | Hauls it up: +11 oil |
| E | Toggles the measurement panel |
| R | Restarts a run |
| Space / Enter | Starts from the title |

## Rules

- **Lit ships come home.** A ship inside the cone turns for the harbor and is drawn in paper and vermilion; a 1.5 s afterglow keeps it lit while the beam moves on.
- **Dark ships drift.** Unlit ships steer for the nearest rock and fall into a near-black silhouette. Their stern lantern and wake are the only tells.
- **Oil burns.** The lamp loses 0.85 /s at storm 1, rising to about 2.0 /s at storm 6. Barrels are the only refill; four kinds of waste — missing one, chasing it, spending the lamp on it — all cost.
- **The storm climbs** every 22 s, up to six steps: more ships, faster ships, taller waves, harder rain, quicker lightning, a darker deck of cloud.
- **Two ways to lose**: three wrecks, or an empty lamp. Each has its own end card (座礁 / 灯尽) and the score, docked count and storm level are carried into it.
- Docking scores 100 and raises a consecutive-dock multiplier up to ×2.25; a wreck resets it. Each dock also returns 4 oil.

## What is on screen

| Layer | Notes |
|---|---|
| Lighthouse | Instanced boulder islet, stacked-band tower with an ink outline, glass lantern room, keeper's hut, stone lantern |
| Harbor | Pier on piles with a warm lantern at its head, vermilion torii, paper lanterns; docked hulls accumulate along the pier |
| Sea | 560 × 560 world-unit grid displaced by four travelling waves; six-step toon bands, chiselled lines, seigaiha scallops near the camera, painted foam, shore foam, glints |
| Crests | Extruded claw silhouettes with a cream lip tube and foam fingers, bobbing on the same height field |
| Weather | Batched rain lines, branching lightning with a sky and screen flash, contour-lined cloud plates, a torn moon |
| Ships | Procedural wasen: tapered hull, deck, mast, yard, curved sail with a painted vermilion sun, pennant, stern lantern, painted V wake |
| Paper | Full-screen veil, ink flecks that boil at 9 fps, cool vignette; panel typography is set in system Mincho |

## Eval panel

Press **E**. Everything is measured at runtime:

| Row | Source |
|---|---|
| FPS now / average | 1 / smoothed frame interval, and frames over wall clock |
| Frame p95 | 95th percentile of the last 180 frame intervals |
| Draw calls / triangles | `renderer.info` with `autoReset = false`, reset once per frame |
| Runtime errors | `window.onerror` and `unhandledrejection` counters, wired before three.js loads |
| Active entities | ships, barrels, debris, sparks, moorings, wave crests |

Below the numbers the panel prints `MODEL_REPORT` from the top of the script: `featuresImplemented` and `knownLimitations`.

Measured on the recording machine (Apple Silicon, Chrome, 1440 × 900, headless): 60.0 fps, p95 16.7 ms, 162–217 draw calls, 127–130 k triangles, 0 errors. The panel can be opened on the title screen, in play and after a wreck.

## How it is built

- `src/` holds thirteen ordered parts — page shell and CSS, boot, core renderer, sky, sea, coast, lighthouse, effects, ships, game, UI, loop — and `tools/build.mjs` concatenates them into `last-light.html`. Edit the parts, then run the build; do not edit the bundle.
- Every asset is generated at runtime: rock and hull meshes from code, the sail, wake, foam and paper textures from `<canvas>`, the sky, water, beam, rain and post from GLSL.
- The water's four-wave sum lives in both JS (`seaHeight`) and the vertex shader, so ships, barrels, crests and the light pool float on the surface you see.
- Toon shading is a four-step `DataTexture` ramp; ink lines are inverted hulls (smooth meshes) or scaled instanced shells (rocks). The custom shaders author sRGB colours directly with a `srgb()` helper and skip three's output conversion, which is what keeps the palette from washing out.
- The beam is a shader cone plus a spill decal plus one `SpotLight` aimed along the cone; the ship test is an angular window with distance-scaled slack.

## Verification

`node tools/qa.mjs` drives a real browser with real input and asserts 16 things — the panel opens and shows live numbers, the model report lists render, the cursor hides in play, a barrel highlights under the pointer and adds oil on click, three wrecks end the run with 座礁, restart resets it, an empty lamp ends it with 灯尽, R restarts, and the runtime error counter stays at zero. All 16 pass against the shipped file.

`node tools/playtest.mjs --secs 80` soaks a scripted keeper: it docks three hulls (score 375), loses three (end at about 55 s) and never errors. `node tools/shoot.mjs --scenario review` produces the review stills, and `node tools/record.mjs` re-records the video.

## Known limitations

- No audio.
- No shadow maps; the light reads from banding, fog and outlines.
- Ships are kinematic and do not avoid each other.
- The beam is a cone proxy: rocks hide it by depth, but it casts no shadows.
- Wave crests are rigid silhouettes that bob, not deforming water.
- Mouse only; no touch or gamepad.
- Needs WebGL2 and one CDN fetch of three.js r169; there is no offline bundle.
- Balance was tuned with a scripted keeper in headless Chrome, not with people.

## Files

| Path | What |
|---|---|
| `last-light.html` | the game, single file (about 124 KiB), built from `src/` |
| `src/*` | ordered source parts |
| `tools/build.mjs` | concatenates `src/` into the bundle |
| `tools/shoot.mjs` | screenshot scenarios (title, review, over, dark, custom) |
| `tools/playtest.mjs` | scripted keeper, prints a state timeline |
| `tools/record.mjs` | CDP screencast of a scripted session, encodes `docs/demo.mp4` |
| `tools/qa.mjs` | acceptance checks |
| `docs/demo.mp4`, `docs/preview.gif`, `docs/still.png` | 59 s showcase, 5.6 s loop, poster frame |
| `PROMPT.md`, `PROCESS.md` | the brief, and how the build went |

## Re-record

```bash
npm install                 # playwright-core only; it drives the installed Chrome
node tools/build.mjs
node tools/qa.mjs
node tools/playtest.mjs --secs 80
node tools/record.mjs --secs 60 --out docs/demo.mp4
ffmpeg -y -ss 18.2 -t 5.6 -i docs/demo.mp4 -vf "fps=12,scale=720:-1,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse" -loop 0 docs/preview.gif
```

`node_modules/`, `.shots/` and `package-lock.json` stay out of git.

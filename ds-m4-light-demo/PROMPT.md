# Prompt

First turn, verbatim (including the closing directory instruction):

\`\`\`text
Build a complete, playable 3D browser game as a single HTML file named \`last-light.html\`.

## Game: "Last Light"

You are the keeper of a lighthouse on a rocky coast during a night storm. Ships approach out of the darkness; guide them into the harbor before they hit the rocks.

Core mechanics (resolve the details yourself, but keep them obvious to the player):

* Rotate the lighthouse beam with the mouse. Ships caught in the beam steer toward the harbor; ships left in the dark drift toward the rocks.
* The lamp burns oil over time. Collect oil barrels that drift ashore by clicking them.
* The storm escalates: more ships, faster ships, higher waves, lightning flashes.
* Score for every ship that docks. Game over after 3 wrecks or when the oil runs out.
* Start screen, game over screen, restart.

## Art direction

A 3D scene rendered as a living Japanese woodblock print (ukiyo-e): cel/toon shading, ink outlines, a limited palette (indigo, Prussian blue, off-white paper, one vermilion accent), and paper grain. Animated ocean with stylized curling waves, rain, and a visible light cone from the beam cutting through fog. The camera should frame the scene cinematically. All geometry, textures, and effects must be procedural; no external models, images, or fonts.

## Eval panel

A small panel in the corner, toggled with E, showing live-measured values (never hardcoded):

* FPS (current and average) and 95th-percentile frame time in ms
* Draw calls and triangle count per frame
* Number of runtime errors caught
* Active entities in the scene

Also show a \`MODEL_REPORT\` defined at the top of the script:

* \`featuresImplemented\`: an honest list of what from this spec you implemented
* \`knownLimitations\`: an honest list of what is missing or simplified

## Constraints

* Three.js from a CDN is allowed (pin the version); no other external dependencies.
* Must run in a current desktop browser.
* Build it in steps if needed.
\`\`\`

Then, in Chinese:

\`\`\`text
创建一个 ds-m4-light-demo 目录, 所有内容和过程都在这个目录执行
\`\`\`

No reference assets, images, fonts or models were supplied.

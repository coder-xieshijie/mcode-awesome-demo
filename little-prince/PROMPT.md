# Prompt

首轮输入原文。prompt 的写法改编自 aiformortals 的 Moby Dick 互动版画题（[原题](https://www.aiformortals.co/blog/opus-5-5-fable-5-1-gpt-6-astra-results#prompt-1)）。prompt 里说的 “this folder” 有两份文件：

- 格式参考 `A Small Light - Room by Room.html` 是 Kevin Ngo 的作品，本仓不收录，原作见 [a-small-light-three.vercel.app](https://a-small-light-three.vercel.app/)。
- 《小王子》英译本放在 [`refs/`](refs/)。

```text
Make "The Little Prince, scene by scene": a single HTML file in which every planet, person, animal, star and ink dot is drawn in code, in the exact format of the reference file in this folder.

Context you should know: this will be watched full-screen, next to the reference, by people who know the book well. They let the tour run once and then zoom into the scenes they remember.

The two files in this folder.

A Small Light - Room by Room.html is the reference: Kevin Ngo's "a small light, room by room", made with Claude Opus 5. It is 25 mini rooms on one printed sheet, all JavaScript in one HTML file, with no images, fonts or libraries; every room, person and ink dot is drawn in code. Your build uses the same format and the same print technique, with The Little Prince as the subject. Study it by running it: watch the print-in, the overview and the tour, and zoom into rooms until you can see the dots. Its URL parameters make that repeatable: ?fit shows the whole sheet with the tour off, ?room=<id> opens on one room, ?nowander turns the tour off, ?zoom=<n> sets the zoom, ?t=<seconds> and ?variant=<0-2> freeze the animation and the linework, and with ?instant the page title changes to ready once everything is drawn. The room ids are library, engines, loom, constellations, greenhouse, kite, hello, lighthouse, map, skyblue, terminal, kitchen, bridge, arch, wheel, lab, cranes, blot, record, press, apartments, bigroom, tide, well, door. Several rooms are outdoors (a beach, a lighthouse at sea, a village on a river), and well is a courtyard at night with the sky printed across its two far walls; look at these for how open ground, water and sky fit the slab format. The file is 1.1 MB and about 10,900 lines, more than fits in context at once, so search it rather than reading it through: the inks, screen angles, plate offsets and halftone patterns are near lines 95–160, the drawing primitives (fill, knock-out, glow, wobbling line) near 160–260, the figure rig near 390–600, and the sheet layout, camera, tour and input near 10590–10858. Write your own code; do not copy his.

The Little Prince - Jeff Mcneill.txt is the whole book in English, the dedication and 27 chapters, about 15,000 words. It is the only source for quotes, and it is short enough to read in full before you choose scenes. Three things about it: the chapters have numbers but no titles; where it says "Here is a copy of the drawing" the author's pictures are not in the file; and it is a rough translation, with uneven quotation marks, some garbled sentences and a few stray French lines, so choose quotes that read as clean English.

The format, exactly:





One HTML file, nothing else. index.html is a few lines of CSS, one full-screen <canvas>, one small overlay for the chapter card, and one script. No images, no data-URI images, no font files, no libraries, no external scripts, no network requests. Canvas 2D only, no WebGL. The only text anywhere is the chapter card (requirement 10), set in system font stacks. The page must load with exactly one network request, itself.



A simulated risograph print. Every colour is a halftone dot screen of one of four spot inks on warm cream paper, overprinted with multiply so the secondary colours come only from overlaps. Each ink has its own screen angle and its own slight misregistration offset. Dots get small jitter, solids get random ink dropout, and objects knock out what is behind them the way a printer's knock-out does. Choose four inks that suit a desert under the stars and a single rose.



Hand-drawn linework that boils. Every line wobbles, and lines taper. Bake each scene in three variants with different wobble seeds and cycle them at about 3 Hz, so the linework breathes like hand animation on twos. All randomness is seeded, so the same scene draws the same way on every load.



Light is ink. The stars, the lamplighter's lamp, the sunsets, the glow of the two active volcanoes, moonlight on the dunes and the yellow flash at the prince's ankle are stepped halftone rings, never smooth gradients.



Isometric dollhouse dioramas. Each scene is a cut-away isometric slab, like a dollhouse with the near walls removed: a block of Sahara with the broken-down plane, a garden of roses, the switchman's cabin beside the rails, the well and the ruined wall. The asteroids stay what the book makes them, globes barely bigger than the one person living on them, each set in its own slab of night sky. A planet with one inhabitant can look empty next to the reference's rooms, so give each one its props and business from the text (the ermine mantle that covers the king's whole planet, the drinker's collections of empty and full bottles, the businessman's ledgers) and use the sky around it. All scenes sit together on one printed sheet, packed into a single block like a poster, with registration crop marks, edge crosshair targets and an ink swatch strip in the margins.



The rose in every scene, the way the Claude spark is in every one of Kevin's rooms: a small presence, sometimes obvious and sometimes hidden. Under her glass globe on asteroid B 612, embroidered on the king's ermine, on the label of a bottle, pressed in the geographer's great book, a shape among the stars over the desert, one among five thousand in the garden.



Properly drawn people and animals, not stick figures. Every figure is a proportioned, illustrated body: head, neck, shoulders, torso, hips and limbs drawn as solid, tapering volumes, then dressed in clothing with weight and folds (the pilot's flying suit, the king's purple and ermine, the vain man's hat, the geographer's coat). The prince is a child and has a child's proportions. Faces carry features when you zoom in. The fox, the snake, the sheep and the wild birds get the same care, and the rose moves like a character. Draw the bodies, clothing and shading in the same risograph inks as everything else, so the figures look printed in the same hand as the planets. Line figures, stick limbs, or circle heads on single-line bodies are a fail. Figures share one skeleton with keyframed pose clips (walk, sit, kneel, point, draw, hammer, water, sweep, bow, drink, count, write, light a lamp, pull a rope, carry, sleep, fall, and so on), the body volumes deform with the joints, and they follow paths through their scene on a loop. Readers know these characters from the author's own watercolours; draw them in your own hand, in this print style, and keep them recognisable at a glance: the prince by his golden hair and long scarf, then the pilot, the king, the vain man, the drinker, the businessman, the lamplighter, the geographer, the switchman, the merchant and the fox.



It prints in, then tours. The sheet appears first, with scenes painting in progressively as if coming off the press. After a few seconds the camera eases into the first scene, holds long enough to read the card, and moves through the book in order. Any input pauses the tour and then it resumes. Drag to pan with inertia, scroll to zoom anchored on the cursor, pinch on touch, double-click a scene to fly to it, arrow keys and +/- work, and 0 fits the sheet. Apart from the chapter card there is no UI and there are no labels. Give the page URL parameters like the reference's (open on one scene, tour off, frozen time and linework variant), so that any single scene can be opened still and captured.



The scenes. Sixteen or more, in book order, each a distinct and picturable moment, with enough going on to reward a close zoom. For example: the six-year-old showing his Drawing Number One to the grown-ups (ch. 1), "Draw me a sheep" beside the plane (ch. 2), the Turkish astronomer before the congress (ch. 4), the planet overrun by three baobabs (ch. 5), the forty-four sunsets (ch. 6), the rose and her glass globe (ch. 8), sweeping the volcanoes before leaving with the wild birds (ch. 9), the king (ch. 10), the vain man (ch. 11), the drinker (ch. 12), the businessman (ch. 13), the lamplighter (ch. 14), the geographer (ch. 15), the snake in the desert (ch. 17), the mountain and its echo (ch. 19), the garden of roses (ch. 20), the fox under the apple tree (ch. 21), the switchman (ch. 22), the well and its pulley (ch. 25), the ruined wall and the yellow flash (ch. 26) and the empty landscape under one star (ch. 27). Pick your own set and put the list, with chapters, in a comment at the top of the file.



The chapter card. Whenever the camera settles on a scene (on the tour, or when the viewer flies to one), a card eases in over a corner of the screen and eases out when the camera moves on. It is styled like the opening page of a chapter in a fine printed edition: the chapter number in roman numerals and small caps ("CHAPTER XXI"), a title in a large book serif, a thin rule or printer's ornament, then a pull quote from that chapter in italic with a drop cap and proper curly quotes. The book's chapters are untitled, so write a plain title of two or three words for each scene ("The Fox", "The Lamplighter"); the titles are the only words on the card that are yours. Every quote is copied word for word from that chapter of The Little Prince - Jeff Mcneill.txt; the only change allowed is typographic (straight quotes to curly, stray spaces around punctuation closed up). Where this translation renders them cleanly, prefer the lines readers know the book by. Cream stock with the same paper grain and one of the four inks as the accent colour, so it looks printed on the same press as the sheet. Use system serif stacks only (for example "Iowan Old Style", "Palatino", "Book Antiqua", Georgia, serif); no font files. A key (C) toggles the card.



Performance. A smooth frame rate at full screen on a laptop (cache layers, redraw only what moves), crisp on a 4K display, and working on a phone.



Ship it. Three things. The single index.html. A README.md with its byte size, the scene list with chapters, the quote used for each and where the rose is in each, the four inks, how the print simulation works, and a credit for the format (Kevin Ngo, "a small light, room by room"). And review.html with a shots/ folder: a plain page that shows the overview of your sheet next to the reference's, then a close-up screenshot of every scene, with at least three of them set beside a reference room captured at the same zoom.

Work completely autonomously. Do not ask for anything until it is finished; where this brief leaves a choice open, make it and note it in the README. Prove the look before you scale up: bring the print engine, the figure rig and three scenes (an asteroid, a desert scene and the garden of roses) to the point where their close-ups hold up next to the reference's, then draw the rest to that standard.

DONE when:





index.html opens from disk with the network off, makes one request (itself) and logs no errors.



The sheet prints in and the tour runs through every scene in book order, and at each stop the card shows that scene's chapter, title and quote.



Every scene has animated figures and the rose somewhere in it.



A script has checked every quote against its chapter in the txt, word for word after the typographic changes, and its output is in the README.



A close-up of any scene holds up next to a close-up of the reference at the same zoom, and review.html shows the pairs.



The README gives the frame rate you measured during the tour at 1440×900 and at a 4K-sized canvas.

In your final message, say what you checked by running it and what you saw, and name anything you could not check and why.
```

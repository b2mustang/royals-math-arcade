# Royals Arcade art and motion update

The scenery update is on `art/castle-scenery`, based on `0e39031`. That revision includes the first artwork update and Royal Architect. The game runs directly from `dist/`. No build or remote image service is required.

## Review locally

From the repository root, run `python docs/art-brief/serve.py` and open [the art review](http://127.0.0.1:8174/docs/art-brief/preview.html). If that address already works, the server is running. Use **Show Castle Climb animations** to compare motion against the exported stills. Select a thumbnail for the full-size file. The gate, ice, vine seal, pressure plate, chest and cage previews cycle through their states. The game buttons start playable tests with frame timing. [The full arcade](http://127.0.0.1:8174/dist/index.html) includes Keys of the Kingdom.

Choose a castle in the scenery selector to see a three-platform preview. The scene uses the game renderer and shows the boss, Dot in the tower room, the castle lighting, and both banners. Use the animation checkbox for a still view. The castle picker in the game also has its own illustrations.

The scenery ZIP contains the new changes only. To apply it to another checkout, start from the same base revision, review any overlapping local edits and extract at the repository root. Keep the original characters, fonts, clips and other unchanged files.

## What changed

| Brief | In use | Coverage |
| --- | ---: | --- |
| P1 | 28 / 28 | All 20 monsters and 8 bosses |
| P2 | 20 / 20 | All 8 pickups and 12 props, including the four chest states |
| P3 | 57 / 57 | Eight sets of scenery plus vines, ice, a coffin, three books and two gears |
| P4 | 14 / 14 | Five medallion rims, three skies, three skylines and three ramparts |
| P5 | 3 / 11 | Chapter 1 ravine, sunset and royal scroll |
| Required | **122 / 130** | 33 new scenery exports in this update |
| Optional | **8 / 10** | Illustrated buttons for each castle |

Castle Climb animates the still artwork using elapsed time. The bats flap, jumps have a windup and a landing, Leo finishes a stride at each landing, and the clock hands and winding keys turn separately. Each tower loads its own art. Static map surfaces are drawn once and refreshed after the textures decode. The original drawings remain available during loading or if an image fails. Reduced motion suppresses the new idle and stride effects.

Number Slasher uses three depth layers. The skyline and foreground move at different speeds within a wider image, so no tile boundary crosses the screen. The original banner colors, number faces, badges and answer logic stay in the game. The story retains the scripted rescue ledge and porch over the paintings. The existing clips, Leo art, menu tiles and Crown Count are unchanged.

## Source and fit

All new images came from the local **Royals Math Arcade** gallery in SimpliGen. Match the number in [the manifest](art-manifest.json) to [the job IDs and seeds](simpligen.json). The 130 exports use 129 selected renders. Both gate states share a source so the arch stays fixed. The file also lists unused takes.

The installed SDXL preset accepted text prompts. References were used for visual comparison. Some characters look forward, Tally has a green awning, and chest details vary between states. The exported sizes match the manifest. Wide paintings were resampled from 1344 × 768 renders. Preparation included cropping, masking, adjusting transparency, mirroring and sizing. The game supplies moving details and labels. The wide layers use bounded camera movement and have not been verified for seamless repeating.

The new pillars, lamps and banners are baked into each map. Lamp halos pulse independently and the two halves of an open book move around its spine. The gear pair rotates at rates based on the wheel radii. The painted teeth and heraldry vary from the requested counts and motifs. Some picker thumbnails show the setting alone. The gallery and game use the same scenery renderer.

## Checks

Run `node docs/art-brief/check-art.mjs` to check image headers, sizes, alpha support, sprite references in 40 tower layouts, motion, reduced motion, loading fallbacks, interactive prop states and story background selection. The scenery tests exercise every painting with fresh and cached loads at two rendering scales, then check that a late image load cannot repaint an old map.

In local browser playtests with the new scenery, Sunken Library reported 151.4 draws/s with 0.5 ms p95 CPU time. Frozen Crypt reported 150.9 draws/s with 0.7 ms p95. At a 390 × 844 viewport Clockwork Tower reported 150.9 draws/s with 0.6 ms p95. These are sample two-second windows from the in-game meter. It counts completed game loop draws and CPU time spent updating and issuing draw commands. Display presentation, physical handset performance and a sustained 60 fps minimum remain unverified.

## Remaining artwork

- The optional Tally portrait and alternate Castle Climb menu cover remain open. The game keeps its existing cover.
- P5 has 8 paintings left. The storm uses the dawn image with the original weather and tint to keep the farm in place. Seven alternate character poses still use the existing clips or stand-ins. A reference-capable preset would help match Leo and Barnabas.

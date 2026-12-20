# Royals Arcade art and motion update

The working branch is `art/royals-arcade`, based on `835d8c9`. The game runs directly from `dist/`. No build or remote image service is required.

## Review locally

From the repository root, run `python docs/art-brief/serve.py` and open [the art review](http://127.0.0.1:8174/docs/art-brief/preview.html). If that address already works, the server is running. Use **Show Castle Climb animations** to compare motion against the exported stills. Select a thumbnail for the full-size file. The gate, ice, vine seal, pressure plate, chest and cage previews cycle through their states. The game buttons start playable tests with frame timing. [The full arcade](http://127.0.0.1:8174/dist/index.html) includes Keys of the Kingdom.

The separate update ZIP contains changed files only. To apply it to another checkout, start from the same base revision, review any overlapping local edits and extract at the repository root. Keep the original characters, fonts, clips and other unchanged files.

## What changed

| Brief | In use | Coverage |
| --- | ---: | --- |
| P1 | 28 / 28 | All 20 monsters and 8 bosses |
| P2 | 20 / 20 | All 8 pickups and 12 props, including the four chest states |
| P3 | 24 / 57 | A far painting, floor and wall for each of eight castles |
| P4 | 14 / 14 | Five medallion rims, three skies, three skylines and three ramparts |
| P5 | 3 / 11 | Chapter 1 ravine, sunset and royal scroll |
| Total | **89 / 130** | The 10 optional extras are outside this count |

Castle Climb animates the still artwork using elapsed time. The bats flap, jumps have a windup and a landing, Leo finishes a stride at each landing, and the clock hands and winding keys turn separately. Each tower loads its own art. Static map surfaces are drawn once and refreshed after the textures decode. The original drawings remain available during loading or if an image fails. Reduced motion suppresses the new idle and stride effects.

Number Slasher uses three depth layers. The skyline and foreground move at different speeds within a wider image, so no tile boundary crosses the screen. The original banner colors, number faces, badges and answer logic stay in the game. The story retains the scripted rescue ledge and porch over the paintings. The existing clips, Leo art, menu tiles and Crown Count are unchanged.

## Source and fit

All new images came from the local **Royals Math Arcade** gallery in SimpliGen. Match the number in [the manifest](art-manifest.json) to [the job IDs and seeds](simpligen.json). The 89 exports use 88 selected renders. Both gate states share a source so the arch stays fixed. The file also lists unused takes.

The installed SDXL preset accepted text prompts. References were used for visual comparison. Some characters look forward, Tally has a green awning, and chest details vary between states. The exported sizes match the manifest. Wide paintings were resampled from 1344 × 768 renders. Preparation included cropping, masking, adjusting transparency, mirroring and sizing. The game supplies moving details and labels. The wide layers use bounded camera movement and have not been verified for seamless repeating.

## Checks

Run `node docs/art-brief/check-art.mjs` to check image headers, sizes, alpha support, sprite references in 40 tower layouts, motion, reduced motion, loading fallbacks, interactive prop states and story background selection. This checks render calls, not pixel quality.

In local browser playtests, the Training Tower battle reported 150.6 draws/s with 0.6 ms p95 CPU time. Training Yard reported 148.2 draws/s with 0.2 ms p95. At a 390 × 844 viewport the Clockwork Tower boss view reported 151.2 draws/s with 0.6 ms p95. These are sample two-second windows from the in-game meter. It counts completed game loop draws and CPU time spent updating and issuing draw commands. Display presentation, physical handset performance and a sustained 60 fps minimum remain unverified.

## Remaining artwork

- P3 has 33 paintings left. Each castle still uses its existing pillars, lamps and boss banners. Additional pieces are the temple vines, crypt coffin, icicles and chute texture, library books and two clockwork gears. See [the brief](ART-BRIEF.md) for the individual files.
- P5 has 8 paintings left. The storm uses the dawn image with the original weather and tint to keep the farm in place. Seven alternate character poses still use the existing clips or stand-ins. A reference-capable preset would help match Leo and Barnabas.

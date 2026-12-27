# Royal Architect artwork

Royal Architect now uses 35 images from SimpliGen, and five croplings painted by `docs/art-brief/cut/croplings.py`. That covers 40 of the 50 required images in Batch 2. The order generator, hit tests, protractor geometry, angle calculations and count sequence are unchanged.

| Manifest entries | Delivered |
| --- | --- |
| 141–145 | Plot, meadow, path, oak crown and mossy rock |
| 146–148 | Fence rails, garden wall and capstone |
| 149–156 | Five shop surfaces, sand, flowers and pen grass |
| 157–161 | Cottonmoth, Leekhopper, Rollymelon, Eggplant Ant and Gourdhorn |
| 162–167 | Bread, pond cucumbers, cloth, apples, pots and fountain |
| 170 | Moonlit field |
| 179–190 | All 12 villager portraits for the order panel |

## Villager portraits

The order panel shows the speaker at 54 pixels on wide screens and 38 pixels on narrow screens. The compact landscape layout still hides the picture to leave room for the task. Leo returns when the day's orders end, during night watch or if the portrait fails to load. The speaker's name remains visible in the text.

Each portrait is a 512 × 512 transparent PNG. The local SDXL preset used text prompts, with the existing artwork as a visual reference. A few costume and prop details differ from the brief. Bramble carries a sheaf on a pole, Pip wears a blue jacket without a feather, Mabel has a medallion in place of her tape measure, and Rook wears purple and silver armor. The gallery lists the selected portraits and their SimpliGen job IDs.

## Review

Run `python docs/art-brief/serve.py` from the repository, then open [the four live scenes](http://127.0.0.1:8174/docs/art-brief/batch-2/preview.html). The preview uses the game renderer and links each export. The **Play Royal Architect** link starts the game with a frame counter available on the canvas in `data-frame-stats`. It measures completed draws and the CPU time spent updating and submitting each frame. Display refresh and GPU presentation can vary.

Run `node docs/art-brief/batch-2/check-art.mjs` to check the file headers, alpha, loads, fallback drawing, portrait and landscape scenes, and partial construction counts. It also checks the speaker for each order across all chapters and the return to Leo after a failed load. Run `node docs/art-brief/check-art.mjs` for the earlier gallery.

## Art and integration

[SimpliGen records](simpligen.json) map each manifest number to its local job ID, seed and prompt. The installed local SDXL model accepts text only. The reference sheets and painted Leo guided visual review. The original renders remain in the Royals Math Arcade project. The game files are cropped, masked, color balanced and scaled. Opposite edges of repeating textures were matched before JPEG export.

The game keeps one cached ground layer per active plot and animates the croplings and trees using elapsed time. Croplings wander to and fro on their own stretch of the pen, and stand still when reduced motion is on. Every counted floor square has a code-drawn outline. The renderer rotates the fence and wall by quarter turns and centers their posts on shared grid intersections. Measurements, protractor ticks, aim marks, fog and count labels remain live. The night watch reuses Castle Climb's painted monsters. Failed loads keep the original canvas drawings.

Some views are approximate. The croplings are seen from the side. The fountain is angled, and the cloth stack and pottery group have more pieces than specified. The original canvas training dummy remains in place because the generated versions missed the target design.

## Still open

- 168–169 cover the training dummy and the split day/night library card.
- 171–178 cover the wall, battlements, tower, ballista, bolt and Tally poses.
- 191 is the optional Leo pose.

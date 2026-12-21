# Royal Architect artwork

This pass covers 28 of the 50 required Royal Architect images in Batch 2. It works with the game at bf0d630. The order generator, hit tests, protractor geometry, angle calculations and count sequence are unchanged.

| Manifest entries | Delivered |
| --- | --- |
| 141–145 | Plot, meadow, path, oak crown and mossy rock |
| 146–148 | Fence rails, garden wall and capstone |
| 149–156 | Five shop surfaces, sand, flowers and pen grass |
| 157–161 | Sheep, goat, pig, goose and pony |
| 162–167 | Bread, fish, cloth, apples, pots and fountain |
| 170 | Moonlit field |

## Review

Run `python docs/art-brief/serve.py` from the repository, then open [the four live scenes](http://127.0.0.1:8174/docs/art-brief/batch-2/preview.html). The preview uses the game renderer and links each export. The **Play Royal Architect** link starts the game with a frame counter available on the canvas in `data-frame-stats`. It measures completed draws and the CPU time spent updating and submitting each frame. Display refresh and GPU presentation can vary.

Run `node docs/art-brief/batch-2/check-art.mjs` to check the file headers, alpha, loads, fallback drawing, portrait and landscape scenes, and partial construction counts. Run `node docs/art-brief/check-art.mjs` for the earlier gallery.

## Art and integration

[SimpliGen records](simpligen.json) map each manifest number to its local job ID, seed and prompt. The installed local SDXL model accepts text only. The reference sheets and painted Leo guided visual review. The original renders remain in the Royals Math Arcade project. The game files are cropped, masked, color balanced and scaled. Opposite edges of repeating textures were matched before JPEG export.

The game keeps one cached ground layer per active plot and animates the animals and trees using elapsed time. Every counted floor square has a code-drawn outline. The renderer rotates the fence and wall by quarter turns and centers their posts on shared grid intersections. Measurements, protractor ticks, aim marks, fog and count labels remain live. The night watch reuses Castle Climb's painted monsters. Failed loads keep the original canvas drawings.

Some views are approximate. The animals read more in profile than from overhead. The fountain is angled, the fish tray has a single fish, and the cloth stack and pottery group have more pieces than specified. The original canvas training dummy remains in place because the generated versions missed the target design.

## Still open

- 168–169 cover the training dummy and the split day/night library card.
- 171–178 cover the wall, battlements, tower, ballista, bolt and Tally poses.
- 179–190 are the villager portraits.
- 191 is the optional Leo pose.

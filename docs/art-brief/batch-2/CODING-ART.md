# Coding games artwork and animation

This pass added 21 exports from the 20 December 2026 brief, based on `8037b84`. It covers 19 required items and both optional Royal Orders poses. All game files run directly from `dist/`.

| Entries | Where to look |
| --- | --- |
| 192–201 and 203 | Sandstone, pits, two wall tops, wall face, gate, torch and backdrop in Royal Orders and The Jester’s Mix-up |
| 202, 208 and 209 | Library cards for Royal Orders, The Jester’s Mix-up and Royal Codebreaker |
| 204–205 | The uncrowned yeti in Guard Duty and The Great Hall, plus the freed lamb. Dot has since taken the lamb’s place, and #205 is now an optional still of Dot |
| 206–207 | Transparent jump and swing stills exported from Leo’s animated knight |
| 214 | Jester portrait with a blue card in the top bar |
| 239–240 | Dark and lit brass lanterns in Royal Codebreaker |

The Clockwork Workshop draws Dot from the arcade’s jointed sheet. Its wolf and track pieces remain the drawn originals. Entries 210–213, 215–238 and 241–243 remain open in the new list.

## Review

Run `python docs/art-brief/serve.py` in the repository and open [the animation review](http://127.0.0.1:8174/docs/art-brief/batch-2/orders.html?frameStats). The replay offers The Gatehouse, Guard Duty and The Wrong Turn. Drag the timeline to inspect a pose, or choose half or quarter speed. Links above the replay open the playable games. In Royal Codebreaker choose Lantern Numbers. In The Clockwork Workshop choose Smart Machines to see Dot and the wolf.

The replay uses the same card timing, pose sampler and renderer as the games. It does not write progress. The frame readout samples completed draws over two seconds. Its p95 value measures CPU time to submit a frame, excluding GPU presentation. The display refresh rate and machine affect the result.

Run `node docs/art-brief/batch-2/check-orders.mjs` to verify the exports, replay all built-in solutions and check motion, the fallback renderer, coordinate conversions and the painted monster paths.

## Production notes

The [SimpliGen ledger](orders-simpligen.json) maps each file to its sources. The installed local SDXL preset takes text prompts only. The supplied references guided visual selection, cropping and grading. The library cards combine painted assets with the game’s symbols. The lantern pair and both door states share their source artwork so their edges stay aligned. The yeti faces mostly forward and the jester points instead of making the shushing gesture.

The games load static room art once and cache the board for each layout and size. Leo uses the shared [Castle Climb equipment](../leo-simpligen.json) and animated joints in play. The jump and swing PNGs are reference exports. Swing contact, monster recoil and the slash use the same timing. The original drawings remain available while images load. Reduced motion suppresses the new ambient and secondary movement.

The update ZIP is a patch for the repository at `8037b84`. Extract it at the repository root after reviewing overlapping edits. It includes the shared Leo module and equipment, game changes, art, review server, replay and checks. It uses the existing game engines, painted characters, icons, fonts and brief. No external image service or build step is needed to play.

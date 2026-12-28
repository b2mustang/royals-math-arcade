# Arcade motion review

This branch contains a first production pass through the five phases of the art plan. The baseline is `1b1b097`. It includes 54 image exports from 46 local SimpliGen jobs. The job ledger also records the 23 unused takes. The ledger includes SHA-256 digests for the shipped files.

## Review

Serve the checkout root with `python -m http.server 8817 --bind 127.0.0.1` and open [the motion review](http://127.0.0.1:8817/docs/art-brief/motion.html?frameStats). The review uses the game renderers and keeps progress and audio separate from arcade play.

- Choose a Forge chapter, try the tools or select **Show solution**, then repeat with the 360 px and reduced-motion controls.
- Select **Keys rescue** and press **Reach** four times. Dot should disappear from the ledge as the carried pose begins.
- Select **Lessons** for worked examples. In the arcade, these diagrams appear after the player commits an answer.
- Run `node docs/art-brief/check-motion.mjs` to check file digests, sprite sizes and transparency, lesson arithmetic, chapter continuity and frame-gap sampling.

## What changed

| Phase | In this pass | Still to review |
| --- | --- | --- |
| 1 · Equation Forge | Painted room, furnace, brass scale, split pans, loads, tools and five registered hot and cool pairs. Leo swings a hand-held hammer onto the mold. Two stands display the completed pieces. Jaws, dial, chains, labels, liquid and sparks stay live. | Check the heaviest loads on a classroom device. The tongs, bellows and crucible use procedural states instead of separate illustrations for each state. |
| 2 · Story games | Cloud Isles gets four islands and a canopy, with a delayed bank and a curious dragon gesture. Letter Run gets a masked ink wave and a moving highlight. Sleeping City lights six sections as the lion rises. Goose Chase gets four clues, acorns, a feather and a delayed carrying gesture. | The existing moving faces remain in use. Districts, route props, full character pose sheets and secondary scenery remain in the larger brief. |
| 3 · Coding games | Royal Architect adds the training target and pivoted ballista with Tally reactions. Workshop, Drawbridge, Treasury and Parade have painted props and state feedback. Orders and Jester emphasize the active instruction. Codebreaker adds bit changes and a wheel detent. | Check narrow boards, color-independent chest identification, reduced motion and final swap timing with players. |
| 4 · Arcade and math | Castle Climb has new weight shifts for Leo and eight boss tells. Number Slasher has directional contact and a spark cap. Treasure Trail, Ratio Rush and Function Summit use question data for nine explanatory diagrams. Ratio Rush has a waterborne cover. | Crown Count retains its separate pixel art and gate timing. Its canvas uses pixelated scaling. Integer scaling and pickup readability still need owner review. |
| 5 · Keys of the Kingdom | The three existing opening clips lead into the live farm. New storm art, knights and kneeling Barnabas support the first chapter. The rescue pulls Dot toward Leo before switching to the held pose. | Review the rescue, the change from blue to purple on Barnabas’s cape, and the scroll placement. The 19 retired clips have not been replaced with new films. Old four-legged character footage remains disabled. |

## Coverage and timing

The manifests contain 531 rows. This pass adds 48 matching paths. Another five exports are hot armor variants, and one updates the Ratio Rush cover. There are now 249 matching paths. The other 282 rows include live rigs, retired requests and work still outstanding.

The frame counter measures completed game draws, CPU draw time and the interval between animation callbacks. The in-app browser delivered roughly one callback per second during review. The measured CPU time alone cannot establish 60 fps. Test a visible foreground window on target hardware with `?frameStats`. Inspect both `data-frame-stats` and `data-frame-gaps` on the canvas. Simulated 30, 60 and 120 Hz checks validate timing logic only.

# Castle Climb · Leo

Leo starts each castle in linen with a wooden practice sword. A sword, potion or golden relic from a platform, chest or Tally’s shop advances his outfit one step. The changes are cosmetic and leave all arithmetic and combat rules intact.

| Power upgrades this castle | Gear |
| --- | --- |
| 0 | Linen tunic and wooden sword |
| 1 | Studded leather and short sword |
| 2 | Polished steel armor and longsword |
| 3 or more | Royal blue and gold armor, cape and jeweled sword |

Armor carries between towers. Restarting a tower restores its entry gear. Choosing **Keep climbing** after a loss retains the current outfit. Shields are independent. A stronger or equal enemy consumes one shield, and Leo braces as it splits. With no shield, he recoils and lands dazed before the recovery panel opens.

Leo is cut from the arcade’s own painting of him, `dist/assets/leo-royal.jpg`, so the lion who runs and fights is the lion on the title screen. The pieces are packed in `dist/assets/leo/`: `head.webp` holds his head, faces and royal shield, and each outfit has a sheet of its own. `dist/climb-hero.mjs` joins them at the shoulders, elbows, hips, knees and ankles. It draws the cape, tail and sword itself. The files in `dist/assets/climb/leo/` belong to the earlier Leo. Only `linen.png`, the cloth of his tunic, is still drawn. [SimpliGen jobs](leo-simpligen.json) list their source images.

To cut the pieces again, install `numpy`, `opencv-python` and `pillow`, then run `python3 docs/art-brief/cut/atlas.py dist/assets/leo`. A new painting needs new outlines in `cut/parts.py`.

## His friends

| Who | Drawn by | Cut from |
| --- | --- | --- |
| The lamb | `dist/companions.mjs` | `keys/lamb-stand.png`, with legs that walk and a face that laughs. `keys/lamb-scared.png` is used whole. |
| Tally the owl | `dist/companions.mjs` | Her head and wing come from `covers/tallys-treasury.webp` (`python3 docs/art-brief/cut/tally.py dist/assets/tally/tally.webp`). Her body is drawn. |
| Leo as a cub | `dist/cub.mjs` | `keys/leo-cub-idle.png`. Keys of the Kingdom shows him whenever a story clip is still loading. |

If you replace one of these pictures, keep its size and pose or the joints will no longer line up.

## Movement and timing

The game and [armory](leo.html) share the joint animation in `dist/climb-motion.mjs` and the renderer in `dist/climb-hero.mjs`. The tower and HUD portrait use the same pose each frame. The game clock controls the duration of each encounter, so refresh rate has no effect on the combat rules.

| Situation | What to look for |
| --- | --- |
| Waiting and choosing | Leo breathes, blinks, shifts his weight and checks his sword. Hover or focus a platform to direct his gaze. He shakes his head if he cannot go there. |
| Movement | Footfalls follow distance along stairs. Leo plants his boots to slide on ice and bends his knees on arrival. |
| Fighting | Leo winds up, strikes toward the target and follows through. Watch the blade meet each piece of a split monster. A successful block ends with a braced landing. **Keep climbing** lets an unshielded Leo stand back up. |
| Equipment | Leo bends to open a chest, lifts a reward, equips a shield or greets Tally. When aiming, he slings the shield behind him and throws from his free paw. |
| Castle events | Leo recoils from a curse, stamps a pressure plate, reaches for a gate, looks down at rising water and steadies himself as bridges turn. |
| Rescue | Leo jumps as the cage opens and raises his sword in victory. |

Gameplay can interrupt the short reactions. Timed events keep the original sound and impact cues. With reduced motion enabled, the game holds representative poses and suppresses the hero’s idle motion, jump arcs, weapon trails and spinning projectiles.

## Local review

Run `python docs/art-brief/serve.py` from the repository and open [Leo’s armory](http://127.0.0.1:8174/docs/art-brief/leo.html?frameStats). Compare 23 sequences across four outfits. Drag the slider to pause on a pose, switch direction or turn on slow motion. The armory starts paused if the browser requests reduced motion. The game link enables frame statistics on the stage canvas.

Run `node docs/art-brief/check-leo.mjs` to check equipment assets, encounter coverage, transitions, drawing commands, shield states, thrown items and reduced motion. Run `node docs/art-brief/batch-2/check-orders.mjs` to check Royal Orders, which also uses the renderer.

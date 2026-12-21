# Castle Climb · Leo

Leo starts each castle in linen with a wooden practice sword. A sword, potion or golden relic from a platform, chest or Tally’s shop advances his outfit one step. The changes are cosmetic and leave all arithmetic and combat rules intact.

| Power upgrades this castle | Gear |
| --- | --- |
| 0 | Linen tunic and wooden sword |
| 1 | Studded leather and short sword |
| 2 | Polished steel armor and longsword |
| 3 or more | Royal blue and gold armor, cape and jeweled sword |

Armor carries between towers. Restarting a tower restores its entry gear. Choosing **Keep climbing** after a loss retains the current outfit. Shields are independent. A stronger or equal enemy consumes one shield, and Leo braces as it splits. With no shield, he recoils and lands dazed before the recovery panel opens.

The game reuses Leo’s painted head and the existing shield and sword pickups. [SimpliGen jobs](leo-simpligen.json) list the source images for ten transparent equipment pieces.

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

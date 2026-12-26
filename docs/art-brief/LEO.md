# Castle Climb · Leo

Leo starts each castle in linen with a wooden practice sword. A sword, potion or golden relic from a platform, chest or Tally’s shop advances his outfit one step. The changes are cosmetic and leave all arithmetic and combat rules intact.

| Power upgrades this castle | Gear |
| --- | --- |
| 0 | Linen tunic and wooden sword |
| 1 | Studded leather and short sword |
| 2 | Polished steel armor and longsword |
| 3 or more | Royal blue and gold armor, cape and jeweled sword |

Armor carries between towers. Restarting a tower restores its entry gear. Choosing **Keep climbing** after a loss retains the current outfit. Shields are independent. A stronger or equal enemy consumes one shield, and Leo braces as it splits. With no shield, he recoils and lands dazed before the recovery panel opens.

Leo is cut from the arcade’s own painting of him, `dist/assets/leo-royal.jpg`, so the lion who runs and fights is the lion on the title screen. The pieces are packed in `dist/assets/leo/`: `head.webp` holds his head and royal shield, and each outfit has a sheet of its own. His head is packed without brows, eyes or mouth, because `dist/leo-face.mjs` draws those. `dist/climb-hero.mjs` hangs the pieces on his skeleton. It draws the cape, tail and sword itself. The files in `dist/assets/climb/leo/` belong to the earlier Leo. Only `linen.png`, the cloth of his tunic, is still drawn. [SimpliGen jobs](leo-simpligen.json) list their source images.

To cut the pieces again, install `numpy`, `opencv-python` and `pillow`, then run `python3 docs/art-brief/cut/atlas.py dist/assets/leo`. A new painting needs new outlines in `cut/parts.py`, new `FEATURES` in `cut/atlas.py` for the face to paint out, and new positions in `dist/leo-face.mjs`.

## His friends

| Who | Drawn by | Cut from |
| --- | --- | --- |
| Dot the lamb | `dist/companions.mjs` | Head, hooves and tail from `keys/lamb-stand.png`, clothes from `keys/leo-cub-idle.png` (`python3 docs/art-brief/cut/dot.py dist/assets/dot/dot.webp`). The satchel and face are drawn. |
| Tally the owl | `dist/companions.mjs` | Her head and wing come from `covers/tallys-treasury.webp` (`python3 docs/art-brief/cut/tally.py dist/assets/tally/tally.webp`). Her body is drawn. |
| Leo as a cub | `dist/cub.mjs` | `keys/leo-cub-idle.png`. Keys of the Kingdom shows him in its drawn scenes, and he carries Dot off the ledge. |
| Fennel the fox | `dist/goose-folk.mjs` | Head from `architect/villagers/tailor-mabel.png`, recolored orange. Vest, shirt, trousers and paws from Leo's father in `keys/parents-wave.png`, and the neckerchief from `keys/leo-cub-idle.png`. His face and tail are drawn. |
| Marigold the goose | `dist/goose-folk.mjs` | Head and feet from `architect/day/goose.png`, in gold. Dress and apron from Leo's mother in `keys/parents-wave.png`, hat from `architect/villagers/farmer-bramble.png` and its flower from `architect/villagers/gardener-ivy.png`. Her wings are drawn. |
| The goslings | `dist/goose-folk.mjs` | Drawn. `BIBS` holds the five bib colors. |

If you replace one of these pictures, keep its size and pose or the joints will no longer line up. `dot.py` prints where each of Dot's pieces landed. Paste that line into `SHEET_DOT` in `companions.mjs`.

`python3 docs/art-brief/cut/folk.py dist/assets/folk` cuts Fennel and Marigold and prints where their pieces landed. Those numbers go into `F` and `M` in `goose-folk.mjs`. Fennel's feelings are `calm`, `shy`, `worried`, `happy` and `shh`. Marigold's are `calm`, `happy`, `cheer`, `worried` and `hug`.

Dot has four poses: `stand`, `cheer`, `scared` and `held` (in Leo's arms). `run` makes Dot walk or run from any of them. Each pose has a feeling, set by numbers for the eyes, brows, mouth and ears, and one pose melts into the next. `dress: 'green'`, `'gold'` or `'plum'` recolors the tunic for Clover, Sunny and Plum. Always write "Dot", not "he" or "she".

## His skeleton

`dist/skeleton.mjs` holds his bones: an upper arm and forearm, and a thigh and shin, for each side. Bones never change length, so an arm or leg cannot stretch, shrink or come away from his body.

- **Arms** are set by joint angles in `dist/climb-motion.mjs`. `sa`, `se` and `sw` are the shoulder, elbow and wrist of his sword arm. `fa` and `fe` are the shoulder and elbow of his free arm. At the shoulder, 0 hangs straight down, 90 points ahead, 180 points up and -90 points behind him.
- **Legs** start from where each foot is planted, and the hip and knee follow. A planted foot moves back at the speed of the ground, so he does not skate.
- **Limits** in `LIMIT` stop an elbow, wrist, knee or ankle from bending the wrong way. The check script fails if a move goes past them.

## His feelings

`dist/leo-face.mjs` describes 22 feelings, such as `focus`, `grit`, `roar`, `laugh`, `gasp`, `worry` and `dazed`. Each one is a set of numbers for his brows, eyelids, gaze and mouth, so one feeling melts into the next. `STORY` lists what he feels during each move and when. When he attacks, he concentrates, grits his teeth, roars as the blade lands and then smirks.

A game can also colour his mood while he runs or stands. Pass `mood: {feel: 'whoa', much: .5}` to `drawHero`. In Leo’s Letter Run he looks more worried as the ink catches up.

At game size his head is only about 45 pixels tall, so keep feelings bold. Small changes to a brow or lip do not show.

## Movement and timing

The game and [armory](leo.html) share the joint animation in `dist/climb-motion.mjs` and the renderer in `dist/climb-hero.mjs`. The tower and HUD portrait use the same pose each frame. The game clock controls the duration of each encounter, so refresh rate has no effect on the combat rules.

| Situation | What to look for |
| --- | --- |
| Waiting and choosing | Leo breathes, blinks, shifts his weight and checks his sword. His grin comes and goes. Hover or focus a platform to direct his gaze. He shakes his head if he cannot go there. |
| Movement | Footfalls follow distance along stairs. Leo plants his boots to slide on ice and bends his knees on arrival. |
| Fighting | Leo winds up, strikes toward the target and follows through. Watch the blade meet each piece of a split monster. A successful block ends with a braced landing. **Keep climbing** lets an unshielded Leo stand back up. |
| Equipment | Leo bends to open a chest, lifts a reward, equips a shield or greets Tally. When aiming, he slings the shield behind him and throws from his free paw. |
| Castle events | Leo recoils from a curse, stamps a pressure plate, reaches for a gate, looks down at rising water and steadies himself as bridges turn. |
| Rescue | Leo jumps as the bars of Dot's tower room rise, and raises his sword in victory. |

Gameplay can interrupt the short reactions. Timed events keep the original sound and impact cues. With reduced motion enabled, the game holds representative poses and suppresses the hero’s idle motion, jump arcs, weapon trails and spinning projectiles.

## Local review

Run `python docs/art-brief/serve.py` from the repository and open [Leo’s armory](http://127.0.0.1:8174/docs/art-brief/leo.html?frameStats). Compare 23 sequences across four outfits. Drag the slider to pause on a pose, switch direction or turn on slow motion. The armory starts paused if the browser requests reduced motion. The game link enables frame statistics on the stage canvas.

Run `node docs/art-brief/check-leo.mjs` to check equipment assets, encounter coverage, bone lengths, joint limits, planted feet, feelings, transitions, drawing commands, shield states, thrown items and reduced motion. Run `node docs/art-brief/batch-2/check-orders.mjs` to check Royal Orders, which also uses the renderer.

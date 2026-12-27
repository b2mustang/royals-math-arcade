# Castle Climb · Leo

Leo starts each castle in linen with a wooden practice sword. A sword, potion or golden relic from a platform, chest or Tally’s shop advances his outfit one step. The changes are cosmetic and leave all arithmetic and combat rules intact.

| Power upgrades this castle | Gear |
| --- | --- |
| 0 | Linen tunic and wooden sword |
| 1 | Studded leather and short sword |
| 2 | Polished steel armor and longsword |
| 3 or more | Royal blue and gold armor, cape and jeweled sword |

Armor carries between towers. Restarting a tower restores its entry gear. Choosing **Keep climbing** after a loss retains the current outfit. Shields are independent. A stronger or equal enemy consumes one shield, and Leo braces as it splits. With no shield, he recoils and lands dazed before the recovery panel opens.

Leo is cut from the arcade’s own painting of him, `dist/assets/leo-royal.jpg`, so the lion who runs and fights is the lion on the title screen. The pieces are hung on a skeleton in Blender, and the games bend them live, so he has no fixed frames and can move from any pose into any other.

| File | What it holds |
| --- | --- |
| `dist/leo-skin.mjs` | His 71 bones, and every piece as a net of points with the bones that pull on each point. Made by Blender. Do not edit it by hand. |
| `dist/assets/leo/lion.webp` | His head, without brows, eyes or mouth, and the royal shield. |
| `dist/assets/leo/suit-*.webp` | One sheet for each outfit: `linen`, `leather`, `steel` and `royal`. |
| `dist/leo-soft.mjs` | What follows a moment later: mane, cape, tabard, tassets, tail, and the give in his body when he lands. |
| `dist/leo-paint.mjs` | Chooses the pieces of his outfit and draws him with `dist/net-paint.mjs`. The graphics card does it in one go (WebGL 2). Without one, he is drawn cell by cell and looks the same. |
| `dist/leo-face.mjs` | His brows, eyes and mouth. |
| `dist/climb-hero.mjs` | `drawHero`, which the games call. It adds his sword trail, thrown items and small shield. |

The files in `dist/assets/climb/leo/` belong to the earlier Leo. Only `linen.png`, the cloth of his tunic, is still used, when the sheets are made. [SimpliGen jobs](leo-simpligen.json) list their source images.

To make him again, install `numpy`, `opencv-python` and `pillow` for your own Python and `bpy` (Blender as a Python package) for another, then run:

```sh
python3 docs/art-brief/blender/make.py PATH_TO_THE_PYTHON_WITH_BPY
```

It takes about 20 seconds and writes `leo-skin.mjs` and all five sheets. Add a folder name at the end to keep the steps in between.

| Script | What it does |
| --- | --- |
| `cut/parts.py`, `cut/atlas.py` | Cut the pieces from the painting, color them for each outfit, and paint out his face. |
| `blender/paint.py` | Paints what the painting hides: sleeves, trousers, ankles, cape and tail. |
| `blender/rig.py` | His bones, and how each piece hangs on them. |
| `blender/export.py`, `blender/skin.py` | Take the numbers out of Blender and pack the sheets. |

A new painting needs new outlines in `cut/parts.py`, new `FEATURES` in `cut/atlas.py`, new places in `HOLD` in `blender/rig.py`, and new positions in `dist/leo-face.mjs`.

## His friends

His friends have Blender skeletons too, made the same way. Their pieces bend at the joints, their feet plant and roll, and loose things such as ears, scarves, tails and skirts follow a moment later. Their faces are drawn live from what they feel.

| Who | Drawn by | Made from |
| --- | --- | --- |
| Dot the lamb | `dist/companions.mjs` | Head, hooves and tail from `keys/lamb-stand.png`, clothes from `keys/leo-cub-idle.png`. The satchel is painted by `cut/dot.py`. |
| Tally the owl | `dist/companions.mjs` | Head, eyes, wings and tail from `covers/tallys-treasury.webp`. Her downy body and feet are painted by `cut/tally.py`. |
| Leo as a cub | `dist/cub.mjs` | `keys/leo-cub-idle.png`, with his face painted out. Keys of the Kingdom shows him in its drawn scenes, and he carries Dot off the ledge. |
| Fennel the fox | `dist/goose-folk.mjs` | Head from `architect/villagers/tailor-mabel.png`, recolored orange. Vest, shirt, trousers and paws from Leo's father in `keys/parents-wave.png`, and the neckerchief from `keys/leo-cub-idle.png`. His neck and tail are painted by `cut/folk.py`. |
| Marigold the goose | `dist/goose-folk.mjs` | Head and feet from `docs/art-brief/cut/goose.png`, in gold. Dress and apron from Leo's mother in `keys/parents-wave.png`, hat from `architect/villagers/farmer-bramble.png` and its flower from `architect/villagers/gardener-ivy.png`. Her wings are painted by `cut/folk.py`. |
| The goslings | `dist/goose-folk.mjs` | Painted by `cut/gosling.py`, with a bib in each of the five colors, an eggshell and a cap of shell. |

| File | What it holds |
| --- | --- |
| `dist/dot-skin.mjs`, `tally-skin.mjs`, `fennel-skin.mjs`, `marigold-skin.mjs`, `gosling-skin.mjs`, `cub-skin.mjs` | Their bones, and every piece as a net of points with the bones that pull on each point. Made by Blender. Do not edit them by hand. |
| `dist/assets/crew/` | One sheet of painted pieces for each of them. |
| `dist/puppet.mjs` | What they share: bones, walking with planted feet, springs for loose things, and the give of a body when it lands. |
| `dist/net-paint.mjs` | Draws everyone with a skeleton, Leo included. |

To make them all again, which takes about five seconds, run:

```sh
python3 docs/art-brief/blender/make_crew.py PATH_TO_THE_PYTHON_WITH_BPY
```

Add a folder name to keep the steps in between, and names after it (`dot tally`) to make only those. `cut/WHO.py` cuts and paints the pieces, `blender/crew.py` holds the bones and says how each piece hangs on them, and `blender/crew_pack.py` packs the result. If you replace one of the paintings, keep its size and pose, or the outlines in `cut/` and the bones in `blender/crew.py` will no longer line up.

Afterwards run `node docs/art-brief/check-crew.mjs`. It plays every mood at three frame rates and fails if toes point up, a foot skates or sinks into the ground, a piece tears or flies off, or a pose jumps.

Nobody stands or flies at the tip of Leo's sword. Where he cheers or fights, put Tally and Dot behind him or well to the side.

Keep necks in sight. A head that sits straight on the shoulders looks wrong, so Fennel's stands 58 units above them, and a paw or a scarf should not cover the gap.

Fennel's feelings are `calm`, `shy`, `worried`, `happy` and `shh`. Marigold's are `calm`, `happy`, `cheer`, `worried` and `hug`. Young Leo's moods are `idle`, `run`, `wave`, `carry`, `awe` and `reach`.

Dot has four poses: `stand`, `cheer`, `scared` and `held` (in Leo's arms). `run` makes Dot walk or run from any of them. Each pose has a feeling, set by numbers for the eyes, brows, mouth and ears, and one pose melts into the next. `dress: 'green'`, `'gold'` or `'plum'` recolors the tunic for Clover, Sunny and Plum. Always write "Dot", not "he" or "she".

## His skeleton

`dist/skeleton.mjs` holds his bones: an upper arm and forearm, and a thigh and shin, for each side. Bones never change length, so an arm or leg cannot stretch, shrink or come away from his body.

- **Arms** are set by joint angles in `dist/climb-motion.mjs`. `sa`, `se` and `sw` are the shoulder, elbow and wrist of his sword arm. `fa` and `fe` are the shoulder and elbow of his free arm. At the shoulder, 0 hangs straight down, 90 points ahead, 180 points up and -90 points behind him. Angles are measured from the ground, so his arms keep their aim when he leans.
- **The sword** points ahead of him, or straight up for a wind-up or a cheer. It never points behind him. Write a sword arm as `...arm(shoulder, elbow, blade)`, where a blade of 90 points straight ahead and 180 straight up, and the wrist follows.
- **Legs** start from where each foot is planted, and the hip and knee follow. A planted foot moves back at the speed of the ground, so he does not skate.
- **Feet** stand flat. A foot rises onto its toes to push off, but the toes never point up unless he has been knocked off his feet.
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

Run `node docs/art-brief/check-leo.mjs` to check equipment assets, encounter coverage, bone lengths, joint limits, flat feet, where his sword points, his painted pieces, feelings, transitions, drawing commands, shield states, thrown items and reduced motion. Run `node docs/art-brief/batch-2/check-orders.mjs` to check Royal Orders, which also uses the renderer.

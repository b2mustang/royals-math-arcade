# Royals Arcade — art list, Batch 2

Batch 2 starts where Batch 1 stopped. Batch 1 is items 1–140, in the folder above this one. These numbers go on from there, so the two batches never clash. This batch starts with **Royal Architect**, the geometry game, taken from its code on 19 December 2026, then adds **Royal Orders**, the coding game, taken from its code on 20 December 2026. Both games draw their own art with code as stand-ins; this list is what should be painted to replace it.

**64 images needed, plus 3 optional (numbers 141–207).**

| Priority | What | Images |
|---|---|---|
| P1 | Royal Architect: the village plot (day) | 29 |
| P2 | Royal Architect: the night watch | 9 |
| P3 | Royal Architect: villager portraits | 12 |
| Optional | Royal Architect: optional extras | 1 |
| P1 | Royal Orders: the castle rooms | 11 |
| P2 | Royal Orders: backdrop and characters | 3 |
| Optional | Royal Orders: optional extras | 2 |

Batch 2's priorities (P1–P3) are its own; they don't rank against Batch 1's.

Files in this folder:

- **ART-BRIEF-BATCH-2.md**: this list.
- **art-manifest-batch-2.json** / **art-manifest-batch-2.csv**: the same 67 images, one per row, each with a complete prompt. They have the same columns as Batch 1's manifests.
- **reference/**: pictures to send along with the prompts (listed below).

### Reference pictures

| File | What it's for |
|---|---|
| `../reference/painted-leo-knight-right.png` (Batch 1's folder) | **The main style anchor.** Attach to every request. |
| `reference/current-architect-pieces.png` | Every Royal Architect day piece as the game draws it now, labelled with its Batch 2 number (P1). Keep each design, just paint it properly. |
| `reference/current-architect-day.png` | A day in progress: how the plot, buildings and the marked-out rectangle sit together. |
| `reference/current-architect-night.jpg` | The night watch as drawn now, labelled (P2). |
| `reference/current-architect-cover.png` | The current Royal Architect menu card, drawn with code (#169 replaces it). |
| Tally the owl (Batch 1, #131), once painted | Attach to every Tally request (#176–178) so the owl matches. |
| `reference/current-orders-pieces.png` | Every Royal Orders piece as the game draws it now, labelled with its Batch 2 number. Keep each design, just paint it properly. |
| `reference/current-orders-room.jpg` | A room in play (The Gatehouse): how the floor, walls, pit, open door, torches, Leo, a monster and the cage sit together. |
| `reference/current-orders-cover.png` | The current Royal Orders menu card, drawn with code (#202 replaces it). |
| `../reference/painted-lamb-stand.png` (Batch 1's folder) | Attach to the cheering lamb request (#205) so the lamb matches. |

## House style

Same as Batch 1, sent with every request:

Bold, bright cartoon fantasy game art in the style of the attached Leo knight picture: clean thick dark navy-purple outlines (#1c1630), 2–3 tone cel shading, soft highlights, saturated colours, light from the upper left. Kid-friendly (ages 6–10): mischievous, never gory or truly scary. Original design that does not copy or imitate any existing game, film or brand. No text, letters or numbers anywhere in the image.

### Royal Architect view rules

- **The day plot is seen from straight above**, like a board game on a grid of squares. Ground, tiles, fences, walls, trees, rocks and the fountain are straight top-down.
- **Animals, wares and the dummy** are seen from above at a steep three-quarter angle (mostly top-down, a little of the side showing), so they stay readable on the flat plot. **Animals face RIGHT.**
- **Each fence or wall section is exactly one grid square long and must read as one piece.** Players count them one by one to learn perimeter. Floor slabs likewise need a clear edge so they can be counted for area.
- **The night watch is seen straight on**, looking out from the top of the castle wall. The ballista is the exception: it is drawn flat from above, pointing right, with its pivot at the exact centre, because the game spins it to every angle.
- One still picture per item. The game adds the bobbing, sway, counting numbers and hit flashes.
- **No numbers, words or letters anywhere.** The game draws every side length, count, angle and protractor mark itself.

### Royal Orders view rules

- **The castle rooms are seen from above with a slight tilt.** Floor squares, pits and wall tops are straight top-down; each wall shows a short front face below it; doors, torches and characters stand upright in three-quarter view.
- **Every floor square must read as one clear square.** Leo moves one square for each Step card and players count squares to plan their orders. A pit is exactly one square.
- **Wall tops must join seamlessly** into solid walls, and the wall face must join along its ends.
- **Monsters face LEFT**, as in Castle Climb; the game flips them. Leo's poses face RIGHT.
- One still picture per item. The game adds the walking, hops, sword slashes, the door swinging open, the torch flicker and the lamb's hop out of its cage.
- **No numbers, words or letters anywhere**, including on the order cards in the menu card: in the game, the cards and their words are drawn with code.

### Sprite rules (for every transparent picture)

Single character or object, centred, transparent background (PNG with alpha), no ground, no cast shadow, no frame, base or feet near the bottom edge with a little padding.

## P1 — Royal Architect: the village plot (day) (29)

### Ground

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 141 | **Plot grass**<br>`assets/architect/day/grass.jpg` | The 12 × 8 building plot, one per square | 256x256 | n/a | One square of freshly mown village-green grass (#8bc65c, with slightly lighter #9fd46e mowing stripes), seamless on all four sides so the squares tile into the building plot. |
| 142 | **Meadow**<br>`assets/architect/day/meadow.jpg` | Round the plot | 512x512 | n/a | Longer, darker meadow grass (#4f8a3c to #3c7232) with clover and a few tiny white and yellow wildflowers, seamless on all four sides. |
| 143 | **Dirt path**<br>`assets/architect/day/path.jpg` | The border framing the plot | 512x128 | n/a | A straight strip of packed sandy-brown dirt path (#c9a46a, with darker #b48d55 pebbles and faint cart ruts) running left to right, seamless at its left and right ends. The game repeats it and turns it to frame the plot. |
| 144 | **Tree**<br>`assets/architect/day/tree.png` | Dotted over the plot; nothing can be built on it | 256x256, transparent | n/a | A round, leafy oak-tree crown (#2f7a3a, with highlights #46994a and #7cc66a) filling one grid square. |
| 145 | **Boulder**<br>`assets/architect/day/rock.png` | Dotted over the plot; nothing can be built on it | 256x256, transparent | n/a | A chunky grey boulder (#9a98a6, light #c4c2ce) with a small patch of moss, filling most of one grid square. |

### Fences and walls

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 146 | **Fence section**<br>`assets/architect/day/fence.png` | Pens and paddocks: one per square of edge | 512x128, transparent | n/a | One section of wooden rail fence: two parallel honey-brown rails (#c98a4a) running left to right between two square dark-brown posts (#8a5a32), one post at each end. It spans exactly one grid square. Each section is one "fence piece" that players count, so it must read as one clear unit. The game lines sections up and turns them for the up-and-down sides. |
| 147 | **Stone wall section**<br>`assets/architect/day/wall.png` | Gardens and training yards: one per square of edge | 512x128, transparent | n/a | One section of low grey stone garden wall (#a9a6b8, mortar #7d7a8f) with flat capstones, running left to right and exactly one grid square long. Players count wall pieces, so each section must read as one clear unit. |
| 148 | **Wall corner post**<br>`assets/architect/day/wall-post.png` | Corners and joins of stone walls | 128x128, transparent | n/a | The square capstone of a stone pillar (#a9a6b8), a little wider than the wall, to sit on wall corners and joins. |

### Floor tiles

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 149 | **Bakery floor tile**<br>`assets/architect/day/tile-bakery.jpg` | Baker Rosa’s bakery floors | 256x256 | n/a | Warm cream sandstone (#e8c99a, darker #dcb882) with a light dusting of flour. |
| 150 | **Fish stall floor tile**<br>`assets/architect/day/tile-fish.jpg` | Fishmonger Finn’s stall floors | 256x256 | n/a | Cool blue-grey slate (#c9d9e2, darker #b6c9d4) with a faint wet sheen. |
| 151 | **Cloth stall floor tile**<br>`assets/architect/day/tile-cloth.jpg` | Tailor Mabel’s stall floors | 256x256 | n/a | Soft rose-pink glazed tile (#e6c3d6, darker #d9aec6) with a faint woven pattern. |
| 152 | **Fruit stall floor tile**<br>`assets/architect/day/tile-fruit.jpg` | Grocer Hal’s stall floors | 256x256 | n/a | Honey-yellow terracotta (#f0d9a8, darker #e4c98f). |
| 153 | **Pottery stall floor tile**<br>`assets/architect/day/tile-pottery.jpg` | Potter June’s stall floors | 256x256 | n/a | Warm orange clay brick (#e3b48f, darker #d6a07a). |
| 154 | **Training yard sand**<br>`assets/architect/day/tile-sand.jpg` | Captain Rook’s training yards | 256x256 | n/a | Raked training-yard sand (#e9d29a, darker #dfc486) in a shallow square edged by a thin wooden board. |
| 155 | **Flower bed**<br>`assets/architect/day/tile-flowers.jpg` | Gardener Ivy’s gardens, one per square | 256x256 | n/a | A square flower bed: dark soil and leaves (#5e9a3e) planted with four clumps of pink, yellow, purple, white and orange flowers. |
| 156 | **Pen grass**<br>`assets/architect/day/tile-pen.jpg` | Inside pens and paddocks | 256x256 | n/a | Lush pen grass (#a6d46a) with a few loose tufts of hay (#d9c26a). Seamless on all four sides, with no edge line. |

### Animals

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 157 | **Sheep**<br>`assets/architect/day/sheep.png` | In sheep pens | 256x256, transparent | right | A fluffy round white sheep (#fbf8ef) with a dark charcoal face and legs (#2c2833), facing right. |
| 158 | **Goat**<br>`assets/architect/day/goat.png` | In goat pens | 256x256, transparent | right | A cream-grey goat (#e9e2d6, with darker #b9ad98 patches), small curved horns and a little beard, facing right. |
| 159 | **Pig**<br>`assets/architect/day/pig.png` | In pig pens | 256x256, transparent | right | A round pink pig (#f4a9b8, snout #e88aa0) with a curly tail, facing right. |
| 160 | **Goose**<br>`assets/architect/day/goose.png` | In goose pens | 256x256, transparent | right | A plump white goose with an orange beak and feet (#ff9f2e), facing right. |
| 161 | **Pony**<br>`assets/architect/day/pony.png` | In the pony paddock | 512x512, transparent | right | A friendly chestnut pony (#b5773f) with a dark-brown mane and tail (#5a3418), standing side-on with its head up, facing right. |

### Shop wares and centrepieces

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 162 | **Bread basket**<br>`assets/architect/day/ware-bread.png` | Middle of a finished bakery | 256x256, transparent | n/a | A small wicker basket of golden crusty loaves (#c98a3e) with scored tops. |
| 163 | **Fish tray**<br>`assets/architect/day/ware-fish.png` | Middle of a finished fish stall | 256x256, transparent | n/a | A wooden tray of fresh blue-silver fish (#7fb2d4) on crushed ice. |
| 164 | **Cloth bolts**<br>`assets/architect/day/ware-cloth.png` | Middle of a finished cloth stall | 256x256, transparent | n/a | Three folded bolts of cloth stacked up, in red (#c23b55), blue (#2f56a0) and green (#3d8f3a). |
| 165 | **Apple crate**<br>`assets/architect/day/ware-apples.png` | Middle of a finished fruit stall | 256x256, transparent | n/a | A wooden crate (#9c6a3c) heaped with shiny red apples (#e2483f). |
| 166 | **Clay pots**<br>`assets/architect/day/ware-pots.png` | Middle of a finished pottery stall | 256x256, transparent | n/a | Two round terracotta pots (#c46a3a) and a small jug. |
| 167 | **Garden fountain**<br>`assets/architect/day/fountain.png` | Middle of a finished flower garden | 256x256, transparent | n/a | A round stone garden fountain (#b8b8c8) with sparkling blue water (#5fb8e8) and a small spout in the middle. |
| 168 | **Training dummy**<br>`assets/architect/day/dummy.png` | Middle of a finished training yard | 256x256, transparent | n/a | A straw training dummy on a post, with a wooden cross-bar for arms and a red-and-white target on its chest. |

### Menu card

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 169 | **New Royal Architect library card**<br>`assets/architect/cover.webp` | Arcade menu | 2240x1068 | n/a | The Royal Architect menu card, split by a diagonal gold line. Left (day): a bright village building plot on a grass grid, with a fenced sheep pen, a tiled bakery floor and a walled flower garden with a fountain; adult Leo the lion knight (as in the reference) holds a rolled-up building plan. Right (night): a moonlit field beyond a castle wall, a wooden ballista on a round tower aiming up at a goblin, a brass half-circle protractor behind it, and Tally the owl on the wall. Leave the top-left corner clear for the grade badge the game draws. |

## P2 — Royal Architect: the night watch (9)

### Night watch

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 170 | **Night field backdrop**<br>`assets/architect/night/field.jpg` | Behind the night watch | 2048x1152 | n/a | A moonlit meadow seen from the top of a castle wall, looking out: a deep blue-black starry sky (#0a1220) with a bright full moon at the upper right, a dark forest edge across the middle, and a dim green field (#2b4a3a to #17293a) in front with soft drifting fog. Keep the middle open (monsters stand there) and leave the bottom fifth as plain field, because the wall is drawn in front. Keep the moon and other key details away from the far left and right edges: phones crop the sides. |
| 171 | **Castle wall face**<br>`assets/architect/night/wall.jpg` | Along the bottom of the night watch | 1024x256 | n/a | The inside face of the castle wall the ballista stands on: rows of blue-grey stone blocks (#56607a, mortar #3f4860) under a flat walkway edge along the top. Seamless at the left and right ends so it repeats across the screen. |
| 172 | **Battlement block**<br>`assets/architect/night/merlon.png` | In a row along the top of the wall | 128x128, transparent | front | One chunky stone battlement block (#6a7590) with slightly rounded corners, for the top of the castle wall at night. |
| 173 | **Ballista tower top**<br>`assets/architect/night/tower.png` | Under the ballista, in the middle of the wall | 512x256, transparent | front | The round stone top of the small tower the ballista sits on: an oval stone platform (#7b86a2) set into the wall, with a brass pivot plate in its centre. |
| 174 | **Ballista**<br>`assets/architect/night/ballista.png` | On the tower; the player turns it to each angle | 512x512, transparent | right | A wooden ballista (a giant crossbow on a pivot) pointing to the RIGHT, with an oak stock (#8a5a32), curved bow arms (#c98a4a), a pale string and a loaded bolt. The pivot, where the game turns it, must be the exact centre of the image. |
| 175 | **Ballista bolt**<br>`assets/architect/night/bolt.png` | Flying out to a monster | 256x64, transparent | right | A ballista bolt flying to the right: a pale steel shaft (#d5dde8) with a sharp tip and small cream fletching. No glow: the game adds that. |

### Tally the owl

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 176 | **Tally, perched**<br>`assets/architect/night/tally-perched.png` | On the wall, keeping watch | 512x512, transparent | front | Tally the owl, the same character as the Castle Climb shop owl (Batch 1, #131): a round brown owl (#9c6a3c) with a cream face and chest (#e8c999), big round eyes, a small orange beak and a little green cap, perched with wings folded, keeping watch. |
| 177 | **Tally, calling out**<br>`assets/architect/night/tally-calling.png` | When Tally calls where a monster is | 512x512, transparent | front | Tally the owl (same design as above) leaning forward with beak open in a hoot, one wing stretched out to the side as if pointing at a monster in the field. |
| 178 | **Tally, cheering**<br>`assets/architect/night/tally-cheering.png` | After a bullseye | 512x512, transparent | front | Tally the owl (same design as above) with both wings raised high and happy, squinting eyes, celebrating. |

## P3 — Royal Architect: villager portraits (12)

### Villagers

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 179 | **Farmer Bramble**<br>`assets/architect/villagers/farmer-bramble.png` | The job panel above the plot, when Farmer Bramble gives an order | 512x512, transparent | front | A friendly head-and-shoulders portrait of Farmer Bramble, a kindly old badger farmer in a straw hat and green dungarees, leaning on a shepherd’s crook (orders sheep pens), smiling at the viewer. |
| 180 | **Goatherd Nell**<br>`assets/architect/villagers/goatherd-nell.png` | The job panel above the plot, when Goatherd Nell gives an order | 512x512, transparent | front | A friendly head-and-shoulders portrait of Goatherd Nell, a cheerful young hare goatherd with a red headscarf and a little brass bell on a cord (orders goat pens), smiling at the viewer. |
| 181 | **Old Tom**<br>`assets/architect/villagers/old-tom.png` | The job panel above the plot, when Old Tom gives an order | 512x512, transparent | front | A friendly head-and-shoulders portrait of Old Tom, a slow, smiling old tortoise in a flat cap and waistcoat (orders pig pens), smiling at the viewer. |
| 182 | **Little Pip**<br>`assets/architect/villagers/little-pip.png` | The job panel above the plot, when Little Pip gives an order | 512x512, transparent | front | A friendly head-and-shoulders portrait of Little Pip, a tiny, excited mouse child in a blue smock holding a white goose feather (orders goose pens), smiling at the viewer. |
| 183 | **Baker Rosa**<br>`assets/architect/villagers/baker-rosa.png` | The job panel above the plot, when Baker Rosa gives an order | 512x512, transparent | front | A friendly head-and-shoulders portrait of Baker Rosa, a round, rosy brown bear baker in a white apron and baker’s hat, with flour on her nose, smiling at the viewer. |
| 184 | **Fishmonger Finn**<br>`assets/architect/villagers/fishmonger-finn.png` | The job panel above the plot, when Fishmonger Finn gives an order | 512x512, transparent | front | A friendly head-and-shoulders portrait of Fishmonger Finn, a grinning otter in a striped sailor’s jumper and a yellow rain hat, smiling at the viewer. |
| 185 | **Tailor Mabel**<br>`assets/architect/villagers/tailor-mabel.png` | The job panel above the plot, when Tailor Mabel gives an order | 512x512, transparent | front | A friendly head-and-shoulders portrait of Tailor Mabel, an elegant red fox tailor with a measuring tape round her neck and a pincushion on her wrist, smiling at the viewer. |
| 186 | **Grocer Hal**<br>`assets/architect/villagers/grocer-hal.png` | The job panel above the plot, when Grocer Hal gives an order | 512x512, transparent | front | A friendly head-and-shoulders portrait of Grocer Hal, a friendly hedgehog grocer in a green apron with an apple tucked behind one ear, smiling at the viewer. |
| 187 | **Potter June**<br>`assets/architect/villagers/potter-june.png` | The job panel above the plot, when Potter June gives an order | 512x512, transparent | front | A friendly head-and-shoulders portrait of Potter June, a beaver potter in a clay-spattered smock, holding a small vase, smiling at the viewer. |
| 188 | **Gardener Ivy**<br>`assets/architect/villagers/gardener-ivy.png` | The job panel above the plot, when Gardener Ivy gives an order | 512x512, transparent | front | A friendly head-and-shoulders portrait of Gardener Ivy, a white rabbit gardener wearing a crown of flowers and holding a little trowel, smiling at the viewer. |
| 189 | **Stablemaster Quill**<br>`assets/architect/villagers/stablemaster-quill.png` | The job panel above the plot, when Stablemaster Quill gives an order | 512x512, transparent | front | A friendly head-and-shoulders portrait of Stablemaster Quill, a tall porcupine stablemaster in a riding coat, holding a horseshoe, smiling at the viewer. |
| 190 | **Captain Rook**<br>`assets/architect/villagers/captain-rook.png` | The job panel above the plot, when Captain Rook gives an order | 512x512, transparent | front | A friendly head-and-shoulders portrait of Captain Rook, a proud rook (a black bird) who captains the castle guard, in a steel helmet and a blue tabard with a small gold crown badge, smiling at the viewer. |

## Optional — Royal Architect: optional extras (1)

### Optional extras

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 191 | **Leo the royal architect**<br>`assets/architect/leo-architect.png` | Beside the plot on wide screens | 1024x1024, transparent | right | Adult Leo the lion knight, exactly as in the reference, in his armour, holding a rolled-up building plan in one paw and a long wooden measuring rod in the other, standing proud and ready to build, facing right. |

## P1 — Royal Orders: the castle rooms (11)

### Floor and pits

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 192 | **Floor square**<br>`assets/orders/floor-1.jpg` | Every open square of every room; the game mixes the three floor squares | 256x256 | n/a | One square of warm sandstone castle floor (#a39079, lighter #ae9b82) made of four worn square flagstones, two by two, with a thin dark grout line (#5d5248) round the edge of the square. Leo moves one square for each Step card and players count squares to plan their orders, so each square must read as one clear unit. |
| 193 | **Floor square, other stones**<br>`assets/orders/floor-2.jpg` | Every open square of every room; the game mixes the three floor squares | 256x256 | n/a | The same sandstone castle floor square as #192 (four flagstones, the same colours and the same dark edge line), with slightly different stones and one small chipped corner, so a long hall does not look repeated. |
| 194 | **Floor square, cracked**<br>`assets/orders/floor-3.jpg` | Every open square of every room; the game mixes the three floor squares | 256x256 | n/a | The same sandstone castle floor square as #192, with a thin crack running across one flagstone and a tiny tuft of moss in one joint. |
| 195 | **Pit**<br>`assets/orders/pit.jpg` | Squares Leo must Jump over | 256x256 | n/a | One square of the same sandstone floor (#a39079) with a deep square hole cut into it: rounded inner corners and a thin rim of floor left all round, the inside falling away to near-black purple (#2a2030, #0b0710 at the bottom). The far (top) inside wall of the hole catches a little light (#4a3d36), so it reads as a deep hole, not a black tile. |

### Walls, doors and torches

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 196 | **Wall top**<br>`assets/orders/wall-top.jpg` | Every wall square, seen from above | 256x256 | n/a | The flat top of a thick castle wall: big cut purple-grey stone blocks (#5c536f, mortar #4a4259) laid in two rows with staggered joins, seamless on all four sides so neighbouring wall squares join into one solid wall. |
| 197 | **Wall face**<br>`assets/orders/wall-face.jpg` | Below a wall square, wherever floor lies in front of it | 256x72 | n/a | The short front face of the castle wall, just below its top: two rows of darker stone blocks (#3f374c, mortar #2c2638) under a slightly worn top edge, seamless at its left and right ends so the faces join along a wall. |
| 198 | **Mossy wall top**<br>`assets/orders/wall-top-moss.jpg` | Mixed in among the wall squares | 256x256 | n/a | The same wall top as #196, with a soft patch of green moss (#5f8a4a) growing over a few of the stones. Seamless on all four sides so it sits among plain wall squares. |
| 199 | **Door, closed**<br>`assets/orders/door-closed.png` | The Gatehouse: the door Leo must Open | 256x320, transparent | front | A sturdy wooden castle door (planks #9a6636 to #7a4c28) with two dark iron bands (#4a4458) and a round gold ring handle (#d9b75a), standing upright and closed. It is exactly one square of floor wide and stands on its bottom edge. |
| 200 | **Door, open**<br>`assets/orders/door-open.png` | The Gatehouse, after Leo opens the door | 256x320, transparent | front | The same door as #199, swung right open: seen edge-on as a narrow upright plank flat against the left side of the doorway, with its iron hinges showing. Everything to the right of the plank is transparent, so the floor shows through the open doorway. |
| 201 | **Wall torch**<br>`assets/orders/torch.png` | On the wall faces round each room | 128x192, transparent | front | A short iron wall bracket (#2a2030) holding a stubby wooden torch with a small orange flame (#ff8a2a, bright yellow core #ffe38a). No glow round it: the game adds the flicker and the warm light. |

### Menu card

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 202 | **New Royal Orders library card**<br>`assets/orders/cover.webp` | Arcade menu | 2240x1068 | n/a | The Royal Orders menu card, split by a diagonal gold line. Left: a dark purple panel holding a neat stack of big glossy order cards, each a rounded square with one bold dark picture and no words: two blue cards with an up arrow, a purple card with a curved hop arrow glowing gold as if it is running right now, a red card with a sword, a teal card with a turn-right arrow, and an orange Repeat block wrapped round a blue up-arrow card, beside a yellow Run button with a play triangle. Right: a castle room seen from above with a slight tilt, sandstone floor squares and purple-grey walls; adult Leo the lion knight (as in the reference) strides along a corridor with a glowing gold arrow on the floor in front of him and a dotted gold trail behind, a dark pit ahead, a goblin further on, an ogre in the lower corridor and the lamb waiting in a small golden cage. Leave the top-left corner clear for the grade badge the game draws. |

## P2 — Royal Orders: backdrop and characters (3)

### Backdrop

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 203 | **Castle backdrop**<br>`assets/orders/backdrop.jpg` | Behind and round the room, filling the game screen | 1536x1536 | n/a | Dark castle stonework all round the room: very large, low-contrast stone blocks in deep purple-black (#2c2440 in the middle, darkening to #120d1c at the edges) with a few faint cracks. Keep it dark and quiet: the bright room is drawn over the middle, so nothing important belongs there. |

### Characters

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 204 | **Yeti**<br>`assets/orders/yeti.png` | Guard Duty and The Great Hall: a guard that takes two swings to scare off | 512x512, transparent | left | A big, shaggy white yeti (fur #eef3fb, shading #b9c8e0) with a pale blue face (#7aa6dc), small curved horns and huge feet, both arms raised in a grumpy roar toward the hero. Big and a bit silly rather than scary. Not the Yeti King from Batch 1 (#26): no crown. |
| 205 | **Lamb, cheering**<br>`assets/orders/lamb-cheer.png` | Beside Leo once he frees the lamb | 512x512, transparent | left | The same little lamb as the reference picture (painted-lamb-stand.png): fluffy cream-white wool, a pale peach face, pink-lined ears, big dark eyes and dark grey hooves. Here it leaps for joy with all four hooves off the ground, eyes squeezed shut in a big happy smile, facing left like the reference. |

## Optional — Royal Orders: optional extras (2)

### Optional extras

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 206 | **Leo jumping**<br>`assets/orders/leo-jump.png` | In the air as Leo jumps a pit | 1024x1024, transparent | right | Adult Leo the lion knight, exactly as in the reference, in his armour with sword and shield, mid-leap to the right with his knees tucked up and his mane flying, grinning with determination. |
| 207 | **Leo swinging his sword**<br>`assets/orders/leo-swing.png` | When Leo swings at a monster | 1024x1024, transparent | right | Adult Leo the lion knight, exactly as in the reference, swinging his sword in a big sweeping arc to the right with his shield held close, brave and friendly. No hit effects: the game adds the slash. |

## Not in this list

### Royal Architect

- **Monsters.** The night watch uses Castle Climb's monsters, already in Batch 1: slime (#1), bat (#2), goblin (#3), skeleton (#4), ogre (#5) and snow wolf (#13).
- **Drawn in code, on purpose:** the protractor and its numbers, the coloured angle wedge, the aim line, side-length tags, the counting numbers, the marked-out rectangle, the miss lines, fog, sparkles and the dusk fade. They must stay exact, so they stay code.
- **Leo.** The game uses the painted Leo knight that already exists. The new architect pose (#191) is optional.

### Royal Orders

- **Leo, the monsters, the cage and the lamb.** Royal Orders uses Castle Climb's: the painted Leo knight, Batch 1's goblin (#3), ogre (#5), skeleton (#4), bat (#2), slime (#1) and snow wolf (#13), the cage (#47) and the painted lamb. Only the yeti is new (#204), because Batch 1's only yeti is the Yeti King boss (#26). The new Leo poses (#206–207) are optional.
- **Drawn in code, on purpose:** the order cards and their pictures, the gold facing arrow, the gold trail, the red mistake ring, the monsters' hearts, sword slashes, sparkles and the hall tabs. They must stay sharp and exact at every size, so they stay code.

## After the art comes back

Royal Architect draws all its art in code, so its pictures need a small code change to load them. The game keeps its drawn version as a fallback, so the art can arrive a few pieces at a time.

Royal Orders is the same: its rooms are drawn in code and stay as the fallback. It also does not load Batch 1's painted monsters and cage yet, so it still shows the drawn ones; the same small code change can switch those on, with no new art needed.

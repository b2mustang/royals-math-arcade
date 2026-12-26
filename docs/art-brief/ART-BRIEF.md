# Royals Arcade — art list

Every picture the arcade still needs, taken from the game code on 19 December 2026. Right now most of the art in **Castle Climb** and **Number Slasher** is drawn with code as stand-ins; this list is what an artist (or an image AI) should paint to replace it.

**130 images needed, plus 10 optional.**

**This is Batch 1 (numbers 1–140).** Batch 2 carries on from number 141, with Royal Architect, Royal Orders, the six newer coding games, Equation Forge, The Cloud Isles, The Sleeping City, Leo’s Letter Run and The Great Goose Chase: see `batch-2/ART-BRIEF-BATCH-2.md`.

| Priority | What | Images |
|---|---|---|
| P1 | Castle Climb monsters and bosses | 28 |
| P2 | Castle Climb pickups and props | 20 |
| P3 | Castle Climb castle scenery | 57 |
| P4 | Number Slasher | 14 |
| P5 | Keys of the Kingdom stand-ins | 11 |
| Optional | Optional extras | 10 |

Files in this folder:

- **ART-BRIEF.md** — this list, with the style rules.
- **art-manifest.json** / **art-manifest.csv** — the same 140 images, one per row, each with a complete prompt. Use these for batch sending.
- **reference/** — pictures to send along with the prompts (listed below).

### Reference pictures

| File | What it's for |
|---|---|
| `painted-leo-knight-right.png`, `painted-leo-knight-left.png` | **The main style anchor.** Attach to every Castle Climb, Number Slasher and optional request. |
| `current-monsters.png` | The 28 monsters and bosses as the game draws them now, labelled with their ids (P1). Keep each design, just paint it properly. |
| `current-props.png` | The pickups and props as drawn now, with Leo for scale (P2). |
| `current-castles.jpg` | One whole tower of each castle as drawn now, for the scenery palettes (P3). |
| `current-climb-cover.png`, `in-game-clockwork-tower.jpg`, `in-game-sunken-library.jpg` | How the pieces sit together in the game: the camera angle, sizes and number badges. |
| `painted-leo-cub-idle.png`, `painted-lamb-stand.png`, `painted-lamb-scared.png`, `painted-barnabas-stand.png`, `painted-parents-wave.png`, `painted-ch1-farm-dawn.jpg` | Keys of the Kingdom style and characters. Attach to every P5 request. |
| `painted-menu-tiles.jpg` | The painted menu tiles, a good guide for backgrounds. |

## House style (send this with every batch)

Bold, bright cartoon fantasy game art in the style of the attached Leo knight picture: clean thick dark navy-purple outlines (#1c1630), 2–3 tone cel shading, soft highlights, saturated colours, light from the upper left. Kid-friendly (ages 6–10): mischievous, never gory or truly scary. Original design that does not copy or imitate any existing game, film or brand. No text, letters or numbers anywhere in the image.

### Sprite rules

- Single character or object, centred, transparent background (PNG with alpha), no ground, no cast shadow, no frame, base or feet near the bottom edge with a little padding.
- PNG with real transparency (not a white or checkered background). Backgrounds and textures can be JPG or PNG.
- Make each picture at the listed size, or larger in the same shape.
- **No numbers, words or letters.** The game draws every number, name and label itself, on badges above the art.
- **Castle Climb camera:** three-quarter view from slightly above, so characters sit naturally on isometric (2:1 diamond) stone platforms. See `reference/current-climb-cover.png`.
- **Castle Climb monsters face LEFT**, toward Leo. The game flips them when Leo is on their other side.
- One still pose per picture is enough. The game adds the bobbing, squash, glow and hit flash.
- **Bosses are bigger and grander**, and every boss except the dragon wears a small gold crown.
- Keep designs original. Don't copy or imitate characters, logos or art from any existing game, film or brand.

### Already painted (reference only, don't redo)

| Picture | File | Used in |
|---|---|---|
| Adult Leo, lion knight (faces right and left) | `assets/climb/leo-knight-right.webp`, `leo-knight-left.webp` | Castle Climb hero |
| Leo portraits | `assets/leo-knight.jpg`, `leo-royal.jpg`, `leo-champion.jpg` | Menus and score panels |
| Leo's Crown Breaker and charge animations | `assets/leo-crown-breaker.webp`, `leo-charge*.webp` | Crown Count finale |
| Menu card tiles (crown, castle, chest, bridge, forge, mountain) | `assets/quest-atlas.jpg` | Arcade menu |
| Castle Climb menu card | `assets/climb/cover.webp` | Arcade menu |
| Leo cub, lamb (standing, scared), Barnabas standing, parents waving | `assets/keys/*.png` | Keys of the Kingdom, and the lamb in Castle Climb's cage |
| Farm at dawn | `assets/keys/ch1-farm-dawn.jpg` | Keys of the Kingdom |
| Chapter 1 story clips (28 videos) | `assets/keys/clips/*.mp4` | Keys of the Kingdom |
| Royal crest | `assets/crest.svg` | Site icon and header |

## P1 — Castle Climb monsters and bosses (28)

### Monsters

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 1 | **Slime**<br>`assets/climb/monsters/slime.png` | Training Tower, Sunset Spires, Dragon Keep, Crystal Mines | 512x512, transparent | left | A wobbly lime-green slime blob (light #a6f27e, dark #2f9d4e) with big round eyes and a cheeky little grin. |
| 2 | **Bat**<br>`assets/climb/monsters/bat.png` | Training Tower, Sunset Spires, Dragon Keep, Crystal Mines | 512x512, transparent | left | A small round purple bat (#7a55b8, wing membranes #55398a) with wings spread wide, bright yellow eyes (#ffe14d) and two little fangs. |
| 3 | **Goblin**<br>`assets/climb/monsters/goblin.png` | Training Tower, Sunset Spires, Dragon Keep | 512x512, transparent | left | A short green goblin (#6fbf4a) with long pointed ears, yellow eyes and a brown leather tunic (#8b5a2b), holding a small steel dagger out toward the hero. |
| 4 | **Skeleton**<br>`assets/climb/monsters/skeleton.png` | Training Tower, Sunset Spires, Dragon Keep | 512x512, transparent | left | A rattly bone-white skeleton warrior (#efe9d8) with glowing red eyes (#ff4d5e), holding a rusty notched sword in the hand nearest the hero. |
| 5 | **Ogre**<br>`assets/climb/monsters/ogre.png` | Training Tower, Sunset Spires, Dragon Keep | 512x512, transparent | left | A big olive-green ogre (#8fae5b) with a round belly, small tusks (#fff7d0), a brown hide wrap and a spiked wooden club (#8a5a32) held toward the hero. |
| 6 | **Mole miner**<br>`assets/climb/monsters/mole.png` | Crystal Mines | 512x512, transparent | left | A brown mole miner (#7b5338) with a pink nose (#ff6f91), a yellow hard hat (#ffcf3a) with a lit lamp on the front, raising a pickaxe toward the hero. |
| 7 | **Rock golem**<br>`assets/climb/monsters/golem.png` | Crystal Mines | 512x512, transparent | left | A stocky golem built from grey-lavender boulders (#8a8797) with glowing cyan eyes and a few small teal crystals growing from its back. |
| 8 | **Crystal golem (tunnel guard)**<br>`assets/climb/monsters/crystal-golem.png` | Crystal Mines | 512x512, transparent | left | A golem made entirely of translucent cyan-teal crystal (#8ff3ea to #36bdb2), glowing softly from inside, with bright white eyes. It guards the mine tunnels. |
| 9 | **Stone frog**<br>`assets/climb/monsters/frog.png` | Mossy Temple Ruins | 512x512, transparent | left | A squat stone frog statue come to life, grey-green and patched with moss, with golden eyes and a pink tongue flicking out toward the hero. |
| 10 | **Temple monkey**<br>`assets/climb/monsters/monkey.png` | Mossy Temple Ruins | 512x512, transparent | left | A cheeky brown temple monkey wearing a golden headband, holding a coconut raised up ready to throw at the hero. |
| 11 | **Snapping vine**<br>`assets/climb/monsters/vine.png` | Mossy Temple Ruins | 512x512, transparent | left | A thorny green vine coiled up out of a small pile of temple rubble, with a hungry seed-pod head full of blunt teeth snapping toward the hero. |
| 12 | **Ice slime**<br>`assets/climb/monsters/ice-slime.png` | Frozen Crypt | 512x512, transparent | left | A pale icy-blue slime blob with icicle spikes along its top, cold pink cheeks and big eyes. |
| 13 | **Snow wolf**<br>`assets/climb/monsters/wolf.png` | Frozen Crypt | 512x512, transparent | left | A snow wolf sitting up and facing the hero: fluffy white coat with pale blue shading, a big bushy tail and a puff of frosty breath. |
| 14 | **Frost skeleton**<br>`assets/climb/monsters/frost-skeleton.png` | Frozen Crypt | 512x512, transparent | left | A frost skeleton: frosted pale-blue bones under a horned helmet of ice, a tattered blue cape and a sword made of ice. |
| 15 | **Bookworm**<br>`assets/climb/monsters/bookworm.png` | Sunken Library | 512x512, transparent | left | A friendly-cheeky green bookworm wriggling up out of an open old book, peering through round spectacles. |
| 16 | **Paper bat**<br>`assets/climb/monsters/paper-bat.png` | Sunken Library | 512x512, transparent | left | A bat folded from an old cream-coloured page: crisp creased paper wings covered in wavy ink lines (squiggles, not real writing) and inked-on angry eyes. |
| 17 | **Ink jellyfish**<br>`assets/climb/monsters/ink-jelly.png` | Sunken Library | 512x512, transparent | left | An ink jellyfish: a glowing violet bell trailing long inky tentacles that drip ink. |
| 18 | **Clockwork mouse**<br>`assets/climb/monsters/clock-mouse.png` | Clockwork Tower | 512x512, transparent | left | A clockwork mouse made of tin and brass, rolling on little wheels, whiskers and nose twitching, with a turning wind-up key in its back. |
| 19 | **Gear spider**<br>`assets/climb/monsters/gear-spider.png` | Clockwork Tower | 512x512, transparent | left | A gear spider: a bronze gear for a body with one glowing orange eye in the middle, a smaller gear behind it, and eight thin jointed brass legs with round brass knees. |
| 20 | **Wind-up knight**<br>`assets/climb/monsters/windup-knight.png` | Clockwork Tower | 512x512, transparent | left | A wind-up tin toy knight with a round helmet and visor, rocking from foot to foot, a toy sword raised, and a big wind-up key in its back. |

### Bosses

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 21 | **Skeleton King (boss)**<br>`assets/climb/monsters/skeleton-king.png` | Sunset Spires boss | 768x768, transparent | left | The Skeleton King: a bigger, grander bone-white skeleton with glowing red eyes, a tattered royal cape and a small gold crown, raising a rusty greatsword. Bosses are drawn bigger and more imposing. |
| 22 | **Ogre King (boss)**<br>`assets/climb/monsters/ogre-king.png` | Training Tower boss | 768x768, transparent | left | The Ogre King: a huge olive-green ogre with tusks, a brown hide wrap, a spiked wooden club raised and a small gold crown on his head. |
| 23 | **Dragon (boss)**<br>`assets/climb/monsters/dragon.png` | Dragon Keep boss | 768x768, transparent | left | A red dragon (#e2483f, shadows #b02b33) with a pale gold belly (#ffd27a), bat-like wings spread behind its body, yellow eyes, small puffs of smoke from its nostrils and its tail curling out behind to the right. The only boss without a crown. |
| 24 | **Golem King (boss)**<br>`assets/climb/monsters/golem-king.png` | Crystal Mines boss | 768x768, transparent | left | The Golem King: a huge boulder golem with big glowing violet crystals (#9a62ff) sprouting from its shoulders and back, glowing lilac eyes and a small gold crown. |
| 25 | **Stone Guardian (boss)**<br>`assets/climb/monsters/guardian.png` | Mossy Temple Ruins boss | 768x768, transparent | left | The Stone Guardian: a tall living temple statue under moss, with a carved stone mask for a face and glowing eyes, a fan of carved stone feathers behind its head, a round sun shield and a gold-tipped spear held out toward the hero, plus a small gold crown. A made-up fantasy temple look, not any real culture's sacred symbols. |
| 26 | **Yeti King (boss)**<br>`assets/climb/monsters/yeti-king.png` | Frozen Crypt boss | 768x768, transparent | left | The Yeti King: a huge shaggy white beast with a blue face, one big fist raised toward the hero, and a small gold crown. |
| 27 | **Ink Kraken (boss)**<br>`assets/climb/monsters/kraken.png` | Sunken Library boss | 768x768, transparent | left | The Ink Kraken: a great violet squid of the deep library stacks, its arms curling across the floor, one arm raising a big feather quill toward the hero, with a small gold crown. |
| 28 | **Great Clock Knight (boss)**<br>`assets/climb/monsters/clock-knight.png` | Clockwork Tower boss | 768x768, transparent | left | The Great Clock Knight: a big brass knight with a ticking clock face set in its chest, gears turning on its shoulders, a large wind-up key in its back, a sword raised and a small gold crown. |

## P2 — Castle Climb pickups and props (20)

### Pickups

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 29 | **Sword pickup (+N power)**<br>`assets/climb/items/sword.png` | Every castle | 384x384, transparent | front | A floating steel sword pointing up, with a gold crossguard and brown grip, glowing a warm gold. The game writes the number on a badge above it, so leave it out. |
| 30 | **Doubling potion (×2)**<br>`assets/climb/items/potion-double.png` | Sunset Spires onward | 384x384, transparent | front | A round glass potion flask with a cork, filled with bubbling purple liquid (#b07bff), glowing purple. The game writes the number on a badge above it, so leave it out. |
| 31 | **Tripling potion (×3)**<br>`assets/climb/items/potion-triple.png` | Dragon Keep | 384x384, transparent | front | The same round glass potion flask with a cork, filled with bubbling amber-orange liquid (#ffb020), glowing orange: a stronger potion. The game writes the number on a badge above it, so leave it out. |
| 32 | **Shield pickup**<br>`assets/climb/items/shield.png` | Every castle (from Tally's shop) | 384x384, transparent | front | A blue heater shield (#4f8cff) with a gold inner rim and a cream five-pointed star in the middle, glowing pale blue. No letters. The game writes the number on a badge above it, so leave it out. |
| 33 | **Splitting crystal (÷N)**<br>`assets/climb/items/crystal.png` | Crystal Mines | 384x384, transparent | front | One tall glowing cyan crystal with two small crystals at its base (#bffcf6 to #2bb3a8), floating in a cyan glow. The game writes the number on a badge above it, so leave it out. |
| 34 | **Torch**<br>`assets/climb/items/torch.png` | Frozen Crypt | 384x384, transparent | front | A torch: a wooden handle with an iron cup on top and a warm flickering orange flame, floating in its glow. The game writes the number on a badge above it, so leave it out. |
| 35 | **Cursed idol (−N power)**<br>`assets/climb/items/idol.png` | Mossy Temple Ruins | 384x384, transparent | front | A cursed idol: a squat carved stone head with glowing green eyes and a grim mouth, wrapped in wisps of green curse smoke. The game writes the number on a badge above it, so leave it out. |
| 36 | **Golden relic (+N power)**<br>`assets/climb/items/relic.png` | Mossy Temple Ruins | 384x384, transparent | front | A golden relic: a gold lion's-head medallion framed by a sunburst mane, floating over a small mossy stone pedestal. The game writes the number on a badge above it, so leave it out. |

### Props

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 37 | **Treasure chest, closed**<br>`assets/climb/props/chest-closed.png` | Every castle | 512x512, transparent | front | A closed wooden treasure chest with gold bands, gold corners and a gold lock plate. |
| 38 | **Treasure chest, open with gold**<br>`assets/climb/props/chest-open.png` | Every castle | 512x512, transparent | front | The same wooden treasure chest with its lid swung open, full of glowing gold coins. |
| 39 | **Treasure chest, open and empty**<br>`assets/climb/props/chest-empty.png` | Every castle | 512x512, transparent | front | The same wooden treasure chest with its lid open and a dark, empty inside. |
| 40 | **Treasure chest, closed and frosted**<br>`assets/climb/props/chest-frosty.png` | Frozen Crypt | 512x512, transparent | front | The same closed wooden treasure chest with snow heaped on its lid and small icicles hanging along the lid's edge. |
| 41 | **Pressure plate, raised**<br>`assets/climb/props/plate-up.png` | Mossy Temple Ruins | 512x256, transparent | front | A round stone pressure plate set into the floor, carved with a simple sun, standing a little proud of the floor. Seen from above at an isometric angle, so the circle looks like a 2:1 oval. |
| 42 | **Pressure plate, pressed**<br>`assets/climb/props/plate-down.png` | Mossy Temple Ruins | 512x256, transparent | front | The same round stone pressure plate sunk flush into the floor, its carved sun glowing gold. 2:1 oval as seen from above. |
| 43 | **Vines over a secret room**<br>`assets/climb/props/vine-seal.png` | Mossy Temple Ruins | 640x512, transparent | front | A heap of thick thorny green vines piled over a floor tile, wrapped around a short standing stone carved with the same simple sun. The game pulls them back into the floor when the plate is pressed. |
| 44 | **Number gate, shut**<br>`assets/climb/props/gate-closed.png` | Clockwork Tower | 512x640, transparent | front | A clockwork gate: an iron frame with rivets, a brass dial with a pointer on top, and iron bars filling the doorway. Leave a plain blank brass plaque under the dial; the game writes the rule there (like "Even" or "5s"). |
| 45 | **Number gate, open**<br>`assets/climb/props/gate-open.png` | Clockwork Tower | 512x640, transparent | front | The same clockwork gate with its bars wound up out of the way into the top of the frame, the doorway open, the dial pointer turned. |
| 46 | **Ice block (around a frozen monster)**<br>`assets/climb/props/ice-block.png` | Frozen Crypt | 512x512, transparent | front | A translucent pale-blue block of ice with bright highlight edges, a few cracks and frost at the corners, see-through in the middle (about 40% opacity) so the monster inside shows. An empty block. |
| 47 | **The lamb's cage**<br>`assets/climb/props/cage.png` | Every castle (beside the boss) | 384x512, transparent | front | An empty golden cage: a gold top rim and bottom rim joined by five upright gold bars, the space between the bars fully transparent. The game draws the lamb inside it. |
| 48 | **Tally the owl's trading stall**<br>`assets/climb/props/shop-stall.png` | Every castle | 640x640, transparent | front | Tally the trader: a round brown owl (#9c6a3c) with a cream face (#e8c999), big friendly eyes, an orange beak and a little green cap, standing behind a wooden market counter. The counter has a stack of gold coins, a small purple potion and a sword laid across it. Above is a red-and-cream striped awning on two wooden posts, with a plain round gold coin hanging as a sign. |

## P3 — Castle Climb castle scenery (57)

Each of the 8 castles needs the same six pieces (far backdrop, floor texture, wall texture, pillar, lamp, boss banner), and four castles have a few extras. The floor and wall textures are flat, seamless squares: the game bends them into the diamond platform tops, the tall platform sides and the stairs. Effects like embers, snow, fireflies, steam, the rising tide and the turning bridges stay drawn in code.

### Castle: Training Tower

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 49 | **Training Tower far backdrop**<br>`assets/climb/castles/1-training-tower/backdrop.jpg` | Training Tower | 2560x1440 | n/a | The far background behind the platforms: a misty deep-blue drop (#2b3858 to #06090f) with faint far towers. Dark and low in contrast, with no floor in front, so the brighter platforms read clearly on top. The left and right edges must join seamlessly (it repeats sideways). |
| 50 | **Training Tower floor texture**<br>`assets/climb/castles/1-training-tower/floor.png` | Training Tower | 512x512 | n/a | A seamless square floor texture seen straight from above: blue-grey castle stone (#aab4c9 tops, #4a5470 sides). The game skews it into the diamond-shaped tops of platforms and stair treads. |
| 51 | **Training Tower wall texture**<br>`assets/climb/castles/1-training-tower/wall.png` | Training Tower | 512x512 | n/a | A seamless square wall texture seen straight on, for the tall sides of platforms and stairs: blue-grey castle stone (#aab4c9 tops, #4a5470 sides). The game darkens it toward the bottom. |
| 52 | **Training Tower pillar**<br>`assets/climb/castles/1-training-tower/pillar.png` | Training Tower | 256x640, transparent | front | The tall decoration that stands on the back corners of platforms: a grey stone pillar with a simple capital. |
| 53 | **Training Tower lamp**<br>`assets/climb/castles/1-training-tower/lamp.png` | Training Tower | 192x384, transparent | front | The light that stands beside platforms: an iron wall torch on a short stone post with a warm flame. The game adds a flickering glow around it. |
| 54 | **Training Tower boss banner**<br>`assets/climb/castles/1-training-tower/banner.png` | Training Tower | 160x320, transparent | front | The banner hanging on the walls around the boss platform: blue (#2f56a0) cloth with a gold top bar and gold trim, a simple crown shape stitched on it, notched bottom edge. |

### Castle: Sunset Spires

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 55 | **Sunset Spires far backdrop**<br>`assets/climb/castles/2-sunset-spires/backdrop.jpg` | Sunset Spires | 2560x1440 | n/a | The far background behind the platforms: a dusky rose-purple sky (#4d2848 to #0d0510) with distant spires against a sunset glow. Dark and low in contrast, with no floor in front, so the brighter platforms read clearly on top. The left and right edges must join seamlessly (it repeats sideways). |
| 56 | **Sunset Spires floor texture**<br>`assets/climb/castles/2-sunset-spires/floor.png` | Sunset Spires | 512x512 | n/a | A seamless square floor texture seen straight from above: rosy sandstone (#d3b19e tops, #6a4552 sides). The game skews it into the diamond-shaped tops of platforms and stair treads. |
| 57 | **Sunset Spires wall texture**<br>`assets/climb/castles/2-sunset-spires/wall.png` | Sunset Spires | 512x512 | n/a | A seamless square wall texture seen straight on, for the tall sides of platforms and stairs: rosy sandstone (#d3b19e tops, #6a4552 sides). The game darkens it toward the bottom. |
| 58 | **Sunset Spires pillar**<br>`assets/climb/castles/2-sunset-spires/pillar.png` | Sunset Spires | 256x640, transparent | front | The tall decoration that stands on the back corners of platforms: a rosy sandstone pillar. |
| 59 | **Sunset Spires lamp**<br>`assets/climb/castles/2-sunset-spires/lamp.png` | Sunset Spires | 192x384, transparent | front | The light that stands beside platforms: an iron wall torch on a short sandstone post with a warm flame. The game adds a flickering glow around it. |
| 60 | **Sunset Spires boss banner**<br>`assets/climb/castles/2-sunset-spires/banner.png` | Sunset Spires | 160x320, transparent | front | The banner hanging on the walls around the boss platform: crimson (#c23b55) cloth with a gold top bar and gold trim, a simple crown shape stitched on it, notched bottom edge. |

### Castle: Dragon Keep

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 61 | **Dragon Keep far backdrop**<br>`assets/climb/castles/3-dragon-keep/backdrop.jpg` | Dragon Keep | 2560x1440 | n/a | The far background behind the platforms: a deep violet dark (#22163a) over a red-orange lava glow far below, with drifting embers. Dark and low in contrast, with no floor in front, so the brighter platforms read clearly on top. The left and right edges must join seamlessly (it repeats sideways). |
| 62 | **Dragon Keep floor texture**<br>`assets/climb/castles/3-dragon-keep/floor.png` | Dragon Keep | 512x512 | n/a | A seamless square floor texture seen straight from above: dark violet-grey stone (#938cad tops, #36304f sides). The game skews it into the diamond-shaped tops of platforms and stair treads. |
| 63 | **Dragon Keep wall texture**<br>`assets/climb/castles/3-dragon-keep/wall.png` | Dragon Keep | 512x512 | n/a | A seamless square wall texture seen straight on, for the tall sides of platforms and stairs: dark violet-grey stone (#938cad tops, #36304f sides). The game darkens it toward the bottom. |
| 64 | **Dragon Keep pillar**<br>`assets/climb/castles/3-dragon-keep/pillar.png` | Dragon Keep | 256x640, transparent | front | The tall decoration that stands on the back corners of platforms: a dark scorched stone pillar. |
| 65 | **Dragon Keep lamp**<br>`assets/climb/castles/3-dragon-keep/lamp.png` | Dragon Keep | 192x384, transparent | front | The light that stands beside platforms: an iron brazier on a stone post with a hot orange flame. The game adds a flickering glow around it. |
| 66 | **Dragon Keep boss banner**<br>`assets/climb/castles/3-dragon-keep/banner.png` | Dragon Keep | 160x320, transparent | front | The banner hanging on the walls around the boss platform: purple (#7a3fd0) cloth with a gold top bar and gold trim, a simple crown shape stitched on it, notched bottom edge. |

### Castle: Crystal Mines

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 67 | **Crystal Mines far backdrop**<br>`assets/climb/castles/4-crystal-mines/backdrop.jpg` | Crystal Mines | 2560x1440 | n/a | The far background behind the platforms: a deep teal cave dark (#123040 to #04090f) with giant glowing cyan crystals rising from the depths. Dark and low in contrast, with no floor in front, so the brighter platforms read clearly on top. The left and right edges must join seamlessly (it repeats sideways). |
| 68 | **Crystal Mines floor texture**<br>`assets/climb/castles/4-crystal-mines/floor.png` | Crystal Mines | 512x512 | n/a | A seamless square floor texture seen straight from above: warm brown rock (#ab9c8f tops, #4c3f3a sides). The game skews it into the diamond-shaped tops of platforms and stair treads. |
| 69 | **Crystal Mines wall texture**<br>`assets/climb/castles/4-crystal-mines/wall.png` | Crystal Mines | 512x512 | n/a | A seamless square wall texture seen straight on, for the tall sides of platforms and stairs: warm brown rock (#ab9c8f tops, #4c3f3a sides). The game darkens it toward the bottom. |
| 70 | **Crystal Mines pillar**<br>`assets/climb/castles/4-crystal-mines/pillar.png` | Crystal Mines | 256x640, transparent | front | The tall decoration that stands on the back corners of platforms: a cluster of glowing cyan crystals growing from the rock. |
| 71 | **Crystal Mines lamp**<br>`assets/climb/castles/4-crystal-mines/lamp.png` | Crystal Mines | 192x384, transparent | front | The light that stands beside platforms: a mining lamp on a wooden post holding a glowing cyan crystal. The game adds a flickering glow around it. |
| 72 | **Crystal Mines boss banner**<br>`assets/climb/castles/4-crystal-mines/banner.png` | Crystal Mines | 160x320, transparent | front | The banner hanging on the walls around the boss platform: teal (#1f9d8f) cloth with a gold top bar and gold trim, a simple crown shape stitched on it, notched bottom edge. |

### Castle: Mossy Temple Ruins

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 73 | **Mossy Temple Ruins far backdrop**<br>`assets/climb/castles/5-mossy-temple/backdrop.jpg` | Mossy Temple Ruins | 2560x1440 | n/a | The far background behind the platforms: a deep jungle green (#1f3d2c to #050e09) with far ruined temple walls, hanging vines and thin waterfalls. Dark and low in contrast, with no floor in front, so the brighter platforms read clearly on top. The left and right edges must join seamlessly (it repeats sideways). |
| 74 | **Mossy Temple Ruins floor texture**<br>`assets/climb/castles/5-mossy-temple/floor.png` | Mossy Temple Ruins | 512x512 | n/a | A seamless square floor texture seen straight from above: green-gold temple stone under moss (#b8b48c tops, #4c5436 sides). The game skews it into the diamond-shaped tops of platforms and stair treads. |
| 75 | **Mossy Temple Ruins wall texture**<br>`assets/climb/castles/5-mossy-temple/wall.png` | Mossy Temple Ruins | 512x512 | n/a | A seamless square wall texture seen straight on, for the tall sides of platforms and stairs: green-gold temple stone under moss (#b8b48c tops, #4c5436 sides). The game darkens it toward the bottom. |
| 76 | **Mossy Temple Ruins pillar**<br>`assets/climb/castles/5-mossy-temple/pillar.png` | Mossy Temple Ruins | 256x640, transparent | front | The tall decoration that stands on the back corners of platforms: a carved temple pillar with a vine winding down it and moss on its cap. |
| 77 | **Mossy Temple Ruins lamp**<br>`assets/climb/castles/5-mossy-temple/lamp.png` | Mossy Temple Ruins | 192x384, transparent | front | The light that stands beside platforms: a stone brazier on a carved post with a warm flame. The game adds a flickering glow around it. |
| 78 | **Mossy Temple Ruins boss banner**<br>`assets/climb/castles/5-mossy-temple/banner.png` | Mossy Temple Ruins | 160x320, transparent | front | The banner hanging on the walls around the boss platform: leaf green (#3d8f3a) cloth with a gold top bar and gold trim, a simple crown shape stitched on it, notched bottom edge. |
| 79 | **Mossy Temple Ruins hanging moss and vines strip**<br>`assets/climb/castles/5-mossy-temple/vines.png` | Mossy Temple Ruins | 1024x256, transparent | front | A strip of moss along a straight top edge with green vines and leaves hanging down to different lengths. The left and right ends join seamlessly; the game drapes it over platform edges. |

### Castle: Frozen Crypt

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 80 | **Frozen Crypt far backdrop**<br>`assets/climb/castles/6-frozen-crypt/backdrop.jpg` | Frozen Crypt | 2560x1440 | n/a | The far background behind the platforms: an icy deep blue (#1c3a5a to #040a16) with rows of burial niches carved into far walls and falling snow. Dark and low in contrast, with no floor in front, so the brighter platforms read clearly on top. The left and right edges must join seamlessly (it repeats sideways). |
| 81 | **Frozen Crypt floor texture**<br>`assets/climb/castles/6-frozen-crypt/floor.png` | Frozen Crypt | 512x512 | n/a | A seamless square floor texture seen straight from above: pale frosted stone dusted with snow (#cbd9e8 tops, #495d7a sides). The game skews it into the diamond-shaped tops of platforms and stair treads. |
| 82 | **Frozen Crypt wall texture**<br>`assets/climb/castles/6-frozen-crypt/wall.png` | Frozen Crypt | 512x512 | n/a | A seamless square wall texture seen straight on, for the tall sides of platforms and stairs: pale frosted stone dusted with snow (#cbd9e8 tops, #495d7a sides). The game darkens it toward the bottom. |
| 83 | **Frozen Crypt pillar**<br>`assets/climb/castles/6-frozen-crypt/pillar.png` | Frozen Crypt | 256x640, transparent | front | The tall decoration that stands on the back corners of platforms: a frosted stone pillar with a cap of snow and icicles under its rim. |
| 84 | **Frozen Crypt lamp**<br>`assets/climb/castles/6-frozen-crypt/lamp.png` | Frozen Crypt | 192x384, transparent | front | The light that stands beside platforms: an iron wall torch on a frosted post with a pale blue-white flame. The game adds a flickering glow around it. |
| 85 | **Frozen Crypt boss banner**<br>`assets/climb/castles/6-frozen-crypt/banner.png` | Frozen Crypt | 160x320, transparent | front | The banner hanging on the walls around the boss platform: ice blue (#3b78c4) cloth with a gold top bar and gold trim, a simple crown shape stitched on it, notched bottom edge. |
| 86 | **Frozen Crypt coffin in a niche**<br>`assets/climb/castles/6-frozen-crypt/coffin.png` | Frozen Crypt | 384x256, transparent | front | A stone coffin lying on a small ledge, its end toward us, frosted along the top with a little snow. |
| 87 | **Frozen Crypt icicle strip**<br>`assets/climb/castles/6-frozen-crypt/icicles.png` | Frozen Crypt | 1024x128, transparent | front | A strip of hanging icicles of different lengths along a straight top edge, pale blue and white. The left and right ends join seamlessly; the game hangs it under platform edges. |
| 88 | **Frozen Crypt icy chute floor texture**<br>`assets/climb/castles/6-frozen-crypt/ice-floor.png` | Frozen Crypt | 512x512 | front | A seamless square texture of slick glassy blue ice seen straight from above, with streaks of shine, for the slippery chute platforms Leo slides along. |

### Castle: Sunken Library

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 89 | **Sunken Library far backdrop**<br>`assets/climb/castles/7-sunken-library/backdrop.jpg` | Sunken Library | 2560x1440 | n/a | The far background behind the platforms: deep teal water far below (#123b47 to #020b11), far bookcases fading into the dark, hanging chains and a few floating books. Dark and low in contrast, with no floor in front, so the brighter platforms read clearly on top. The left and right edges must join seamlessly (it repeats sideways). |
| 90 | **Sunken Library floor texture**<br>`assets/climb/castles/7-sunken-library/floor.png` | Sunken Library | 512x512 | n/a | A seamless square floor texture seen straight from above: wooden plank floors (#b48c5f) on tall bookcase sides packed with old books (#4b3121 wood). The game skews it into the diamond-shaped tops of platforms and stair treads. |
| 91 | **Sunken Library wall texture**<br>`assets/climb/castles/7-sunken-library/wall.png` | Sunken Library | 512x512 | n/a | A seamless square wall texture seen straight on, for the tall sides of platforms and stairs: wooden plank floors (#b48c5f) on tall bookcase sides packed with old books (#4b3121 wood). The game darkens it toward the bottom. |
| 92 | **Sunken Library pillar**<br>`assets/climb/castles/7-sunken-library/pillar.png` | Sunken Library | 256x640, transparent | front | The tall decoration that stands on the back corners of platforms: a tall stack of big old leather books. |
| 93 | **Sunken Library lamp**<br>`assets/climb/castles/7-sunken-library/lamp.png` | Sunken Library | 192x384, transparent | front | The light that stands beside platforms: a brass lantern on a wooden post with a warm candle glow behind its glass. The game adds a flickering glow around it. |
| 94 | **Sunken Library boss banner**<br>`assets/climb/castles/7-sunken-library/banner.png` | Sunken Library | 160x320, transparent | front | The banner hanging on the walls around the boss platform: plum (#7d2e4f) cloth with a gold top bar and gold trim, a simple crown shape stitched on it, notched bottom edge. |
| 95 | **Sunken Library floating book, closed**<br>`assets/climb/castles/7-sunken-library/book-closed.png` | Sunken Library | 256x256, transparent | front | A closed old leather-bound book floating, tilted, with gold corners. |
| 96 | **Sunken Library floating book, open**<br>`assets/climb/castles/7-sunken-library/book-open.png` | Sunken Library | 256x256, transparent | front | An old book floating open with its pages fluttering like wings (wavy lines, no real writing). |
| 97 | **Sunken Library small stack of books**<br>`assets/climb/castles/7-sunken-library/book-stack.png` | Sunken Library | 256x256, transparent | front | A small leaning stack of three old books in red, blue and green leather. |

### Castle: Clockwork Tower

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 98 | **Clockwork Tower far backdrop**<br>`assets/climb/castles/8-clockwork-tower/backdrop.jpg` | Clockwork Tower | 2560x1440 | n/a | The far background behind the platforms: a smoky dark (#2f2a28 to #070605) with copper pipes running up into the gloom, giant still gears, a great clock face and a furnace glow. Dark and low in contrast, with no floor in front, so the brighter platforms read clearly on top. The left and right edges must join seamlessly (it repeats sideways). |
| 99 | **Clockwork Tower floor texture**<br>`assets/climb/castles/8-clockwork-tower/floor.png` | Clockwork Tower | 512x512 | n/a | A seamless square floor texture seen straight from above: brass floor plates (#c9a35a) on riveted dark iron sides (#45403f). The game skews it into the diamond-shaped tops of platforms and stair treads. |
| 100 | **Clockwork Tower wall texture**<br>`assets/climb/castles/8-clockwork-tower/wall.png` | Clockwork Tower | 512x512 | n/a | A seamless square wall texture seen straight on, for the tall sides of platforms and stairs: brass floor plates (#c9a35a) on riveted dark iron sides (#45403f). The game darkens it toward the bottom. |
| 101 | **Clockwork Tower pillar**<br>`assets/climb/castles/8-clockwork-tower/pillar.png` | Clockwork Tower | 256x640, transparent | front | The tall decoration that stands on the back corners of platforms: a copper pipe standing upright with a round valve wheel. |
| 102 | **Clockwork Tower lamp**<br>`assets/climb/castles/8-clockwork-tower/lamp.png` | Clockwork Tower | 192x384, transparent | front | The light that stands beside platforms: a brass gas lamp on an iron post with a warm flame. The game adds a flickering glow around it. |
| 103 | **Clockwork Tower boss banner**<br>`assets/climb/castles/8-clockwork-tower/banner.png` | Clockwork Tower | 160x320, transparent | front | The banner hanging on the walls around the boss platform: dark red (#8f2f2a) cloth with a gold top bar and gold trim, a simple crown shape stitched on it, notched bottom edge. |
| 104 | **Clockwork Tower big turning gear**<br>`assets/climb/castles/8-clockwork-tower/gear-big.png` | Clockwork Tower | 1024x1024, transparent | front | A big flat brass gear seen straight on, 16 teeth, six spokes and a dark hub. Perfectly round and centred so the game can spin it. |
| 105 | **Clockwork Tower small turning gear**<br>`assets/climb/castles/8-clockwork-tower/gear-small.png` | Clockwork Tower | 512x512, transparent | front | A small flat darker bronze gear seen straight on, 9 teeth and a solid face with a round hole in the middle. Perfectly round and centred so the game can spin it. |

## P4 — Number Slasher (14)

The medallions carry the numbers Leo slices. The game writes each number on the blank face and cuts the picture in half when it is hit. Each level has three scrolling layers.

### Number medallions

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 106 | **Medallion, gold rim**<br>`assets/slasher/medallion-gold.png` | All levels | 384x384, transparent | front | A royal number medallion seen straight on: a thick gold (#ffd044, highlight #fff1a8) jewelled rim with 8 small studs, a little crown nub on top, and a blank deep navy face (#1b2a52). The face stays empty because the game writes the number on it, and slices the medallion in half when it is hit. |
| 107 | **Medallion, sapphire rim**<br>`assets/slasher/medallion-sapphire.png` | All levels | 384x384, transparent | front | A royal number medallion seen straight on: a thick sapphire blue (#5b8cff, highlight #c3d6ff) jewelled rim with 8 small studs, a little crown nub on top, and a blank deep navy face (#1b2a52). The face stays empty because the game writes the number on it, and slices the medallion in half when it is hit. |
| 108 | **Medallion, ruby rim**<br>`assets/slasher/medallion-ruby.png` | All levels | 384x384, transparent | front | A royal number medallion seen straight on: a thick ruby red (#ff5d73, highlight #ffc6cc) jewelled rim with 8 small studs, a little crown nub on top, and a blank deep navy face (#1b2a52). The face stays empty because the game writes the number on it, and slices the medallion in half when it is hit. |
| 109 | **Medallion, emerald rim**<br>`assets/slasher/medallion-emerald.png` | All levels | 384x384, transparent | front | A royal number medallion seen straight on: a thick emerald green (#3fcf91, highlight #c8f8e0) jewelled rim with 8 small studs, a little crown nub on top, and a blank deep navy face (#1b2a52). The face stays empty because the game writes the number on it, and slices the medallion in half when it is hit. |
| 110 | **Medallion, amethyst rim**<br>`assets/slasher/medallion-amethyst.png` | All levels | 384x384, transparent | front | A royal number medallion seen straight on: a thick amethyst purple (#a77bff, highlight #e8d6ff) jewelled rim with 8 small studs, a little crown nub on top, and a blank deep navy face (#1b2a52). The face stays empty because the game writes the number on it, and slices the medallion in half when it is hit. |

### Level: Training Yard

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 111 | **Training Yard sky**<br>`assets/slasher/1-training-yard/sky.jpg` | Training Yard | 1920x1080 | n/a | The back layer: a deep blue evening sky (#16204a to #2f7bb8) with a soft light glow. Sky only, no buildings. |
| 112 | **Training Yard castle skyline**<br>`assets/slasher/1-training-yard/skyline.png` | Training Yard | 2560x720, transparent | n/a | The middle layer: dark silhouettes of castle towers and rooftops along the bottom with small lit windows, transparent above. The left and right edges join seamlessly (it scrolls sideways). |
| 113 | **Training Yard near rampart**<br>`assets/slasher/1-training-yard/rampart.png` | Training Yard | 2560x400, transparent | n/a | The front layer: the top of a dark castle wall with merlons along the bottom of the screen, with blue (#2f56a0) banners hanging from it. Transparent above. Left and right edges join seamlessly. |

### Level: Castle Walls

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 114 | **Castle Walls sky**<br>`assets/slasher/2-castle-walls/sky.jpg` | Castle Walls | 1920x1080 | n/a | The back layer: a sunset sky from deep purple to rose to orange (#241a4a, #a9466a, #f08d4f). Sky only, no buildings. |
| 115 | **Castle Walls castle skyline**<br>`assets/slasher/2-castle-walls/skyline.png` | Castle Walls | 2560x720, transparent | n/a | The middle layer: dark silhouettes of castle towers and rooftops along the bottom with small lit windows, transparent above. The left and right edges join seamlessly (it scrolls sideways). |
| 116 | **Castle Walls near rampart**<br>`assets/slasher/2-castle-walls/rampart.png` | Castle Walls | 2560x400, transparent | n/a | The front layer: the top of a dark castle wall with merlons along the bottom of the screen, with crimson (#c23b55) banners hanging from it. Transparent above. Left and right edges join seamlessly. |

### Level: Throne Room

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 117 | **Throne Room sky**<br>`assets/slasher/3-throne-room/sky.jpg` | Throne Room | 1920x1080 | n/a | The back layer: a night sky in deep violets (#0f0b2a to #61309c) full of stars. Sky only, no buildings. |
| 118 | **Throne Room castle skyline**<br>`assets/slasher/3-throne-room/skyline.png` | Throne Room | 2560x720, transparent | n/a | The middle layer: dark silhouettes of castle towers and rooftops along the bottom with small lit windows, transparent above. The left and right edges join seamlessly (it scrolls sideways). |
| 119 | **Throne Room near rampart**<br>`assets/slasher/3-throne-room/rampart.png` | Throne Room | 2560x400, transparent | n/a | The front layer: the top of a dark castle wall with merlons along the bottom of the screen, with purple (#7a3fd0) banners hanging from it. Transparent above. Left and right edges join seamlessly. |

## P5 — Keys of the Kingdom stand-ins (11)

Every Chapter 1 scene already has a story clip, so these stills only show while a clip loads or if one is missing. They work as soon as they are dropped into `dist/assets/keys/` with the **exact** file name below.

### Chapter 1 backgrounds

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 120 | **Farm in a storm**<br>`assets/keys/ch1-farm-storm.jpg` | Chapter 1 | 1493x640 | n/a | The same farm as ch1-farm-dawn.jpg, with the thatched cottage, red barn, fences, dirt road, oak tree and the castle on its rocky hill all in the same places, but under a dark stormy sky with heavy clouds, rain and wind-bent grass. The castle windows are dark. Exact filename required: the game already looks for it. |
| 121 | **Ravine in a storm**<br>`assets/keys/ch1-ravine-storm.jpg` | Chapter 1 | 1138x640 | n/a | A rocky ravine near the farm in a storm: a muddy ledge on the left, a narrow crumbling rock outcrop reaching out over a misty drop, a twisted little tree at its tip, far cliffs and a dark rainy sky. The ground characters walk on is about 89% of the way down the picture. Exact filename required: the game already looks for it. |
| 122 | **Farm at sunset**<br>`assets/keys/ch1-farm-sunset.jpg` | Chapter 1 | 1138x640 | n/a | The farm at sunset after the storm: the farmhouse porch on the left, a warm orange, pink and violet sky, long shadows, and the castle glowing on its hill in front of a far mountain on the right. The ground characters walk on is about 89% of the way down the picture. Exact filename required: the game already looks for it. |

### Chapter 1 characters and props

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 123 | **Leo cub running**<br>`assets/keys/leo-cub-run.png` | Chapter 1 | 420x606, transparent | right | Leo as a lion cub (same character as leo-cub-idle.png: cream tunic with a rope belt, brown patched trousers, blue neckerchief, bare paws, tufted tail), running to the right, leaning forward, arms pumping, determined face. Exact filename required: the game already looks for it. |
| 124 | **Leo cub waving a flag**<br>`assets/keys/leo-cub-wave.png` | Chapter 1 | 400x606, transparent | right | Leo cub standing facing right, one arm raised high waving a small blue pennant flag, delighted open-mouthed smile. Exact filename required: the game already looks for it. |
| 125 | **Leo cub lying and reaching**<br>`assets/keys/leo-cub-reach.png` | Chapter 1 | 606x270, transparent | right | Leo cub lying flat on his tummy on a cliff edge, both arms stretched forward to the right, reaching down, brave face. A wide, low picture. Exact filename required: the game already looks for it. |
| 126 | **Leo cub carrying the lamb**<br>`assets/keys/leo-cub-carry.png` | Chapter 1 | 420x606, transparent | right | Leo cub walking to the right carrying the little white lamb (same as lamb-stand.png) safely in both arms. Exact filename required: the game already looks for it. |
| 127 | **Leo cub in awe with a scroll**<br>`assets/keys/leo-cub-awe.png` | Chapter 1 | 400x606, transparent | right | Leo cub facing right, holding an open royal scroll, looking up in amazement with wide sparkling eyes. Exact filename required: the game already looks for it. |
| 128 | **Barnabas kneeling**<br>`assets/keys/barnabas-kneel.png` | Chapter 1 | 377x516, transparent | left | Barnabas (same as barnabas-stand.png: big brown bear knight in armour with a blue surcoat and cape, scar, shield) kneeling on one knee facing left, holding out a rolled royal scroll with a gentle smile. Exact filename required: the game already looks for it. |
| 129 | **Knights marching**<br>`assets/keys/knights-marching.png` | Chapter 1 | 1000x640, transparent | right | A small group of animal knights marching to the right in a line: a bear, a stag, a lion, a badger and an eagle, all in silver armour with matching blue surcoats, one carrying a blue banner. Friendly and proud. Exact filename required: the game already looks for it. |
| 130 | **Royal scroll**<br>`assets/keys/prop-scroll.png` | Chapter 1 | 256x210, transparent | right | A rolled royal scroll tied with a red ribbon and a gold wax seal. No writing visible. Exact filename required: the game already looks for it. |

## Optional — Optional extras (10)

### Optional extras

| # | Image | Where it appears | Size (px) | Facing | Description |
|---|---|---|---|---|---|
| 131 | **Tally the owl portrait**<br>`assets/climb/tally-portrait.png` | Shop window | 512x512, transparent | front | A friendly head-and-shoulders portrait of Tally the trader: a round brown owl with a cream face, big eyes, orange beak and a little green cap, waving a wing hello. |
| 132 | **New Castle Climb library card**<br>`assets/climb/cover.webp` | Arcade menu | 2240x1068 | n/a | The Castle Climb menu card: adult Leo the lion knight (as in the reference) on a glowing ring at the bottom left of isometric stone platforms joined by stairs, with a goblin, a potion, a treasure chest and the crowned Ogre King beside a golden cage at the top right. Leave the top and right corners clear for number badges the game draws. |
| 133 | **Training Tower picker thumbnail**<br>`assets/climb/castles/1-training-tower/thumb.jpg` | Castle picker | 512x320 | n/a | A small postcard of Training Tower: its platforms and stairs over a misty deep-blue drop (#2b3858 to #06090f) with faint far towers, with one of its monsters. For the castle picker buttons. |
| 134 | **Sunset Spires picker thumbnail**<br>`assets/climb/castles/2-sunset-spires/thumb.jpg` | Castle picker | 512x320 | n/a | A small postcard of Sunset Spires: its platforms and stairs over a dusky rose-purple sky (#4d2848 to #0d0510) with distant spires against a sunset glow, with one of its monsters. For the castle picker buttons. |
| 135 | **Dragon Keep picker thumbnail**<br>`assets/climb/castles/3-dragon-keep/thumb.jpg` | Castle picker | 512x320 | n/a | A small postcard of Dragon Keep: its platforms and stairs over a deep violet dark (#22163a) over a red-orange lava glow far below, with drifting embers, with one of its monsters. For the castle picker buttons. |
| 136 | **Crystal Mines picker thumbnail**<br>`assets/climb/castles/4-crystal-mines/thumb.jpg` | Castle picker | 512x320 | n/a | A small postcard of Crystal Mines: its platforms and stairs over a deep teal cave dark (#123040 to #04090f) with giant glowing cyan crystals rising from the depths, with one of its monsters. For the castle picker buttons. |
| 137 | **Mossy Temple Ruins picker thumbnail**<br>`assets/climb/castles/5-mossy-temple/thumb.jpg` | Castle picker | 512x320 | n/a | A small postcard of Mossy Temple Ruins: its platforms and stairs over a deep jungle green (#1f3d2c to #050e09) with far ruined temple walls, hanging vines and thin waterfalls, with one of its monsters. For the castle picker buttons. |
| 138 | **Frozen Crypt picker thumbnail**<br>`assets/climb/castles/6-frozen-crypt/thumb.jpg` | Castle picker | 512x320 | n/a | A small postcard of Frozen Crypt: its platforms and stairs over an icy deep blue (#1c3a5a to #040a16) with rows of burial niches carved into far walls and falling snow, with one of its monsters. For the castle picker buttons. |
| 139 | **Sunken Library picker thumbnail**<br>`assets/climb/castles/7-sunken-library/thumb.jpg` | Castle picker | 512x320 | n/a | A small postcard of Sunken Library: its platforms and stairs over deep teal water far below (#123b47 to #020b11), far bookcases fading into the dark, hanging chains and a few floating books, with one of its monsters. For the castle picker buttons. |
| 140 | **Clockwork Tower picker thumbnail**<br>`assets/climb/castles/8-clockwork-tower/thumb.jpg` | Castle picker | 512x320 | n/a | A small postcard of Clockwork Tower: its platforms and stairs over a smoky dark (#2f2a28 to #070605) with copper pipes running up into the gloom, giant still gears, a great clock face and a furnace glow, with one of its monsters. For the castle picker buttons. |

## Not in this list

- **HUD and menu icons** (sword, crown, tower, coin, shield, shop, crystal, torch, wave, gear, sound, arrows and the subject icons). They are small SVG line icons that already look right; a painted set is only worth doing later.
- **Effects** drawn in code: number badges, the glowing ring under Leo, his wisp, sword slashes, sparkles, curse wisps, splats, the tide water, the turning bridges, steam, embers, snow and fireflies.
- **Crown Count** is someone else's game. It uses its own pixel-art look (scrolling hills, castles, number gems, the gate and a small Leo). Ask its owner before ordering art for it.

## After the art comes back

Pictures for Keys of the Kingdom work as soon as they are in place. Castle Climb and Number Slasher still draw their art in code, so their pictures need a small code change to load them. Each game would keep its drawn version as a fallback, so the art can arrive a few pieces at a time.

# Keys of the Kingdom: game design

A story typing game for Royals Arcade. Players type to move an animated, anime-style story forward. The story follows Leo from a farm cub to a knight of Kingdom Heights, and the chapters double as a typing course that starts on the home row and ends with full sentences.

- **Players:** grades 2–5.
- **Device:** a computer or tablet with a physical keyboard. Phones can open it, but they aren't the target.
- **Place in the arcade:** a new **Typing** subject tab.
- **Art:** illustrations made with an AI image tool from the prompts in [art-prompts.md](art-prompts.md), brought to life with animation in code.

## How it plays

The screen has three parts:

1. **The scene** (top, about 60% of the height): an animated illustration.
2. **The story panel:** the narration, with the line to type below it. Typed letters turn gold and the next letter is underlined.
3. **The keyboard guide** (bottom): an on-screen keyboard. The next key glows, and each key is tinted by the finger that should press it.

**Typing drives the story.** Every correct letter moves the scene forward: Leo takes a step, a plank drops onto the bridge, the sun climbs. When the player stops, the scene waits for them.

**Mistakes are gentle.** A wrong key flashes red on the keyboard guide and Leo stumbles a little. The cursor stays put until the right key is pressed, so Backspace is never needed. There are no lives and no game over.

There are three kinds of typing:

| Kind | What the player types | Used for |
| --- | --- | --- |
| **Key steps** | Single keys, one at a time (`f`, `j`, `d`, `k`) | Learning new keys. Each key is one careful step for Leo. |
| **Action words** | Short words that make Leo act (`dash`, `flag`) | Exciting moments. Faster typing adds speed lines and bigger effects, but slow typing still works. |
| **Story lines** | The narration sentence itself | Later chapters. The scene plays out as the sentence is typed. |

Early chapters use key steps and action words built only from the keys learned so far. Story lines start once enough letters are unlocked.

### Difficulty

Chosen on the title screen and changeable anytime.

| Setting | For | Differences |
| --- | --- | --- |
| **Page** | Grades 2–3 | Shorter story lines, read-aloud on by default, finger guide always on |
| **Knight** | Grades 4–5 | Full story lines, read-aloud off by default, finger guide can be hidden |

### Read-aloud

Narration can be read aloud with the browser's built-in voice, so younger readers can follow the story. A button replays the current line.

### Scoring

- Each chapter shows **accuracy**, **words per minute** and up to **3 stars**. Stars come from accuracy, because accuracy comes first when learning to type:
  - 1 star for finishing the chapter.
  - 2 stars for 85% accuracy or better.
  - 3 stars for 95% accuracy or better.
- The best stars and best words per minute are saved for each chapter on the device.
- Finishing a chapter sends a 0–5 score to the arcade for XP:
  - 5 points for 97% accuracy or better.
  - 4 points for 92% or better.
  - 3 points for 85% or better.
  - 2 points for 75% or better.
  - 1 point below that.
- Chapters unlock in order. Finished chapters can be replayed.

## Typing course by chapter

| Chapter | New keys | Typing in the chapter |
| --- | --- | --- |
| 1. The Farm Below the Heights | Home row: `a s d f j k l ;` then `g h` | Key steps and action words |
| 2. The Road Up the Mountain | Top row: `e r u i`, then `t y o w p q` | Action words and short phrases |
| 3. Page of the Great Hall | Bottom row: `c v b n m x z` `,` `.` | First full story lines, all lowercase |
| 4. The Squire's Trials | Shift for capital letters, and `'` | Names and proper sentences |
| 5. The Night at the Gate | `?` `!` `"` | Shouts, questions and dialogue |
| 6. The Knighting | Everything | The Knight's Oath, a short passage |

Each chapter opens with a short warm-up for its new keys, told in the story. For example, Sir Barnabas teaches that "a knight's paws rest on the home keys."

## Characters

All the characters are animals, as in the arcade's existing art.

| Character | Who they are |
| --- | --- |
| **Leo** | A golden lion. He is a farm cub at the start, a squire in Chapters 4–5 and a knight by the end. He has bright blue eyes and is brave, kind and eager. |
| **Mom and Dad** | Leo's parents, lion farmers at Meadowbrook Farm. |
| **Sir Barnabas** | A big, grandfatherly brown bear knight who becomes Leo's mentor. His name means "son of encouragement." |
| **Willa** | A barn owl page who loves books and Latin. She becomes Leo's friend in Chapter 3. |
| **Toby** | A stocky badger page who is strong, loyal and funny. He becomes Leo's friend in Chapter 3. |
| **Sterling** | A proud red fox squire and Leo's rival. He changes his ways in Chapter 5. |
| **King Aldric** | A wise old eagle, king of Kingdom Heights. |
| **The Bramble Boars** | Raiders in thorny armor who attack the gate in Chapter 5. They're kid-friendly villains who get driven off, not hurt. |

## Story

Each chapter is built around one virtue. The virtues come from the character traits Kingdom Heights names (integrity, humility, resilience, compassion), plus courage.

### Chapter 1: The Farm Below the Heights (compassion)

1. **Dawn at Meadowbrook Farm.** Leo stretches his paws on the home row (a key-steps warm-up). He brings his friends Clover, Sunny, Plum and little Dot their breakfast: type `alfalfa`.
2. **Knights on the road.** A column of knights marches past with blue-and-gold banners. Leo waves his little flag: type `flag`. Sir Barnabas waves back. Leo whispers, "Someday I'll be a knight."
3. **The storm.** Clouds roll in, lightning flashes and his friends run for cover the wrong way. Leo races after each one: type `dash` for each friend, then `all` once they're together.
4. **The ravine.** Dot is stuck on a crumbling ledge. Leo inches out, one key step at a time (`f j d k s l a ;`), and carries Dot to safety: type `glad`.
5. **The scroll.** Sir Barnabas saw the rescue from the road. He kneels and offers Leo a scroll that invites him to Kingdom Heights as a page. Leo must ask his parents: type `ask`.
6. **Sunset.** His parents say yes. Leo looks up at the castle glowing on the mountain. "Tomorrow, the climb begins."

### Chapter 2: The Road Up the Mountain (resilience)

1. **Goodbyes.** Leo says goodbye at the farm gate with his satchel and the scroll.
2. **The mountain path.** Short phrases made of the unlocked letters move him uphill (`up the path`, `keep steady`).
3. **The rope bridge.** Leo crosses a swaying bridge over a gorge. Each word typed is one plank crossed.
4. **The rockslide.** Leo has to dodge falling rocks (action words).
5. **Wind at the summit.** The wind pushes him back, and he keeps going.
6. **The castle gate at dusk.** The gatekeeper reads the scroll and lets him in.

### Chapter 3: Page of the Great Hall (humility)

1. **A broom, not a sword.** Leo expected training and is handed a broom instead. He sweeps the Great Hall without complaining.
2. **New friends.** He meets Willa, who teaches him letters and a little Latin (a link to the arcade's Latin tab), and Toby, who is hauling firewood.
3. **Serving at the King's table.** Leo serves at King Aldric's table and helps a fellow page who drops a tray. He quietly takes the blame for the mess.
4. **The full alphabet.** This is the first chapter with full story lines. Every lowercase letter is now unlocked.

### Chapter 4: The Squire's Trials (integrity)

1. **Years pass.** A montage shows Leo growing up and becoming a squire under Sir Barnabas.
2. **Training.** Sword drills, shield work and climbing.
3. **The rival.** Leo meets Sterling, who is proud and quick.
4. **The tournament.** In the squires' tournament, a judge wrongly gives Leo the winning point. Leo tells the truth and loses the match. Sterling notices.
5. **Capital letters.** Names (Leo, Sir Barnabas, Sterling) bring in the Shift key.

### Chapter 5: The Night at the Gate (courage)

1. **The raid.** Most knights are away, and the Bramble Boars attack the castle gate at night.
2. **Holding the gate.** Leo rallies the squires: "Hold the gate!" "Who goes there?" This dialogue teaches `!`, `?` and quotation marks.
3. **Sterling's choice.** Sterling hesitates, then stands with Leo.
4. **Help arrives.** They hold the gate until Sir Barnabas and the knights return at dawn. The boars flee.

This chapter nods to Crown Count's gate.

### Chapter 6: The Knighting (all keys)

1. **The throne room.** King Aldric sits on his throne, Sir Barnabas presents Leo, and Willa, Toby, Sterling and Leo's parents watch.
2. **The Knight's Oath.** Leo kneels, and the player types the oath (draft below).
3. **Sir Leo.** The King names him **Sir Leo of Kingdom Heights** and gives him the blue-and-gold KH shield. The final shot matches Leo's arcade art.
4. **Credits.**

Draft Knight's Oath:

> I am chosen, so I will serve with a glad heart.
> I am royal, so I will protect the weak and speak the truth.
> I am holy, so I will honor God in all I do.
> With courage, humility and kindness, I will keep this oath.

## Animation approach

The art is made as separate pictures: backgrounds with no characters, and characters and props on their own. Code layers them and moves them like a motion comic.

**Camera and layers**
- Pans across wide backgrounds.
- Slow zooms.
- Close-ups for big moments.
- Characters move at a different speed from the background, for depth.

**Character motion**
- Idle breathing (small bob and squash).
- Hops, runs and stumbles.
- Pose changes, made by swapping between pose pictures.

**Effects drawn in code, with no art needed**
- Weather: rain, lightning flashes, wind streaks.
- Light: sun rays, sparkles and glows.
- Action: dust puffs, anime speed lines, impact flashes, screen shake.
- Atmosphere: falling leaves and petals, plus day-to-night color shifts.

**Text effects**
- Action words pop up big on screen (for example "DASH!").
- Story text glows as it's typed.

The game runs before the art exists. Any missing picture is drawn as a labeled placeholder, so the story can be built and tested while the art is being made.

### Story clips (Chapter 1)

Every beat of Chapter 1 has a short animated clip in place of its drawn scene. Typing plays the clip forward, so each correct key moves the story on.

**In the game**
- The beat names its clip with `clip:'ch1-b01'`. The file is `dist/assets/keys/clips/ch1-b01.mp4`.
- The clip's position follows typing progress. It never runs more than 1.25 times faster than real time, so a fast typist sees smooth motion, not a jump.
- When the line is finished, the clip plays to its end before the next beat starts. A pause beat (press the space bar) plays its clip on its own while the narration is read.
- The clip fills the stage. Rain, lightning flashes, word pops, sounds and the keyboard guide still draw on top. Effects tied to a spot in the world (sparkles, hearts, dust) don't, because the game can't tell where a character is in the video.
- A clip carries its own light. Only light that follows typing (`light:[from, to]`, the sunrise in beat 1) is laid over it.
- **Out of date since 26 December 2026.** `ch1-intro-4` and `ch1-b01` to `ch1-b18` show lambs on four legs, so the game draws those scenes live until they are filmed again with Dot and friends. [The lore guide](../lore/LORE.md#films-to-make-again) has the list. The notes below about lambs describe how those old films were made.
- **Opening film.** A chapter can list `film:[...]` clips that play in real time, one after another, right after the chapter title (the title shows over the film's first picture). The prompt line says "Press space to skip"; space or Enter skips to the first beat, and Esc pauses the film like a beat. A film clip still loading holds on its first frame, and one that fails to load ends the film. Chapter 1's film is 18 seconds: Leo's paws land on the rug by his bed, his paw grabs his neckerchief off a hanger in the wardrobe (a close-up), runs downstairs past Mom and Dad in the kitchen, and steps out the front door to his lambs. Its last shot has the night light beat 1 starts in, so the film runs straight into the sunrise.
- A character's speech bubble moves to the screen edge on that character's side, and bubbles on one side stack. If the clip puts a character on the other side, the beat says so with `speakers:{leo:'right'}`.
- If a clip is missing or hasn't loaded yet, the beat shows its drawn scene, so the game always works without clips.
- Clips are downloaded whole and played from memory, four beats ahead, and freed once played. (Some servers, including Python's simple test server, can't jump into the middle of a file, which would pin a streamed clip to its first frame.) Each clip is about 3.5 MB.

**Making the clips.** The scripts are in `docs/keys-of-the-kingdom/clips/`:
1. `cutout.py` cuts the game's character pictures from the design sheets; `cutout_frames.py` cuts extra side and front views used only for start pictures.
2. `compose_frames.py` builds each start picture on a Mac at 832 × 480. It places the cut-outs on the farm painting at game-world positions, then gives the picture the light of its moment: storm, sunset, dusk or night. It can also place characters on a finished picture, which is how the ravine was made.
3. `chapter1.sh` runs on Panzer (in WSL) and lists every beat's start picture and motion prompt. A start of `after:ch1-b06` begins from the last frame of clip 6, so a scene that continues across beats has no jump. `pilot.sh` made beats 1 to 3.
4. `clip.py` sends one start picture and prompt to SimpliGen's local "Wan 2.2 I2V Local" preset (`backend: local`, no cloud credits) and saves the result in SimpliGen's "Keys of the Kingdom" project. It re-encodes the clip with every frame as a keyframe, so the game can jump to any frame instantly, and saves the clip's last frame.
5. `sheet.sh NAME` makes a contact sheet of six frames for checking a clip. `still.py` makes a still picture with SimpliGen's local SDXL preset.
6. `opening.sh` made the Chapter 1 opening film: the camera moves that made its rooms, its four shots, and the trims and light applied after. `grade.sh` darkens or tints a finished clip; `wardrobe_plate.py` cleans up the wardrobe close-up and cuts out Leo's neckerchief and arm for it. (`unscarf.py` paints the neckerchief out of a cut-out; it was for an earlier wardrobe shot.)
7. `preview.sh` joins the film and the 24 beat clips into one captioned preview video (`preview-ch1.ass`).

`api.sh` reads the SimpliGen agent token from a header file on Panzer (`C:\Users\b2mus\.simpligen-agent\auth-header.txt`). The token itself is never written into these scripts.

**New places keep the painting's style.** SDXL (the only local still-picture preset) can't copy a painting's style, so its pictures didn't match the farm. The ravine was made instead by a clip that pans the camera from the farm's right edge to a gorge in the storm; its last frame is the ravine background. Use the same trick for other new places next to ones that exist. The opening film's rooms came the same way: from close on the cottage, the camera goes through the front door into the kitchen, pulls back to see the whole kitchen, climbs the stairs to Leo's attic room, and drops to the floor by his bed. Each room is a frame from one of those moves, and the people are placed on it with plate mode. Plate mode can also put pieces of the picture back in front of them (`front`), like the table top in front of Mom and Dad.

**Prompts.** Follow SimpliGen's Wan 2.2 guide: describe only the motion, not what the picture already shows. Use one simple action per clip, plus one background movement (clouds, grass, rain). Start every prompt with the same style line so the clips match.

**No jumps between clips.** Wherever one clip's start picture is built fresh rather than taken from the clip before, check the two frames side by side: a lamb or prop that moves, vanishes or switches sides across a cut is the first thing a viewer notices.
- When a newcomer arrives in a continuing scene (the knights in beat 6, the hiding lamb in beat 12), start from the last frame of the clip before and add the newcomer to it with `compose_frames.py`'s plate mode, so nothing else changes at the cut.
- When the camera moves to a new view of the same moment (beats 9 and 24), measure where everyone ends in the clip before and place them at those world positions in the new view. Carried props come along: `draw_flag` draws Leo's flag held (with `grip`) or planted, at any `size`.
- If a beat is remade, every `after:` beat that follows it must be remade too, and the next fresh start picture checked again.

**What Wan 2.2 gets wrong, and the fixes.**
- Anything not in the start picture is invented and fades in. Put props (the flag) in the start picture.
- Characters asked to walk often walk toward the camera and grow, then go off-model. Give a direction across or away from the camera ("march off up the road past the barn", "trot to the left along the road"), say where they stop ("stops right beside them"), and use "Fixed camera".
- Counts drift. Say "the four lambs" in every prompt that shows them.
- "The camera slowly pushes in" can push a character out of the frame by the end. Use "Fixed camera" when the character must stay in shot.
- A push-in goes to the most inviting doorway in the frame, not the one named: from the wide farm view it went into the barn. Start close enough that the right door is the obvious one.
- "No people" is ignored on long camera moves: people walk in near the end. Take the room from a frame before they appear.
- To make sure a clip ends on an exact picture (paws planted on the floor), compose that picture as the start, ask for the opposite motion (paws lifting out of the frame), and play the clip backwards. The film's first shot is made this way.
- A body part with no body (a paw reaching in) needs to be in the start picture: asked to bring one in from off-screen, Wan drew a whole, off-model cub.
- A clip that goes wrong only near its end can be cut short (`-frames:v`, or `trim` in ffmpeg); the game times each clip by its own length. Beat 1 and film shot 1 are cut this way.
- Make two takes with different seeds (`clip.py --seed`) and keep the better one. Kept seeds: beat 1 77, beat 2 2024, beat 6 4242, beat 8 4242, beats 9 and 10 77, beat 12 11, beat 24 4242. The other beats used a random seed. Earlier takes are kept on Panzer as `ch1-bNN-v1.mp4` and so on.

## Technical notes

- **Files**, all in `dist/` with no build step, like the other games:

  | File | Job |
  | --- | --- |
  | `keys-game.mjs` | The screen shell, keyboard input, menus, sound and read-aloud |
  | `keys-engine.mjs` | Keyboard layout, finger guide, typing state, accuracy and words per minute |
  | `keys-scene.mjs` | Scene director: camera, characters, lighting and effects, driven by story commands |
  | `keys-art.mjs` | Loads the illustrations and draws the stand-in art for any that are missing |
  | `keys-story.mjs` | Chapter content written as data: narration, text to type and scene commands |
  | `keys.css` | Styles |

- **Art:** files go in `dist/assets/keys/`, named as in the art guide (either `.png` or `.jpg` works). The game uses a picture as soon as the file exists and draws a stand-in for anything missing.
  - A character picture with a solid green background has the green removed when the game loads, so it doesn't need editing by hand. Empty space around a character is trimmed, so the feet land on the ground.
  - Until a pose has its own picture, it borrows the same character's standing picture (Leo's run uses `leo-cub-idle.png`, for example), so a character never switches between painted art and a stand-in. Until `ch1-farm-storm.jpg` exists, the storm reuses the dawn painting, darkened.
  - The design sheets live in `docs/keys-of-the-kingdom/sheets/` as references for new art. They are not loaded by the game.
  - Add `?art-labels` to the address (for example `index.html?art-labels#play/keys-of-the-kingdom`) to label every stand-in with the file name it is waiting for.
- **Input:** the game uses `KeyboardEvent.key`. Letters are case-sensitive from Chapter 4. Space and `'` are captured so they don't scroll the page or open the browser's find bar.
- **Read-aloud:** uses the browser's `speechSynthesis`.
- **Saving:** chapter progress, stars and best words per minute are saved on the device. Arcade XP goes through `onComplete(score)`.

## Build order

1. **Engine plus Chapter 1** with placeholder art: typing, keyboard guide, scenes, effects, scoring, read-aloud and the new Typing tab.
2. **Chapter 1 art** swapped in, then a playtest.
3. **Chapters 2 and 3.** Their art prompts get written once the Chapter 1 art shows what works.
4. **Chapters 4, 5 and 6.**
5. **Polish:** title screen, music and credits.

## To confirm later

- The wording of the Knight's Oath (a teacher or parent may want to adjust it).
- Whether to add a number-row lesson (grades 4–5 might want one).

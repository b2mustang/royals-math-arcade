# Grammar • Games and playtests

See the [complete plan](../ARCADE-EXPANSION.md). All six mini games use the [field controls](../../dist/field-kit.mjs), [draggable props](../../dist/grammar-kit.mjs), [scene styles](../../dist/grammar-scenes.css) and [recorded prompts](../../dist/narration-lines.mjs).

## 30 · The Apostrophe Heist

**Mini Game · Grades 2–5 · `#play/apostrophe-heist`**

In the [print shop](../../dist/heist-game.mjs), eject a silver letter into the tray or slide in the extra s. Stamp a brass letter to place the mark immediately after it. A second tap lifts the mark. Return the ejected letter to start again. The proof changes before the press drops.

| Job | Action | Printed form |
|---|---|---|
| do not | Eject the second o. Stamp after n. | don’t |
| I am | Eject a. Stamp after I. | I’m |
| A key belongs to one fox | Add s. Stamp after x. | fox’s |
| Count the hats | Add s and leave the stamp alone. | hats |
| Two dogs own one ball | Stamp after the plural s. | dogs’ |

## 31 · One Crown, Many Crowns

**Mini Game · Grades 1–4 · `#play/many-crowns`**

[Move the performers](../../dist/march-game.mjs) into formation, reveal the subject and tune a crank. The cast marches in step if the subject and verb agree. Count the performers even when flags and drums get in the way. The second and third jobs start with the right verb. Every job requires adding or removing performers. The existing Royal Parade coding game has a separate module.

## 32 · Pronoun Hide-and-Seek

**Mini Game · Grades 2–5 · `#play/pronoun-hide`**

[Aim the ribbon](../../dist/spotlight-game.mjs) at a performer, two performers or the bouncing ball. If two actors answer to “He”, put the intended actor’s name in the script and adjust the beams. Reel in resets the name and lights together.

## 33 · Tense Tracks

**Mini Game · Grades 2–5 · `#play/tense-tracks`**

[Move the engine](../../dist/tense-game.mjs) to Yesterday, Today or Tomorrow. Select a passenger car to change its verb or attach the helping word “will”. The diary uses “we” throughout so that present forms stay consistent. An incorrect departure selects the first broken car and leaves other repairs intact. The last trip needs “took”, “threw” and “played”.

## 34 · The Comma Café

**Mini Game · Grades 2–5 · `#play/comma-cafe`**

[Replay a spoken order](../../dist/cafe-game.mjs) and mark word boundaries. The sound wave above the words uses 84 amplitude samples from each recording. Tap to toggle a mark or drag a comma from one word to another. Dishes split apart on the counter and the server turns toward the person called by name.

Accept both versions of the simple lists with and without a serial comma. The second and fourth orders teach direct address. “Save a bun, Dot, for Leo.” needs both commas around Dot. In the final order, set off Leo and separate the three foods.

## 35 · The Conjunction Crossing

**Mini Game · Grades 3–6 · `#play/conjunction-crossing`**

[Swap the banks](../../dist/hinge-game.mjs) and turn the hinge. Each task specifies the opening event and the intended relationship. A grammatical sentence can convey the same facts in reverse order and still miss that direction. The first crossing starts that way on purpose. The five connectors in order are “so”, “because”, “although”, “so” and “although”. The cart advances only when both bridge halves meet.

These games share [the second set of scene styles](../../dist/grammar-trails.css).

## 36 · The Royal Rewrite

**Full Game · Grades 3–6 · `#play/royal-rewrite`**

[Edit festival directions](../../dist/rewrite-game.mjs) in a tray, walk Dot through numbered signs and repair the strip where she stops. The first four chapters cover missing subjects and verbs, combining actions, naming unclear objects and sequencing. The finale combines them. Swapping lines or editing earlier work rolls the trail back to the first changed direction.

## 37 · The Quill and the Crown

**Full Game · Grades 5–8 · `#play/quill-crown`**

[Direct the puppet theatre](../../dist/quill-game.mjs) to find a missing crown. Frame speech with quotes, assign strings, change paragraphs and set expressive punctuation. After the fifth act, Watch the play on the chapter map runs the 25 lines with captions, character changes, pause and resume. Each line has a recording separate from the chapter guides.

Both use the [adventure styles](../../dist/grammar-adventures.css). [Tests](grammar-adventures.test.mjs) verify reachable repairs and cast assignments. Played all 50 scenes at phone width, including error recovery in the opening chapters. Both finales earned 50 XP. Checked playback start, pause and resume. The dialogue has a more theatrical delivery than the chapter guides. Review pacing and pronunciation with a teacher.

## Playtests

At 360 × 740, finished each game for 40 XP after a deliberate mistake, then 50 XP on a clean keyboard replay. Returned a wrong letter, corrected an offbeat verb and separated two actors who heard the same cue. Checked that the revised parade requires both additions and removals. [Automated tests](grammar.test.mjs) cover print settings, agreement, reference, crank states and cue timings.

For 33–35, played all 15 stages at 360 × 740 for 40 XP per game after a deliberate mistake. Replayed at 1240 × 870 for 50 XP each. Checked a past-tense mismatch, a missing comma around Dot, both valid list styles and reversed banks. No browser errors appeared. Automated checks enumerate every station and verb setting, comma arrangement and bridge configuration.

Screen captures were unavailable during this pass. Inspect the scenes on a physical touch device and check dragging, reduced motion, screen readers and frame pacing. Educator review is pending.

## Art ledger

| Asset | SimpliGen job |
|---|---|
| [apostrophe-heist](../../dist/assets/covers/apostrophe-heist.webp) | `1a6c7aac-9a3b-4439-876e-be6880e68284` |
| [many-crowns](../../dist/assets/covers/many-crowns.webp) | `e58e8eab-13a7-4fae-9fa5-cb959552dd56` |
| [pronoun-hide](../../dist/assets/covers/pronoun-hide.webp) | `5936df06-fdaf-4e5d-867a-343e65095336` |
| [gilded-press](../../dist/assets/field/gilded-press.webp) | `7d3fc77f-80ac-4c94-813b-470a20acbb91` |
| [parade-square](../../dist/assets/field/parade-square.webp) | `98a5886d-c0fb-41c2-b273-8f25a872f314` |
| [velvet-stage](../../dist/assets/field/velvet-stage.webp) | `fc883762-0b3e-46d3-86d7-a3525fb3935d` |
| [tense-tracks](../../dist/assets/covers/tense-tracks.webp) | `5b2b79ca-de9a-490e-842e-4605d2545388` |
| [comma-cafe](../../dist/assets/covers/comma-cafe.webp) | `48f8ae0c-2301-4ac8-ab78-9058d82575df` |
| [conjunction-crossing](../../dist/assets/covers/conjunction-crossing.webp) | `6da229f4-9cea-42e2-a973-a56dc380d5ea` |
| [golden-rail](../../dist/assets/field/golden-rail.webp) | `e63bdfcc-d117-432e-86bc-8631db165a62` |
| [pastry-hall](../../dist/assets/field/pastry-hall.webp) | `11cbd7eb-dd88-491f-80b2-d32915d766f7` |
| [suspended-gardens](../../dist/assets/field/suspended-gardens.webp) | `9fe1a64e-502b-4551-8d6d-6cf8d5de55ee` |
| [royal-rewrite](../../dist/assets/covers/royal-rewrite.webp) | `66ef71c7-0ce0-4cf6-97cc-254bcb7bbb3a` |
| [quill-crown](../../dist/assets/covers/quill-crown.webp) | `39cc34e3-ad63-4dc1-b8bf-a225a20b8d31` |
| [festival-lanes](../../dist/assets/field/festival-lanes.webp) | `de0f3c2c-5d32-4d5b-98da-b1939bd3267b` |
| [witness-theatre](../../dist/assets/field/witness-theatre.webp) | `4143cd86-eb01-49e2-8f5d-5fcbd4570237` |

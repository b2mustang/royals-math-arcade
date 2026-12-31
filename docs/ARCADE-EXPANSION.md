# KH Royals Arcade • Complete development plan

**Development plan** · Baseline [arcade catalog](../dist/arcade.mjs) at `6d77547`. The 53 games below are the expansion queue. Together they add 42 Mini Games and 11 Full Games to the 29 existing titles. Math keeps all 12, bringing the planned total to **82**.

## What the player must see and do

Every game needs graphics and animation during play. A painted background, an animated mascot and a row of answers do not meet the brief. Build around a character, tool or environment that the player can operate. A reader can work with words and a typist can work with keys, but the game must visibly respond to what those words and keys mean.

- **Before play** show a short demonstration of the control and its effect. Let players repeat or skip it. Keep instructions short, with the established narrator, captions and replay.
- **During play** animate the player's action, the resulting change and recovery. An error must leave visible evidence the player can investigate. Let them correct the affected part and try again without losing the rest.
- **Proof of design** hide the question panel and any answer buttons. There must still be a playable scene. If a child can finish by tapping a sentence or picking A, B or C, redesign the interaction. For reading or language activities keep the actual passage, labels or dialogue available.
- **Art and motion** use original painted settings, jointed actors, foreground props and local sound effects. Keep the [Kingdom Heights world](lore/LORE.md) consistent. Use the established festival cast, clothed animal neighbors and Croplings. Aim for smooth motion at 60 fps, measure on school hardware and provide reduced-motion poses, visible paths and step-through playback.
- **Controls** support touch, mouse and keyboard equivalents for moving objects. Preserve keyboard practice for Typing. Keep text stationary and readable while the scene moves. Avoid speed gates, color-only cues and mandatory audio.
- **Scope** plan five varied challenges per mini game. Give full games four five-stage chapters and a five-stage finale. Each chapter introduces a new manipulation or consequence. Let help unlock progress, reserve crowns for independent success and keep the existing XP, grade and game filters.

## Coverage

| Subject | Baseline | New mini | New full | Planned total |
|---|---:|---:|---:|---:|
| Latin | 0 | 8 | 2 | 10 |
| History | 0 | 8 | 2 | 10 |
| Geography | 1 | 7 | 2 | 10 |
| Grammar | 2 | 6 | 2 | 10 |
| Typing | 2 | 7 | 1 | 10 |
| Reading | 5 | 4 | 1 | 10 |
| Coding | 7 | 2 | 1 | 10 |
| Math | 12 | 0 | 0 | 12 |
| **Total** | **29** | **42** | **11** | **82** |

## Production queue

**Current build** · 82 playable games locally. Math has 12 and every other subject has 10. The [64-game release](https://github.com/b2mustang/royals-math-arcade/actions/runs/52887096876) at `fbe35c9` covers games 01–35. Games 36–53 are playable locally on `feature/grammar-adventures`. Games 11–14 have recorded level instructions. Games 15–16 have welcome audio, written instructions and animated demos. Games 17–20 are full adventures with 25 scenes each and spoken English chapter guides. Games 21–27 and 30–35 each have five narrated challenges. Games 28–29 and 36–37 each have four five-stage chapters, a five-stage finale and recorded chapter guides. Games 38–53 include 13 mini games with five challenges each and three full games with 25 stages each. Latin words remain printed pending pronunciation review.

See the [cover gallery and production records](expansion/ART.md) for the first 20 games and [Geography art and playtests](expansion/GEOGRAPHY.md) for games 21–29. See [Grammar art and playtests](expansion/GRAMMAR.md) for games 30–37. The last three sets have separate notes for [Reading](expansion/READING.md), [Typing](expansion/TYPING.md) and [Coding](expansion/CODING.md). The first six shipped in [release aceb8d0](https://github.com/b2mustang/royals-math-arcade/actions/runs/52439801191). Play 01–35 in [Latin](https://b2mustang.github.io/royals-math-arcade/#library/latin), [History](https://b2mustang.github.io/royals-math-arcade/#library/history), [Geography](https://b2mustang.github.io/royals-math-arcade/#library/geography) and [Grammar](https://b2mustang.github.io/royals-math-arcade/#library/grammar).

**Next action** · Playtest the local 82-game build on classroom devices. Check touch, keyboard, screen readers, reduced motion, frame timing and educator feedback in the subject notes and [original game review](expansion/ORIGINALS.md). Games 36–53 and the returning game updates are separate from the last public release.

The [first reading queue](reading/BUILD-PLAN.md) shipped at the baseline revision. Preserve those games. Use `#play/` plus the ID in the local build. Only 01–35 are on the published site. Keep the previous arcade scores intact.

| # | Subject | Game | Type | Grades | Route ID | Status |
|---|---|---|---|---|---|---|
| 01 | Latin | Salvē, Market Day! | Mini | 2–5 | `salve-market` | Playable · 5/5 in browser |
| 02 | History | The Archive After Midnight | Mini | 2–5 | `archive-midnight` | Playable · 5/5 in browser |
| 03 | Latin | Who Chased Whom? | Mini | 4–7 | `who-chased-whom` | Playable · 5/5 in browser |
| 04 | History | Mystery at the Museum | Mini | 2–5 | `museum-mystery` | Playable · 5/5 in browser |
| 05 | Latin | The Gate of One and Many | Mini | 3–5 | `one-and-many` | Playable · 5/5 in browser |
| 06 | History | The Invention Relay | Mini | 3–6 | `invention-relay` | Playable · 5/5 in browser |
| 07 | Latin | The Mosaic of Many Colors | Mini | 3–6 | `mosaic-colors` | Playable · 5/5 in browser |
| 08 | History | The Map Beneath the Map | Mini | 4–8 | `map-beneath` | Playable · 5/5 in browser |
| 09 | Latin | The Courier’s Cases | Mini | 4–7 | `courier-cases` | Playable · 5/5 in browser |
| 10 | History | Whose Footsteps? | Mini | 3–6 | `whose-footsteps` | Playable · 5/5 in browser |
| 11 | Latin | Echoes in the Forum | Mini | 4–7 | `forum-echoes` | Playable · 5/5 in browser |
| 12 | History | Same Day, Different Diaries | Mini | 4–7 | `two-diaries` | Playable · 5/5 in browser |
| 13 | Latin | The Timekeeper’s Sundial | Mini | 5–8 | `timekeeper-sundial` | Playable · 5/5 in browser |
| 14 | History | Before the Headlines | Mini | 4–7 | `before-headlines` | Playable · 5/5 in browser |
| 15 | Latin | Root Raiders | Mini | 4–8 | `root-raiders` | Playable · 5/5 in browser |
| 16 | History | Two Places, One Year | Mini | 4–8 | `one-year` | Playable · 5/5 in browser |
| 17 | Latin | The Missing Ninth Banner | Full | 4–7 | `ninth-banner` | Playable · 25/25 scenes in browser |
| 18 | History | The Great Exhibition | Full | 3–6 | `great-exhibition` | Playable · 25/25 scenes in browser |
| 19 | Latin | The Library of Living Latin | Full | 5–8 | `living-latin` | Playable · 25/25 scenes in browser |
| 20 | History | The Lost Front Page | Full | 5–8 | `lost-front-page` | Playable · 25/25 scenes in browser |
| 21 | Geography | Coastline Carousel | Mini | 1–4 | `coastline-carousel` | Playable · 5/5 in browser |
| 22 | Geography | Sand Table Kingdoms | Mini | 2–5 | `sand-table` | Playable · 5/5 in browser |
| 23 | Geography | Capital Express | Mini | 3–6 | `capital-express` | Playable · 5/5 in browser |
| 24 | Geography | The Grid Glider | Mini | 3–6 | `grid-glider` | Playable · 5/5 in browser |
| 25 | Geography | The River That Chose Its Road | Mini | 3–6 | `river-road` | Playable · 5/5 in browser |
| 26 | Geography | Pack for the Planet | Mini | 3–6 | `pack-planet` | Playable · 5/5 in browser |
| 27 | Geography | The Midnight Mailboat | Mini | 5–8 | `midnight-mailboat` | Playable · 5/5 in browser |
| 28 | Geography | Beyond the Atlas | Full | 3–6 | `beyond-atlas` | Playable · 25/25 in browser |
| 29 | Geography | Where Should We Build? | Full | 5–8 | `where-build` | Playable · 25/25 in browser |
| 30 | Grammar | The Apostrophe Heist | Mini | 2–5 | `apostrophe-heist` | Playable · 5/5 in browser |
| 31 | Grammar | One Crown, Many Crowns | Mini | 1–4 | `many-crowns` | Playable · 5/5 in browser |
| 32 | Grammar | Pronoun Hide-and-Seek | Mini | 2–5 | `pronoun-hide` | Playable · 5/5 in browser |
| 33 | Grammar | Tense Tracks | Mini | 2–5 | `tense-tracks` | Playable · 5/5 in browser |
| 34 | Grammar | The Comma Café | Mini | 2–5 | `comma-cafe` | Playable · 5/5 in browser |
| 35 | Grammar | The Conjunction Crossing | Mini | 3–6 | `conjunction-crossing` | Playable · 5/5 in browser |
| 36 | Grammar | The Royal Rewrite | Full | 3–6 | `royal-rewrite` | Local · 25/25 in browser |
| 37 | Grammar | The Quill and the Crown | Full | 5–8 | `quill-crown` | Local · 25/25 in browser |
| 38 | Reading | Rhyme Harbor | Mini | Pre-K–1 | `rhyme-harbor` | Local · 5/5 in browser |
| 39 | Reading | Syllable Springs | Mini | K–3 | `syllable-springs` | Local · 5/5 in browser |
| 40 | Reading | The Many-Meaning Mirror | Mini | 2–5 | `meaning-mirror` | Local · 5/5 in browser |
| 41 | Reading | Headline Hunt | Mini | 3–6 | `headline-hunt` | Local · 5/5 in browser |
| 42 | Reading | The Unfinished Field Guide | Full | 4–7 | `unfinished-guide` | Local · 25/25 in browser |
| 43 | Typing | Firefly Fingers | Mini | K–2 | `firefly-fingers` | Local · 5/5 in browser |
| 44 | Typing | The Shift Lift | Mini | 2–5 | `shift-lift` | Local · 5/5 in browser |
| 45 | Typing | Spacebar Skaters | Mini | 1–4 | `spacebar-skaters` | Local · 5/5 in browser |
| 46 | Typing | Backspace Blacksmith | Mini | 2–5 | `backspace-smith` | Local · 5/5 in browser |
| 47 | Typing | Storm Signal Station | Mini | 3–6 | `storm-signal` | Local · 5/5 in browser |
| 48 | Typing | The Ribbon Loom | Mini | 2–6 | `ribbon-loom` | Local · 5/5 in browser |
| 49 | Typing | The Echo Telegraph | Mini | 3–7 | `echo-telegraph` | Local · 5/5 in browser |
| 50 | Typing | The Royal Printing House | Full | 4–8 | `printing-house` | Local · 25/25 in browser |
| 51 | Coding | The Cropling Conveyor | Mini | 3–6 | `cropling-conveyor` | Local · 5/5 in browser |
| 52 | Coding | Toby’s Wind Tunnel | Mini | 4–7 | `wind-tunnel` | Local · 5/5 in browser |
| 53 | Coding | The Automaton’s Apprentice | Full | 4–8 | `automaton-apprentice` | Local · 25/25 in browser |

### How another agent can resume

1. Read the latest log, check the current branch and local changes, then pick up the earliest unfinished priority game. Keep the plan and the game files together. A cover alone never counts as a working game.
2. Find its design below by title. Build the manipulation first. Use `dist/quest-shell.mjs` and `dist/adventure.mjs` for progress, maps, help, keyboard focus, audio settings and XP. Use custom scenes for play. Reuse jointed actors through `dist/adventure-cast.mjs`. Add the game, help and module in `dist/arcade.mjs`, link styles in `dist/index.html`, and add a cover and recorded instructions. Follow [audio conventions](audio/README.md).
3. Test every level and valid alternative. Check the full game map, hints, wrong moves, replay, mute, narrow screens and reduced motion. Run `node --test docs/reading/*.test.mjs docs/audio/*.test.mjs docs/expansion/*.test.mjs` at the repo root. Preview with `python -m http.server 8265 --bind 127.0.0.1 --directory dist`. Never count a browser check until it has run.
4. Update this table, next action, art ledger and work log with changes and any remaining limits. Keep local development, educator review and published status separate. A main push triggers deployment.

## Opening designs

1. **Salvē, Market Day!** · Build one Latin stall with a rolling cart. Begin with a modeled order for apples. Move to mixed loads, two customers and a final new list without English labels. Start with pictured nouns and baskets, then add spoken requests. Check Latin forms, vowel lengths and the chosen pronunciation with a Latin teacher before recording.
2. **The Archive After Midnight** · Restore a fictional town, then apply the mechanic to reviewed historical records. Give the child a year dial and movable evidence. A pin on the wrong year visibly changes the town. Some records should support a range of years. Accept all supported placements.
3. **Sand Table Kingdoms** · Let children shape the terrain and test it with water. Reuse the terrain simulation in the watershed and town-planning games.
4. **Who Chased Whom?** · Make the same two actors switch roles when the cases change. Include two different word orders that keep the same meaning. Verify that the case markings in each puzzle actually distinguish the roles.

**Content review** · Distinguish fictional practice records from real history. For real topics, display sources, dates and places in a museum reader outside the kingdom's story. Leo and Willa guide the reader. Use maps, artifacts and documents to talk about real people without recasting them as creatures in the kingdom. Check accounts for missing perspectives and uncertainty. Use reviewed maps and dated geographic data for real locations.

## Concept catalog

The order below prioritizes the empty sections. Grade ranges are design estimates. See the queue above for current status. Track a playable prototype, content review and browser verification separately before changing the live totals.

### Latin

No games in the baseline catalog.

#### 1. Salvē, Market Day!

**Mini Game · 2–5 · Market vocabulary and numbers**

Read or hear a Latin grocery list and stock a cart with the right quantities. At the next market, trade places with Dot and build an order for her to fill.

Pull stock from painted stalls and load a two-stop delivery cart. Each neighbor unpacks the order as the cart rolls by. An unwanted item rides back for an exchange.

#### 2. The Gate of One and Many

**Mini Game · 3–5 · Singular and plural nouns**

One cart arrives, then three. Change the ending on its Latin label to open the right gate. A split screen shows exactly what changed.

Split and merge cart convoys on moving sidings. Set the noun ending with a brass type wheel. A singular gate admits one cart and leaves the rest waiting.

#### 3. The Mosaic of Many Colors

**Mini Game · 3–6 · Adjective agreement**

Restore a floor one tile at a time. Match an adjective to its noun in gender, number and case. The right pair reveals a piece of the picture.

Lay ceramic pieces on a rotating dome. Carve endings into the border. A mismatched joint leaves a crack through the mural that follows the offending pair.

#### 4. Who Chased Whom?

**Mini Game · 4–7 · Subjects and direct objects**

Watch two actors swap roles when you change a noun ending. Rearrange the same words and see which versions still tell the same story.

Direct two jointed actors on a looping garden path. Place case endings on their sashes, then scrub the chase backward to see exactly when the pursuer changed.

#### 5. The Courier’s Cases

**Mini Game · 4–7 · Possession and recipients**

Read a parcel tag to find whose parcel it is and who should receive it. Turn a seal between genitive and dative forms to correct a mix-up.

Route parcels through a cutaway post office with separate owner seals and delivery chutes. A wrong ending sends the box on a visible detour. Intercept it and restamp just that seal.

#### 6. Echoes in the Forum

**Mini Game · 4–7 · Verb person and number**

Leo speaks, Dot replies, then the whole crowd joins. Spin the verb dial to move between I, you, we and they. Only the named speakers act.

Conduct a semicircle of performers. Sweep the baton to group them and build the verb ending with the other hand. Extra or missing voices show up as moving ripples on the stage.

#### 7. The Timekeeper’s Sundial

**Mini Game · 5–8 · Present, imperfect and future**

Turn a sundial to show an action happening now, in progress yesterday or still to come. Choose the verb that matches the moving scene.

Crank a shadow theater through yesterday, today and tomorrow. Extend an action ribbon over the correct interval. An imperfect action must still be happening as a second actor enters.

#### 8. Root Raiders

**Mini Game · 4–8 · Latin roots in English**

Follow the family of one Latin root into English. A look-alike has grown into the wrong family. Trace its meaning back to the trunk to find where to prune.

Excavate a branching root system. Graft related English word parts onto the Latin trunk. Water runs through valid branches to turn a buried stone door.

#### 9. The Missing Ninth Banner

**Full Game · 4–7 · Reading short Latin messages**

A festival banner vanishes. Interview the cast, act out witness statements and follow Latin directions through four districts. Reconstruct the final delivery using an unfamiliar note.

Physically restage each witness account with puppets, then follow the paths they traced through a scrolling town. Where the paths stop overlapping, rewind the last instruction and redirect a courier.

#### 10. The Library of Living Latin

**Full Game · 5–8 · Connected reading and translation**

Each restored page makes its scene come alive. Follow pronouns, cases and verb endings across a story. Stage two possible translations and keep the one that fits every page.

Operate a pop-up book. Bind pronouns to actors with ribbons and lay verb tiles on a time wheel. A wrong link makes the wrong actor carry out the next page’s action.

### History

No games in the baseline catalog.

#### 1. The Archive After Midnight

**Mini Game · 2–5 · Chronology and timelines**

A gust scatters dated plans for a town. Restore its construction history, then infer when a missing step could have happened from the buildings standing on each date.

Wind a three-dimensional town clock. Pin illustrated construction records along its year rail, then run the years forward. A roof appears before its walls if you misplaced the record.

#### 2. Mystery at the Museum

**Mini Game · 2–5 · Artifacts and inference**

Rotate an object, inspect its material and wear marks, then try it in a workshop. Sort what you can see from what you can only guess about its use.

Turn the object under raking light and take a rubbing of wear patterns. Fit a replica into a moving workshop model. Wrong fits slip or leave a different trace.

#### 3. Whose Footsteps?

**Mini Game · 3–6 · Historical biography**

Unpack a traveling trunk tied to a real historical figure. Reconstruct how their work changed across places and years, then curate an animated display of their contribution.

Assemble an animated route on a map from dated objects in the trunk. Trace the route with a traveling spotlight to open each illustrated chapter of the biography.

#### 4. The Invention Relay

**Mini Game · 3–6 · Innovation over time**

Build a working model from earlier tools and later improvements. Remove one part to see what breaks, then credit the different contributors behind the finished invention.

Snap moving parts into a cutaway machine and turn the handle. Swap in a later improvement and run both models side by side to see what changed.

#### 5. Same Day, Different Diaries

**Mini Game · 4–7 · Perspective and sources**

Lay two accounts of one event side by side. Mark what both agree on, what only one witness saw and what neither can establish.

Synchronize two illustrated panoramas with independent time wheels. Move a viewfinder behind each landmark to reveal which parts of the event each witness could actually see.

#### 6. Before the Headlines

**Mini Game · 4–7 · Causes and consequences**

Trace a headline back to long-running conditions and an immediate trigger. Connect evidence with arrows, then follow one unexpected consequence forward.

String together a kinetic wall of event scenes. Pull a cord to play the chain. Unsupported jumps stop at an empty evidence socket. Mark uncertain links explicitly.

#### 7. Two Places, One Year

**Mini Game · 4–8 · World history and simultaneity**

Slide two regional timelines beneath one year marker. Build a paired exhibit of events happening at the same time without assuming one caused the other.

Crank a shared date drum between two animated dioramas. Set the start and end of each local event, then expose a paired picture only across the overlap.

#### 8. The Map Beneath the Map

**Mini Game · 4–8 · Change over time**

Slide between two dated maps of the same place. Trace a vanished road or a growing port, then use a second source to explain the change.

Stretch an old survey over a new one using surviving landmarks as anchors. Move the date slider and trace the former road under the new harbor. Misalignment produces double shorelines.

#### 9. The Great Exhibition

**Full Game · 3–6 · People, events and historical context**

Curate four galleries around travel, communication, science and civic life. Pair artifacts with sourced accounts, then guide visitors through an exhibit that answers their questions.

Construct walk-through galleries with working replicas, routes and animated visitor questions. Move exhibits and replay a tour to reveal where an essential piece of context went missing.

#### 10. The Lost Front Page

**Full Game · 5–8 · Historical investigation**

Rebuild one edition of a newspaper from dated documents, maps and testimony. Trace a disputed claim back to its source, correct a misleading headline and defend the final account.

Operate a working letterpress. Connect each image block to a dated source on a rolling reel. Unverified claims print as gaps in the proof that you must investigate.

### Geography

Already playable · Royal Atlas.

#### 1. Coastline Carousel

**Mini Game · 1–4 · Continents and oceans**

Turn a globe to match a coastline silhouette. Sail from the highlighted continent and name the ocean your ship enters.

Spin a globe beneath a fixed lighthouse beam. Trace the coastline with a ship and sail across the right ocean. A wake shows the last point where the ship left the route.

#### 2. Sand Table Kingdoms

**Mini Game · 2–5 · Landforms and bodies of water**

Sculpt sand to create a peninsula, valley or island. Raise the water and see whether the shape still meets the surveyor’s request.

Push sand into ridges with a rake and flood the tray. Watch water fill low ground. Carve a channel to turn a peninsula into an island.

#### 3. Capital Express

**Mini Game · 3–6 · Countries and capitals**

Route diplomatic mail by finding the country first and the capital second. Use a regional inset to distinguish close neighbors and avoid a larger city that is not the capital.

Plot actual transfers on a zooming atlas. Fly the mail plane across the border and land it in the capital’s district. A missed connection leaves a visible mailbag to retrieve.

#### 4. The Grid Glider

**Mini Game · 3–6 · Coordinates and map grids**

Set the row and column of a landing pad, then unlock latitude and longitude. Follow the glider’s shadow to see what happens when the coordinates are reversed.

Slide two perpendicular guide rails over the map. Glide to their intersection. Swap axes to compare landing tracks and adjust the wrong rail.

#### 5. The River That Chose Its Road

**Mini Game · 3–6 · Watersheds and elevation**

Drop a leaf on a relief map and predict which shore it will reach. Move a ridge to redirect the stream, then trace the new watershed.

Carve elevation contours and release flowing water. Follow the leaf downstream. An unexpected fork lets you reshape the divide and try another release.

#### 6. Pack for the Planet

**Mini Game · 3–6 · Weather and climate**

Outfit two survey teams leaving on the same day. Read monthly temperature and rainfall graphs, then adjust one item for today’s unusual forecast.

Load gear into two expedition sleds with limited space. Run a month of animated climate conditions, then replay a forecast day to see what stays dry or needs shelter.

#### 7. The Midnight Mailboat

**Mini Game · 5–8 · Time zones and dates**

Choose when to send a message so three ports receive it during opening hours. Move a daylight band across a globe and catch the date change.

Turn a globe under a moving sun and set departure clock hands. Watch three port shutters open and close while the message travels. Rewind around midnight to fix a missed date.

#### 8. Beyond the Atlas

**Full Game · 3–6 · Regional geography and map layers**

Plan an expedition through four real regions. Switch between physical, political and transport maps, then guide a second crew using the field guide you made.

Draw traversable routes over terrain. Switch on rainfall and transport layers, then guide the expedition along the route as washed-out crossings and steep grades change what is possible.

#### 9. Where Should We Build?

**Full Game · 5–8 · Human geography and trade-offs**

Survey four possible town sites for water, slope, access and flood exposure. Build a miniature settlement and explain why your chosen site serves its residents.

Lay out buildings, roads and water lines on a relief model. Run a seasonal flood and an ordinary workday. Move structures and compare travel paths and flood reach.

### Grammar

Already playable · Pause for Applause, The Runaway Stage.

#### 1. The Apostrophe Heist

**Mini Game · 2–5 · Contractions and possessives**

A tiny mark has escaped from the print shop. Catch it where letters disappeared or ownership needs marking. Leave ordinary plurals alone.

Slide metal letters into an animated press, compress a contraction and catch the ejected letters. Stamp the apostrophe over the gap or attach an owner’s seal to a prop.

#### 2. One Crown, Many Crowns

**Mini Game · 1–4 · Subject–verb agreement**

Add or remove performers and retune the verb so the sentence matches the cast. Later, extra phrases try to distract you from the true subject.

Pull performers into formation, then set a crank for the verb. Unmatched actors fall out of step. Unroll the subject banner to find which words control the movement.

#### 3. Pronoun Hide-and-Seek

**Mini Game · 2–5 · Pronoun reference**

A spotlight follows the character each pronoun might name. When two characters light up, replace the ambiguous pronoun so only one can take the cue.

Aim spotlights with movable pronoun ribbons. If two actors start to carry the same prop, reel the ribbon back and replace the unclear reference with a name.

#### 4. Tense Tracks

**Mini Game · 2–5 · Verb tense and irregular forms**

Move a train between yesterday, today and tomorrow. Repair the verbs on its passenger cars so a whole travel diary stays in the intended tense.

Shift illustrated cars along a timeline and rebuild verb stems or endings at the repair shed. Each repaired car plays its piece of a continuous animated journey.

#### 5. The Comma Café

**Mini Game · 2–5 · Commas in lists and direct address**

Add pauses to a spoken order. Watch the server separate the items and recognize the guest being addressed, then compare two correctly punctuated menus.

Drag pauses into the waveform of a spoken order. Watch the serving line split plates and turn toward the guest at the pauses. Slide a misplaced pause and replay.

#### 6. The Conjunction Crossing

**Mini Game · 3–6 · Clauses and logical relationships**

Bridge two sentence islands with because, although, so or another connector. Send a cart across only when the combined sentence conveys the requested relationship.

Build a hinge between two moving scenes. Reverse cause and effect, or swing a contrasting event into view. The crossing opens only when the resulting scene fits the brief.

#### 7. The Royal Rewrite

**Full Game · 3–6 · Sentence revision**

Edit a confusing festival guide. Fix fragments, combine choppy directions and remove ambiguity. Send Dot through the festival using only your revised instructions.

Walk Dot through your edited route in a living street map. When she gets stuck, freeze that moment, splice the instruction and resume from her footprints.

#### 8. The Quill and the Crown

**Full Game · 5–8 · Dialogue, paragraphs and voice**

Interview four witnesses and turn the transcript into a short play. Handle quotations, speaker changes and paragraph breaks, then watch the cast read the finished script.

Stage a scene with puppet strings, speech bubbles and a rolling script. Move quotation marks and paragraph breaks to hand the speaking role to the correct actor.

### Typing

Already playable · Keys of the Kingdom, Leo’s Letter Run.

#### 1. Firefly Fingers

**Mini Game · K–2 · Key location and home position**

Guide glowing fireflies to a keyboard garden. Each correct key opens a flower, then the matching finger returns to its home perch. The guide fades as the route becomes familiar.

Play across a keyboard of hinged petals. Finger guides trace a path home after each stroke. Wrong keys light the actual landing point and let the firefly circle back.

#### 2. The Shift Lift

**Mini Game · 2–5 · Capitalization and opposite-hand Shift**

Operate a two-handed freight lift. Hold Shift with one hand while the other stamps the capital on a crate. Lowercase freight rolls on the lower belt.

Raise a freight platform with Shift while steering its stamp with the letter key. The stamp visibly lands on the wrong deck if Shift releases too early. Re-ink that box.

#### 3. Spacebar Skaters

**Mini Game · 1–4 · Word boundaries and spacing**

Type a trail of words to lay ice. Each space cuts a lane for a skater. Repair a missing gap by moving the cursor, then replay the glide.

Lay continuous ice under two skating partners. A missing space fuses lanes. An extra space opens a crack. Skate back to the seam and repair only that spot.

#### 4. Backspace Blacksmith

**Mini Game · 2–5 · Cursor control, deletion and insertion**

Move a forge hammer through a line of metal type. Lift a wrong letter, insert one that fell out and mend the engraving without rebuilding the entire sign.

Slide a hammer along engraved metal. Backspace lifts the tile behind it and Delete lifts the one ahead. Drop the replacement into the gap and slide a polishing bar across.

#### 5. Storm Signal Station

**Mini Game · 3–6 · Numbers and symbols**

Operate a lighthouse console by typing buoy numbers, times and signal marks. Your keystrokes steer the beam and release patterned signal flags.

Type bearings into a turning lens and work the flag hoist with symbol keys. The beam sweeps toward the buoy you actually typed. Correct a single digit to redirect it.

#### 6. The Ribbon Loom

**Mini Game · 2–6 · Accuracy and even pacing**

Weave a banner by typing short letter patterns with alternating hands. The shuttle follows each key. Revisit tangled sequences in a slower practice strip.

Drive a loom whose shuttle follows the hands. A skipped key leaves a loose loop. Unweave to that stitch and finish the stripe at your own pace.

#### 7. The Echo Telegraph

**Mini Game · 3–7 · Listening and transcription**

Wind a message cylinder, listen to a short phrase and type it onto a paper tape. Rewind just the part you missed, then send the tape by pneumatic tube.

Build a moving tape from typed characters. Spin two reels together to find where your message diverges from the audio, then splice the repair into the same strip.

#### 8. The Royal Printing House

**Full Game · 4–8 · Document editing and keyboard fluency**

Run the castle press from draft to delivery. Navigate proofs, move lines and repair punctuation with the keyboard. Fold the final illustrated issue and watch it reach its readers.

Run a press with keyboard shortcuts. Move blocks of type into columns, watch their illustrations reflow and pull a proof. Reopen the exact line where the fold cuts a sentence.

### Reading

Already playable · Word Winch, Sound Garden, Dot and the Lantern Line, Two True Clues, The Bell That Rang Twice.

#### 1. Rhyme Harbor

**Mini Game · Pre-K–1 · Rhyming and sound discrimination**

Hear a boat call out a word. Tow it to the dock that rhymes, even when the other dock starts with the same sound. Replay either call freely.

Throw a towline from the boat to a dock and reel the two sounds together. Matching endings make waves line up. Replay the ending alone to repair a crossing.

#### 2. Syllable Springs

**Mini Game · K–3 · Syllable segmentation**

Build stepping-stones by tapping once for each syllable in a spoken word. Replay the word in parts and cross the stream at your own pace.

Each tap raises a stone as the word plays. Walk Dot across. A missing beat leaves a gap at the corresponding syllable. Add or remove stones without a timer.

#### 3. The Many-Meaning Mirror

**Mini Game · 2–5 · Vocabulary in context**

Turn a mirror between two meanings of the same word, such as a tree’s bark and a sound. Highlight the phrase that makes one scene fit.

Rebuild both halves of a mirror scene by moving props. Pull the clue phrase across the glass and see whether the illustration can perform the action in the paragraph.

#### 4. Headline Hunt

**Mini Game · 3–6 · Main idea and details**

Follow a developing story through an illustrated article. Capture the main idea and two details for a front page. Save one colorful tangent for a sidebar.

Operate a camera over a moving news scene. Frame the recurring subject and capture two supporting moments, then assemble the front page. A narrow headline leaves a photo outside its frame.

#### 5. The Unfinished Field Guide

**Full Game · 4–7 · Nonfiction and synthesis**

Finish a field guide by combining a letter, diagram, table and article. Resolve one apparent contradiction and choose the two sources that support your final entry.

Overlay transparent diagrams, chart readings and travel sketches on a folding atlas. Animate the resulting journey. When it contradicts a source, peel back one layer and redraw it.

### Coding

Already playable · Royal Orders, The Jester’s Mix-up, Royal Codebreaker, Tally’s Treasury, Drawbridge Logic, The Royal Parade, The Clockwork Workshop.

#### 1. The Cropling Conveyor

**Mini Game · 3–6 · Lists, indexing and updates**

Operate a numbered belt of seed trays. Program a grabber to insert, remove and replace trays. Watch the remaining positions shift before the next command runs.

Snap operations onto a belt controller, run one step and follow the moving index flags. Freeze the grabber before the next action, then repair the shifted address.

#### 2. Toby’s Wind Tunnel

**Mini Game · 4–7 · Simulation and testing**

Build a glider controller from angle and thrust blocks. Run it against recorded gusts, examine the flight trails, then change one rule to survive a new wind pattern.

Program a glider’s wings and test them against wind streamers. Ghost trails show where paths split. Edit the rule at that moment and fly again under an unfamiliar gust.

#### 3. The Automaton’s Apprentice

**Full Game · 4–8 · States and transitions**

Build a clockwork helper that can wait, carry, recharge and recover. Draw transitions between states, watch the active path light up and repair a loop before the final delivery.

Wire a glowing state diagram directly to a walking automaton. Break the circuit at a stuck transition, inspect its sensors, redraw the link and resume the delivery.

### Math

Already playable · Crown Count, Number Slasher, Castle Climb, Royal Architect, Equation Forge, The Great Goose Chase, The Cloud Isles, The Sleeping City, Treasure Trail, Ratio Rush, Cropling Crates, Function Summit.

## Existing game review

The [original game review](expansion/ORIGINALS.md) covers all 29 titles. Eleven received new interactions locally, including the three math games that used the quiz screen. The other 18 retain dedicated play scenes.

The ten-game target counts distinct games. Animation upgrades to existing titles are a separate task. Review the 29 current games against the same interaction standard. Start with clue, punctuation and map activities where an answer button may do too much of the work. For example, let the player physically pin evidence to senders, conduct a line with punctuation on a performance strip, and sail the boat by dragging a route over the map. Preserve scores and the existing URLs.

## Work log

- Added 53 designs and an explicit first wave of ten Latin and ten History games. The two previous sketches were standalone demonstrations. Arcade versions need complete challenges, real feedback and saved scores.
- 01–02 · Added `market-game.mjs`, `archive-game.mjs`, `field-kit.mjs` and `field.css`. Each has five playable scenes and six English guide recordings. Automated tests pass for 80 seeds, including mismatched cargo and multiple valid years. [NPS timeline](https://www.nps.gov/stli/learn/historyculture/liberty-island-a-chronology.htm) supports the archive’s final page. Keep Latin pronunciation review open.
- 03–04 · `chase-latin-game.mjs` uses first-declension stage names, a [subject and object](https://dcc.dickinson.edu/pt/grammar/latin/number-and-case) and [sequitur](https://elon.io/grammar/latin/verb-reference/sequor). `museum-game.mjs` uses invented practice patterns based on [The Met’s cylinder seal demonstration](https://www.metmuseum.org/perspectives/cylinder-seals-tiny-treasures-that-leave-a-big-impression). Tests check all case and word order combinations and all roller positions across 80 seeds.
- 05–06 · Added `gate-game.mjs` with [Latin noun labels](https://dcc.dickinson.edu/grammar/latin/1st-declension-case-forms) and `invention-game.mjs` with a [model clock and workshop record](https://collection.sciencemuseumgroup.org.uk/objects/co1031/early-pendulum-clock-by-salomon-coster-c-1657-spring-driven-pendulum-clocks-verge-escapements). All six games share `dist/field-kit.mjs`, with recorded English welcomes, instruction replay, hints, demonstrations and reduced-motion handling. SimpliGen covers are ready for 01–20. Only 01–06 are in the library. The catalog now has 35 titles.
- Playtest · Completed all 30 challenges in the browser at 360 × 740, earning 5 crowns and 50 XP in each game. Checked a desktop market drag, mixed-up cargo recovery, word order, the alternative archive date and both subject listings. Corrected a shared style that shrank the gears. Later refinements include a level-specific market instruction and mixed initial gate labels.
- Still open · Teacher and historical content review, Latin speech, classroom device checks, reduced-motion and screen-reader playthroughs, 60 fps measurement. See [scene notes](expansion/SCENES.md) for remaining animation and content work. Check the Pages run for the release revision. Keep the 14 cover-only entries out of the playable count.
- Final check for 01–06 · 24 automated tests passed across expansion, reading and audio. Replayed all five revised gate puzzles on the narrow layout and verified the saved best.
- 07–08 · Added the rotating mosaic, two-part repair, map registration, reversible road tracing and Boston evidence stamps with 12 English recordings. Checked every panel and chart in the browser, including the 360 × 740 layout, a drag across three road pins, undo and the five-crown results. Reference the [Dickinson Latin adjective paradigm](https://dcc.dickinson.edu/paradigms/latin/adjectives-1st-2nd-decl) and the [Leventhal Center’s Boston maps](https://www.leventhalmap.org/digital-exhibitions/boston-in-the-gilded-age/). The harbor is fictional. The Back Bay layers are original diagrams, not reproductions of the historical maps.
- 09–10 · Added the post office and flight exhibit with twelve recorded English cues. The [second-declension reference](https://dcc.dickinson.edu/grammar/latin/2nd-declension-case-forms) supports the three stage names. The event map draws on [the Wright papers](https://www.loc.gov/collections/wilbur-and-orville-wright-papers/articles-and-essays/the-wilbur-and-orville-wright-timeline-1846-to-1948/1901-to-1910/) and [NPS places](https://www.nps.gov/daav/learn/kidsyouth/wilburandorville.htm). The aircraft and map are schematic exhibit symbols. Players retrace events, not a flight path. All ten challenges passed in the browser. Checked the 360 × 740 layout, preserving a correct chute after a wrong seal, reverse chronology, undo and the manual exhibit review.
- 11–12 · Echoes in the Forum and Same Day, Different Diaries played through for 5/5 and 50 XP each at 360 × 740. Swept across two singers and changed speakers, dragged the viewfinder and used keyboard sliders to match the fourth bell. Both blocked views omit the cargo at bell five. The parade diaries are fiction. [Latin forms](https://latin.cactus2000.de/showverb.en.php?verb=cantare).
- 13–14 · The Timekeeper’s Sundial and Before the Headlines each finished with 5/5 and 50 XP. Replayed missed cues, preserved a saved best and repaired a reversed arrow. Checked both seven-game library sections. The four new games include 24 English clips. All 33 expansion, reading and audio tests passed. Sources and playtest notes are in [SCENES.md](expansion/SCENES.md). Classroom review, screen reader and reduced-motion playthroughs and frame-rate measurement remain open.
- 15–16 · Completed all ten challenges with desktop and 360 × 740 checks and verified a best of 5/5 and 50 XP in each game. Replayed a wrong graft, an incomplete date range, a faded year and a duplicate photograph. Repairs preserve correct work. Both libraries list eight games. All 35 tests passed. See [scene notes](expansion/SCENES.md) for sources. Both use existing welcome lines and shared feedback. Dedicated level narration remains open. The new scenes still need teacher, screen reader, reduced-motion and device frame-rate checks.
- 17–18 · Completed all 50 scenes in the browser. Checked a phone layout at 360 × 740 and a desktop gallery. Replayed the postal routes and the banner finale. Tested incorrect tags, a blocked aisle, a reversed tour, saved scores and both finale locks. Finishing Travel with two crowns still unlocked the Grand tour after the other three galleries. Each subject now lists nine games. Both adventures include seven English clips each. All 39 expansion, reading and audio tests passed. See [scene notes](expansion/SCENES.md) for evidence and follow-up checks.
- 19–20 · Completed all 50 stages in the browser, verified the locks and saved best scores, swapped word order, dragged ribbons, checked mute and help, and replayed the revised clock lesson. Checked landing flags and fine adjustments, a mislinked correction, a qualified wire report and two unlockable readings. Both subjects show ten games including two Full Games. Four new painted rooms, fourteen English cues and test coverage for alternate solutions. See [scene notes](expansion/SCENES.md). Teacher review, school-device performance, screen-reader and reduced-motion playthroughs remain open.
- 21–22 · Played all five voyages and all five surveys at phone width. Confirmed five crowns in each, sailing recovery, single-stroke undo, a repaired flood, a winding channel and high tide. Added two covers, two settings and twelve English recordings. See [Geography notes](expansion/GEOGRAPHY.md) for map data, art and remaining checks.
- 23–24 · Built and tested five cross-border deliveries and five glider landings. Both earned 50 XP on clean runs and 40 XP with one repaired mistake. Checked the two new Geography cards, keyboard steering, pointer drags and the twelve recorded cues. See [Geography playtests and art](expansion/GEOGRAPHY.md).
- 25–27 · Tested all 15 stages at 360 × 740. Traced both forks and corrected a trapped leaf, packed sleds for five months and two weather changes, and sailed to ports using Monday, Tuesday and Wednesday arrivals. Finished with 40, 50 and 50 XP respectively. No production deployment.
- 28–29 · Played both adventures at phone width with hints for most routes. Checked the field guide after reload, a slope warning, an incomplete pipe and a flooded plot. A different dry town with five pipe sections and a three-step walk earned a crown. Each finale has at least two feasible home sites. See [Geography notes](expansion/GEOGRAPHY.md).
- 30–32 · Added three illustrated Grammar games, 18 narrator cues and checks for all reachable print jobs, cast counts and spotlight combinations. Each game earned 40 XP with a mistake and 50 XP on a clean run. Varied the initial crank and cast to remove the one-turn shortcut. See [Grammar playtests and art](expansion/GRAMMAR.md).
- 33–35 · Completed all 15 trips, orders and crossings at phone and desktop widths. Verified 40 XP after each repair and 50 XP after each clean run. Added six paintings, 18 recorded cues and [Grammar playtest notes](expansion/GRAMMAR.md). All 64 automated tests passed. Games 23–35 remain local.
- 23–35 · Merged `fbe35c9` into main. [Pages succeeded](https://github.com/b2mustang/royals-math-arcade/actions/runs/52887096876). Verified all 64 changed website files byte for byte on the live site.
- 36–37 · Completed all 50 stages at 360 × 740. Dot resumed after repairing line two. Reloaded before the festival finale. Tested quotation placement, dialogue, paragraph changes and the play’s start, pause and resume. 67 tests passed. See [Grammar notes](expansion/GRAMMAR.md).
- 38–42 · Four 50 XP reading runs and 25 assisted field trips at 360 × 740. The field guide awarded no crowns when hints were used. See [Reading](expansion/READING.md).
- 43–50 · Completed 60 typing stages with 50 XP per mini game and printing chapter. Added a shared physical and on-screen keyboard. See [Typing](expansion/TYPING.md).
- 51–53 · Tested 35 coding stages, including a missed gate, two self-loops, a repaired route and saved workshop crowns. See [Coding](expansion/CODING.md).
- 36–53 · The local batch includes 13 mini games and five full games, 190 stages, 36 paintings and 148 recorded cues. The school filters now include games in each band their printed grade range overlaps. Check the [catalog tests](expansion/catalog.test.mjs) alongside the game tests. The 64-game release remains live.
- Final checks · Combined Middle school with Full Games and Mini Games in Typing and checked the Coding full game at desktop width. Rechecked the printing controls and the harbor hull at phone width. Printed all five updated illustrated pages. Muting the telegraph revealed the transcript in a fresh preview. The garden’s Show me action allowed advancement without a crown. The second wind trial caught a previously untested sink rule at gate four. After correcting that rule the same controller cleared both tests. Screen capture was unavailable. Visual review on physical devices remains open.
- Original games · Updated eleven existing games and finished their 115 stages in the browser. All 82 cards have direct game routes. See the [review and validation record](expansion/ORIGINALS.md) for exact scores, assisted runs, retained games and remaining checks.
- Handoff · All 90 automated tests passed. Replayed Ratio Rush with an overshoot, then corrected the course for a 40 XP round. Checked that the Sound Garden feedback now changes after replacing a mismatched plant. No browser errors on the fresh preview. The local 36–53 handoff includes the returning games and requires baseline `fbe35c9`.

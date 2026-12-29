# Latin and History • Scene plans and acceptance checks

[Complete development plan](../ARCADE-EXPANSION.md) · [Artwork](ART.md)

Use production numbers here and in the queue. The subject catalog numbers in the design section are local to each subject. Check the queue for which activities have five working challenges. These notes distinguish follow-up art from the first playable builds. The remaining entries describe the work to build. Keep new games out of the library until the player can complete a round.

## 01 · Salvē, Market Day!

**Latin · Mini · Grades 2–5** · `salve-market`

In each stall Dot and Tally take only their own loads. The fourth order goes from pictures back to labels.

**Regression check** · Use the same three goods in different shelf positions. Send extras with one correct load and verify only the extras leave.

**Follow-up work** · Add a visible handoff to the customer at the far end of the road. Add spoken item names after language review.

## 02 · The Archive After Midnight

**History · Mini · Grades 2–5** · `archive-midnight`

Set the oak, cottage and fountain years, then move the viewing year through the town. End in a museum with the Statue of Liberty timeline.

**Regression check** · Test all three valid cottage years on the torn page. The town must never show a building before its chosen year.

**Follow-up work** · Illustrate the statue being assembled in New York. Retain the NPS record link and the separate fictional practice label.

## 03 · Who Chased Whom?

**Latin · Mini · Grades 4–7** · `who-chased-whom`

Turn the two name rings to change the actors’ roles. Reverse their printed order, then direct the chase.

**Regression check** · The actor with –a must follow the one with –am. Equal endings cannot produce a valid chase.

**Follow-up work** · Extend the route around the garden and add a replay handle to scrub through the actors’ last run.

## 04 · Mystery at the Museum

**History · Mini · Grades 2–5** · `museum-mystery`

Rotate the cylinder and change the height of its track. Print a complete impression beside a worn one.

**Regression check** · Every surviving mark must agree. A missing mark gives no evidence. Verify that exactly one alignment remains in each puzzle.

**Follow-up work** · Add a raking light control to inspect groove depth. Keep the practice patterns distinct from real artifacts.

## 05 · The Gate of One and Many

**Latin · Mini · Grades 3–5** · `one-and-many`

Turn the label wheels and divide a convoy across two sidings. Dispatch one chest, several lamps and a library shipment.

**Regression check** · Both the number and the label must fit. Leave a correctly set wheel alone when repairing a split.

**Follow-up work** · Add individual wheel rotation to each wagon and a returning cart for an incorrect partial delivery.

## 06 · The Invention Relay

**History · Mini · Grades 3–6** · `invention-relay`

Mesh axles, insert a middle gear, replace the output wheel and hang a pendulum. Finish in Coster’s workshop.

**Regression check** · A gap stops every downstream wheel. A small wheel makes two turns for one crank turn. A missing pendulum leaves the final build incomplete.

**Follow-up work** · Add a side-by-side playback of two runs. Keep the gear example labeled as a simplified teaching model.

## Implementation notes for 07–10

These four mini games run on the shared field controls. Each has five challenges. The following modules are under `dist/`.

| # | Module | Specific check when making changes |
|---|---|---|
| 07 | `mosaic-game.mjs` | Turn the disk by dragging or by keyboard. Ensure an incorrect second tile leaves the first repair intact. |
| 08 | `map-beneath-game.mjs`, `chart-art.mjs` | Compare the house as well as the star and tower. Trace from either end. Keep the fictional surveys and Boston teaching diagrams labeled separately. |
| 09 | `courier-game.mjs` | The first two jobs lock one lever. In the finale the second parcel must be independently addressable. |
| 10 | `footsteps-game.mjs` | Drag a model to a place, undo it, then tap to replace it. Use Review to read each record without a time limit. The fourth challenge is assembled backward and played in chronological order. |

## 07 · The Mosaic of Many Colors

**Latin · Mini · Grades 3–6** · `mosaic-colors`

Assemble a sun mosaic. Rotate a tile, engrave its adjective ending and slide the tile into the matching border. Show the resulting seam.

**Five challenges** · One noun and color → change gender → change number → fit an object in a sentence → repair two cracked seams in an unfamiliar panel.

**Acceptance check** · Keep a valid tile fixed when its neighbor breaks. Validate gender, number and case against reviewed forms. Tile color must have a pattern and a spoken or printed name.

## 08 · The Map Beneath the Map

**History · Mini · Grades 4–8** · `map-beneath`

Register two versions of a harbor with a draggable overlay. Anchor it to surviving towers, fade between years and trace a vanished route with a pencil.

**Five challenges** · One anchor → rotate around a second → align scale → trace a route → place dated evidence along it.

**Acceptance check** · Check alignment at an unused landmark. Accept a trace in either direction within a tolerance. Start with a clearly fictional harbor. Require archival maps and a source for the historical transfer.

## 09 · The Courier’s Cases

**Latin · Mini · Grades 4–7** · `courier-cases`

Put an owner seal and a recipient seal on a parcel. Pull the lever and catch a parcel that takes the wrong chute.

**Five challenges** · One owner → one recipient → swap roles → repair just one seal → dispatch two linked parcels.

**Acceptance check** · Do not deduce a role from an ambiguous ending alone. Supply sentence context or choose distinct forms. Verify the correct parcel stays delivered during recovery.

## 10 · Whose Footsteps?

**History · Mini · Grades 3–6** · `whose-footsteps`

Unpack a traveler’s trunk. Pin objects to places, thread the route and sweep a spotlight over each period of a life.

**Five challenges** · Date one object → add a second place → handle a return visit → distinguish work from travel → mount a chronological display.

**Acceptance check** · Select a documented figure and primary collection before writing clues. Avoid inventing direct quotations, journeys or ownership. A missing year can stay a range.

## 11 · Echoes in the Forum

**Latin · Mini · Grades 4–7** · `forum-echoes`

Sweep a baton across an amphitheater to recruit a group. Set the verb ending and cue the cast. Sound ripples identify who actually sang.

**Five challenges** · Solo speaker → listener → third person → group with speaker → swap the narrator and conduct a reply.

**Acceptance check** · Visible pulses must convey the same information as the sound. Check that a shift of speaker changes the expected person while the performers stay put.

**Built** · In `forum-game.mjs`, cue Dot and Tally for the last three lines. Change the speaker and listen for the cue tones. The expected endings are *-ātis*, *-āmus* and *-ant*. Verify the stage lights and ripples with the sound muted. [Cantō forms](https://latin.cactus2000.de/showverb.en.php?verb=cantare).

## 12 · Same Day, Different Diaries

**History · Mini · Grades 4–7** · `two-diaries`

Link two diary panoramas with clock handles. Move the viewfinders behind buildings to see the event through each witness’s eyes.

**Five challenges** · One sight line → blocked view → synchronize clocks → isolate a shared event → preserve an unresolved detail.

**Acceptance check** · Keep unseen areas visibly obscured. Absence of a mention alone cannot disprove an event. Start with attributed fictional diaries and source both real accounts before adding them.

**Built** · In `diaries-game.mjs`, Dot and Tally report on a fictional parade from opposite sides. The fourth page accepts bells 1 and 4. Bell 5 hides both views. Neither the image nor its accessible name should reveal the cargo. Frame drag and keyboard controls were tested at 360 × 740.

## 13 · The Timekeeper’s Sundial

**Latin · Mini · Grades 5–8** · `timekeeper-sundial`

Turn a sundial to light the same theatre on three different days. Stage a walk or a dance with a ribbon of light.

**Five challenges** · Present → ongoing past → future → overlap with a second entrance → repair an unfamiliar two-action scene.

**Acceptance check** · The imperfect action spans the interruption. Verify the viewer can move the shadow by a single step and replay without a timer.

**Built** · In `sundial-game.mjs`, turn the dial to change the [first conjugation ending](https://dcc.dickinson.edu/grammar/latin/1st-conjugation). Drag either end of the ribbon or use the sliders. Any span starting before beat 3 and ending after it works for the interruption. Use Step to see the arrival and Rehearse for timed playback. The finale keeps the first interval beneath the second.

## 14 · Before the Headlines

**History · Mini · Grades 4–7** · `before-headlines`

Pin evidence to a moving wall of scenes. Join supported conditions and events with cords, then pull the handle to play the chain.

**Five challenges** · Trigger → background condition → branching result → broken link → mark an uncertain cause and follow a consequence.

**Acceptance check** · Chronology alone cannot validate a cord. Every supported link needs its own source. Keep plausible but disputed explanations visibly distinct.

**Built** · `headlines-game.mjs` links each cord to a source. The [London Museum](https://www.londonmuseum.org.uk/collections/london-stories/great-fire-of-london/) describes the bakery, spread and destruction. An oven spark is one possible explanation. Mark it with a dotted cord. [The National Archives](https://cdn.nationalarchives.gov.uk/documents/education/great-fire-of-london-pack.pdf) covers displacement and new building rules. These illustrations and summaries are teaching aids. Keep the cited sources available for students and educators.

## 15 · Root Raiders

**Latin · Mini · Grades 4–8** · `root-raiders`

Dig down to a Latin trunk, graft an English branch and pump water through the growing tree. Prune an unrelated look-alike.

**Five challenges** · Find a trunk → add a branch → split a compound → prune a false match → open a buried door through two word families.

**Acceptance check** · Use reviewed etymologies. A matching string alone must never open the door. Allow removal and regrafting without losing the rest of the tree.

**Built** · `roots-game.mjs` supports brushing, drag or tap grafts, reversible pruning and a cut slider. Compare the [carry family](https://membean.com/rootcasts/port-carry) with [water and leading in aqueduct](https://www.etymonline.com/word/aqueduct). The cut *aque | duct* highlights English word parts. The Latin sources are *aqua* and *dūcere* through *aquae ductus*. The fourth tree contrasts [sōl, sun](https://membean.com/roots/sol-sun/) with [solo, from sōlus via Italian](https://www.etymonline.com/word/solo). The final vault requires two valid grafts on each trunk. Tests try every assignment.

## 16 · Two Places, One Year

**History · Mini · Grades 4–8** · `one-year`

Slide two dioramas under one year drum. Set each event’s span, then expose a paired picture only where their dates overlap.

**Five challenges** · One shared year → overlapping intervals → a gap → uncertain boundaries → assemble a display from two regions.

**Acceptance check** · Allow every supported year in the intersection. A shared date must never create a causal arrow. Cite each region’s records separately.

**Built** · `gallery-game.mjs` uses calendar years inclusive of the starting and ending years. The models illustrate relative progress. They do not reconstruct construction phases. Each plaque links to a record.

- [New York City Landmarks Preservation Commission](https://s-media.nyc.gov/agencies/lpc/lp/2449.pdf#page=18) dates Brooklyn Bridge work from foundations in 1870 to opening in 1883.
- [UNESCO](https://whc.unesco.org/en/list/945) and the [Maharashtra Gazetteer](https://www.gazetteers.maharashtra.gov.in/cultural.maharashtra.gov.in/english/gazetteer/greater_bombay/places.html) document the Mumbai terminus, then Victoria Terminus, from 1878 to 1888.
- [Tower Bridge](https://www.towerbridge.org.uk/stories/timeline-the-construction-of-tower-bridge) documents 1886–1894. The [Eiffel Tower](https://www.toureiffel.paris/en/the-monument/history) documents 1887–1889.
- Try 1889 for the first exhibit, 1878–1883 for the second and 1884–1886 for the gap. Practice copies deliberately obscure the last Mumbai year and first London year, leaving 1887 in clear ink on both. The finale accepts any two distinct years from 1887 through 1889. Snapshots are temporary within the exhibit. The saved score persists.

## 17 · The Missing Ninth Banner

**Latin · Full · Grades 4–7** · `ninth-banner`

Restage witness notes with animal puppets and send a courier along the combined path. Missing evidence leaves a section of route unlit.

**Four chapters and finale** · Market quantities → gate number → garden roles → post office recipients → follow a fresh note to recover the ninth banner.

**Acceptance check** · Five scenes per chapter. Save district progress. Replay a contradictory instruction without erasing the other witnesses’ routes. Test the finale with all four district orders.

**Local playtest** · [The Missing Ninth Banner](../../dist/banner-game.mjs) has five scenes in each of five districts. Pack goods, flip number signs, place actors by dragging or tapping, then send parcels on rails. The last chapter combines two to four witness notes per route. Rewind only clears the current stop. The garden uses fictional stage names. The post office distinguishes the previous owner from the new recipient. See Dickinson’s [numerals](https://dcc.dickinson.edu/paradigms/latin/adj-card-numbers), [first declension](https://dcc.dickinson.edu/grammar/latin/1st-declension-case-forms) and [second declension](https://dcc.dickinson.edu/grammar/latin/2nd-declension-case-forms).

Finished all 25 scenes. Replayed the post office and finale on a narrow screen. Tests vary district order, check local rewind and exercise every parcel with every recipient. Have a Latin teacher review the text before recording Latin.

## 18 · The Great Exhibition

**History · Full · Grades 3–6** · `great-exhibition`

Build a walkable exhibition. Position working replicas, attach provenance tags and guide visitors through the collection.

**Four chapters and finale** · Travel routes → communication tools → scientific instruments → civic records → curate a visitor tour with unfamiliar artifacts.

**Acceptance check** · Five scenes per gallery or finale. Test accessible paths around moved cases. Source every artifact and allow several valid tours that present the evidence.

**Local playtest** · [The Great Exhibition](../../dist/exhibition-game.mjs) is a fictional museum spanning several centuries. Its twelve schematic models illustrate events. Each record dates the event described, independently of the model’s design. The room and its collection are fictional. Each gallery introduces exhibits, combines them, presents a blocked aisle with swapped labels, then asks for a chronological walk. The numbered cases determine visit order. Players can drag a case, tap two positions to swap or use First to change order. Each dated record links to evidence.

- Travel · [Wright Flyer](https://www.nps.gov/articles/wrightflyer.htm) and [Golden spike](https://guides.loc.gov/chronicling-america-golden-spike/introduction)
- Messages · [Telegraph](https://www.loc.gov/static/classroom-materials/industrial-revolution-in-the-united-states/documents/morse.pdf#page=1) and [Telephone](https://www.loc.gov/item/today-in-history/march-10/)
- Sky lab · [Jupiter’s moons](https://science.nasa.gov/jupiter/jupiter-moons/) and [Hubble](https://science.nasa.gov/mission/hubble/overview/hubble-timeline/hubble-history-timeline-full-text/)
- Archives · [Declaration](https://www.archives.gov/milestone-documents/declaration-of-independence) and [19th Amendment](https://www.archives.gov/milestone-documents/19th-amendment)
- Grand tour · [Spirit of St. Louis](https://pioneersofflight.si.edu/content/ryan-nyp-spirit-st-louis), [Phonograph](https://www.si.edu/object/nmah_855475), [Lunar module](https://science.nasa.gov/resource/eagles-return/), [Constitution](https://www.archives.gov/milestone-documents/constitution)

Finished 25 tours, including a recovery from wrong tags, blocked access and incorrect chronology. Verified both games save scores and unlock the finale on reload. Layout tests cover all positions for up to four cases on an empty floor plus the authored pillar puzzles. Both games still need educator review, screen reader and reduced-motion playthroughs and frame-rate measurement on school hardware.

## 19 · The Library of Living Latin

**Latin · Full · Grades 5–8** · `living-latin`

Bind the pages of a pop-up book. Attach each pronoun to an actor, adjust endings and stage linked events across page turns.

**Four chapters and finale** · Name the cast → track references → stage roles → sequence tenses → animate an unseen passage.

**Acceptance check** · Five scenes per chapter. Accept alternate word orders that preserve meaning. Reopening a page restores the cast and only invalidates dependent actions.

**Local playtest** · [The Library of Living Latin](../../dist/living-game.mjs) includes 25 books. Drag a ribbon or tap the word and player. Order moves the words while leaving the roles in place. Preview animates the chosen interpretation. The clock uses the verb form and the date word. The finale links the cast to later pages, and the map unlocks a short bonus reading with an English translation.

Review [pronouns](https://dcc.dickinson.edu/paradigms/latin/pronouns-demonstrative), [seeing](https://latin.cactus2000.de/showverb.en.php?verb=videre), [greeting](https://www.latin-is-simple.com/en/vocabulary/verb/204/) and [time words](https://liturgyscholar.ca/wp-content/uploads/2024/08/Stout-1917-Latin-in-the-Latin-Class.pdf#page=33) with a Latin teacher. Names are stage roles. Narration is English.

## 20 · The Lost Front Page

**History · Full · Grades 5–8** · `lost-front-page`

Run a newsroom letterpress. Mount picture blocks, connect them to evidence reels and pull a proof. Unsupported claims leave blank gaps.

**Four chapters and finale** · Set the date line → inspect maps → compare testimony → trace a disputed claim → print a corrected edition.

**Acceptance check** · Five scenes per chapter. Allow qualified language for uncertainty. Preserve source links through corrections and never require a claim that exceeds the evidence.

**Local playtest** · [The Lost Front Page](../../dist/front-game.mjs) has 25 proofs. The classroom newspaper reconstructs the Wright brothers’ December 1903 flights and the reporting errors that followed. The map plots distance from the starting rail on a linear scale. Its landscape is illustrative. Move the flag, use the slider or fine-tune by a foot. Changing one block preserves other printed lines. A corrected newspaper remains available on the finished map.

Compare the [telegram](https://www.loc.gov/static/classroom-materials/inventive-wright-brothers/documents/telegram.pdf) with the [Library of Congress account](https://www.loc.gov/item/mcc.061/). Accept the wire’s 57 seconds as an attributed report only. The archive and [flight markers](https://www.nps.gov/places/3-four-powered-flights.htm) support 59 seconds. The [Park Service lesson](https://www.nps.gov/teachers/classrooms/the-wright-brothers-first-flight-fake-news.htm) explains the faulty report and the January correction. The record cards are paraphrases.

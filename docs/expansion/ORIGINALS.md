# Original arcade review

This review covers the 29 titles present before the 53-game expansion. The local changes retain route IDs and the catalog score history. These titles count once each. The refreshed activities bring the local build to the same 82-game total.

## Eleven updated games

| Game | Player action | Browser result at 360 × 740 |
|---|---|---|
| Two True Clues | Connect each useful note to both matching neighbors. Remove a pin without clearing the other links. | Five cases, 40 XP after an irrelevant pin |
| Pause for Applause | Repair a scrambled script, stamp an end mark and conduct the last beat. Replay the actual delivery. | Five lines, 40 XP after performing too early |
| Royal Atlas | Rotate the chart, place all four symbols, then trace courses across the water. | Five charts, 50 XP. Used both corner approaches, undo and desktop pointer controls |
| Treasure Trail | Split a fraction wheel and light, add or remove sectors. | Five caches, 30 XP with hints on both shaded prompts. Verified the diagram label |
| Ratio Rush | Change a distance or count on a measuring scale. Test the raft against the course. | Five crossings, 40 XP after undershooting a flag |
| Function Summit | Move a climbing anchor in two dimensions to evaluate a function or find a vertex. | Five climbs, 50 XP |
| Cropling Crates | Load individual creatures, return a mismatch or swap a packed piece. The cart rolls away on success. | Five orders, 40 XP after changing one creature |
| Dot and the Lantern Line | Assemble full labels or load pictures in order. Letter pairs move on a single tile. | All 25 deliveries. Changed mat to map in place. 40 XP followed by four 50 XP chapters |
| The Runaway Stage | Arrange actors, actions, motions and props. Use the shared performance strip and run the five-cue finale. | All 25 stages. Five 50 XP chapters, including creeps and leaps |
| The Bell That Rang Twice | Pin actual phrases, move a timeline, operate a bell model and compare a wall echo with a departing ferry. | All 25 stages. Five 50 XP chapters, including a second witness and reversed proof order |
| Sound Garden | Plant two pictures in pots and water the pair. Remove just the mismatched picture. | All five flowers. Kept pen and replaced hen with pin. 10 XP, with fast play counted as practice |

These are 115 stages across eight mini games and three full games. The three math scenes retain the original randomized models and welcome recordings. The global XP and best-score records use the same game IDs. Earlier quiz attempts have no individual chapter records to import. The planting exercise still requires hearing the complete set before a first-try match earns a crown. The new theater uses a simplified three-beat convention for these readings. It is not a general rule for spoken English.

## Eighteen games retained

The catalog review found dedicated play scenes for these games. Their mechanics already give players control of an object or character. They were not replayed in this review. The next checks are suggestions for classroom playtesting.

| Titles | Existing action | Check next |
|---|---|---|
| Crown Count, Number Slasher, Castle Climb | Jump, slash and move Leo through a tower | Touch accuracy and readability during fast motion |
| Royal Architect, Equation Forge | Change building geometry and balance a forge | Whether a child can repair just one move |
| The Great Goose Chase, The Cloud Isles, The Sleeping City | Operate story machines and cross obstacles | Resume and replay on classroom hardware |
| Royal Orders, The Jester’s Mix-up, The Clockwork Workshop | Program movement, debug instructions and trigger events | Explain which instruction caused a misstep |
| Royal Codebreaker, Tally’s Treasury, Drawbridge Logic, The Royal Parade | Manipulate picture codes, variables, gates and formations | Accessible labels, alternative solutions and undo |
| Word Winch, Keys of the Kingdom, Leo’s Letter Run | Change sounds and type to move the story | Keyboard layouts, replay and responsive controls |

## Engineering handoff

- [Original game tests](original-games.test.mjs) check evidence sets, performance combinations, both corner paths, 1,500 randomized math challenges per run, single-use pieces, delivery labels, alternate verbs and evidence strips. [Catalog tests](catalog.test.mjs) check every route and cover, including all original titles.
- [Piece rack](../../dist/piece-rack.mjs) supports tap, drag, keyboard activation, undo and replacement. [Festival styles](../../dist/festival-repairs.css) reuse existing paintings. [Math scenes](../../dist/math-trips-game.mjs) use the existing generators. No active title falls back to the old quiz screen.
- The cable car uses a timed arrival with a final paint for browsers that skip animation frames. A previous local session cached the earlier winch module. The full delivery run passed in a fresh preview. Check a new deployment with both a fresh browser and an existing tab.
- Check a real touchscreen, screen reader, reduced motion, idle CPU use and frame timing. Review stage intonation, the choice of supporting phrases and math explanations with teachers. The hidden preview supported interaction and bounds checks but did not provide screenshots.

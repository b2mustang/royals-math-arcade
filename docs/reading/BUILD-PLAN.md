# Kingdom Heights arcade build queue

**Continue development in the [complete arcade expansion plan](../ARCADE-EXPANSION.md).** Its 53 additional games start with Latin and History. This page records the original nine builds.

**Original queue** · Implementation complete through 09. Continue with device and classroom review below. Check the [Pages deployment history](https://github.com/b2mustang/royals-math-arcade/actions/workflows/pages.yml) for the live revision.

This is the shared handoff. Work in numbered order, including the two optional extensions from the original [design](PLAN.md). Continue with the earliest unfinished row. Record progress here when a playable slice, test or blocker changes the next action. Do not infer publishing from a working local preview.

| # | Game and route after #play/ | Type · subject · grades | Local status |
|---|---|---|---|
| 01 | Word Winch · `word-winch` | Mini · Reading · K–2 | Done locally |
| 02 | Sound Garden · `sound-garden` | Mini · Reading · Pre-K–K | Completed in browser |
| 03 | Dot and the Lantern Line · `lantern-line` | Full · Reading · K–1 | Completed in browser |
| 04 | Two True Clues · `two-true-clues` | Mini · Reading · 1–3 | Completed in browser |
| 05 | The Bell That Rang Twice · `bell-mystery` | Full · Reading · 1–3 | Completed in browser |
| 06 | Pause for Applause · `pause-for-applause` | Mini · Grammar · 1–3 | Completed in browser |
| 07 | The Runaway Stage · `runaway-stage` | Full · Grammar · 2–4 | Completed in browser |
| 08 | Cropling Crates · `cropling-crates` | Mini · Math · Pre-K–1 | Completed in browser |
| 09 | Royal Atlas · `royal-atlas` | Mini · Geography · 1–3 | Completed in browser |

## How to resume

1. Start in the checkout containing this file. Check `git status -sb` and the log below before editing. The implementation branch was `docs/reading-adventures`. Word Winch and the arcade voice rollout were already present as local changes. Preserve both and any concurrent work. A different checkout needs the actual changed and untracked files as well as this plan.
2. Read [the design](PLAN.md), [Word Winch implementation](WORD-WINCH.md) and [audio guide](../audio/README.md). Use original Kingdom Heights characters and situations. See [research notes](CD-ROM-NOTES.md) for context.
3. Use `dist/quest-shell.mjs` for rounds, chapter selection, exit and XP. Register playable games in `dist/arcade.mjs` with cover, subject, grades, game type, launcher and help, and add styles in `dist/index.html`. Keep previous score keys. Retire a subject's coming-soon screen only once playable.
4. Run `node --test docs/reading/*.test.mjs docs/audio/*.test.mjs` and `git diff --check` in the repo. Serve `dist` over local HTTP. Check the route, subject and filters, complete a round, miss and recover, try help, mute, replay, keyboard, touch-sized controls, reduced motion and narrow layouts. Record what actually ran and leave unverified checks explicit.
5. Update the status, next action, changed files, evidence and limitations here. Keep unpublished work identifiable. A push to main triggers the Publish the arcade workflow.

## What to build

Each mini game needs five playable challenges with variation. Full games need four five-level chapters plus a five-level finale with a narrative ending. Keep assisted progress possible, reserve a crown and 10 XP for independent mastery, and offer fresh practice after help. Keep words still during animation, include visual alternatives and allow unlimited thinking time. Use the approved prerecorded narrator, the existing arcade sound controls and local SimpliGen cover art. Aim for smooth 60 fps motion. Check actual performance separately from logic tests.

- **02 Sound Garden** · Hear three picture names. Select the only matching pair by onset. Replay freely, show the contrast after a miss, offer a model and grow a flower for each correct pair. A quiet print round must not claim listening mastery.
- **03 Dot and the Lantern Line** · Reuse Word Winch’s depot and art. Follow with Tin Roof Crossing (vowels), Misty Cut (digraphs), Lamplighter’s Bend (ordered directions) and Last Light (mixed transfer). Light the route and build an illustrated travel log. Let assistance unlock the finale.
- **04 Two True Clues** · Give a parcel three possible senders. Two independent lines should uniquely identify one sender. Remove either and show both remaining possibilities. Reuse this evidence logic in 05.
- **05 The Bell That Rang Twice** · Sequence the tower steps, hear the canal witness, learn bell parts, compare signals at the lock and replay the night using evidence. Let players test the echo explanation. Use captioned pulses for both bells.
- **06 Pause for Applause** · Contrast a spoken statement, question and exclamation with matching facial reactions and text cues. Let players change the mark and hear the change. Reuse the delivery controls in 07.
- **07 The Runaway Stage** · Direct casting, action, scenery and delivery. In the finale chain five cues, watch them play and repair one in place. Include unscored rehearsal and allow equivalent actions.
- **08 Cropling Crates** · Use the arcade’s Croplings. Sort by visible traits, pack quantities, continue repeating patterns and replace a missing item. Include non-color cues.
- **09 Royal Atlas** · Orient a fictional map, interpret its key, use compass directions and steer a supply boat to named docks. Verify routes under every supported rotation.

## Work log

- **01** · Word Winch is playable. The approved voice is bundled with the arcade. The previous check passed eight automated tests and opened 21 games. No release was made.
- **02 started** · Local cover and voice production started. Reuse the visible picture vocabulary and reviewed single words in `dist/assets/winch` and `dist/winch-lines.mjs`.
- **02** · Added `garden-engine.mjs`, `garden-game.mjs`, `adventures.css`, a local SimpliGen cover (job `7a0b5078-f77e-4d8a-a88c-dc1bfdcf5660`) and seven recorded guide cues. The same Word Winch pictures and sound files supply 15 named objects. Nine tests pass, including 100 seeded rounds. Verify the game in the browser before release.
- **03** · Added `adventure.mjs`, `lantern-game.mjs`, 25 deliveries and 36 recorded cues. Shared shell retains the four lights in memory if storage fails. The cover is SimpliGen job `070fe1be-7fb2-440b-9346-974d86a4929f`. Replaced an unrecorded target after running the alignment test. Still needs browser checks.
- **04** · `clues-game.mjs` and five recorded cues. The pin test covers 40 shuffled sets of five parcels, including removing either pin. SimpliGen job `d073d93c-59f7-4a13-aa30-4964f6666965`.
- **05** · `bell-game.mjs` adds 25 tasks, captioned bell playback, a fixed echo alternative, two voiced accounts and a local Gazette ending on return to the map. Tested shuffled solutions and evidence. SimpliGen job `7cd48450-f100-4360-8ba3-3ebe383e7d96`.
- **06** · `applause-game.mjs` opens Grammar. All 15 voiced sentence variants were auditioned. Tests check every cue and direction. Use the optional third argument of `promptLine` to play the same readings in 07. SimpliGen job `3fbd37b9-66b6-46b5-82fa-3972a3e1f095`.
- **07** · `stage-game.mjs` includes free rehearsal on the map, a 25-cue show, alternate verb checks, spoken lines and one-at-a-time repairs during the final performance. Cast and props currently use animated system pictographs over painted scenery. SimpliGen job `8ca9e354-bbc4-4217-9789-3b8a2447f866`.
- **08** · `crates-game.mjs` draws the existing animated Croplings, with five narrated orders and text fallbacks for missing images. Tested 100 sets for quantities and repeats. SimpliGen job `464fac7d-fad6-457f-bc80-038ebb94159c`.
- **09** · `atlas-game.mjs` opens Geography, with a fictional island map, a rotating compass and two valid routes to each corner. Tested four rotations, route endpoints and 100 orders. SimpliGen job `7687d82e-c977-4b0d-99cc-1a404a0e9db0`. All 17 reading and audio checks passed. Dot now carries the printed word for cargo without a picture.
- **Integration** · Added `adventure-cast.mjs` to animate Leo, Marigold, Tally, Dot and Fennel from the existing character art. Smaller props and some roles still use system pictographs. Added Dot’s illustrated log and checked that it appears after Last Light. Fixed narrow background panels and separated number shortcuts from answer text. Sound Garden counts each name heard to completion, including individual replays.

## Verified handoff

The original handoff ZIP is based on `2952557715a3f02ecdb4f4055f8b8173e699cdae`. If resuming from the separate handoff ZIP, extract its files into a **clean checkout of that revision** so unchanged dependencies are present. Review local edits before combining this work with another branch. The package includes the earlier Word Winch and voice changes that this queue depends on. It contains no Git history.

Run `python -m http.server 8265 --bind 127.0.0.1 --directory dist` from the project root. Open `http://127.0.0.1:8265/#library` and use the routes in the table. To test fresh progress, use an unused local port or a fresh browser profile.

- Played through all 100 challenges in 02–09 in the local browser. All three full games reached their endings. The bell mystery kept a 4/5 assisted stop through a reload and unlocked its finale. Verified the echo alternative, both witnesses, five-cue performance, rewind, rehearsal, alternative verbs and Dot’s journal.
- Checked feedback after an incorrect reading in Pause for Applause. A muted Sound Garden match plus four listening matches gave five flowers and four crowns. Completed Cropling Crates at 320 pixels. Finished Royal Atlas with a keyboard selection, alternate path and turned map. Checked narrow layouts, the Reading type filters, and both new subject pages. No browser errors appeared in the playthrough.
- The eight new MP3 files contain 92 indexed cues from the selected narrator. These include instructions, witness accounts and sentence variants. Some puzzles still rely on reading. Covers are in `dist/assets/covers`. The SimpliGen job IDs are in the work log.
- Recheck on a physical touch device, with reduced motion enabled, and on school hardware for the 60 fps target. Test the full grade and game filter matrix. Have an educator review the reading levels, recordings and whether children can explain the evidence. These checks are still open.
- Possible polish from the design includes custom prop art for the theater, more animated illustrations for the bell timeline and additional transfer examples for Dot.

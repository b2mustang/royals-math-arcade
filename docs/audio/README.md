# Royals Arcade audio

Open [the Listening Room](../../dist/assets/audio/index.html) from a local checkout or visit [the published player](https://b2mustang.github.io/royals-math-arcade/assets/audio/). Choose a theme, then play an effect or fanfare over it. Repeat restarts the recording from the beginning. The themes have no custom loop points.

The collection in `dist/assets/audio/` contains 17 music tracks (one per game and the arcade theme), 19 effects and two fanfares. All 38 recordings are 44.1 kHz, 16-bit stereo WAVs, which the player loads.

[The cue list](../../dist/assets/audio/queue.json) records prompts, seeds and requested durations for Stable Audio 3 Medium. Each WAV has a matching JSON file with the model revision, render settings and edits. For exact playback duration, divide `output_frames` by `sample_rate`. Some effects have a shorter lead-in than the original render.

## Narration

The first fourteen [expansion games](../ARCADE-EXPANSION.md) use English welcomes and replayable instruction clips indexed in `dist/narration-lines.mjs`. They share the arcade theme. Latin vocabulary is printed. Have a teacher review the language and pronunciation before adding spoken Latin.

Root Raiders and Two Places, One Year have welcome audio and shared feedback. The garden opening uses the first sentence of Sound Garden. The gallery uses the clock line from The Archive After Midnight. Sound blocked the two new guide recordings. Written prompts and the Demo button cover the ten levels. The `welcomeOnly` setting in `field-kit.mjs` labels the replay control and avoids repeating the opening automatically. Dedicated level narration remains open.

The Missing Ninth Banner, The Great Exhibition, The Library of Living Latin and The Lost Front Page each include a welcome, five chapter guides and a finale in the same voice. Use Hear for the current chapter and Demo to repeat the moving example. The `chapterGuide` flag keeps the chapter line from repeating on each new scene. The written clues vary by scene.

Coastline Carousel, Sand Table Kingdoms, Capital Express, The Grid Glider, The River That Chose Its Road, Pack for the Planet and The Midnight Mailboat each have one welcome and five English instructions in the same voice. The game ID selects the welcome and `step0` through `step4` select the challenge guides. Beyond the Atlas and Where Should We Build? each use a welcome, five chapter cues and an ending. All nine games remain playable with the sound off. The ocean naming prompt invites children to speak aloud. The game does not record or score speech.

The playable games use the female narrator chosen for Word Winch, recorded with OpenAI Sound. The arcade loads MP3s from [voices](../../dist/assets/audio/voices) as needed. No browser text-to-speech service, microphone or account is needed to play them.

The **Narrator** book button stores the player's preference independently of Music. On compact layouts it moves next to the game controls. The game sound button mutes speech too. Word Winch and Keys of the Kingdom keep their dedicated controls.

- Mini games have a short spoken guide and feedback. Text instructions and visual hints remain available. The narrator does not read every menu, correction or randomized challenge.
- The illustrated adventures play each page in sequence as the player advances. Keys of the Kingdom uses the words displayed above the keys for every playable story beat.
- The Great Goose Chase reads place and level introductions. The balloon, beanstalk, clock and chase questions combine recordings of numbers and phrases. The mill leaves the changing stones visual. **Read to me** repeats the current cue.
- Sound Garden reuses Word Winch picture names. Use the listening controls to hear all three for a crown. Dot has a separate word bank. The bell mystery offers both witnesses as text and speech.
- Pause for Applause and The Runaway Stage share 15 voiced readings. Route delivery prompts to the Pause for Applause recording bank. Cropling Crates and Royal Atlas include spoken directions.
- Word Winch keeps its spelling prompts and optional ticket reading. Hearing a ticket counts as help.

[Recording boundaries](../../dist/narration-lines.mjs) and [Word Winch cues](../../dist/winch-lines.mjs) give start and duration in seconds. Record new text before changing a narrated page or beat. Run `node --test docs/audio/*.test.mjs docs/reading/*.test.mjs` and listen to edited cues in the game. Keep the gapless MP3 metadata to preserve the offsets.

The six Grammar mini games in [the expansion](../expansion/GRAMMAR.md) each have a recorded welcome and five stage cues. In The Comma Café, the five cues are the actual orders. Use Hear to replay a stage. The visible script and controls also work with narration off.

The Royal Rewrite and The Quill and the Crown each have a welcome, five chapter guides and a closing line. The latter uses `quill-lines` for all 25 spoken lines and the unlocked play.

[Reading](../expansion/READING.md), [Typing](../expansion/TYPING.md) and [Coding](../expansion/CODING.md) add 99 welcome, stage, chapter and closing cues plus ten spoken syllable parts in `spring-parts`. Rhyme Harbor also uses the Word Winch bank. The Echo Telegraph plays the five recorded messages and reuses parts of those tracks for word replay. Check the cuts in `dist/type-scenes-game.mjs` if any messages are rerecorded. The transcript is available during play.

## In the games

The games play smaller copies: an AAC `.m4a` beside each WAV, trimmed of silence at both ends and set to a shared loudness. [make-game-audio.py](make-game-audio.py) makes them from the WAVs (on a Mac, with numpy); run it again whenever a WAV changes. A browser that can't play AAC gets the WAV instead.

[`dist/sound.mjs`](../../dist/sound.mjs) plays them all through one audio context:

- **Music.** The library and progress pages play *Through the Crown Gate*; each game plays its own theme on a loop, crossfading as you move between them. The music button in the top bar turns every theme on or off and is remembered on the device. A game's own sound button also silences its theme. Fanfares lower the music while they play, and narration lowers it for the duration of each line.
- **Effects.** Each game keeps its drawn sounds for small things (clicks, ticks, steps) and uses a recording for the big moments: a right answer (`correct`), a wrong one (`try-again`), a finished level (`floor-clear`) and a finished chapter (`victory`), plus each game's own cues: Leo's jumps, swings, shields, armor and cheers in Castle Climb; swings and clanks in Number Slasher; doors, jumps, bumps and the lamb's rescue in Royal Orders and The Jester’s Mix-up; Tally's hoot in Royal Architect and Tally’s Treasury; the brass key in Keys of the Kingdom; and the hammer, crate and armor in Equation Forge. Until a recording has loaded, the game plays its drawn sound instead.

Treasure Trail, Ratio Rush and Function Summit keep the original narrated welcomes and music. Their playable scenes add movement effects from the shared sound library. Crown Count has music and narration. `land`, `run` and `menu-select` aren't used yet.

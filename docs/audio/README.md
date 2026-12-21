# Royals Arcade audio

Open [the Listening Room](../../dist/assets/audio/index.html) from a local checkout or visit [the published player](https://b2mustang.github.io/royals-math-arcade/assets/audio/). Choose a theme, then play an effect or fanfare over it. Repeat restarts the recording from the beginning. The themes have no custom loop points.

The collection in `dist/assets/audio/` contains 17 music tracks (one per game and the arcade theme), 19 effects and two fanfares. All 38 recordings are 44.1 kHz, 16-bit stereo WAVs, which the player loads.

[The cue list](../../dist/assets/audio/queue.json) records prompts, seeds and requested durations for Stable Audio 3 Medium. Each WAV has a matching JSON file with the model revision, render settings and edits. For exact playback duration, divide `output_frames` by `sample_rate`. Some effects have a shorter lead-in than the original render.

## In the games

The games play smaller copies: an AAC `.m4a` beside each WAV, trimmed of silence at both ends and set to a shared loudness. [make-game-audio.py](make-game-audio.py) makes them from the WAVs (on a Mac, with numpy); run it again whenever a WAV changes. A browser that can't play AAC gets the WAV instead.

[`dist/sound.mjs`](../../dist/sound.mjs) plays them all through one audio context:

- **Music.** The library and progress pages play *Through the Crown Gate*; each game plays its own theme on a loop, crossfading as you move between them. The music button in the top bar turns every theme on or off and is remembered on the device. A game's own sound button also silences its theme. Fanfares lower the music while they play, and Keys of the Kingdom lowers it further while the story is read aloud.
- **Effects.** Each game keeps its drawn sounds for small things (clicks, ticks, steps) and uses a recording for the big moments: a right answer (`correct`), a wrong one (`try-again`), a finished level (`floor-clear`) and a finished chapter (`victory`), plus each game's own cues: Leo's jumps, swings, shields, armor and cheers in Castle Climb; swings and clanks in Number Slasher; doors, jumps, bumps and the lamb's rescue in Royal Orders and The Jester’s Mix-up; Tally's hoot in Royal Architect and Tally’s Treasury; the brass key in Keys of the Kingdom; and the hammer, crate and armor in Equation Forge. Until a recording has loaded, the game plays its drawn sound instead.

Crown Count and the three quiz games (Treasure Trail, Ratio Rush, Function Summit) play their themes only; they have no sound effects of their own yet. `land`, `run` and `menu-select` aren't used yet.

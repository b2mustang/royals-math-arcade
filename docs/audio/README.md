# Royals Arcade audio

Open [the Listening Room](../../dist/assets/audio/index.html) from a local checkout or visit [the published player](https://b2mustang.github.io/royals-math-arcade/assets/audio/). Choose a theme, then play an effect or fanfare over it. Repeat restarts the recording from the beginning. The themes have no custom loop points.

The collection in `dist/assets/audio/` contains 17 music tracks (one per game and the arcade theme), 19 effects and two fanfares. All 38 recordings are 44.1 kHz, 16-bit stereo WAVs. Only the player loads them. Gameplay is unchanged.

[The cue list](../../dist/assets/audio/queue.json) records prompts, seeds and requested durations for Stable Audio 3 Medium. Each WAV has a matching JSON file with the model revision, render settings and edits. For exact playback duration, divide `output_frames` by `sample_rate`. Some effects have a shorter lead-in than the original render.

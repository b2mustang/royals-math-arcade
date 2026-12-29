# Word Winch

Open `#play/word-winch` from the arcade or choose Reading → Mini Games. Run `node --test docs/reading/winch.test.mjs` from the project root. Append `?frameStats` before the hash to sample the scene's draw rate.

The ride has five stops. Each has three variants with two swaps and one picture ticket per variant. A retry changes only the current stop. The last 15 completed attempts are kept locally under `kh-royals-word-winch-practice-v1`. Each records the stop, variant and three task outcomes. Hearing a word prompt is free. Requesting ticket narration, using a hint or missing a choice makes that stop practice. Completing the ride saves 10 XP per crown in the arcade.

The game uses a prerecorded female narrator from Sound. All 66 cues are in `dist/assets/audio/voices/word-winch.mp3`. The times in `dist/winch-lines.mjs` select complete prompts, individual words, short directions and tickets. Slow replay separates words by 550 ms and preserves their recorded pitch. If the track fails to load, picture clues and hints remain available. Speech is optional. There is no microphone input, individual sound recording or listening assessment. Teacher review and playtesting with early readers are still pending.

## Art sources

The game uses the arcade’s existing Leo, Dot and Tally rigs. The cabin, wheel, crank and lanterns are animated in the scene. The cover and background use the local SimpliGen SDXL High Quality preset, as do the picture clues. The table gives the Gallery job ID of each selected painting. WebP editions are in `dist/assets/winch`, with the cover in `dist/assets/covers/word-winch.webp`.

| Asset | SimpliGen job ID |
| --- | --- |
| valley | `68dd2c2b-343f-46cf-afce-61c09853c895` |
| cover | `235c363f-8a30-449c-9511-eb14d058522c` |
| map | `34128b50-61f2-4331-a7dc-55560ccc060a` |
| mat | `213f67a4-426a-4598-b41e-7a9f2ec168bb` |
| tap | `8069ad40-d0a1-4b2e-a503-eb38905dc146` |
| cap | `00c3ae0e-255c-4505-bd14-2a697cb2c632` |
| cat | `b5b8b917-815a-4170-b147-1f48940e7d33` |
| hat | `aa419d71-d8df-4204-82cd-6d5b71d5ffb8` |
| pen | `db866446-10ac-4e14-80f5-6f838463dd85` |
| hen | `c332c8b6-e123-4e57-8f67-8f076c4d708c` |
| net | `4dc03862-9539-43e5-9bf1-a9390410d8be` |
| jet | `958904b2-b0cb-4e20-940f-6781b0174dc8` |
| pin | `0fad3c11-75c9-4025-b7e6-478a9ea93972` |
| pig | `e9fc0da0-76da-42cb-ac15-5bcf6289e2bf` |
| wig | `716e6e83-44e0-46c0-ad3d-3a66309019bf` |
| bin | `3b518149-d77e-4f5e-a0c2-628c608c21e7` |
| bat | `415c2651-4fa6-4911-b21b-d86c9a41a23b` |
| bag | `4b1d82cf-a3ea-4259-8c18-d82d3b11173c` |
| bed | `be5ee022-1fa6-41d4-9fa5-3afe58d300a6` |
| fan | `69db032d-cc88-4c0e-a277-c2f9b446b97c` |
| fin | `b939ae48-b52d-4bfc-994e-a6a258e7faef` |
| red | `195830f0-aa86-444c-959c-f1bc7098f55d` |
| big | `ee91fa9b-b622-4e23-8f2e-51c1c2328427` |

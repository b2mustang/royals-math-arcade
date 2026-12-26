# Leo's Letter Run: game plan

A touch-typing game for grades 1–6, in the spirit of *Mario Teaches Typing* (1992) and set in Leo's world. Written 25 December 2026. It sits beside [Keys of the Kingdom](../keys-of-the-kingdom), which teaches typing by telling a story. This one teaches it by running.

The Great Blot, an enormous blob of ink, has gobbled up the king's mail on the night before the Royal Jubilee. Leo is the royal courier. Every key a child presses makes him run, leap or slash, and every mile wins some of the mail back.

## What the 1992 game was

Interplay made it for DOS, with later Windows and Mac editions. The player picks a character, who runs from left to right and stops at whatever is in the way. The right key gets them past it.

| Part | What you type | What happens |
|---|---|---|
| First | Single letters | A run along the ground, hitting blocks and hopping on enemies |
| Second | Words | A swim with something chasing from behind |
| Third | Sentences | A castle with hazards |
| Last | A page of text | A plain worksheet |

It had lesson sets that add keys a row at a time, a picture of which finger to use, a speed goal in words a minute, and a report with accuracy, speed and problem keys.

### What's worth keeping

- **One key, one move.** Typing is the controller, so nobody has to stop playing to practice.
- **Letters, then words, then sentences**, each in its own place with its own kind of moving.
- **Fingers shown on screen**, and keys added a row at a time.
- **A report** that names the keys to work on.

### What to do better

Reviewers liked the variety and the real sentences. Their complaints became our list:

| Complaint | What we did |
|---|---|
| The character ambles along however fast you type | Type ahead and Leo speeds up. A steady beat gives a smoother cart ride |
| No score and nothing to work towards | Crowns, postmarks, a Post Book of best results, and a story with an ending |
| The same letters over and over | 25 different miles, and the keys a child misses turn up more often |
| Nothing at stake | The ink can chase you, at a speed set by your own typing |
| The last part is a dull worksheet | The last part is the Great Blot |

## The routes

Any order, five miles each. All four postmarks open the last one.

| Route | You type | What Leo does | The five miles |
|---|---|---|---|
| Meadow Road | Single keys | Runs, slashing and leaping. Left-hand keys are on the ground and right-hand keys are in the air | Home row, top row, bottom row, capitals, numbers |
| The Rooftops | Words | Runs a roof for each word. **Space is the jump** | Home row words, top row words, every letter, names, long words |
| The Crystal Mine | Sentences | Rides a cart with the lamb. Every key is a push, every word lights a lamp and every sentence hops a gap | First phrases, longer phrases, periods and commas, true facts, riddles |
| Market Street | Names, numbers and marks | Writes each address and posts it. The neighbor opens the window to say thank you | Names, house numbers, full addresses, shops and signs, postcards |
| The Great Blot | A bit of everything | Bats his ink back until he hiccups up the mail | Hiccup, a mouthful, the long story, lost and found, the letter |

## The secret

The Blot took everyone's letters because nobody had ever sent him one. On the last page there is nothing to fight. The child types *him* a letter, and he turns from midnight purple to royal blue. He becomes the post office's ink keeper. The cover and the first story don't give this away.

## How it plays

- **A wrong key only waits.** No lives, no game over and no Backspace. The hint names the finger to use.
- **The crown is for care, not speed:** 95% of keys right first time, worth 10 XP.
- **Pace is a separate choice.** In Stroll nothing chases you. In Trot and Gallop the ink follows at a share of the child's own usual speed, so it suits a beginner and a quick typist alike. Getting splashed costs a streak and nothing else.
- **Tricky keys come back.** The game remembers misses for each key, fades old ones, and slips those keys into later miles.
- **The Post Book** shows the best accuracy and speed for all 25 miles, and which keys to practice.
- **Helpful messages** for Caps Lock, a missing Shift and a Shift held too long.
- **Works on a phone** by tapping the keys on the screen, and with less motion for anyone whose device asks for it.

## Keeping it ours

The 1992 game is the inspiration, not the blueprint. The story, characters, names, art, words, levels and code are original. There are no turtles, pipes, brick or question blocks, no swim and no crushing castle, and its name never appears in the game.

The closest overlaps are typing a key to get past something in the way, and going from letters to words to sentences. Both are common in typing games.

## Code

Built on the quest shell and the map screen the Cloud Isles and the Sleeping City use. It shares the finger chart with Keys of the Kingdom through `keys-engine.mjs`, which gained the marks above 2, 3, 4, 5 and 7.

| Part | File |
|---|---|
| Lessons, scoring, the chase, the memory for tricky keys | `letter-engine.mjs` |
| Words, sentences, neighbors and postcards | `letter-words.mjs` |
| The scene, keyboard, paws and word line all routes share | `letter-kit.mjs` |
| Drawings | `letter-art.mjs` |
| The five routes | `letter-road.mjs`, `letter-roofs.mjs`, `letter-mine.mjs`, `letter-street.mjs`, `letter-blot.mjs` |
| The story, the map and Post Book, and the game itself | `letter-story.mjs`, `letter-map.mjs`, `letter-game.mjs` |
| Styles | `letter.css` |

To add words, edit `letter-words.mjs` and run the check. It fails if a word uses a key its mile hasn't taught.

## Where it stands

Built and played through on December 25, 2026.

- `check-letters.mjs` makes 5,000 miles and types every key. It checks that each mile only uses keys it has taught, that the scoring is right, that steady typists almost never get caught, and that missed keys come back more often.
- A test player finished all 25 miles in the browser at desktop size. It also finished the first four routes at phone size by tapping the on-screen keys, and the Blot's route at phone size with key presses.
- One mile of each route was played with reduced motion. Caps Lock, Shift, wrong keys, Backspace, getting caught, and leaving in the middle were each tried.

No child has played it yet, so the chase speeds, the length of a mile and the 95% crown are still a guess. It hasn't been tried on a real phone or tablet, only at that size.

No new sounds or music were added. It uses the arcade's own. What could be painted later is in [ART.md](ART.md), and numbers 417–454 of the art brief's Batch 2.

## Sources

I didn't play the 1992 game. This comes from:

- [The Game Hoard](https://thegamehoard.com/2025/03/05/month-of-mario-mario-teaches-typing-pc): how each part plays, and most of the complaints
- [Super Mario Wiki](https://www.mariowiki.com/Mario_Teaches_Typing): the parts, characters and lesson sets
- [Wikipedia](https://en.wikipedia.org/wiki/Mario_Teaches_Typing): dates, makers and reviews

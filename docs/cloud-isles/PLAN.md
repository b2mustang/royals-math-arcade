# The Cloud Isles: game plan

A math adventure for grades 4–7, in the spirit of *Math Blaster: Ages 9–12* (1997) and set in Leo's world. Written 24 December 2026. "The Cloud Isles" and the isle names are working titles.

Leo flies the royal airship to four floating islands. Each island is its own arcade game about one kind of math, and together they lead to a storm dragon at the end.

## Where it stands (25 December 2026)

All five stages are built. Everything is drawn in code, so nothing is waiting on painted art. What could be painted later is in [Batch 2 of the art brief](../art-brief/batch-2/ART-BRIEF-BATCH-2.md), numbers 273–331, with a short guide in [ART.md](ART.md).

| Isle | Math | Rules and problems | Game | Check |
|---|---|---|---|---|
| Windrider Pass | Negative numbers | `wind-engine.mjs` | `wind-game.mjs` | `check-wind.mjs` |
| The Potion Locks | Fractions, decimals and percents | `potion-engine.mjs` | `potion-game.mjs` | `check-potion.mjs` |
| Serpent Bay | Estimating | `serpent-engine.mjs` | `serpent-game.mjs` | `check-serpent.mjs` |
| The Rune Vault | Order of operations | `rune-engine.mjs` | `rune-game.mjs` | `check-rune.mjs` |
| The Storm Dragon | All four | `dragon-engine.mjs` | `dragon-game.mjs` | `check-dragon.mjs` |

The map is `isles-map.mjs`, the story scenes are `isles-story.mjs`, and `isles-kit.mjs` holds what the four newer isles share. Run any check from the repository, for example `node docs/cloud-isles/check-rune.mjs`. A number after it sets how many times it goes through every level.

Three things were left for people to judge:

- Nobody in the target grades has played it yet. This was meant to happen before stage 2.
- The sound has not been checked by ear in the new isles.
- It has been checked at phone size in a browser, not on a real phone.

## What the 1997 game was

Davidson & Associates released it for Windows and Macintosh in October 1997, and sold it again in 1999 as *Math Blaster for 4th Grade*. A space crew crash-lands on a planet of monkeys. The player wins pieces of a broken medallion in five games, then takes it to the Monkey King to get home.

| Game | What you do | Math |
|---|---|---|
| Crater Crossing | Jump across floating pods, landing only on ones whose answer is in a range, such as −14 to −1 | Estimating, negative numbers |
| Banana Splat | Throw bananas at the flying monkey carrying the missing number | Finishing an equation |
| Bridge Builder | Pick planks marked with fractions and decimals that add up to exactly 1 | Fractions, decimals, percents |
| Monkey Maker | Change a set number of parts to get from one monkey to the next | Logic and patterns |
| Cube Quest | Move three characters through a maze, opening doors for each other | Logic |

It advertised more than 50,000 problems. Players set the arcade difficulty themselves (easy, medium or hard), and the math got harder as they played. Each finished game earned a piece of the ending video.

### What worked

- **The math was the move.** You jumped on the answer or built with it. No quiz box interrupted the game.
- **Five different games, one story.** Every game had its own controls and paid off in the same quest.
- **Arcade skill and math skill were separate**, so a strong math student with slow hands could still play.
- **It was fun.** A 2011 study watched seventh graders play it for 40 minutes. They showed delight 12% of the time, against 3–6% for the four other learning programs the author compared.

### What didn't

- **Too easy, so kids got bored.** In the same study, boredom showed up 22% of the time, against 3–15% for the others. The students said the math was too simple. Once bored, they tended to stay bored.
- **A little confusion was good.** Confused students usually moved on to being absorbed in the game. It's a reason to stretch kids rather than play safe.
- **Two of the five games had little arithmetic** (Monkey Maker and Cube Quest), so the researchers left them out.

The study was small: 30 boys at one school, nearly 13 on average, so a little older than the ages on the box.

## What the arcade is missing

| Skill | In the arcade now |
|---|---|
| Negative numbers | One chapter of Equation Forge |
| Fractions, decimals and percents together | Treasure Trail, a fractions quiz. No decimals or percents anywhere |
| Estimating | One Castle Climb castle, the Frozen Crypt |
| Order of operations | One Castle Climb castle, the Sunken Library, with two-step sums on its monsters |

Each of these gets an island of its own. The arcade also has no math adventure for middle school: Equation Forge is its only full game there, beside the Ratio Rush quiz.

## The story

A great storm has blown out the Beacon of Kingdom Heights, and airships can't find their way home. Leo, Tally the owl and the lamb take the royal airship to the Cloud Isles, where four colored flames still burn. They bring each one back in the ship's lantern.

The storm turns out to be a young dragon, lost in the fog and frightened. Relighting the Beacon guides it home too.

## The four isles

Kids can visit them in any order from a map they fly across. Each has five levels, with a crown for each level.

### 1. Windrider Pass: negative numbers

The airship's height is a number. The cloud tops are 0, and below them the numbers go negative.

- **Play:** the next gate hangs at −5 and the ship is at 3. Three gusts drift by, marked +6, −8 and −2. Steer into one, and the ship really rises or drops that far.
- **When it's wrong:** the ship flies to where that gust leads, misses the gate and bounces off a soft cloud. The height scale shows why.
- **Gets harder:** crossing zero, then two gusts in a row, then storm stones. A −4 stone weighs the ship down, so dropping it lifts the ship by 4, which is what subtracting a negative means. Halves and decimals come last.
- **Crown:** through every gate without a bounce.

### 2. The Potion Locks: fractions, decimals and percents

The ship floats in a canal lock that must fill exactly to the gold line.

- **Play:** pour flasks marked 1/2, 0.25 or 10%. The glowing water rises by exactly that much.
- **When it's wrong:** too much spills over the side and soaks the lamb. The last flask drains back out.
- **Gets harder:** matching bottom numbers, different bottom numbers, decimals, percents, then all three. The line isn't always at 1, and some locks ask for a second way to fill them.
- **Crown:** no spills.

### 3. Serpent Bay: estimating

Friendly sea serpents are hungry, and Leo has a catapult full of pumpkins.

- **Play:** a pumpkin says 4.9 × 6. Drag to aim along a shore with only a few numbers marked, and let go. The serpent stays hidden until the pumpkin lands, then pops up at the true answer. The closer the shot, the bigger the chomp.
- **When it's wrong:** the pumpkin splashes, and the serpent shows how far off it was.
- **Gets harder:** rounding sums, then products, division, decimals and percents of a number, with smaller serpents.
- **Crown:** four of five serpents fed.

### 4. The Rune Vault: order of operations

A puzzle temple for three heroes. Leo pulls levers and holds down heavy plates, the lamb fits through small gaps, and Tally flies over pits.

- **Play:** switch between them to fetch number and sign stones, then set the stones so the door's target comes out right: 3 + 4 × 2 opens the door marked 11.
- **When it's wrong:** the door works the sum out one step at a time, lighting up which part comes first.
- **Gets harder:** plus and minus, then × and ÷, brackets, negative numbers, and two doors sharing the same stones.
- **Crown:** within the room's target number of moves.

### The Storm Dragon

Opens once all four isles have a flame. The dragon's storm has five walls, and each one is a short round from one of the isles. It leans toward whatever that player missed most. The last scene relights the Beacon.

## Better than the original

- **The math keeps up with the player.** Three clean answers in a row step it up, two misses step it down, and each isle remembers its own step. A perfect first level skips ahead, so a sixth grader isn't stuck on fourth-grade problems.
- **Speed is a separate choice:** Calm (no timer, everything waits), Brisk or Storm. Any speed can go with any math step.
- **Real math on every island**, including the puzzle one.
- **Mistakes show what happened**, then give a tip after two misses and **Show me** after three. No lives and no game over.
- **Works on a phone or with a keyboard**, like the rest of the arcade.

## Keeping it ours

The 1997 game is the inspiration, not the blueprint. The story, characters, names, art, music, levels and code are all original. There are no space crews, monkeys, bananas, medallions or answer pods, and we never use the Math Blaster name in the game.

The closest overlaps are adding fractions to an exact total and three heroes helping each other through doors. Both are common ideas in learning and puzzle games. Ours are a filling canal lock and a sum-building vault.

## Look, sound and code

- **Art we already have:** animated Leo, the lamb, Tally, the Mossy Temple set (for the Rune Vault), and the arcade's own panels, crowns and type.
- **New art:** the airship, four island skies, the map, the sea serpent, the storm dragon and a library cover. Each is drawn in code first so the game is complete without waiting, with entries added to the art brief for painted versions.
- **Animation from the start:** the ship tilts and its sails fill, water sloshes, serpents leap, and flames fly to the lantern.
- **Sound:** the recorded effects cover most moments. It needs one new theme song, and the arcade theme can stand in until then.
- **Code:** built on the quest shell the other games share, which needs three additions: the map in place of the chapter list, the speed choice, and the math step it remembers. Other games stay as they are.
- **Library:** Math, Middle school, grades 4–7. A finished isle saves its crowns as the quest score (0–5), the same XP as every other game.

## Build order

Each stage is finished and playable before the next starts.

1. **Windrider Pass**, all five levels, with the airship, the speed choice and math that adapts. This is the test of whether it's fun, so it comes before anything else is built.
2. **The map and the Potion Locks.**
3. **Serpent Bay.**
4. **The Rune Vault**, the biggest of the four, because every room needs a designed layout.
5. **The Storm Dragon, the story scenes and the cover.**

It can go on the library shelf after stage 2, with the other islands shown in fog.

## Done means

For every stage:

1. A check script plays thousands of generated problems. It proves each has a right answer, no wrong choice also works, and every gate, lock and room can be finished.
2. Level 1 played start to finish in the browser, plus the hardest level.
3. Checked on a phone at 375 × 812 and with only a keyboard, with no sideways scrolling and no new console errors.
4. Someone in the target grades plays Windrider Pass before stage 2 starts.

## Sources

I didn't play the 1997 game. This comes from:

- [Rodrigo (2011), *Dynamics of Student Cognitive-Affective Transitions During a Mathematics Game*, Simulation & Gaming 42(1)](https://fas.org/wp-content/uploads/sites/6/2011/03/2011-Sim-and-Gaming-Math-Blaster.pdf): the five games, screenshots of three, and all the study numbers
- [Kids Domain review, 1998](https://discmaster.textfiles.com/file/19539/K_CD_8_98.iso/kdomain/wwwkid~1.com/review/kdr/mathbl~1.htm): Cube Quest, difficulty and the video reward
- [Cyber-Reviews, April 1998](http://www.cyber-reviews.com/apr98.html): story, skills and problem count
- [Internet Archive listing](https://archive.org/details/math-blaster-ages-9-12): story, skills and release date
- [Wikipedia, Blaster Learning System](https://en.wikipedia.org/wiki/Blaster_Learning_System): the 1999 re-release

The details of Monkey Maker are thin, since only short descriptions of it turned up.

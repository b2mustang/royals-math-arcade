# The Sleeping City: game plan

A math adventure for grades 4–7, in the spirit of *Math Blaster Episode II: Secret of the Lost City* (1994) and set in Leo's world. Written 25 December 2026. It is a companion to [The Cloud Isles](../cloud-isles/PLAN.md) and teaches different math.

A golden city vanished one night, long ago. All it left behind were four enormous holes in the ground. Leo, Tally and the lamb find it buried in the desert, fast asleep, and wake it one district at a time.

## What the 1994 game was

Davidson & Associates released it in October 1994 for DOS and Windows, with a later Windows edition in 1995. A villain shoots down a space crew beside the Lost City they were looking for. They play four games to unlock its secret while his robots get in the way.

| Game | What you do | Math |
|---|---|---|
| Number Hunt | Three heroes with different abilities search a building of ladders, lifts, buttons and floor panels for the numbers and signs of an equation | Building an equation |
| Positron Splash | Robots come down from the top carrying numbers. Hit the wrong ones and let the right one into the pipes. Five equations | The missing number |
| Maze Craze | Find five platforms whose sums fall in the range at the top, and stay away from the patrols | Estimating |
| Creature Creator | Build the creatures between two others. Each arrow means one part changes. Opens after the other three | Logic |

It had three arcade levels, three math levels, and covered all four operations, fractions, decimals and percents. The fan wiki gives its ages as 8 to 13.

### What's worth keeping

- **A mystery.** "What happened to this city?" is a better reason to keep playing than a score.
- **Four different kinds of play**, and a last part that opens when the others are done.
- **Letting the right answer through.** Clearing away the wrong numbers makes a child check every one, not only find one that looks right.
- **Things in the way that aren't math**, so there is something to dodge as well as something to work out.

### What to do better

- Creature Creator had almost no arithmetic in it.
- Nothing in what I read says the game explained a wrong answer. Ours always does.
- Its math level was picked from a menu. Ours follows the player.

## What the arcade is missing

The Cloud Isles covered negative numbers, adding fractions, estimating and order of operations. These still had no real game:

| Skill | In the arcade before this |
|---|---|
| Missing numbers in × and ÷, on both sides of = | Speed facts in Number Slasher. Equation Forge uses x on a scale |
| Factors, multiples and primes | Nothing |
| Ratios | Ratio Rush, a quiz |
| Patterns and rules | Nothing below Function Summit, a high school quiz |

## The story

**The beginning.** The golden city stood beside Kingdom Heights until the night it vanished, leaving four huge holes behind. Tally finds an old map. The crew crosses the desert and finds the whole city asleep under the sand, with everyone in nightcaps. Four machines used to wake it every morning, and all four have stopped.

**The secret.** The city was never lost. It was built on the back of a giant golden lion, and he walked off to find a quiet place for a nap. The four holes were his paw prints. He wakes up, shakes off the sand and carries the city home.

The map holds the clue all along. The hill under the city is lion-shaped, and more of him shows with each district that wakes.

## The districts

Any order, five levels each, with a crown for each level.

### 1. The Scarab Falls: missing numbers

Wind-up scarabs march down a stepped fountain, each with a number on its shell. The machine at the bottom has a gap in its equation, such as 7 × ▢ = 56.

- **Play:** Leo sprays the wrong scarabs back up. The right one marches in and fills the gap.
- **When it's wrong:** the machine works the sum out with that number and shows what it really makes.
- **Gets harder:** ×, then ÷, then an equation with something on both sides, then parts and percents of a number, then twin gaps such as ▢ × ▢ = 48.
- **Crown:** no wrong sprays.

### 2. Lantern Lanes: factors, multiples and primes

A dark quarter of narrow streets, seen from above. A sign gives the rule, and five of the lamps fit it.

- **Play:** walk Leo to a lamp that fits and light it. Sleepwalking sentries wander the lanes, and bumping into one sends Leo back to the gate.
- **When it's wrong:** the lamp fizzles and says why: 28 isn't a multiple of 6, because 6 × 4 = 24 and 6 × 5 = 30.
- **Gets harder:** sums between two numbers, multiples, factors, primes, then two rules at once.
- **Crown:** no wrong lamps. Bumps don't count against it, because dodging isn't the math.

### 3. The Gear Tower: ratios

The lamb rides a lift that climbs one floor for each turn of its gear.

- **Play:** choose a gear, then Leo turns the crank. The gears really mesh and really turn, so 24 teeth turned 3 times spin an 8-tooth gear 9 times.
- **When it's wrong:** the lift stops at the floor that gear leads to, or bumps the ceiling.
- **Gets harder:** choosing the lift's gear, choosing how many turns, a middle wheel that turns out not to matter, choosing both gears, then two gears on one axle.
- **Crown:** every ride stops at the right floor.

### 4. Toymaker's Row: patterns and rules

A shelf of numbered wind-up toys follows a pattern, and one is missing.

- **Play:** build it. Pick its head, its color and the number on its front, then wind it up.
- **When it's wrong:** the toy springs apart, and the shelf shows how each toy changes into the next.
- **Gets harder:** repeating patterns, adding, multiplying, a rule that jumps ahead to toy 20, then working backwards.
- **Crown:** no toys sprung apart.

### 5. The Great Heart

Opens when all four districts are awake. Five beats, each made of three questions from one district. The last beat comes from whichever district the player missed most. Then the secret comes out.

## How it plays

- **The math keeps up.** Three clean answers in a row step it up and two misses step it down. Each district remembers its own step.
- **Speed is a separate choice:** Calm (everything waits), Brisk or Sandstorm.
- **No lives and no game over.** A tip after two misses and **Show me** after three.
- **Works on a phone or with a keyboard**, with less motion for anyone whose device asks for it.

## Keeping it ours

The 1994 game is the inspiration, not the blueprint. The story, characters, names, art, levels and code are original. There is no space crew, no robot villain and no laser, and its name never appears in the game.

The closest overlaps are clearing wrong numbers off a path and looking for squares that fit a rule while avoiding a patrol. Both are common in learning games. We left out a three-hero building hunt because the Cloud Isles' Rune Vault already has one. Gears and ratios take its place.

## Code

Built on the quest shell, the map screen, the speed choice, and the scene and coach the Cloud Isles use. Everything is drawn in code first.

| District | Rules and problems | Game | Check |
|---|---|---|---|
| The Scarab Falls | `falls-engine.mjs` | `falls-game.mjs` | `check-falls.mjs` |
| Lantern Lanes | `lanes-engine.mjs` | `lanes-game.mjs` | `check-lanes.mjs` |
| The Gear Tower | `gears-engine.mjs` | `gears-game.mjs` | `check-gears.mjs` |
| Toymaker's Row | `toys-engine.mjs` | `toys-game.mjs` | `check-toys.mjs` |
| The Great Heart | `heart-engine.mjs` | `heart-game.mjs` | `check-heart.mjs` |

## Done means

1. A check script works thousands of generated problems out again on its own. It proves each has a right answer, that no wrong choice also works, and that every lane can be finished.
2. Every district played in the browser from start to finish, and the hardest levels looked at.
3. Checked at phone size and with only a keyboard, with no sideways scrolling and no console errors.

## Where it stands

Built and played through on December 25, 2026: the opening story, all four districts, the Great Heart, the ending and the
finished map. A separate solver that reads only the page finished every level in all five places, mostly at the
hardest numbers. Each place was also tried at phone size, by keyboard and with reduced motion. Sandstorm was tried in the
lanes and the Great Heart. No child has played it yet, so the speeds and the step from easy to hard are still a guess.

What the play-through changed:

- The gears are drawn as large as the room allows, and the crank no longer covers its number.
- The finale's number lists drop the thousands comma, because "375, 1,875" is hard to read.
- The longest gear sum wraps on a phone instead of pushing the scene sideways.
- The shell takes a `levelWords` for words that don't just add an s (Shelf, Shelves).

The Cloud Isles shares `isles-kit.mjs`, `isles-log.mjs`, `story-player.mjs` and the shell, so check it too after changing those.

All the art is drawn in code, so nothing is waiting on painted art. What could be painted later is in [Batch 2 of the art brief](../art-brief/batch-2/ART-BRIEF-BATCH-2.md), numbers 332–416, with a short guide in [ART.md](ART.md). No new sounds or music were added; it uses the arcade's own.

## Sources

I didn't play the 1994 game. This comes from:

- [Math Blaster Wiki](https://mathblaster.fandom.com/wiki/Math_Blaster_Episode_2:_Secret_of_the_Lost_City): the four games, what each hero can do, ages and dates
- [Wikipedia](https://en.wikipedia.org/wiki/Math_Blaster_Episode_II:_Secret_of_the_Lost_City): story, levels, operations and two review scores
- [Internet Archive](https://archive.org/details/math-blaster-secret-of-the-lost-city): the listing, and one screenshot of Number Hunt

One other write-up mixes the games up with each other, so nothing here relies on it alone.

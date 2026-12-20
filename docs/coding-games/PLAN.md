# Coding games plan

Six new games for the arcade's Coding tab, joining Royal Orders (sequences, loops, spells and If). Written 20 December 2026.

Each game teaches one idea Royal Orders doesn't, in Leo's castle world. They are built one at a time, quickest first, and each one is finished (played, checked, on the library shelf) before the next starts.

| Order | Game | Big idea | Grades | Builds on |
|---|---|---|---|---|
| 1 | The Jester's Mix-up | Debugging | 2–5 | Royal Orders' rooms, cards and art |
| 2 | Royal Codebreaker | Codes and data | 1–5 | The shared quest shell |
| 3 | Tally's Treasury | Variables | 3–5 | The shared quest shell |
| 4 | Drawbridge Logic | AND, OR and NOT | 3–6 | The shared quest shell |
| 5 | The Royal Parade | Algorithms | 3–6 | The shared quest shell |
| 6 | The Clockwork Workshop | Events | 2–5 | The shared quest shell |

## The same in every game

- **Four chapters of five levels**, one chapter per step up in difficulty, picked on the opening screen like Royal Orders.
- **A crown per level** for doing it well (first try, or within a target number of moves). A finished chapter saves its crowns as the quest score (0–5), so XP stays 10 per crown, like every other game.
- **Help when stuck:** a tip after two misses, **Show me** after three (no crown for that level).
- **Same cabinet look** as Royal Orders: heading, top bar with the level name and five level marks, the play area, a message bar, and the same overlay screens (start, level done, chapter done, leave). Works on a phone at 375 px wide and with a keyboard.
- **Sounds** made in code, with an on/off button. No recorded audio.
- **Saved on the device only:** best crowns per chapter and the last chapter played.
- **A library card** with a cover drawn by the game's own art, the grade badge, and help text in the How to play box.

## Shared code

- **`quest-shell.mjs` + `quest-shell.css`** (made with game 2): the cabinet, overlays, chapter picker, level marks, message bar, sounds, storage and Show me. Each game supplies its chapters, its rules and a `mount(level)` that draws the level and reports wins and misses. Games 2–6 use it.
- **The Jester's Mix-up** reuses Royal Orders directly: `orders-game.mjs` becomes a game that can run in two modes, so both games share one editor and one board.

## The games

### 1. The Jester's Mix-up (debugging, grades 2–5)

The court jester has tampered with Leo's orders. Each room starts with the jester's program already laid out. It almost works: run it, watch where Leo goes wrong, and fix it.

- **Chapters:** Mixed-up Moves (sequences), Loopy Loops (Repeat), Spell Slips (spells), Iffy Ifs (If). They match Royal Orders' chapters, so kids can play them in either order.
- **Bugs:** a wrong card, an extra card, a missing card, a wrong Repeat number, a wrong If check, a card in the wrong part of an If. Later rooms hide two bugs.
- **Crown:** fix it with no more changes than the jester's number (shown on the board). Changes are counted from the jester's program, so replacing a card is one change and Clear is no shortcut.
- **Start over** puts the jester's program back.
- **Check:** a script proves every buggy program fails, every fix works, and no fix exists with fewer changes than the crown number.

### 2. Royal Codebreaker (codes and data, grades 1–5)

Kids send and read secret messages around the castle.

- **Picture Codes (1–2):** paint a banner row by row from a code like "3 red, 2 gold", then write the code for a banner.
- **Lantern Numbers (2–4):** a row of lanterns worth 8, 4, 2 and 1. Light them to signal a number, read a signal, then spell short words (A = 1, B = 2…).
- **Roman Scrolls (3–5):** shift codes on a turning code wheel: decode with a given shift, find the shift, write a coded word.
- **The Spy's Grid (4–5):** every row and column of a tile grid has an even number of gold tiles. The jester flips one; find it.
- **Crown:** solved with no mistakes.

### 3. Tally's Treasury (variables, grades 3–5)

Tally the owl keeps the kingdom's riches in labelled chests: Gold, Gems, Keys.

- **Counting Chests:** read short orders like "Gold = 3", "Gold = Gold + 2" and say what's in the chest at the end.
- **Copy and Swap:** several chests, "Gems = Gold" copies, and the puzzle of swapping two chests using a spare.
- **Write the Orders:** build orders from line cards so every chest reaches its target, in as few lines as possible.
- **Counting Loops:** Repeat with chests: "Repeat 4: Gold = Gold + 3", doubling, and counting down.
- **Look:** coins and gems fly between the chests as each line runs, and the line lights up.
- **Crown:** right on the first try, or within the target number of lines.

### 4. Drawbridge Logic (AND, OR and NOT, grades 3–6)

Levers, gates and wires decide whether the drawbridge drops. Power glows gold along the wires.

- **Levers and Lamps:** single wires and NOT: set the levers so the lamp lights.
- **Gate Keepers:** AND and OR: set the levers to drop the bridge.
- **Fill the Sockets:** put the right gate (AND, OR, NOT) in each empty socket so the bridge follows a rule like "drop if the bell rings OR the torch is lit, but not when the guard sleeps".
- **Every Way:** check all lever settings against a table, and build circuits that match it.
- **Crown:** no wrong tries.

### 5. The Royal Parade (algorithms, grades 3–6)

Lining up and searching, done fast.

- **Line Up:** sort knights by height by swapping neighbours, in the fewest swaps.
- **Hidden Heights:** the heights are hidden under banners: compare two neighbours, then swap. Fewest peeks wins.
- **Find the Crown:** chests are numbered in order; find the one holding a number in the fewest peeks (halving).
- **Two Lines Meet:** merge two sorted lines into one by always taking the shorter front knight.
- **Crown:** within the target number of moves or peeks.

### 6. The Clockwork Workshop (events, grades 2–5)

A workshop of bells, plates, levers, gates, lamps and carts. Kids set rules like "When the bell rings → open the gate", press Start, and watch the lamb trot through.

- **One Rule:** one trigger, one action.
- **Chain Reactions:** one action sets off the next event.
- **Just in Time:** waits and things happening at once.
- **Smart Machines:** rules with a check: "When the plate is pressed, if the lamp is lit, lower the bridge".
- **Crown:** the lamb gets through on the first Start.

## Done means

For every game:

1. A Node check script solves every level, and confirms every Show me answer and crown target.
2. Chapter 1 played start to finish in the browser, and at least one level from each other chapter.
3. Phone layout checked at 375 × 812, with no sideways scrolling and no console errors.
4. Library card with its cover, the help text, and the My progress record.

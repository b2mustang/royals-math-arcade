# Coding · Games 51–53

Find the routes in the [development plan](../ARCADE-EXPANSION.md). All three use illustrated settings and [interactive foregrounds](../../dist/coding-scenes.css). They model lists, gusts and sensor transitions without asking players to select a written answer.

## 51 · The Cropling Conveyor

Select Replace, Insert or Remove and tap a numbered tray. Insert works before a tray or at the end. Step moves the claw and shows the updated addresses. Rewind keeps the commands. Remove any command to replay from that point. The order is checked by final contents within the given number of commands, so alternate solutions work.

## 52 · Toby’s Wind Tunnel

A gust adds −1, 0 or +1 to the wing setting. Thrust advances one or two units. Each rule applies to every instance of that gust. A missed gate leaves a dashed trajectory for the next attempt. The last controller must handle two sequences. The second introduces sinking air. These are game rules for teaching simulations.

## 53 · The Automaton’s Apprentice

Follow the workshop route by connecting sensor sockets to stations. Select a socket and a destination with the keyboard, tap them or drag between them. Run or step through a parcel pickup, inspection, return, recharge and recovery. Broken connections stop the helper at the affected event. Earlier steps remain checked after repairing that wire. The last five jobs begin with empty circuits.

## Playtests

At 360 × 740 the conveyor earned 50 XP with undo, single steps, shifted indices and rewind. A deliberately high flight earned 40 XP across the wind trials. The automaton scored 50, 50, 50, 30 and 50 XP after two intentional loops. Reload preserved 5, 5, 5, 3 and 5 crowns. [Tests](coding-games.test.mjs) cover list boundaries, flight errors and all 25 workshop traces. Still check classroom comprehension, physical touch gestures, screen readers and motion performance on school devices.

## Art ledger

The first 3 entries are covers. The painted settings follow in the same order.

| Asset | SimpliGen job |
|---|---|
| [cropling-conveyor](../../dist/assets/covers/cropling-conveyor.webp) | `0e58b0ec-fc06-4514-b254-341b58cb62fe` |
| [wind-tunnel](../../dist/assets/covers/wind-tunnel.webp) | `2bda5a54-af3f-404f-af30-12905e238b6b` |
| [automaton-apprentice](../../dist/assets/covers/automaton-apprentice.webp) | `9881010e-6c68-4edb-8c6a-dc15e8c20487` |
| [glass-nursery](../../dist/assets/field/glass-nursery.webp) | `516d4d69-81f5-4269-a34f-cdc58989ad23` |
| [wind-workshop](../../dist/assets/field/wind-workshop.webp) | `381a2a8e-748b-4b2f-a123-59ed12950c24` |
| [gear-court](../../dist/assets/field/gear-court.webp) | `7d8550c7-9707-4ced-a45b-a99359356f3d` |

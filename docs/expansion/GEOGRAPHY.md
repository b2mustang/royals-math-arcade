# Geography • Games and playtests

See the [complete plan](../ARCADE-EXPANSION.md) for the production queue. The existing Royal Atlas keeps its route and saved scores. Both new games use the shared [field controls](../../dist/field-kit.mjs), [coastal styles](../../dist/shores.css) and [narration index](../../dist/narration-lines.mjs).

## 21 · Coastline Carousel

**Mini Game · Grades 1–4 · `#play/coastline-carousel`**

Turn the globe by dragging or using East and West. Match the small chart, find the marked coast and launch. Drag from the boat, tap an adjacent square or use the arrow keys. Visit the numbered buoys in order and name the ocean aloud before docking. Speech is optional and unrecorded. Back one reverses a move. The wake stays in place after a blocked move.

[The voyage data](../../dist/coast-game.mjs) cover West Africa, Peru and Chile, eastern Australia, the eastern United States and southern India. The globe uses an orthographic projection. Each local chart enlarges a longitude and latitude window. The charts simplify navigation for children. A tile is land when its center falls on land. A mountain marks blocked tiles even on a mixed shoreline. Ports and buoys are imaginary.

[Land outlines](../../dist/land-rings.mjs) come from [Natural Earth 1:110m land](https://www.naturalearthdata.com/downloads/110m-physical-vectors/), public domain. The [source GeoJSON](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson) was flattened to polygon rings with coordinates rounded to two decimals. Keep the classroom build offline. Recheck all routes after any map change.

**Playtest** · Completed all five voyages for 50 XP at 360 × 740. Tested globe drag, tapping, dragging a boat, keyboard steering and Back one. Verified a coast collision leaves the boat in place and the next legal move clears the warning.

## 22 · Sand Table Kingdoms

**Mini Game · Grades 2–5 · `#play/sand-table`**

Use Raise or Dig to change a tile by one layer. Drag to edit multiple squares in one stroke, or move with the arrows and use Space. Undo reverses the whole stroke. Flood tray animates water moving inland. Striped squares stay fixed.

[The terrain model](../../dist/sand-game.mjs) lets water in at the rim and spreads it across shared sides at or below tide height. Closed depressions stay dry. The survey checks the resulting landforms, allowing different solutions. High tide requires both flags at height 2 with at least one adjoining high square per island.

| Survey | One way to solve it from the starting tray |
|---|---|
| Flag Island | Raise B4 and C3. |
| A sandy point | Raise C2 through C5. |
| Cut the channel | Dig C3. |
| Valley run | Dig A4 through E4 or bend the channel through B3, C3 and D3. |
| The twin isles | Raise C2, C3, C5 and C6. Leave C4 low. |

**Playtest** · Finished a repaired run for 40 XP and a clean run for 50 XP at 360 × 740. Tested a flooded flag, stroke undo, Space, a straight valley and a winding valley.

## Art ledger

All four paintings are local WebP assets. The globe, boat, wake, flags, rake and spreading water are drawn or animated during play.

| Asset | SimpliGen job |
|---|---|
| [coastline-carousel](../../dist/assets/covers/coastline-carousel.webp) | `bc71db80-aafe-4bda-ab49-483cd8bcc568` |
| [sand-table](../../dist/assets/covers/sand-table.webp) | `718e9b6e-5c0a-4c06-9328-21c2ee55e28f` |
| [beacon-bay](../../dist/assets/field/beacon-bay.webp) | `41c2593d-8c5d-4667-bde5-fa37afa28cb8` |
| [sand-cove](../../dist/assets/field/sand-cove.webp) | `b76171f3-e2e3-470d-8dee-66057224f0f3` |

## Next steps

- Run `node --test docs/expansion/*.test.mjs docs/audio/*.test.mjs docs/reading/*.test.mjs` from the repository root. [Field tests](field.test.mjs) include route bounds, buoy order, alternate terrain designs, protected basins and separated high ground.
- Check real touch hardware, frame pacing on a classroom device, reduced motion and screen-reader play. The browser checks used a resized desktop browser.
- **23 · Capital Express** needs verified country borders, capitals and regional insets. The coastline file has no political boundaries. Let children retrieve a misplaced mailbag without restarting the flight.
- **24 · The Grid Glider** starts with perpendicular guide rails. Show both the intended shadow and the actual landing when a player swaps the axes. Introduce latitude and longitude after map-grid practice.

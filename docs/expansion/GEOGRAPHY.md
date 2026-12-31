# Geography • Games and playtests

See the [complete plan](../ARCADE-EXPANSION.md) for the production queue. The existing Royal Atlas keeps its route and saved scores. The first two games use the shared [field controls](../../dist/field-kit.mjs), [coastal styles](../../dist/shores.css) and [narration index](../../dist/narration-lines.mjs).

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

## 23 · Capital Express

**Mini Game · Grades 3–6 · `#play/capital-express`**

[The mail route](../../dist/capital-game.mjs) starts in Lima. Move the aiming ring by dragging, tapping or using the arrow keys. Shift shortens a keyboard step. Cross the border to open a close chart. Aim for a city and land. A wrong country or city leaves a bag at the landing site. Collect it on the map or use Retrieve bag to try again on the same chart.

| Destination | Capital | Other cities shown |
|---|---|---|
| Ecuador | Quito | Guayaquil, Cuenca |
| Colombia | Bogotá | Cali, Barranquilla |
| Brazil | Brasília | Rio de Janeiro, São Paulo |
| Argentina | Buenos Aires | Mendoza, Córdoba |
| Chile | Santiago | La Serena, Concepción |

[The offline atlas](../../dist/air-atlas.mjs) uses public-domain Natural Earth 1:50m [country boundaries](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_admin_0_countries.geojson) and [populated places](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_populated_places_simple.geojson). Compare with the [UN regional map](https://www.un.org/geospatial/sites/default/files/files/documents/2020/May/2020_un_southamerica_om.pdf). City dots use populated place coordinates. The airfields, approach points and flight arcs are fictional. Charts use equal spacing in degrees. The data retain selected outer rings, simplified at 0.028° and rounded to three decimals. Tiny islands are omitted. Use only for this regional activity.

**Playtest** · Flew all five routes at 360 × 740. Recovered a bag in Guayaquil and steered to Quito. Used keyboard steering and Enter for Brasília. Moved the approach away from Bogotá’s label and checked all five charts again. A clean run earned 50 XP.

## 24 · The Grid Glider

**Mini Game · Grades 3–6 · `#play/grid-glider`**

[The glider](../../dist/glider-game.mjs) starts with a labeled pad and then a windsock students must locate. The third challenge starts with two numbers reversed. Swap rails draws a dashed path to the former point for comparison. The final two challenges use latitude and longitude on a fictional training chart. Latitude is printed first, while longitude is the horizontal axis. The middle lines represent the equator and prime meridian.

Drag either rail, use the edge buttons or steer with arrows. The shadow follows the intersection. Launch tests the flight. A missed landing leaves a cross, a trail and a direction for the correction. Keep the correct rail in place.

**Playtest** · At phone width, missed by three rows and repaired only the row for a 40 XP run. Tested both drag directions, edge controls, Swap rails and keyboard movement. Replayed at desktop size for 50 XP. No browser errors appeared. The [flight styles](../../dist/flights.css) cover both games.

## 25 · The River That Chose Its Road

**Mini Game · Grades 3–6 · `#play/river-road`**

[Reshape the divide](../../dist/watershed-game.mjs), predict the downhill path and release a leaf. Follow its path to the outlet or repair a basin. This tray uses discrete heights and shared edges. It illustrates drainage and does not simulate erosion.

## 26 · Pack for the Planet

**Mini Game · Grades 3–6 · `#play/pack-planet`**

[Compare two stations](../../dist/pack-game.mjs) in the same month. Drag or tap supplies onto each sled. In the last two challenges a daily forecast changes one team's needs. All four stations and monthly averages are fictional. The lodge uses a coat below 15 °C and a sun hat otherwise, plus a tarp from 80 mm monthly rainfall and extra water below that. These are game rules only.

## 27 · The Midnight Mailboat

**Mini Game · Grades 5–8 · `#play/midnight-mailboat`**

[Adjust departure](../../dist/mailboat-game.mjs) until the three local clocks fall inside the delivery windows. Read the weekday as well as the hour. The ports and timetables are fictional, with fixed UTC offsets and no seasonal changes. The [globe](../../dist/earth.mjs) shares the Natural Earth outlines with Coastline Carousel.

**Playtest for 25–27** · Played all 15 challenges at 360 × 740. Repaired a trapped leaf, tested both forecasts and checked arrivals from Monday through Wednesday.

## 28 · Beyond the Atlas

**Full Game · Grades 3–6 · `#play/beyond-atlas`**

[Trace routes](../../dist/expedition-game.mjs) using relief, rainfall, political and transport layers. Retrace to a previous tile to correct the path. Complete the four regions to unlock the second crew. Check the field guide on the chapter map to see the routes.

The diagrams simplify real regions. Boundaries, heights, transport links, crossings and weather are illustrative. Compare the Chile–Argentina passes with [South American geography](https://media.nationalgeographic.org/assets/reference/assets/south-america-physical-geography-1.pdf#page=3), Peru and Brazil with the [Amazon](https://education.nationalgeographic.org/resource/amazon-rainforest/), Egypt and Sudan with the [Nile](https://education.nationalgeographic.org/resource/nile-river/) and the Switzerland–Italy crossing with the [Simplon Tunnel](https://en.wikipedia.org/wiki/Simplon_Tunnel).

## 29 · Where Should We Build?

**Full Game · Grades 5–8 · `#play/where-build`**

[Choose one of four proposed plots](../../dist/town-game.mjs) on a model landscape. Place a garden, run a pipe from the well, draw a market road and test rising water. The finale checks the connected routes, length limits and exposure together. The council invites an oral explanation of trade-offs. No speech is collected or scored.

**Playtest for 28–29** · Finished all 50 stages at 360 × 740, using hints for most. Checked the finale unlock after reload and read the four saved routes. Tested rock, flood and pipe errors, plus an independent plot 2 solution with a five-section pipe and a three-step walk. Both games use [trail controls](../../dist/trail-tools.mjs) and [scene styles](../../dist/trails.css).

## Art ledger

All 18 paintings are local WebP assets. The globe, boat, wake, flags, rake, spreading water, mail plane and glider are drawn or animated during play.

| Asset | SimpliGen job |
|---|---|
| [coastline-carousel](../../dist/assets/covers/coastline-carousel.webp) | `bc71db80-aafe-4bda-ab49-483cd8bcc568` |
| [sand-table](../../dist/assets/covers/sand-table.webp) | `718e9b6e-5c0a-4c06-9328-21c2ee55e28f` |
| [beacon-bay](../../dist/assets/field/beacon-bay.webp) | `41c2593d-8c5d-4667-bde5-fa37afa28cb8` |
| [sand-cove](../../dist/assets/field/sand-cove.webp) | `b76171f3-e2e3-470d-8dee-66057224f0f3` |
| [capital-express](../../dist/assets/covers/capital-express.webp) | `ad3b49ab-3a81-4a6b-91cc-6037cb909991` |
| [grid-glider](../../dist/assets/covers/grid-glider.webp) | `0e5fd8b5-4a4f-442e-80a7-abc6725710cb` |
| [post-tower](../../dist/assets/field/post-tower.webp) | `170cec50-ceee-4edf-9410-0fa8da2a26b1` |
| [thermal-isles](../../dist/assets/field/thermal-isles.webp) | `94014d59-04cd-4298-a978-75775931f3e3` |
| [river-road](../../dist/assets/covers/river-road.webp) | `ef93b1e4-bcd1-4198-99ee-a1ac7f7d6e9f` |
| [pack-planet](../../dist/assets/covers/pack-planet.webp) | `527625b4-9605-447a-a301-e110bd67d390` |
| [midnight-mailboat](../../dist/assets/covers/midnight-mailboat.webp) | `35b8bbfc-0b22-4313-a738-38bbd264f6da` |
| [beyond-atlas](../../dist/assets/covers/beyond-atlas.webp) | `9c499cf8-90bb-4bc4-b7cd-c4acfd5948b5` |
| [where-build](../../dist/assets/covers/where-build.webp) | `833aa013-777c-4e35-90a5-c0e533747039` |
| [spring-ridge](../../dist/assets/field/spring-ridge.webp) | `d2316d5b-80ae-4a4a-8db9-18904cf22e10` |
| [weather-lodge](../../dist/assets/field/weather-lodge.webp) | `ab3993e5-ae53-4002-8b29-cc0c76d56e17` |
| [starlit-wharf](../../dist/assets/field/starlit-wharf.webp) | `ac377e4b-c4eb-46e9-8a62-597eae8505ba` |
| [field-station](../../dist/assets/field/field-station.webp) | `a71ba9ff-339d-4eac-8500-ec88b3deeae0` |
| [survey-hill](../../dist/assets/field/survey-hill.webp) | `7823f0d8-855b-4cb4-8e65-406b2c2be650` |

## Next steps

- Run `node --test docs/expansion/*.test.mjs docs/audio/*.test.mjs docs/reading/*.test.mjs` from the repository root. [Field tests](field.test.mjs) include route bounds, buoy order, alternate terrain designs, protected basins and separated high ground.
- Check real touch hardware, frame pacing on a classroom device, reduced motion and screen-reader play. The browser checks used a resized desktop browser.
- [Geography tests](geography.test.mjs) exercise drainage changes, weather loads, clock settings, all 25 expedition hints and alternate town sites. Educator review is pending.

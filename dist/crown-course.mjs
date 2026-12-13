const GROUND = 195;
const CROWN_CLEARANCE = 74;

// Station coordinates are local. A ledge carries one crown token unless marked as a foothold.
const ground = x => ({x, width: 0, rise: 0, crown: true});
const ledge = (kind, x, width, rise, crown = true) => ({kind, x, width, rise, crown});
const turf = (...args) => ledge('turf', ...args);
const timber = (...args) => ledge('timber', ...args);
const stone = (...args) => ledge('stone', ...args);
const crystal = (...args) => ledge('crystal', ...args);

const courses = [
  [
    // Meadow: introduce one low terrace, then join it to a higher one.
    [ground(58), turf(105, 78, 28), turf(197, 82, 28)],
    [turf(24, 78, 26), turf(118, 84, 54), ground(257)],
    [ground(52), timber(101, 74, 29), turf(193, 82, 58)],
    [turf(24, 72, 30), timber(113, 78, 59), turf(213, 74, 32)],
    [timber(20, 62, 25, false), turf(92, 78, 51), turf(185, 82, 63), ground(326)]
  ],
  [
    // Ramparts: alternate stone landings with timber bridges and descending routes.
    [stone(21, 70, 32), timber(108, 62, 61), stone(192, 70, 34)],
    [timber(16, 62, 28, false), stone(86, 70, 58), timber(178, 66, 74), stone(270, 72, 42)],
    [stone(22, 68, 30), timber(109, 64, 59), stone(194, 72, 82)],
    [ground(48), stone(104, 72, 66), timber(156, 58, 32, false), timber(233, 70, 54)],
    [stone(20, 64, 29, false), timber(96, 64, 56), stone(178, 64, 84), timber(270, 66, 49)]
  ],
  [
    // Keep: the unnumbered steps give access to upper galleries; the ground is a return route.
    [stone(17, 52, 33, false), crystal(85, 62, 62), timber(171, 56, 35), crystal(246, 64, 70)],
    [timber(19, 54, 31), stone(87, 51, 58, false), crystal(157, 60, 88), stone(246, 60, 55)],
    [stone(20, 54, 31), crystal(55, 72, 90), timber(115, 62, 60, false), stone(181, 58, 33, false), crystal(248, 62, 67)],
    [crystal(18, 60, 32), timber(96, 52, 55, false), stone(164, 62, 84), crystal(250, 60, 57)],
    [timber(18, 51, 29, false), stone(80, 56, 57), crystal(157, 62, 88), timber(244, 57, 55)]
  ]
];

export function buildCourse(level) {
  let origin = 35;
  const platforms = [];
  const stations = courses[level - 1].map(section => {
    const choices = [];
    const localPlatforms = [];
    let end = origin;
    for (const piece of section) {
      const x = origin + piece.x;
      const y = GROUND - piece.rise;
      if (piece.width) {
        const platform = {x, y, width: piece.width, kind: piece.kind};
        localPlatforms.push(platform);
        platforms.push(platform);
      }
      if (piece.crown) choices.push({x: x + piece.width / 2, y: y - CROWN_CLEARANCE});
      end = Math.max(end, x + piece.width);
    }
    origin = end + 43;
    return {platforms: localPlatforms, choices};
  });
  return {groundY: GROUND, doorX: origin + 90, stations, platforms};
}

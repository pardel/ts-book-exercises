// 7.1 Split the field notes
//
// field-notes began as one file, and this is it: constants, measurements,
// formatting, data and printing, all in main.js. Split it into a small
// library and a script that uses it:
//
//   lib/geo.js      the measurements: FEET_PER_METRE, toFeet and distance
//   lib/format.js   the text: describe and leg, which need geo.js
//   lib/index.js    the library's front door: it re-exports everything
//                   from the other two, and has no code of its own
//   main.js         the data and the printing, and one import, from
//                   './lib/index.js'
//
// Export by name, with no default exports. When you have finished, nothing
// is defined twice, and main.js prints what it prints now:
//
//   Mount Corrin (peak, 2914 m, 9560 ft)
//   Wenlow Pass (pass, 1873 m, 6145 ft)
//   Wenlow Pass to Mount Corrin: 5.5 km
//
// Run it with: npm run field 7.1

const FEET_PER_METRE = 3.28084

function toFeet(metres) {
  return Math.round(metres * FEET_PER_METRE)
}

// The straight-line distance between two points on the Guild grid, in kilometres.
function distance(a, b) {
  return Math.hypot(b.east - a.east, b.north - a.north)
}

function describe(landmark) {
  return `${landmark.name} (${landmark.kind}, ${landmark.elevation} m, ${toFeet(landmark.elevation)} ft)`
}

function leg(from, to) {
  return `${from.name} to ${to.name}: ${distance(from, to).toFixed(1)} km`
}

const corrin = { name: 'Mount Corrin', kind: 'peak', east: 86.2, north: 61.0, elevation: 2914 }
const wenlow = { name: 'Wenlow Pass', kind: 'pass', east: 81.5, north: 58.1, elevation: 1873 }

console.log(describe(corrin))
console.log(describe(wenlow))
console.log(leg(wenlow, corrin))

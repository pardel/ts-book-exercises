// 2.4 Seal: the pass that moved. A reference solution.

// The Guild's instruments are good to a metre.
const TOLERANCE = 0.001 // kilometres

// One coordinate of a landmark, worked out from the 1887 notes.
export function fromNotes(station, offset) {
  return station + offset
}

// True when two measurements differ by less than the tolerance. Math.abs
// drops the sign, so that it does not matter which of the two is larger.
function near(a, b) {
  return Math.abs(a - b) < TOLERANCE
}

// True when the two surveys put a landmark in the same place.
export function samePlace(east1887, north1887, east1994, north1994) {
  return near(east1887, east1994) && near(north1887, north1994)
}

// One line of the report.
export function verdict(name, east1887, north1887, east1994, north1994) {
  const same = samePlace(east1887, north1887, east1994, north1994)
  return `${name}: ${same ? 'unmoved' : 'MOVED SINCE 1887'}`
}

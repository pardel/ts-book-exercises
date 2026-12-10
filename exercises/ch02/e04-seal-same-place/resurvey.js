// 2.4 Seal: the pass that moved
//
// The Coastal party's check of the 1994 survey against the 1887 notes, as
// submitted for the Guild's seal. The old notes give each position as an
// offset, in kilometres, from a station whose position is known. The check
// reports that Wenlow Pass has moved since 1887, although both surveys
// print the same position for it (npm run field 2.4). Fix the line that
// is wrong.
//
// The Guild's instruments are good to a metre. Two positions are the same
// place when they are less than 0.001 km apart to the east and less than
// 0.001 km apart to the north. Anything further apart has moved.

// One coordinate of a landmark, worked out from the 1887 notes.
export function fromNotes(station, offset) {
  return station + offset
}

// True when the two surveys put a landmark in the same place.
// Strict equality, so that nothing approximate gets through.
export function samePlace(east1887, north1887, east1994, north1994) {
  return east1887 === east1994 && north1887 === north1994
}

// One line of the report.
export function verdict(name, east1887, north1887, east1994, north1994) {
  const same = samePlace(east1887, north1887, east1994, north1994)
  return `${name}: ${same ? 'unmoved' : 'MOVED SINCE 1887'}`
}

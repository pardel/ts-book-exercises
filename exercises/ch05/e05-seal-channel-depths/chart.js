// 5.5 Seal: the channel depths
//
// The Coastal party's chart of the Greywater channel, as submitted for the
// Guild's seal. Station G4 is the bar off Greywater Mouth, which was sounded
// at 0 m: it dries at low water. The chart prints 10.0 m there.
//
// Fix the line that is wrong, so that a station that was sounded is charted
// at its own depth, whatever that depth is, and a station that was not
// sounded (it has no depth) is still charted at the dredged depth of 10 m:
//
//   G1: 11.4 m
//   G2: 9.8 m
//   G3: 10.0 m
//   G4: 0.0 m
//   G5: 6.3 m
//   Not sounded: G3
//
// main.js prints the chart: npm run field 5.5

// The harbour board dredges the channel to 10 m, so a station that
// was not sounded is charted at the dredged depth.
export function chartDepths(readings) {
  const lines = []
  for (const reading of readings) {
    const depth = reading.depth || 10
    lines.push(`${reading.station}: ${depth.toFixed(1)} m`)
  }
  return lines
}

// The stations the fog kept us from, for the note under the chart.
export function unsounded(readings) {
  return readings
    .filter((reading) => reading.depth === undefined)
    .map((reading) => reading.station)
}

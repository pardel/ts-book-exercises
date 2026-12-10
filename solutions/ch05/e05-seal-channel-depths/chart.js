// 5.5 Seal: the channel depths. A reference solution.

// The harbour board dredges the channel to 10 m, so a station that
// was not sounded is charted at the dredged depth.
export function chartDepths(readings) {
  const lines = []
  for (const reading of readings) {
    // ?? replaces only null and undefined, so a sounding of 0 is kept.
    const depth = reading.depth ?? 10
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

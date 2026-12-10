// 4.2 The figures for a kind: a reference solution.

export function summarise(landmarks, kind) {
  const chosen = landmarks.filter((landmark) => landmark.kind === kind)
  const names = chosen.map((landmark) => landmark.name)

  // With nothing chosen, the mean would be 0 / 0, which is NaN, and the
  // highest of no numbers is -Infinity. Say "nothing" instead.
  if (chosen.length === 0) {
    return { count: 0, names, highest: null, mean: null }
  }

  const elevations = chosen.map((landmark) => landmark.elevation)
  const total = elevations.reduce((sum, elevation) => sum + elevation, 0)
  // No starting value here: reduce starts from the first elevation, which
  // is safe only because the empty case has been dealt with above.
  const highest = elevations.reduce((best, elevation) => Math.max(best, elevation))

  return { count: chosen.length, names, highest, mean: Math.round(total / chosen.length) }
}

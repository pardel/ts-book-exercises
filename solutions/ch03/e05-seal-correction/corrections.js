// 3.5 Seal: the record that changed. A reference solution.

export function correct(landmark, correction) {
  // structuredClone copies every level: the record, its position and its
  // sources. Spread copies the first level only, and the copy shares the
  // nested objects with the original.
  const corrected = structuredClone(landmark)

  corrected.surveyed = correction.year
  corrected.position.east = correction.east
  corrected.position.north = correction.north
  corrected.sources.push(correction.source)
  return corrected
}

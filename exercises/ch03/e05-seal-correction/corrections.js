// 3.5 Seal: the record that changed
//
// The Archive office's routine for applying corrections from later
// surveys, as submitted for the Guild's seal. It was meant to return a
// corrected copy and leave the original record as it was first surveyed.
// It does return the corrected copy. It also corrects the original
// (npm run field 3.5). Fix the line that is wrong, so that the record
// passed to correct() is exactly the same afterwards as it was before.

export function correct(landmark, correction) {
  // Copy the record first, so that the original is left alone.
  const corrected = { ...landmark }

  corrected.surveyed = correction.year
  corrected.position.east = correction.east
  corrected.position.north = correction.north
  corrected.sources.push(correction.source)
  return corrected
}

// 4.5 Seal: the climbing register
//
// The Ironfell party's climbing register, as submitted for the Guild's
// seal. It worked for last season's four summits. This season a fifth was
// added, Carrow Knoll at 900 m, and the register now says that the
// Ironfell's summits run "from 1200 m to 900 m" (npm run field 4.5).
// Fix the line that is wrong, so that the heights are in order whatever
// the heights are.

// Every summit's height in metres, lowest first.
export function heightsInOrder(summits) {
  const heights = summits.map((summit) => summit.elevation)
  return heights.sort()
}

export function lowest(summits) {
  return heightsInOrder(summits)[0]
}

export function highest(summits) {
  return heightsInOrder(summits).at(-1)
}

// The line at the head of the register.
export function heading(summits) {
  return `${summits.length} summits, from ${lowest(summits)} m to ${highest(summits)} m`
}

// 4.5 Seal: the climbing register. A reference solution.

// Every summit's height in metres, lowest first.
export function heightsInOrder(summits) {
  const heights = summits.map((summit) => summit.elevation)
  // With no comparator, sort compares the heights as text, and '900' comes
  // after '2914'. a - b is negative when a is the smaller number, which
  // puts it first.
  return heights.sort((a, b) => a - b)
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

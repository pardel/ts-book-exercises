// 9.2 Parse at the edge: a reference solution.

export function parseElevation(text) {
  if (typeof text !== 'string') {
    throw new TypeError(`Expected an elevation as text, and got ${typeof text}`)
  }
  // Number('') and Number('  ') are 0, so empty text needs a check of its
  // own. Number('2914m') and Number('2,914') are NaN.
  const metres = Number(text)
  if (text.trim() === '' || Number.isNaN(metres)) {
    throw new TypeError(`Not an elevation: "${text}"`)
  }
  if (metres < -500 || metres > 9000) {
    throw new RangeError(`Elevation out of range: ${metres} m`)
  }
  return metres
}

// 2.2 Grid references: a reference solution.

// One coordinate: one decimal place, then zeros on the left up to five
// characters ('086.2'). toFixed returns a string, which is what padStart needs.
function km(value) {
  return value.toFixed(1).padStart(5, '0')
}

export function gridRef(east, north) {
  return `E${km(east)} N${km(north)}`
}

// 2.2 Grid references
//
// The Guild prints every position the same way, so that a column of them
// lines up: E for east and N for north, each followed by the kilometres,
// with three digits before the point and one after.
//
//   gridRef(86.2, 61)       returns 'E086.2 N061.0'
//   gridRef(5.5, 60.2)      returns 'E005.5 N060.2'
//   gridRef(120.4, 37.8)    returns 'E120.4 N037.8'
//   gridRef(12.04, 48.56)   returns 'E012.0 N048.6'
//
// It returns the text; it does not print it. main.js prints a column of
// them, so that you can see whether they line up: npm run field 2.2

export function gridRef(east, north) {
  // Replace this line.
  return `E${east} N${north}`
}

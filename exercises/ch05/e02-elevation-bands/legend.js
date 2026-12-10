// 5.2 Elevation bands
//
// The printed map shades each landmark by how high it stands, and marks it
// with a symbol for its kind. Write the three functions below.
//
// band(elevation) returns the name of the band an elevation falls in:
//
//   undefined or null       'unsurveyed'
//   below 0                 'below sea level'
//   0 up to 200             'lowland'      (0 is in, 200 is not)
//   200 up to 1000          'upland'
//   1000 up to 2500         'mountain'
//   2500 and above          'alpine'
//
//   Greywater Mouth stands at 0 m. That is an elevation, and it is lowland.
//
// symbol(kind) returns the map symbol for a kind of landmark:
//
//   'peak'                      '^'
//   'pass'                      '='
//   'lake', 'river', 'coast'    '~'     (all water)
//   'settlement'                'o'
//   'forest'                    '*'
//   anything else               '?'
//
// mapLabel(landmark) puts the two together:
//
//   mapLabel({ name: 'Mount Corrin', kind: 'peak', elevation: 2914 })
//     returns '^ Mount Corrin (alpine)'
//
// A chain of if statements suits band, and a switch suits symbol.
// main.js prints the label of every landmark: npm run field 5.2

export function band(elevation) {
  // Replace this line.
  return ''
}

export function symbol(kind) {
  // Replace this line.
  return ''
}

export function mapLabel(landmark) {
  // Replace this line.
  return ''
}

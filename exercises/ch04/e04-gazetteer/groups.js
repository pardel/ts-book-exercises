// 4.4 The gazetteer
//
// The gazetteer at the back of the atlas lists place names under their
// kind. namesByKind(landmarks) returns an object with one property for
// each kind that occurs. Its value is an array of the names of the
// landmarks of that kind, in the order they have in the archive.
//
//   namesByKind([
//     { name: 'Mount Corrin', kind: 'peak' },
//     { name: 'Lake Sedge', kind: 'lake' },
//     { name: 'Harrow Pike', kind: 'peak' },
//   ])
//
//   returns { peak: ['Mount Corrin', 'Harrow Pike'], lake: ['Lake Sedge'] }
//
// main.js prints the gazetteer for a small archive: npm run field 4.4

export function namesByKind(landmarks) {
  // Replace this line.
  return {}
}

// 3.3 Index cards
//
// The archive's records are nested, and the Archive office wants a flat
// card for each one. card(landmark) takes a record like this one:
//
//   {
//     names: ['Mount Corrin', 'Old Corrie', 'The Sentinel'],
//     kind: 'peak',
//     position: { east: 86.2, north: 61 },
//   }
//
// and returns this card:
//
//   {
//     name: 'Mount Corrin',                      (the first of the names)
//     aliases: ['Old Corrie', 'The Sentinel'],   (the rest of them)
//     kind: 'peak',
//     east: 86.2,
//     north: 61,
//   }
//
// A landmark with one name has aliases: [].
// Some 1887 records have no kind at all. Their cards say kind: 'unsurveyed'.
// The record itself must not change.
//
// Destructuring can take the record apart, and an object literal with
// shorthand properties can build the card.
//
// main.js prints three cards: npm run field 3.3

export function card(landmark) {
  // Replace this line.
  return {}
}

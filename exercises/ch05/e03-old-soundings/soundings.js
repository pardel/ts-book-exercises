// 5.3 The 1887 soundings
//
// The Archive office has typed up the 1887 sounding books for Lake Sedge.
// Some depths were typed as numbers and some as text, a blank in the book
// became an empty string, and the surveyors wrote 'n/a' where the line would
// not reach the bottom. A depth of 0 is a real sounding: the boat was aground.
//
// Write `toDepth`, which takes whatever is in a record's depth and returns
// the depth as a number, or null when there is no depth to be had:
//
//   toDepth(12.5)        12.5
//   toDepth(0)           0       a real sounding
//   toDepth('12.5')      12.5    text that is a number
//   toDepth(' 7 ')       7       spaces around it do not matter
//   toDepth('0')         0
//   toDepth('')          null    a blank is not zero
//   toDepth('   ')       null
//   toDepth('n/a')       null
//   toDepth('12 m')      null    not a plain number: someone must look at it
//   toDepth(undefined)   null
//   toDepth(null)        null
//   toDepth(NaN)         null
//   toDepth(true)        null    anything that is not a number or a string
//   toDepth([])          null
//
// Then write `measured`, which takes an array of records and returns a new
// array with only the records that have a depth, each as { station, depth }
// with the depth as a number:
//
//   measured([{ station: 'S1', depth: '12.5' }, { station: 'S2', depth: '' }, { station: 'S3', depth: 0 }])
//     returns [{ station: 'S1', depth: 12.5 }, { station: 'S3', depth: 0 }]
//
// The records it returns are new objects: the ones it was given stay as
// they were, text and all.
//
// The office's first attempt at toDepth is below. Run it to see what it does
// to a blank: npm run field 5.3

export function toDepth(raw) {
  return Number(raw)
}

export function measured(records) {
  // Replace this line.
  return []
}

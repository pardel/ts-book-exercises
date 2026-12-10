// 4.2 The figures for a kind
//
// summarise(landmarks, kind) returns the figures the Guild prints for one
// kind of landmark:
//
//   summarise(landmarks, 'peak')
//   returns { count: 2, names: ['Mount Corrin', 'Harrow Pike'], highest: 2914, mean: 2683 }
//
//   count     how many landmarks are of that kind
//   names     their names, in the order they have in the archive
//   highest   the greatest of their elevations
//   mean      their mean elevation (the total divided by the count),
//             rounded to a whole metre
//
// When no landmark is of that kind, there is nothing to measure:
//
//   summarise(landmarks, 'forest')
//   returns { count: 0, names: [], highest: null, mean: null }
//
// The landmarks are in archive.js. main.js prints the figures for three
// kinds: npm run field 4.2

export function summarise(landmarks, kind) {
  // Replace this line.
  return { count: 0, names: [], highest: null, mean: null }
}

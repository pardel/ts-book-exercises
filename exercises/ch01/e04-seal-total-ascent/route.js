// 1.4 Seal: total ascent
//
// The Eastern field party's route report, as submitted for the Guild's seal.
// It prints a total ascent of 612441 m, which is roughly seventy times the
// height of the tallest mountain on Earth. Fix the line that is wrong, so
// that the report prints:
//
//   Fellmouth to Wenlow Pass
//   Legs: 612 m, 441 m
//   Total ascent: 1053 m
//
// Run it with: npm run field 1.4

const from = 'Fellmouth'
const to = 'Wenlow Pass'
const legs = [612, 441] // metres climbed on each leg

const first = legs[0]
const second = legs[1]

console.log(from + ' to ' + to)
console.log('Legs: ' + first + ' m, ' + second + ' m')
// The figures above are correct: they match the field book.

console.log('Total ascent: ' + first + second + ' m')

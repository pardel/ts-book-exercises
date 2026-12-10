// 1.4 Seal: total ascent. A reference solution.

const from = 'Fellmouth'
const to = 'Wenlow Pass'
const legs = [612, 441] // metres climbed on each leg

const first = legs[0]
const second = legs[1]

console.log(from + ' to ' + to)
console.log('Legs: ' + first + ' m, ' + second + ' m')
// The figures above are correct: they match the field book.

console.log(`Total ascent: ${first + second} m`)

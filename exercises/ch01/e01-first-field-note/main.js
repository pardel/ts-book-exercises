// 1.1 First field note
//
// The Guild's first entry for Mount Corrin, the highest peak in the Ironfell,
// is three lines long. Make this script print exactly these three lines:
//
//   Mount Corrin
//   Height: 2914 m (9560 ft)
//   Position: 86.2 km east, 61.0 km north
//
// Use the variables below rather than typing the numbers into the text:
// the next landmark will have different ones.
//
// - There are 3.28084 feet in a metre. Round the feet to a whole number.
// - Positions are always printed with one decimal place, so 61 prints as 61.0.
//
// Run it with:   npm run field 1.1
// Check it with: npm run check 1.1

const name = 'Mount Corrin'
const elevation = 2914 // metres
const east = 86.2 // kilometres east on the Guild grid
const north = 61 // kilometres north on the Guild grid

console.log(name)

// 1.1 First field note: a reference solution.

const name = 'Mount Corrin'
const elevation = 2914 // metres
const east = 86.2 // kilometres east on the Guild grid
const north = 61 // kilometres north on the Guild grid

const feet = Math.round(elevation * 3.28084)

console.log(name)
console.log(`Height: ${elevation} m (${feet} ft)`)
console.log(`Position: ${east.toFixed(1)} km east, ${north.toFixed(1)} km north`)

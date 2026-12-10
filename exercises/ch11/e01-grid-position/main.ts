// Prints a few positions. Once grid.ts takes tuples, tsc reports the calls
// below: `quay` and `corrin` are inferred as number[], an array of any
// length. Say that they are positions, here, where they are declared.
import { describeFix, distance, gridRef, midpoint } from './grid.ts'

const quay = [12, 48.5]
const corrin = [86.2, 61]

console.log(`Lantern Quay is at ${gridRef(quay)}.`)
console.log(`Mount Corrin is ${distance(quay, corrin).toFixed(1)} km away.`)
console.log(`Halfway there is ${gridRef(midpoint(quay, corrin))}.`)
console.log(describeFix([86.2, 61, 2914]))
console.log(describeFix([52.7, 44.9]))

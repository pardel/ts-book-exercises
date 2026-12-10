// Prints a few positions. The annotation makes each literal a tuple;
// `[12, 48.5] as const` would do it too.
import { describeFix, distance, gridRef, midpoint, type GridPosition } from './grid.ts'

const quay: GridPosition = [12, 48.5]
const corrin: GridPosition = [86.2, 61]

console.log(`Lantern Quay is at ${gridRef(quay)}.`)
console.log(`Mount Corrin is ${distance(quay, corrin).toFixed(1)} km away.`)
console.log(`Halfway there is ${gridRef(midpoint(quay, corrin))}.`)
console.log(describeFix([86.2, 61, 2914]))
console.log(describeFix([52.7, 44.9]))

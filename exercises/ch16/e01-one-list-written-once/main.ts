// Prints each direction and its opposite. You do not need to change this file.
import { directions, opposite } from './directions.ts'

for (const direction of directions) {
  console.log(`${direction} <-> ${opposite(direction)}`)
}
console.log(`${directions.length} directions`)

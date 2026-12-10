// Boxes the compass, then converts a few bearings.
// You do not need to change this file.
import { bearingOf, pointFor, points } from './compass.ts'

console.log(`${points.length} points: ${points.join(' ')}`)

for (const bearing of [0, 41.5, 200, 350]) {
  console.log(`${bearing} degrees is ${pointFor(bearing)}`)
}

console.log(`SW is ${bearingOf('SW')} degrees`)

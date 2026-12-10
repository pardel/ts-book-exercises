// Prints the field notes. You do not need to change this file. Its last
// line asks for a landmark that is not in the notes, on purpose.
import { describe, routeReport, totalHeight } from './field-notes.js'
import { landmarks } from './landmarks.js'

for (const landmark of landmarks) {
  console.log(describe(landmark))
}
console.log(`Total height: ${totalHeight(landmarks)} m`)
console.log(routeReport('sedge', 'corrin'))
console.log(routeReport('fellmouth', 'wenlow'))

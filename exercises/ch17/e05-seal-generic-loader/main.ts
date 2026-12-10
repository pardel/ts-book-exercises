// Adds up the elevations in last week's export from the Archive office.
// You do not need to change this file.
import { totalElevation } from './loader.ts'

const lastWeek = `[
  { "id": "corrin", "name": "Mount Corrin", "elevation": "2914" },
  { "id": "harrow", "name": "Harrow Pike", "elevation": "2451" }
]`

try {
  console.log(`Total elevation: ${totalElevation(lastWeek)} m`)
} catch (error) {
  console.log(`The export was turned back: ${error instanceof Error ? error.message : error}`)
}

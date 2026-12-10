// Prints a ranking, and then the archive. You do not need to change this file.
import { ranking } from './ranking.js'

const archive = [
  { name: 'Stane Fell', elevation: 1200 },
  { name: 'Carrow Knoll', elevation: 900 },
  { name: 'Mount Corrin', elevation: 2914 },
  { name: 'Brant Tor', elevation: 1200 },
  { name: 'Harrow Pike', elevation: 2451 },
]

console.log('Ranked:')
for (const landmark of ranking(archive)) {
  console.log(`  ${String(landmark.elevation).padStart(4)} m  ${landmark.name}`)
}
console.log('In the archive:', archive.map((landmark) => landmark.name).join(', '))

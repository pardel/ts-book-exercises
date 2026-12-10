// Prints the 1887 report. Run it with: npm run field 23.3
import { line, sketches } from './archive.ts'
import { chainsToKm } from './units.js'

function baseline(chains) {
  return `Baseline: ${chainsToKm(chains).toFixed(2)} km`
}

for (const sketch of sketches) console.log(line(sketch))
console.log(baseline(160))

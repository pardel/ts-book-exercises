// Prints the chart of the Greywater channel. You do not need to change this file.
import { chartDepths, unsounded } from './chart.js'

const readings = [
  { station: 'G1', depth: 11.4 },
  { station: 'G2', depth: 9.8 },
  { station: 'G3' }, // fog: not sounded
  { station: 'G4', depth: 0 }, // the bar, aground at low water
  { station: 'G5', depth: 6.3 },
]

console.log(chartDepths(readings).join('\n'))
console.log(`Not sounded: ${unsounded(readings).join(', ')}`)

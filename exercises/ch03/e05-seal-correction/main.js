// Corrects the 1887 record of Mount Corrin. You do not need to change this file.
import { correct } from './corrections.js'

const corrin1887 = {
  id: 'corrin',
  name: 'Mount Corrin',
  position: { east: 86.5, north: 60.7 },
  surveyed: 1887,
  sources: ['field book 12'],
}

const corrin1994 = correct(corrin1887, { east: 86.2, north: 61, year: 1994, source: 'aerial survey' })

console.log('1887 record:', corrin1887.surveyed, corrin1887.position, corrin1887.sources)
console.log('1994 record:', corrin1994.surveyed, corrin1994.position, corrin1994.sources)

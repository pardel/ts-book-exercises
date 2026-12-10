// Captions for a chart. You do not need to change this file.
import { caption, label, westernmost } from './chart.ts'

// A landmark has a position and a name, and more besides.
const corrin = { id: 'corrin', name: 'Mount Corrin', kind: 'peak', east: 86.2, north: 61, elevation: 2914 }
// A camp has only a position, until somebody names it.
const camp = { east: 80.4, north: 57.9, tents: 6 }
const highCamp = label(camp, 'High Camp')

console.log(caption(corrin))
console.log(caption(highCamp))
console.log(`Furthest west: ${westernmost([corrin, highCamp])?.name}`)
console.log(`The camp's own record: ${JSON.stringify(camp)}`)

// Prints three landmarks. You do not need to change this file.
import { distance, label } from './landmark.ts'

const corrin = { id: 'corrin', name: 'Mount Corrin', kind: 'peak', position: { east: 86.2, north: 61 }, elevation: 2914 } as const
const greymouth = { id: 'greymouth', name: 'Greywater Mouth', kind: 'coast', position: { east: 14.3, north: 41 }, elevation: 0 } as const
const forest = { id: 'tamsin-forest', name: 'Tamsin Forest', kind: 'forest', position: { east: 38, north: 55 } } as const

console.log(label(corrin))
console.log(label(greymouth))
console.log(label(forest))
console.log(`${distance(greymouth, corrin).toFixed(1)} km from the river mouth to the summit`)

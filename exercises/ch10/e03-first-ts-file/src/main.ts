// Prints a few facts about Mount Corrin. You do not need to change this file.
import { distance, feet, gridRef } from './geo.ts'

const quay = { name: 'Lantern Quay', east: 12, north: 48.5 }
const corrin = { name: 'Mount Corrin', east: 86.2, north: 61, elevation: 2914 }

console.log(`${corrin.name} is at ${gridRef(corrin)}, ${feet(corrin.elevation)} ft high.`)
console.log(`It is ${distance(quay, corrin).toFixed(1)} km from ${quay.name}.`)

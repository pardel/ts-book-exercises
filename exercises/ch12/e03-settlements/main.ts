// The census of three settlements. You do not need to change this file.
import { census, largest } from './settlement.ts'

const quay = { id: 'quay', name: 'Lantern Quay', kind: 'settlement', position: { east: 12, north: 48.5 }, elevation: 4, population: 14200, market: 'Thursday' } as const
const fellmouth = { id: 'fellmouth', name: 'Fellmouth', kind: 'settlement', position: { east: 70.2, north: 50 }, elevation: 820, population: 1900 } as const
const tamsin = { id: 'tamsin', name: 'Tamsin', kind: 'settlement', position: { east: 40.1, north: 52.2 }, elevation: 145, population: 3350 } as const

for (const settlement of [quay, fellmouth, tamsin]) console.log(census(settlement))
console.log(`The largest is ${largest([fellmouth, tamsin, quay])?.name}.`)

// Prints the map's legend. You do not need to change this file.
import type { Kind } from './kinds.ts'
import { symbolFor } from './symbols.ts'

const legend: Kind[] = ['peak', 'pass', 'lake', 'river', 'settlement', 'coast', 'forest']

for (const kind of legend) {
  console.log(`${symbolFor(kind)}  ${kind}`)
}

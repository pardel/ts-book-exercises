// 7.1 Split the field notes: a reference solution.
import { describe, leg } from './lib/index.js'

const corrin = { name: 'Mount Corrin', kind: 'peak', east: 86.2, north: 61.0, elevation: 2914 }
const wenlow = { name: 'Wenlow Pass', kind: 'pass', east: 81.5, north: 58.1, elevation: 1873 }

console.log(describe(corrin))
console.log(describe(wenlow))
console.log(leg(wenlow, corrin))

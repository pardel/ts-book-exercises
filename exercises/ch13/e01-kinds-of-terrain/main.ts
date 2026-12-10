// Describes one sheet of the survey. You do not need to change this file,
// though it will not compile until every piece of terrain has the
// measurement its kind needs.
import { describe, type Terrain } from './terrain.ts'

const sheet: Terrain[] = [
  { kind: 'peak', name: 'Mount Corrin', elevation: 2914 },
  { kind: 'lake', name: 'Lake Sedge', area: 38 },
  { kind: 'river', name: 'Greywater', length: 212 },
  { kind: 'settlement', name: 'Fellmouth', population: 1900 },
]

for (const terrain of sheet) console.log(describe(terrain))

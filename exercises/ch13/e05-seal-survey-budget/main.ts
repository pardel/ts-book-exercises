// The budget for this season's sheet. You do not need to change this file.
import { seasonDays, surveyDays } from './budget.ts'
import type { Terrain } from './terrain.ts'

const sheet: Terrain[] = [
  { kind: 'peak', name: 'Mount Corrin', elevation: 2914 },
  { kind: 'lake', name: 'Lake Sedge', area: 38 },
  { kind: 'river', name: 'Greywater', length: 212 },
  { kind: 'settlement', name: 'Fellmouth', population: 1900 },
  { kind: 'forest', name: 'Tamsin Forest', area: 1400 },
]

for (const terrain of sheet) console.log(`${String(surveyDays(terrain)).padStart(3)}  ${terrain.name}`)
console.log(`${String(seasonDays(sheet)).padStart(3)}  field days this season`)

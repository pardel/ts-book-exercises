// 13.5 Seal: the survey budget: a reference solution.

import { assertNever, type Terrain } from './terrain.ts'

// Days of field work needed to survey one piece of terrain. A kind with no
// case of its own is a type error here, and an Error if it arrives anyway.
export function surveyDays(terrain: Terrain): number {
  switch (terrain.kind) {
    case 'peak':
      return Math.ceil(terrain.elevation / 500)
    case 'lake':
      return Math.ceil(terrain.area / 10)
    case 'river':
      return Math.ceil(terrain.length / 25)
    case 'settlement':
      return 1
    case 'forest':
      return Math.ceil(terrain.area / 50)
    default:
      return assertNever(terrain)
  }
}

export function seasonDays(sheet: readonly Terrain[]): number {
  let days = 0
  for (const terrain of sheet) days += surveyDays(terrain)
  return days
}

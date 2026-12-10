// 13.5 Seal: the survey budget
//
// The Instrument room's budget of field days, as submitted for the Guild's
// seal. In the spring the Guild added forests to Terrain (see terrain.ts).
// tsc found no errors anywhere, and the season's budget gave the Tamsin
// Forest no days at all.
//
//   1. Mend the branch that kept tsc quiet, using assertNever from
//      terrain.ts, so that a kind of terrain with no case of its own is a
//      type error, and an error at run time too.
//   2. tsc now points at what is missing. A forest takes a day for every
//      50 km², rounded up.
//
//   npx tsc -p exercises/ch13/e05-seal-survey-budget
//   npm run field 13.5

import { type Terrain } from './terrain.ts'

// Days of field work needed to survey one piece of terrain. The default
// branch makes sure the budget never fails over an entry it cannot cost.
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
    default:
      return 0
  }
}

export function seasonDays(sheet: readonly Terrain[]): number {
  let days = 0
  for (const terrain of sheet) days += surveyDays(terrain)
  return days
}

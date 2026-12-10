import { test } from 'vitest'
import { code, compiles, exported, load, mark, probe, typecheck } from '../support/survey.ts'

const dir = 'exercises/ch13/e05-seal-survey-budget'

test('13.5 tsc finds no errors', () => {
  compiles(dir)
})

test('13.5 the functions keep their types', () => {
  probe(dir, {
    'probe.ts': `import { seasonDays, surveyDays } from './budget.ts'
import type { Terrain } from './terrain.ts'
const forest: Terrain = { kind: 'forest', name: 'Tamsin Forest', area: 1400 }
const days: number = surveyDays(forest)
const fixed: readonly Terrain[] = [forest]
const season: number = seasonDays(fixed)
// @ts-expect-error a marsh is not terrain the Guild surveys, yet
surveyDays({ kind: 'marsh', name: 'Sedge Fen', depth: 2 })
type _surveyDays = Expect<Equal<typeof surveyDays, (terrain: Terrain) => number>>
type _seasonDays = Expect<Equal<typeof seasonDays, (sheet: readonly Terrain[]) => number>>
`,
  })
})

test('13.5 every kind of terrain is budgeted, forests included', async () => {
  const budget = await load(dir, 'budget.ts')
  const surveyDays = exported(budget, 'surveyDays', 'budget.ts')
  const seasonDays = exported(budget, 'seasonDays', 'budget.ts')
  const sheet = [
    { kind: 'peak', name: 'Mount Corrin', elevation: 2914 },
    { kind: 'lake', name: 'Lake Sedge', area: 38 },
    { kind: 'river', name: 'Greywater', length: 212 },
    { kind: 'settlement', name: 'Fellmouth', population: 1900 },
    { kind: 'forest', name: 'Tamsin Forest', area: 1400 },
  ]
  const expected = [6, 4, 9, 1, 28]
  sheet.forEach((terrain, i) => {
    let days: unknown
    try {
      days = surveyDays(terrain)
    } catch (error) {
      mark(false, `surveyDays(${terrain.name}) should be ${expected[i]}, and it threw: ${error instanceof Error ? error.message : String(error)}. Every kind in the union needs a case of its own above the default.`)
    }
    mark(
      days === expected[i],
      terrain.kind === 'forest' && days === 0
        ? 'The Tamsin Forest is still budgeted 0 days. A forest of 1400 km² takes 28: a day for every 50 km², rounded up.'
        : `surveyDays(${terrain.name}) should be ${expected[i]}, and it is ${JSON.stringify(days)}.`,
    )
  })
  mark(seasonDays(sheet) === 48, `seasonDays for the whole sheet should be 48, and it is ${JSON.stringify(seasonDays(sheet))}.`)
})

test('13.5 the next new kind of terrain will not be budgeted in silence', async () => {
  // A copy of terrain.ts with a marsh added to the union, as the Guild might next spring.
  const text = code(dir, 'terrain.ts')
  const declaration = /^([ \t]*(?:export\s+)?type\s+Terrain\s*=)\s*\|?/m
  mark(declaration.test(text), 'terrain.ts should still declare: export type Terrain = Peak | Lake | River | Settlement | Forest')
  const withMarsh = text.replace(declaration, "$1 { kind: 'marsh'; name: string; depth: number } | ")
  const { diagnostics } = typecheck(dir, { files: { 'terrain.ts': withMarsh } })
  mark(
    diagnostics.some((d) => d.file === 'budget.ts'),
    'With a marsh added to Terrain, tsc still finds no errors in budget.ts: nothing would say, before the budget is run, that a marsh has no case of its own. The switch should end with: default: return assertNever(terrain)',
  )

  const budget = await load(dir, 'budget.ts')
  const surveyDays = exported(budget, 'surveyDays', 'budget.ts')
  let returned: unknown
  let thrown: unknown
  try {
    returned = surveyDays({ kind: 'marsh', name: 'Sedge Fen', depth: 2 })
  } catch (error) {
    thrown = error
  }
  mark(thrown instanceof Error, `A marsh that reaches surveyDays at run time, from a file that tsc never saw, should be an Error. It was budgeted ${JSON.stringify(returned)} days.`)
})

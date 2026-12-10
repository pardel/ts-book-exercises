import { test } from 'vitest'
import { compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch11/e04-unsurveyed'

/** How a value looks in a message: text in quotes, NaN and undefined by name. */
function show(value: unknown): string {
  if (typeof value === 'number' || value === undefined) return String(value)
  return JSON.stringify(value)
}

test('11.4 tsc finds no errors', () => {
  compiles(dir)
})

test('11.4 the old survey arrives as unknown, not any', () => {
  probe(dir, {
    'probe.ts': `import { refuse, toMetres } from './old-survey.ts'
const metres: number = toMetres('9560 ft')
toMetres(2914)
toMetres(null)
toMetres({ height: 2914 })
type _value = Expect<Equal<Parameters<typeof toMetres>, [value: unknown]>>
type _metres = Expect<Equal<ReturnType<typeof toMetres>, number>>
type _refused = Expect<Equal<Parameters<typeof refuse>, [value: unknown]>>
type _never = Expect<Equal<ReturnType<typeof refuse>, never>>
`,
  })
})

test('11.4 toMetres reads metres, text and feet', async () => {
  const survey = await load(dir, 'old-survey.ts')
  const toMetres = exported(survey, 'toMetres', 'old-survey.ts')
  const cases: [unknown, number][] = [
    [2914, 2914],
    [0, 0],
    ['2914', 2914],
    [' 312 ', 312],
    ['9560 ft', 2914],
    ['12 ft', 4],
  ]
  for (const [value, expected] of cases) {
    let result: unknown
    try {
      result = toMetres(value)
    } catch (error) {
      mark(false, `toMetres(${show(value)}) should be ${expected}, and it threw: ${error instanceof Error ? `${error.name}: ${error.message}` : String(error)}`)
    }
    mark(result === expected, `toMetres(${show(value)}) should be the number ${expected}, and it is ${show(result)}${typeof result === 'string' ? ' (text)' : ''}.`)
  }
})

test('11.4 everything else is refused with a TypeError', async () => {
  const survey = await load(dir, 'old-survey.ts')
  const toMetres = exported(survey, 'toMetres', 'old-survey.ts')
  const refuse = exported(survey, 'refuse', 'old-survey.ts')

  let refused: unknown
  let returned = true
  try {
    refuse('see sheet 12')
  } catch (error) {
    refused = error
    returned = false
  }
  mark(!returned, 'refuse should always throw a TypeError, and it returned instead.')
  mark(refused instanceof TypeError, `refuse should throw a TypeError, and it threw ${String(refused)}.`)

  for (const value of ['', '   ', 'see sheet 12', 'high ft', null, undefined, true, [2914], { height: 2914 }, NaN]) {
    let result: unknown
    let thrown: unknown
    try {
      result = toMetres(value)
    } catch (error) {
      thrown = error
    }
    mark(thrown !== undefined, `toMetres(${show(value)}) should be refused, and it returned ${show(result)}.`)
    mark(thrown instanceof TypeError, `toMetres(${show(value)}) should throw a TypeError, and it threw ${String(thrown)}.`)
  }
})

import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run, source } from '../support/survey.ts'

const dir = 'exercises/ch14/e04-seal-overload-order'

test('14.4 tsc accepts main.ts, which subtracts two surveyed heights', () => {
  mark(/return heightOf\(to\) - heightOf\(from\)/.test(source(dir, 'main.ts')), 'Leave main.ts as it was: the fix belongs in heights.ts.')
  compiles(dir)
})

test('14.4 a surveyed id gets a number, and any other text may get undefined', () => {
  probe(dir, {
    'probe.ts': `import { heightOf, type SurveyedId } from './heights.ts'
const corrin = heightOf('corrin')
type _literal = Expect<Equal<typeof corrin, number>>
declare const surveyed: SurveyedId
const known = heightOf(surveyed)
type _surveyed = Expect<Equal<typeof known, number>>
declare const typedAtTheCommandLine: string
const asked = heightOf(typedAtTheCommandLine)
type _asked = Expect<Equal<typeof asked, number | undefined>>
const atlantis = heightOf('atlantis')
type _unsurveyed = Expect<Equal<typeof atlantis, number | undefined>>
// @ts-expect-error an id that may not have been surveyed may have no height
const sure: number = heightOf(typedAtTheCommandLine)
// @ts-expect-error an id is text
heightOf(2914)
`,
  })
})

test('14.4 heightOf still reads the table', async () => {
  const module = await load(dir, 'heights.ts')
  const heightOf = exported(module, 'heightOf', 'heights.ts')
  mark(heightOf('corrin') === 2914, `heightOf('corrin') should be 2914, and it is ${JSON.stringify(heightOf('corrin'))}.`)
  mark(heightOf('sedge') === undefined, `Lake Sedge is not in the table, so heightOf('sedge') should be undefined. It is ${JSON.stringify(heightOf('sedge'))}.`)
})

test('14.4 main.ts runs with Node', () => {
  const { lines, stderr, status } = run(dir, 'main.ts', { args: ['harrow'] })
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Wenlow Pass to Mount Corrin: 1041 m', `The first line should be "Wenlow Pass to Mount Corrin: 1041 m", and it is "${lines[0]}".`)
  mark(lines[1] === 'harrow: 2451 m', `node main.ts harrow should print "harrow: 2451 m" second, and it prints "${lines[1]}".`)
})

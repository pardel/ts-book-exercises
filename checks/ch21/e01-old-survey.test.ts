import { test } from 'vitest'
import { compiles, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch21/e01-old-survey'

test('21.1 tsc finds no errors, in main.ts or in the declaration file', () => {
  compiles(dir)
})

test('21.1 the declarations say what the JavaScript does', () => {
  probe(dir, {
    'probe.ts': `import { datum, describe, heightOf } from './old-survey.js'
const from: string = datum
const corrin = heightOf('corrin')
// @ts-expect-error heightOf gives undefined for an id the archive does not have
const sure: number = heightOf('sedge')
// @ts-expect-error an id is text
heightOf(7)
const metres: string = describe({ name: 'Mount Corrin', elevation: 2914 })
const feet: string = describe({ name: 'Mount Corrin', elevation: 2914 }, { unit: 'ft' })
describe({ name: 'Mount Corrin', elevation: 2914 }, {})
// @ts-expect-error a landmark needs an elevation to describe
describe({ name: 'Mount Corrin' })
// @ts-expect-error an elevation is a number of metres
describe({ name: 'Mount Corrin', elevation: '2914' })
// @ts-expect-error the unit is 'm' or 'ft'
describe({ name: 'Mount Corrin', elevation: 2914 }, { unit: 'yd' })
// @ts-expect-error datum is text, not a number (and not any)
const notANumber: number = datum
type _height = Expect<Equal<ReturnType<typeof heightOf>, number | undefined>>
type _text = Expect<Equal<ReturnType<typeof describe>, string>>
`,
  })
})

test('21.1 old-survey.js is as the archive wrote it, and main.ts runs', async () => {
  const survey = await load(dir, 'old-survey.js')
  mark(
    survey.heightOf?.('sedge') === undefined && survey.heightOf?.('corrin') === 2914,
    'old-survey.js has changed: heightOf should give 2914 for corrin and undefined for sedge. The exercise is to describe the JavaScript, not to alter it.',
  )
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Mount Corrin (9560 ft)', `The first line main.ts prints is "${lines[0]}".`)
  mark(lines[1] === 'Lake Sedge: no height on record', `The second line main.ts prints is "${lines[1]}".`)
})

import { test } from 'vitest'
import { compiles, load, mark, probe, typecheck } from '../support/survey.ts'

const dir = 'exercises/ch10/e01-check-the-sketches'

test('10.1 tsc reads and checks the JavaScript files', () => {
  // A JavaScript file with a mistake in it, in a copy of your folder that
  // has your tsconfig.json and nothing else of yours: does tsc report it?
  // (checkJs on its own is enough for tsc, because it switches allowJs on.
  // Writing both is clearer.)
  const planted = `/** @type {number} */\nexport const planted = 'two thousand'\n`
  const { diagnostics } = typecheck(dir, { files: { 'planted.js': planted, 'notes.js': 'export {}\n' } })
  mark(
    !diagnostics.some((d) => d.code === 18003),
    'tsc finds no files to check in this folder: tsconfig.json does not let it read JavaScript files yet. That is allowJs.',
  )
  mark(
    diagnostics.some((d) => d.file === 'planted.js'),
    'tsc reads JavaScript files but does not report the errors in them: tsconfig.json has to ask for that. That is checkJs.',
  )
})

test('10.1 tsc finds no errors in notes.js', () => {
  compiles(dir)
})

test('10.1 the JSDoc still says what the code is meant to do', () => {
  probe(dir, {
    'probe.ts': `import { describe, landmarks, totalHeight } from './notes.js'
describe({ id: 'quay', name: 'Lantern Quay', elevation: 4 })
// @ts-expect-error an elevation is a number of metres, not text
describe({ id: 'quay', name: 'Lantern Quay', elevation: '4' })
type _total = Expect<Equal<ReturnType<typeof totalHeight>, number>>
type _list = Expect<Equal<typeof landmarks[number]['elevation'], number>>
`,
  })
})

test('10.1 the notes describe and add up correctly', async () => {
  const notes = await load(dir, 'notes.js')
  const line = notes.describe(notes.landmarks[0])
  mark(line === 'Mount Corrin, 2914 m', `describe(Mount Corrin) should be "Mount Corrin, 2914 m", and it is "${line}".`)
  const total = notes.totalHeight(notes.landmarks)
  mark(total === 5677, `totalHeight should add the three heights to 5677, and it gives ${JSON.stringify(total)}.`)
})

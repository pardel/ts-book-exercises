import { test } from 'vitest'
import { code, compiles, describe, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch17/e05-seal-generic-loader'

const good = `[
  { "id": "corrin", "name": "Mount Corrin", "elevation": 2914 },
  { "id": "harrow", "name": "Harrow Pike", "elevation": 2451 }
]`
const quoted = `[
  { "id": "corrin", "name": "Mount Corrin", "elevation": "2914" },
  { "id": "harrow", "name": "Harrow Pike", "elevation": "2451" }
]`

test('17.5 tsc finds no errors', () => {
  compiles(dir)
})

test('17.5 load gives back a type only when it is given the check that proves it', () => {
  probe(dir, {
    'probe.ts': `import { toLandmarks } from './inspect.ts'
import type { Landmark } from './landmark.ts'
import { load } from './loader.ts'
const landmarks = load('[]', toLandmarks)
type _landmarks = Expect<Equal<typeof landmarks, Landmark[]>>
const count = load('3', (value) => Number(value))
type _count = Expect<Equal<typeof count, number>>
// @ts-expect-error a caller must not be able to choose the type without a check
load<Landmark[]>('[]')
// @ts-expect-error with no check, load has nothing to make a number from
const height: number = load('2914')
// @ts-expect-error the check is handed unknown, so it has to look before it reads a property
load('{}', (value) => value.elevation)
`,
  })
  mark(!/\bas\s+T\b/.test(code(dir, 'loader.ts')), 'loader.ts still has `as T` in it. Let the check function produce the T instead.')
})

test('17.5 load returns what the check returns', async () => {
  const loader = await load(dir, 'loader.ts')
  const loadJson = exported(loader, 'load', 'loader.ts')
  const seen: unknown[] = []
  const result = loadJson('{"legs":[612,441]}', (value: unknown) => {
    seen.push(value)
    return 1053
  })
  mark(seen.length === 1, `load should call the check once, with the parsed value, and it called it ${seen.length} times.`)
  mark(JSON.stringify(seen[0]) === '{"legs":[612,441]}', `The check should be given the parsed JSON, and it was given ${JSON.stringify(seen[0])}.`)
  mark(result === 1053, `load should return what the check returns (here 1053), and it returned ${JSON.stringify(result)}.`)
  let thrown: unknown
  try {
    loadJson('[]', () => {
      throw new TypeError('turned back')
    })
  } catch (error) {
    thrown = error
  }
  mark(thrown instanceof TypeError && thrown.message === 'turned back', 'When the check throws, load should let the error through.')
})

test('17.5 totalElevation adds up a good file and turns back a bad one', async () => {
  const loader = await load(dir, 'loader.ts')
  const totalElevation = exported(loader, 'totalElevation', 'loader.ts')
  const total = totalElevation(good)
  mark(total === 5365, `The two peaks add up to 5365 m, and totalElevation gives ${JSON.stringify(total)}.`)
  let result: unknown
  let thrown: unknown
  try {
    result = totalElevation(quoted)
  } catch (error) {
    thrown = error
  }
  mark(
    thrown !== undefined,
    `A file whose elevations are text should be turned back with an error, and totalElevation returned ${JSON.stringify(result)}. Use toLandmarks as the check.`,
  )
  mark(thrown instanceof TypeError && /elevation/.test(thrown.message), `The error should come from toLandmarks and mention the elevation. It was: ${describe(thrown)}`)
})

test('17.5 main.ts reports the bad export instead of adding it up', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(
    lines[0] === 'The export was turned back: The landmark corrin should have an elevation that is a number of metres.',
    `main.ts should print that the export was turned back, and it printed "${lines[0]}".`,
  )
})

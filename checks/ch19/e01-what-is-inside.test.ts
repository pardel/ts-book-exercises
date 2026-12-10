import { test } from 'vitest'
import { SurveyError, compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch19/e01-what-is-inside'

// The party's module after its next release: a new property on every
// sounding, and a fourth fjord.
const NEXT_RELEASE = `const logbook = [
  { station: 'north', fjord: 'Long Sound', depth: 212, takenBy: 'lead line' },
  { station: 'skerry', fjord: 'Tolm Sound', depth: 77, takenBy: 'echo sounder' },
]
export async function fetchSoundings() {
  return logbook.map((entry) => ({ ...entry }))
}
export const FJORDS = ['Long Sound', 'Grey Sound', 'Aird Sound', 'Tolm Sound'] as const
`

test('19.1 tsc finds no errors', () => {
  compiles(dir)
})

test('19.1 ElementOf and Resolved look inside lists and promises', () => {
  probe(dir, {
    'probe.ts': `import type { ElementOf, Resolved } from './inside.ts'
type _strings = Expect<Equal<ElementOf<string[]>, string>>
type _readonly = Expect<Equal<ElementOf<readonly number[]>, number>>
type _tuple = Expect<Equal<ElementOf<[string, number]>, string | number>>
type _records = Expect<Equal<ElementOf<{ id: string }[]>, { id: string }>>
type _notAList = Expect<Equal<ElementOf<string>, never>>
type _promise = Expect<Equal<Resolved<Promise<string[]>>, string[]>>
type _plain = Expect<Equal<Resolved<number>, number>>
type _nothing = Expect<Equal<Resolved<Promise<void>>, void>>
`,
  })
})

test('19.1 Sounding and Fjord come out of the party module', () => {
  probe(dir, {
    'probe.ts': `import type { Fjord, Sounding } from './inside.ts'
type _sounding = Expect<Equal<Sounding, { station: string; fjord: string; depth: number }>>
type _fjord = Expect<Equal<Fjord, 'Long Sound' | 'Grey Sound' | 'Aird Sound'>>
`,
  })
  try {
    probe(
      dir,
      {
        'probe.ts': `import type { Fjord, Sounding } from './inside.ts'
type _sounding = Expect<Equal<Sounding, { station: string; fjord: string; depth: number; takenBy: string }>>
type _fjord = Expect<Equal<Fjord, 'Long Sound' | 'Grey Sound' | 'Aird Sound' | 'Tolm Sound'>>
`,
      },
      { files: { 'soundings.ts': NEXT_RELEASE } },
    )
  } catch (error) {
    if (!(error instanceof SurveyError)) throw error
    throw new SurveyError(
      `The check replaced soundings.ts, in a copy of your exercise, with the party's next release: every sounding has a new property, takenBy, and FJORDS has a fourth name. Sounding and Fjord should be worked out from the module, so that they follow it.\n\n${error.message}`,
    )
  }
})

test('19.1 deepest finds the sounding with the greatest depth', async () => {
  const inside = await load(dir, 'inside.ts')
  const deepest = exported(inside, 'deepest', 'inside.ts')
  const soundings = [
    { station: 'bar', fjord: 'Grey Sound', depth: 18 },
    { station: 'trench', fjord: 'Aird Sound', depth: 402 },
    { station: 'head', fjord: 'Aird Sound', depth: 96 },
  ]
  // Kept by name, so that a deepest() that sorts the list is still compared with the right record.
  const trench = soundings[1]
  const found = deepest(soundings)
  mark(found === trench, `The deepest of these soundings is at trench, 402 m, and deepest returned ${JSON.stringify(found)}.`)
  mark(deepest([]) === undefined, 'The deepest of no soundings should be undefined.')
})

test('19.1 main.ts reports the deepest sounding', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'The deepest sounding is 340 m, at mid in Long Sound.', `The first line is "${lines[0]}".`)
  mark(lines[1] === 'That is in the home fjord.', `The second line is "${lines[1]}".`)
})

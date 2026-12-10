import { test } from 'vitest'
import { compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch18/e04-seal-misspelt-omit'

const corrin = {
  id: 'corrin',
  name: 'Mount Corrin',
  kind: 'peak',
  position: { east: 86.2, north: 61 },
  elevation: 2914,
  surveyedBy: 'Ironfell party',
}

test('18.4 tsc finds no errors', () => {
  compiles(dir)
})

test('18.4 StrictOmit refuses a key the type does not have', () => {
  probe(dir, {
    'probe.ts': `import type { StrictOmit } from './corrections.ts'
import type { Landmark } from './landmark.ts'
type WithoutId = StrictOmit<Landmark, 'id'>
type _keys = Expect<Equal<keyof WithoutId, 'name' | 'kind' | 'position' | 'elevation' | 'surveyedBy'>>
type _same = Expect<Equal<StrictOmit<Landmark, 'id' | 'elevation'>, Omit<Landmark, 'id' | 'elevation'>>>
// @ts-expect-error Landmark has no key called elevaton, so there is nothing to omit
type Misspelt = StrictOmit<Landmark, 'elevaton'>
// @ts-expect-error one good key does not excuse a bad one
type HalfRight = StrictOmit<Landmark, 'id' | 'surveyedby'>
`,
  })
})

test('18.4 a correction cannot touch the id or the elevation', () => {
  probe(dir, {
    'probe.ts': `import { correct, type Correction } from './corrections.ts'
import type { Landmark } from './landmark.ts'
declare const corrin: Landmark
type _keys = Expect<Equal<keyof Correction, 'name' | 'kind' | 'position' | 'surveyedBy'>>
const renamed: Landmark = correct(corrin, { name: 'Corrin' })
correct(corrin, { kind: 'pass', surveyedBy: 'Coastal party' })
correct(corrin, {})
// @ts-expect-error the public may not change an elevation
correct(corrin, { elevation: 9560 })
// @ts-expect-error nor an id
correct(corrin, { id: 'harrow' })
// @ts-expect-error a corrected kind is still one of the Guild's kinds
correct(corrin, { kind: 'mountain' })
`,
  })
})

test('18.4 correct still applies a correction to a copy', async () => {
  const corrections = await load(dir, 'corrections.ts')
  const correct = exported(corrections, 'correct', 'corrections.ts')
  const original = { ...corrin }
  const corrected = correct(original, { name: 'Corrin', kind: 'pass' })
  mark(corrected.name === 'Corrin' && corrected.kind === 'pass', `The corrected landmark should have the new name and kind, and it is ${JSON.stringify(corrected)}.`)
  mark(corrected.elevation === 2914 && corrected.id === 'corrin', 'The corrected landmark should keep everything the correction did not mention.')
  mark(original.name === 'Mount Corrin', 'correct should return a new landmark and leave the one it was given alone.')
})

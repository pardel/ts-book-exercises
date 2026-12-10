import { test } from 'vitest'
import { compiles, describe, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch18/e02-mutable-and-optional'

const tolm = {
  name: 'Tolm Head',
  kind: 'coast',
  position: { east: 9.4, north: 71.8 },
  elevation: 388,
  surveyedBy: 'Northern Sounds party',
}

test('18.2 tsc finds no errors', () => {
  compiles(dir)
})

test('18.2 Mutable removes readonly, and Optional loosens only the keys it is given', () => {
  probe(dir, {
    'probe.ts': `import type { Landmark } from './landmark.ts'
import { register, thaw, type Mutable, type Optional } from './records.ts'
type _mutable = Expect<Equal<Mutable<{ readonly id: string; readonly legs?: number[] }>, { id: string; legs?: number[] }>>
type _same = Expect<Equal<Mutable<{ id: string }>, { id: string }>>
declare const published: Readonly<Landmark>
const copy = thaw(published)
copy.elevation = 2914
type _copy = Expect<Equal<typeof copy.elevation, number>>
type _id = Expect<Equal<Optional<Landmark, 'id'>['id'], string | undefined>>
type _name = Expect<Equal<Optional<Landmark, 'id'>['name'], string>>
type _keys = Expect<Equal<keyof Optional<Landmark, 'id'>, keyof Landmark>>
const entry: Optional<Landmark, 'id' | 'surveyedBy'> = { name: 'Tolm Head', kind: 'coast', position: { east: 9.4, north: 71.8 }, elevation: 388 }
// @ts-expect-error only the id became optional: the rest of a landmark is still required
const thin: Optional<Landmark, 'id'> = { name: 'Tolm Head' }
// @ts-expect-error the keys to loosen must be keys of the type
type Misspelt = Optional<Landmark, 'elevaton'>
const added = register({ name: 'Tolm Head', kind: 'coast', position: { east: 9.4, north: 71.8 }, elevation: 388, surveyedBy: 'Northern Sounds party' })
type _added = Expect<Equal<typeof added, Landmark>>
// @ts-expect-error register still needs an elevation
register({ name: 'Tolm Head', kind: 'coast', position: { east: 9.4, north: 71.8 }, surveyedBy: 'Northern Sounds party' })
`,
  })
})

test('18.2 thaw returns a copy that can be edited', async () => {
  const records = await load(dir, 'records.ts')
  const thaw = exported(records, 'thaw', 'records.ts')
  const published = Object.freeze({ id: 'tolm', ...tolm })
  const copy = thaw(published)
  mark(copy !== published, 'thaw should return a copy, and it returned the record it was given.')
  mark(JSON.stringify(copy) === JSON.stringify(published), `The copy should have the same contents as the record, and it is ${JSON.stringify(copy)}.`)
  try {
    copy.elevation = 391
  } catch (error) {
    mark(false, `Editing the thawed copy threw ${describe(error)}`)
  }
  mark(copy.elevation === 391 && published.elevation === 388, 'Editing the copy should change the copy and leave the published record as it was.')
})

test('18.2 register gives a new landmark an id made from its name', async () => {
  const records = await load(dir, 'records.ts')
  const register = exported(records, 'register', 'records.ts')
  const entry = { ...tolm }
  const landmark = register(entry)
  mark(landmark.id === 'tolm-head', `A landmark called Tolm Head with no id should get the id "tolm-head", and it has ${JSON.stringify(landmark.id)}.`)
  mark(landmark.name === 'Tolm Head' && landmark.elevation === 388, `register should keep the rest of the entry, and it returned ${JSON.stringify(landmark)}.`)
  mark(!('id' in entry), 'register should return a new object and leave the entry it was given alone.')
  const kept = register({ id: 'tolm', ...tolm })
  mark(kept.id === 'tolm', `An id that was given should be kept, and "tolm" became ${JSON.stringify(kept.id)}.`)
})

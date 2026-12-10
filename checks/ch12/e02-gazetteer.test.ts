import { test } from 'vitest'
import { compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch12/e02-gazetteer'

test('12.2 tsc finds no errors', () => {
  compiles(dir)
})

test('12.2 the gazetteer is a Record, and a lookup may find nothing', () => {
  probe(dir, {
    'probe.ts': `import { add, countByKind, find, gazetteer, type Gazetteer } from './gazetteer.ts'
import type { Kind, Landmark } from './landmark.ts'
const found = find(gazetteer, 'corrin')
const name: string | undefined = found?.name
const ashby: Landmark = { id: 'ashby', name: 'Ashby Cross', kind: 'settlement', position: { east: 120.4, north: 37.8 }, elevation: 610 }
const bigger: Gazetteer = add(gazetteer, ashby)
const counts = countByKind(gazetteer)
const peaks: number = counts.peak
const rivers: number = counts.river
const small: Gazetteer = { ashby }
// @ts-expect-error find may return undefined: there may be no landmark with that id
found.name
// @ts-expect-error there is no count of volcanoes
counts.volcano
// @ts-expect-error a gazetteer holds landmarks, not names
const names: Gazetteer = { corrin: 'Mount Corrin' }
// @ts-expect-error add files a whole landmark
add(gazetteer, { id: 'ashby', name: 'Ashby Cross' })
type _gazetteer = Expect<Equal<Gazetteer, Record<string, Landmark>>>
type _constant = Expect<Equal<typeof gazetteer, Record<string, Landmark>>>
type _find = Expect<Equal<ReturnType<typeof find>, Landmark | undefined>>
type _add = Expect<Equal<ReturnType<typeof add>, Record<string, Landmark>>>
type _counts = Expect<Equal<ReturnType<typeof countByKind>, Record<Kind, number>>>
`,
  })
})

test('12.2 find and add look things up and file them', async () => {
  const module = await load(dir, 'gazetteer.ts')
  const find = exported(module, 'find', 'gazetteer.ts')
  const add = exported(module, 'add', 'gazetteer.ts')
  // A copy, so that an add that changes its argument does not spoil the
  // gazetteer for the next test.
  const gazetteer = { ...module.gazetteer }
  mark(find(gazetteer, 'sedge')?.name === 'Lake Sedge', `find(gazetteer, 'sedge') should be the record for Lake Sedge, and it is ${JSON.stringify(find(gazetteer, 'sedge'))}.`)
  mark(find(gazetteer, 'atlantis') === undefined, `find(gazetteer, 'atlantis') should be undefined, and it is ${JSON.stringify(find(gazetteer, 'atlantis'))}.`)

  const ashby = { id: 'ashby', name: 'Ashby Cross', kind: 'settlement', position: { east: 120.4, north: 37.8 }, elevation: 610 }
  const before = Object.keys(gazetteer).length
  const bigger = add(gazetteer, ashby)
  mark(bigger?.ashby?.name === 'Ashby Cross', 'add(gazetteer, ashby) should return a gazetteer with Ashby Cross filed under "ashby".')
  mark(bigger?.corrin?.name === 'Mount Corrin', 'add should keep the landmarks that were already in the gazetteer.')
  mark(!('ashby' in gazetteer) && Object.keys(gazetteer).length === before, 'add changed the gazetteer it was given. It should return a new one: { ...gazetteer, [landmark.id]: landmark }.')
})

test('12.2 countByKind has a count for every kind', async () => {
  const module = await load(dir, 'gazetteer.ts')
  const countByKind = exported(module, 'countByKind', 'gazetteer.ts')
  const counts = countByKind(module.gazetteer)
  const expected = { peak: 2, pass: 1, lake: 1, river: 0, settlement: 2, coast: 1, forest: 0 }
  for (const [kind, count] of Object.entries(expected)) {
    mark(counts?.[kind] === count, `countByKind should count ${count} for '${kind}', and it gives ${JSON.stringify(counts?.[kind])}.${count === 0 ? ' A kind with no landmarks still needs its 0.' : ''}`)
  }
  const empty = countByKind({})
  mark(empty?.peak === 0 && Object.keys(empty).length === 7, `For an empty gazetteer, countByKind should give all seven kinds a count of 0, and it gives ${JSON.stringify(empty)}.`)
})

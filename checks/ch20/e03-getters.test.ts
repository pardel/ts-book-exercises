import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch20/e03-getters'

test('20.3 tsc finds no errors', () => {
  compiles(dir)
})

test('20.3 Getters<T> renames every key and keeps every type', () => {
  // The probes ask what Getters<T> has and what its getters return, not how
  // the mapped type is written, so `readonly` getters pass, and so does a
  // type that also makes a getter for a numeric key (as the function does).
  probe(dir, {
    'probe.ts': `import { getters, type Getters } from './src/getters.ts'
type Landmark = { name: string; elevation: number }
type _keys = Expect<Equal<keyof Getters<Landmark>, 'getName' | 'getElevation'>>
type _name = Expect<Equal<ReturnType<Getters<Landmark>['getName']>, string>>
type _elevation = Expect<Equal<ReturnType<Getters<Landmark>['getElevation']>, number>>
type _pointKeys = Expect<Equal<keyof Getters<{ east: number; north: number }>, 'getEast' | 'getNorth'>>
declare const mixed: Getters<{ id: string; 7: boolean; [Symbol.iterator]: () => void }>
const id: string = mixed.getId()

const corrin = getters({ name: 'Mount Corrin', kind: 'peak', elevation: 2914 })
const title: string = corrin.getName()
const height: number = corrin.getElevation()
// @ts-expect-error getters return what the property holds: a name is not a number
const wrong: number = corrin.getName()
// @ts-expect-error the getter is getName, with a capital N
corrin.getname()
// @ts-expect-error the properties themselves are not copied
corrin.name
// @ts-expect-error the landmark has no region
corrin.getRegion()
`,
  })
})

test('20.3 getters still builds the functions', async () => {
  const getters = exported(await load(dir, 'src/getters.ts'), 'getters', 'src/getters.ts')
  const sedge = getters({ name: 'Lake Sedge', elevation: 312 })
  mark(typeof sedge?.getName === 'function', 'getters({ name, elevation }) should have a getName function. Did the body change?')
  mark(sedge.getName() === 'Lake Sedge' && sedge.getElevation() === 312, `getName() and getElevation() should return Lake Sedge and 312, and they return ${sedge.getName()} and ${sedge.getElevation()}.`)
  const { lines, stderr, status } = run(dir, 'src/main.ts')
  mark(status === 0, `node src/main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Mount Corrin is a peak, 2914 m high.', `main.ts prints "${lines[0]}".`)
})

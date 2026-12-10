import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch17/e01-index-by-id'

test('17.1 tsc finds no errors', () => {
  compiles(dir)
})

test('17.1 the type that goes into the index is the type that comes out', () => {
  probe(dir, {
    'probe.ts': `import { landmarks, routes, type Landmark, type Route } from './data.ts'
import { indexById } from './lookup.ts'
const landmarkIndex = indexById(landmarks)
const routeIndex = indexById(routes)
const stations = indexById([{ id: 'st-1', depth: 40 }])
type _landmarks = Expect<Equal<typeof landmarkIndex, Map<string, Landmark>>>
type _landmark = Expect<Equal<ReturnType<typeof landmarkIndex.get>, Landmark | undefined>>
type _routes = Expect<Equal<typeof routeIndex, Map<string, Route>>>
type _stations = Expect<Equal<typeof stations, Map<string, { id: string; depth: number }>>>
// @ts-expect-error a number has no id to index it by
indexById([612, 441])
// @ts-expect-error an id is text
indexById([{ id: 7, name: 'Lake Sedge' }])
`,
  })
})

test('17.1 the index finds things by id', async () => {
  const lookup = await load(dir, 'lookup.ts')
  const indexById = exported(lookup, 'indexById', 'lookup.ts')
  const sedge = { id: 'sedge', name: 'Lake Sedge' }
  const tamsin = { id: 'tamsin', name: 'Tamsin' }
  const index = indexById([sedge, tamsin])
  mark(index instanceof Map, 'indexById should return a Map.')
  mark(index.size === 2, `An index of two items should have two entries, and it has ${index.size}.`)
  mark(index.get('tamsin') === tamsin, 'index.get("tamsin") should be the item whose id is "tamsin".')
  mark(index.get('corrin') === undefined, 'index.get of an id that is not there should be undefined.')
})

test('17.1 main.ts prints the height, not undefined', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Mount Corrin is 2914 m high.', `The first line should be "Mount Corrin is 2914 m high.", and it is "${lines[0]}".`)
  mark(lines[1] === 'The last climb to it has 3 legs.', `The second line should be "The last climb to it has 3 legs.", and it is "${lines[1]}".`)
})

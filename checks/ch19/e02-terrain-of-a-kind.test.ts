import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch19/e02-terrain-of-a-kind'

const items = [
  { kind: 'lake', name: 'Lake Sedge', area: 41 },
  { kind: 'peak', name: 'Harrow Pike', elevation: 2451 },
  { kind: 'settlement', name: 'Tamsin', population: 870 },
  { kind: 'peak', name: 'Mount Corrin', elevation: 2914 },
  // An invented pass, higher than any peak, to catch a highestPeak that looks at every elevation.
  { kind: 'pass', name: 'Cloud Gap', elevation: 3100, between: ['Fellmouth', 'Mount Corrin'] },
  { kind: 'lake', name: 'Tarn Aird', area: 2 },
]

test('19.2 tsc finds no errors', () => {
  compiles(dir)
})

test('19.2 OfKind and TerrainOf pick members out of a union', () => {
  probe(dir, {
    'probe.ts': `import type { OfKind, TerrainOf } from './kinds.ts'
import type { Lake, Pass, Peak, Settlement, Terrain } from './terrain.ts'
type Marker = { kind: 'cairn'; stones: number } | { kind: 'post'; height: number } | { kind: 'flag' }
type _lake = Expect<Equal<OfKind<Terrain, 'lake'>, Lake>>
type _two = Expect<Equal<OfKind<Terrain, 'peak' | 'pass'>, Peak | Pass>>
type _post = Expect<Equal<OfKind<Marker, 'post'>, { kind: 'post'; height: number }>>
type _peak = Expect<Equal<TerrainOf<'peak'>, Peak>>
type _pair = Expect<Equal<TerrainOf<'settlement' | 'lake'>, Settlement | Lake>>
type _all = Expect<Equal<TerrainOf<Terrain['kind']>, Terrain>>
// @ts-expect-error glacier is not one of Terrain's kinds
type NoSuchKind = TerrainOf<'glacier'>
`,
  })
})

test('19.2 only returns a list of the kind that was asked for', () => {
  probe(dir, {
    'probe.ts': `import { highestPeak, only } from './kinds.ts'
import { terrain, type Lake, type Pass, type Peak } from './terrain.ts'
const lakes = only(terrain, 'lake')
type _lakes = Expect<Equal<typeof lakes, Lake[]>>
const area: number = lakes[0].area
const passes = only(terrain, 'pass')
type _passes = Expect<Equal<typeof passes, Pass[]>>
const summit = highestPeak(terrain)
type _summit = Expect<Equal<typeof summit, Peak | undefined>>
// @ts-expect-error a settlement has no elevation
only(terrain, 'settlement')[0].elevation
// @ts-expect-error there is no terrain of the kind glacier
only(terrain, 'glacier')
`,
  })
})

test('19.2 only keeps the items of one kind, in order', async () => {
  const kinds = await load(dir, 'kinds.ts')
  const only = exported(kinds, 'only', 'kinds.ts')
  const lakes = only(items, 'lake')
  mark(Array.isArray(lakes) && lakes.length === 2, `There are two lakes in the list, and only(items, "lake") returned ${JSON.stringify(lakes)}.`)
  mark(lakes[0] === items[0] && lakes[1] === items[5], 'only should return the items themselves, in the order they were in.')
  mark(only(items, 'settlement').length === 1, 'only(items, "settlement") should return the one settlement.')
})

test('19.2 highestPeak finds the highest of the peaks, and of nothing else', async () => {
  const kinds = await load(dir, 'kinds.ts')
  const highestPeak = exported(kinds, 'highestPeak', 'kinds.ts')
  const summit = highestPeak(items)
  mark(summit !== undefined, 'highestPeak returned undefined for a list with two peaks in it.')
  mark(summit.kind === 'peak', `highestPeak should only look at peaks, and it returned ${summit.name}, which is a ${summit.kind}.`)
  mark(summit === items[3], `The highest peak in the list is Mount Corrin, and highestPeak returned ${summit.name}.`)
  mark(highestPeak([items[0], items[2]]) === undefined, 'With no peaks in the list, highestPeak should return undefined.')
})

test('19.2 main.ts prints the report', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Lake Sedge covers 41 square kilometres.', `The first line is "${lines[0]}".`)
  mark(lines[1] === 'The highest peak is Mount Corrin, at 2914 m.', `The second line is "${lines[1]}".`)
})

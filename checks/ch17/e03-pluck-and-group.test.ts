import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch17/e03-pluck-and-group'

const soundings = [
  { station: 'north', fjord: 'Long Sound', depth: 212 },
  { station: 'mid', fjord: 'Long Sound', depth: 340 },
  { station: 'bar', fjord: 'Grey Sound', depth: 18 },
  { station: 'head', fjord: 'Long Sound', depth: 96 },
]

test('17.3 tsc finds no errors', () => {
  compiles(dir)
})

test('17.3 the column decides the type that comes back', () => {
  probe(dir, {
    'probe.ts': `import { groupBy, pluck } from './columns.ts'
import { landmarks, routes, type Kind, type Landmark, type Route } from './data.ts'
const heights = pluck(landmarks, 'elevation')
const kinds = pluck(landmarks, 'kind')
const legs = pluck(routes, 'legs')
type _heights = Expect<Equal<typeof heights, number[]>>
type _kinds = Expect<Equal<typeof kinds, Kind[]>>
type _legs = Expect<Equal<typeof legs, number[][]>>
// @ts-expect-error landmarks have no column called elevaton
pluck(landmarks, 'elevaton')
// @ts-expect-error from is a column of routes, not of landmarks
pluck(landmarks, 'from')
const byKind = groupBy(landmarks, 'kind')
const byStart = groupBy(routes, 'from')
type _byKind = Expect<Equal<typeof byKind, Map<Kind, Landmark[]>>>
type _byStart = Expect<Equal<typeof byStart, Map<string, Route[]>>>
// @ts-expect-error routes have no kind to group by
groupBy(routes, 'kind')
`,
  })
})

test('17.3 pluck takes one column', async () => {
  const columns = await load(dir, 'columns.ts')
  const pluck = exported(columns, 'pluck', 'columns.ts')
  const depths = pluck(soundings, 'depth')
  mark(JSON.stringify(depths) === '[212,340,18,96]', `pluck(soundings, "depth") should be [212, 340, 18, 96], and it is ${JSON.stringify(depths)}.`)
})

test('17.3 groupBy puts records with the same value together', async () => {
  const columns = await load(dir, 'columns.ts')
  const groupBy = exported(columns, 'groupBy', 'columns.ts')
  const groups = groupBy(soundings, 'fjord')
  mark(groups instanceof Map, 'groupBy should return a Map.')
  mark(groups.size === 2, `Four soundings in two fjords should make two groups, and groupBy made ${groups.size}.`)
  const long = (groups.get('Long Sound') ?? []).map((s: { station: string }) => s.station)
  mark(long.join(' ') === 'north mid head', `The Long Sound group should hold north, mid and head, in that order, and it holds: ${long.join(', ') || 'nothing'}.`)
  mark(groups.get('Grey Sound')?.[0] === soundings[2], 'Each group should hold the records themselves, not copies.')
  mark(groupBy([], 'fjord').size === 0, 'Grouping an empty list should give an empty Map.')
})

test('17.3 main.ts prints the report', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Highest point: 2914 m', `The first line should be "Highest point: 2914 m", and it is "${lines[0]}".`)
  mark(lines.includes('peak: Mount Corrin, Harrow Pike'), `The report should have the line "peak: Mount Corrin, Harrow Pike". It printed:\n${lines.join('\n')}`)
  mark(lines.length === 5, `The report should have five lines, one for the highest point and one for each kind, and it has ${lines.length}.`)
})

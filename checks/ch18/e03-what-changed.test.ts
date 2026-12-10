import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch18/e03-what-changed'

test('18.3 tsc finds no errors', () => {
  compiles(dir)
})

test('18.3 Changes pairs each property with its own type, for any record', () => {
  probe(dir, {
    'probe.ts': `import { diff, type Changes } from './changes.ts'
import type { Kind, Landmark } from './landmark.ts'
interface Route { id: string; from: string; to: string; legs: number[] }
type _elevation = Expect<Equal<Changes<Landmark>['elevation'], { before: number; after: number } | undefined>>
type _kind = Expect<Equal<Changes<Landmark>['kind'], { before: Kind; after: Kind } | undefined>>
type _legs = Expect<Equal<Changes<Route>['legs'], { before: number[]; after: number[] } | undefined>>
type _keys = Expect<Equal<keyof Changes<Route>, keyof Route>>
const none: Changes<Landmark> = {}
const renamed: Changes<Landmark> = { name: { before: 'Corrin', after: 'Mount Corrin' } }
// @ts-expect-error an elevation changes from a number to a number
const mixed: Changes<Landmark> = { elevation: { before: '2910', after: 2914 } }
// @ts-expect-error a landmark has no elevaton to change
const misspelt: Changes<Landmark> = { elevaton: { before: 2910, after: 2914 } }
// @ts-expect-error a change has a before and an after
const half: Changes<Landmark> = { elevation: { after: 2914 } }
declare const landmark: Landmark
declare const route: Route
const landmarkChanges = diff(landmark, landmark)
const routeChanges = diff(route, route)
type _landmarkChanges = Expect<Equal<typeof landmarkChanges, Changes<Landmark>>>
type _routeChanges = Expect<Equal<typeof routeChanges, Changes<Route>>>
const climbed: number | undefined = routeChanges.legs?.after[0]
// @ts-expect-error a landmark cannot be compared with a route
diff(landmark, route)
`,
  })
})

test('18.3 diff reports the properties that differ, and only those', async () => {
  const module = await load(dir, 'changes.ts')
  const diff = exported(module, 'diff', 'changes.ts')
  const before = { station: 'bar', fjord: 'Grey Sound', depth: 18, checked: false }
  const after = { station: 'bar', fjord: 'Grey Sound', depth: 21, checked: true }
  const changes = diff(before, after)
  const keys = Object.keys(changes).sort().join(', ')
  mark(keys === 'checked, depth', `Between these two soundings the depth and checked changed, and diff reports: ${keys || 'nothing'}.`)
  mark(
    changes.depth?.before === 18 && changes.depth?.after === 21,
    `The change in depth should be { before: 18, after: 21 }, and it is ${JSON.stringify(changes.depth)}.`,
  )
  mark(changes.checked?.before === false && changes.checked?.after === true, 'A change from false to true should be reported: compare with !==, not by truthiness.')
  const same = diff(before, { ...before })
  mark(Object.keys(same).length === 0, `Two records with the same values have no changes, and diff reports ${JSON.stringify(same)}.`)
})

test('18.3 main.ts reports the resurvey of Mount Corrin', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Changed: elevation, surveyedBy', `The first line should be "Changed: elevation, surveyedBy", and it is "${lines[0]}".`)
  mark(lines[1] === 'Mount Corrin is 4 m higher than it was in 1887.', `The second line is "${lines[1]}".`)
})

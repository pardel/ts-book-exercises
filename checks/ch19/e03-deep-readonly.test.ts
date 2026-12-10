import { test } from 'vitest'
import { compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch19/e03-deep-readonly'

test('19.3 tsc finds no errors', () => {
  compiles(dir)
})

test('19.3 DeepReadonly reaches every level, and leaves functions and primitives alone', () => {
  probe(dir, {
    'probe.ts': `import { deepFreeze, type DeepReadonly } from './freeze.ts'
interface Stop { name: string; position: { east: number; north: number } }
interface Route { id: string; from: Stop; stops: Stop[]; legs: number[]; describe(): string }
declare const route: DeepReadonly<Route>
const east: number = route.from.position.east
const firstLeg: number = route.legs[0]
const text: string = route.describe()
const names: string[] = route.stops.map((stop) => stop.name)
// @ts-expect-error the first level is readonly
route.id = 'fellmouth-corrin'
// @ts-expect-error so is an object inside it
route.from.name = 'Fellmouth'
// @ts-expect-error and an object inside that
route.from.position.east = 70.2
// @ts-expect-error a list inside it cannot be added to
route.legs.push(246)
// @ts-expect-error nor can one of its items be replaced
route.legs[0] = 600
// @ts-expect-error the items of a list are readonly too
route.stops[0].name = 'Wenlow Pass'
type _text = Expect<Equal<DeepReadonly<string>, string>>
type _maybe = Expect<Equal<DeepReadonly<number | undefined>, number | undefined>>
type _nested = Expect<Equal<DeepReadonly<{ a: { b: number[] } }>, { readonly a: { readonly b: readonly number[] } }>>
type _function = Expect<Equal<DeepReadonly<() => string>, () => string>>
const frozen = deepFreeze({ id: 'quay-sedge', stops: [{ name: 'Tamsin' }] })
const stop: string = frozen.stops[0].name
// @ts-expect-error what deepFreeze returns is readonly at every depth
frozen.stops[0].name = 'Lake Sedge'
`,
  })
})

test('19.3 deepFreeze freezes the value and everything inside it', async () => {
  const module = await load(dir, 'freeze.ts')
  const deepFreeze = exported(module, 'deepFreeze', 'freeze.ts')
  const route = {
    id: 'fellmouth-wenlow',
    from: { name: 'Fellmouth', position: { east: 70.2, north: 50 } },
    stops: [{ name: 'Harrow Shelter', position: { east: 76, north: 54.5 } }],
    legs: [612, 441],
    surveyed: null,
  }
  let frozen: unknown
  try {
    frozen = deepFreeze(route)
  } catch (error) {
    mark(false, `deepFreeze threw: ${error}. One of this route's properties is null, and typeof null is "object": check for it before going inside.`)
  }
  mark(frozen === route, 'deepFreeze should return the value it was given, not a copy.')
  mark(Object.isFrozen(route), 'The route itself is not frozen.')
  mark(Object.isFrozen(route.from), 'route.from is not frozen: deepFreeze stopped at the first level.')
  mark(Object.isFrozen(route.from.position), 'route.from.position is not frozen: go down as far as there are objects.')
  mark(Object.isFrozen(route.legs), 'route.legs is not frozen: an array is an object too, and push would still work.')
  mark(Object.isFrozen(route.stops) && Object.isFrozen(route.stops[0]) && Object.isFrozen(route.stops[0].position), 'The objects inside route.stops are not all frozen.')
})

test('19.3 deepFreeze leaves what is not an object alone', async () => {
  const module = await load(dir, 'freeze.ts')
  const deepFreeze = exported(module, 'deepFreeze', 'freeze.ts')
  mark(deepFreeze(2914) === 2914, 'deepFreeze(2914) should return 2914.')
  mark(deepFreeze('Mount Corrin') === 'Mount Corrin', 'deepFreeze of a string should return the string.')
  let result: unknown = 'not called'
  try {
    result = deepFreeze(null)
  } catch (error) {
    mark(false, `deepFreeze(null) threw: ${error}. typeof null is "object", so check for it.`)
  }
  mark(result === null, 'deepFreeze(null) should return null.')
  mark(deepFreeze(undefined) === undefined, 'deepFreeze(undefined) should return undefined.')
})

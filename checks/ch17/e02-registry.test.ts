import { test } from 'vitest'
import { compiles, describe, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch17/e02-registry'

const corrin = { id: 'corrin', name: 'Mount Corrin', kind: 'peak', elevation: 2914 }
const sedge = { id: 'sedge', name: 'Lake Sedge', kind: 'lake', elevation: 312 }

async function registryClass(): Promise<new () => any> {
  const module = await load(dir, 'registry.ts')
  mark('Registry' in module, 'registry.ts does not export a class called Registry yet.')
  mark(typeof module.Registry === 'function', 'Registry in registry.ts should be a class.')
  return module.Registry
}

test('17.2 tsc finds no errors', () => {
  compiles(dir)
})

test('17.2 a registry keeps items by id, in the order they were added', async () => {
  const Registry = await registryClass()
  const registry = new Registry()
  mark(registry.get('corrin') === undefined, 'get should return undefined for an id that has not been added.')
  const returned = registry.add(sedge)
  mark(returned === registry, 'add should return the registry itself, so that calls can be chained.')
  registry.add(corrin)
  mark(registry.get('corrin') === corrin, 'get("corrin") should return the item that was added with that id.')
  const all = registry.all()
  mark(Array.isArray(all), 'all() should return an array.')
  mark(all.length === 2 && all[0] === sedge && all[1] === corrin, 'all() should return the items in the order they were added.')
  mark(typeof registry.size !== 'function', 'size should be a getter, written get size() and read as registry.size with no parentheses. Yours is a method.')
  mark(registry.size === 2, `size should be 2 after two items are added, and it is ${JSON.stringify(registry.size)}.`)
})

test('17.2 an id can only be added once', async () => {
  const Registry = await registryClass()
  const registry = new Registry().add(corrin)
  let thrown: unknown
  try {
    registry.add({ ...corrin, name: 'Corrin again' })
  } catch (error) {
    thrown = error
  }
  mark(thrown instanceof Error, 'Adding an id that is already in the registry should throw an Error.')
  mark(thrown.message.includes('corrin'), `The error should name the id, and it says: ${describe(thrown)}`)
  mark(registry.get('corrin') === corrin, 'A rejected add should leave the first item in place.')
  mark(registry.size === 1, 'A rejected add should not change the size.')
})

test('17.2 a registry of landmarks gives landmarks back, and takes nothing else', () => {
  probe(dir, {
    'probe.ts': `import { landmarks, routes, type Landmark, type Route } from './data.ts'
import { Registry } from './registry.ts'
const landmarkRegistry = new Registry<Landmark>()
const routeRegistry = new Registry<Route>()
landmarkRegistry.add(landmarks[0]).add(landmarks[1])
routeRegistry.add(routes[0])
type _landmark = Expect<Equal<ReturnType<typeof landmarkRegistry.get>, Landmark | undefined>>
type _route = Expect<Equal<ReturnType<typeof routeRegistry.get>, Route | undefined>>
type _all = Expect<Equal<ReturnType<typeof landmarkRegistry.all>[number], Landmark>>
type _routes = Expect<Equal<ReturnType<typeof routeRegistry.all>[number], Route>>
type _size = Expect<Equal<typeof landmarkRegistry.size, number>>
// @ts-expect-error a route does not go in a registry of landmarks
landmarkRegistry.add(routes[0])
// @ts-expect-error a landmark does not go in a registry of routes
routeRegistry.add(landmarks[0])
// @ts-expect-error a registry needs items with an id, and a number has none
new Registry<number>()
`,
  })
})

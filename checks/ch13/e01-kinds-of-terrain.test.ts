import { test } from 'vitest'
import { code, compiles, exported, load, mark, probe, run, typecheck } from '../support/survey.ts'

const dir = 'exercises/ch13/e01-kinds-of-terrain'

test('13.1 tsc finds no errors', () => {
  compiles(dir)
})

test('13.1 each kind of terrain has its own shape, and no other', () => {
  probe(dir, {
    'probe.ts': `import { assertNever, describe, type Lake, type Peak, type River, type Settlement, type Terrain } from './terrain.ts'
const corrin: Terrain = { kind: 'peak', name: 'Mount Corrin', elevation: 2914 }
const sedge: Terrain = { kind: 'lake', name: 'Lake Sedge', area: 38 }
const greywater: Terrain = { kind: 'river', name: 'Greywater', length: 212 }
const fellmouth: Terrain = { kind: 'settlement', name: 'Fellmouth', population: 1900 }
const text: string = describe(corrin)
const name: string = sedge.name
const kind: 'peak' | 'lake' | 'river' | 'settlement' = greywater.kind
// @ts-expect-error a peak has no population
const crowded: Terrain = { kind: 'peak', name: 'Mount Corrin', elevation: 2914, population: 12 }
// @ts-expect-error a peak needs its elevation
const flat: Terrain = { kind: 'peak', name: 'Mount Corrin' }
// @ts-expect-error a lake is measured by area, not by length
const long: Terrain = { kind: 'lake', name: 'Lake Sedge', length: 9 }
// @ts-expect-error the Guild's terrain has no volcanoes
const volcano: Terrain = { kind: 'volcano', name: 'Ashen Cone', elevation: 900 }
// @ts-expect-error until its kind is known, a piece of terrain has no elevation to read
describe(corrin) + fellmouth.elevation
// @ts-expect-error assertNever accepts no value at all
assertNever(corrin)
type _terrain = Expect<Equal<Terrain, Peak | Lake | River | Settlement>>
type _peak = Expect<Equal<Peak, { kind: 'peak'; name: string; elevation: number }>>
type _lake = Expect<Equal<Lake, { kind: 'lake'; name: string; area: number }>>
type _river = Expect<Equal<River, { kind: 'river'; name: string; length: number }>>
type _settlement = Expect<Equal<Settlement, { kind: 'settlement'; name: string; population: number }>>
type _never = Expect<Equal<typeof assertNever, (value: never) => never>>
`,
  })
})

test('13.1 tsc would notice a fifth kind of terrain that describe does not handle', () => {
  // The file without its comments: the instructions at the top of it spell
  // out the declaration too, and that is not the one to change.
  const text = code(dir, 'terrain.ts')
  const declaration = /^([ \t]*(?:export\s+)?type\s+Terrain\s*=)\s*\|?/m
  mark(declaration.test(text), 'terrain.ts should declare the union as: export type Terrain = Peak | Lake | River | Settlement')
  // Add a marsh to the union, in a copy, and ask tsc what it thinks of describe now.
  const withMarsh = text.replace(declaration, "$1 { kind: 'marsh'; name: string; depth: number } | ")
  const { diagnostics } = typecheck(dir, { files: { 'terrain.ts': withMarsh, 'main.ts': 'export {}\n' } })
  mark(
    diagnostics.some((d) => d.file === 'terrain.ts'),
    "With a fifth kind of terrain added to the union (a marsh), tsc still finds no errors in terrain.ts, so nothing would say that describe has no case for it. End the switch with: default: return assertNever(terrain)",
  )
})

test('13.1 describe gives each kind its own line, and refuses a kind it does not know', async () => {
  const module = await load(dir, 'terrain.ts')
  const describe = exported(module, 'describe', 'terrain.ts')
  const cases: [Record<string, unknown>, string][] = [
    [{ kind: 'peak', name: 'Mount Corrin', elevation: 2914 }, 'Mount Corrin: a peak of 2914 m'],
    [{ kind: 'lake', name: 'Lake Sedge', area: 38 }, 'Lake Sedge: a lake of 38 km²'],
    [{ kind: 'river', name: 'Greywater', length: 212 }, 'Greywater: a river 212 km long'],
    [{ kind: 'settlement', name: 'Fellmouth', population: 1900 }, 'Fellmouth: a settlement of 1900 people'],
  ]
  for (const [terrain, expected] of cases) {
    const line = describe(terrain)
    mark(line === expected, `describe of a ${terrain.kind} should be "${expected}", and it is "${line}".`)
  }
  let returned: unknown
  let thrown: unknown
  try {
    returned = describe({ kind: 'marsh', name: 'Sedge Fen', depth: 2 })
  } catch (error) {
    thrown = error
  }
  mark(thrown instanceof Error, `For a kind it does not know, describe should throw (that is assertNever's other job), and it returned ${JSON.stringify(returned)}.`)
})

test('13.1 main.ts still runs with Node', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Mount Corrin: a peak of 2914 m', `The first line of main.ts's output is "${lines[0]}".`)
  mark(lines[3] === 'Fellmouth: a settlement of 1900 people', `The last line of main.ts's output is "${lines[3]}".`)
})

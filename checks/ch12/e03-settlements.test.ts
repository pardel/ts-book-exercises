import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch12/e03-settlements'

test('12.3 tsc finds no errors', () => {
  compiles(dir)
})

test('12.3 a Settlement is a Landmark with a population', () => {
  probe(dir, {
    'probe.ts': `import { label, type Landmark } from './landmark.ts'
import { census, largest, type Settlement } from './settlement.ts'
const fellmouth: Settlement = { id: 'fellmouth', name: 'Fellmouth', kind: 'settlement', position: { east: 70.2, north: 50 }, elevation: 820, population: 1900 }
const quay: Settlement = { id: 'quay', name: 'Lantern Quay', kind: 'settlement', position: { east: 12, north: 48.5 }, population: 14200, market: 'Thursday' }
const corrin: Landmark = { id: 'corrin', name: 'Mount Corrin', kind: 'peak', position: { east: 86.2, north: 61 }, elevation: 2914 }
const asLandmark: Landmark = fellmouth
const text: string = label(fellmouth)
const line: string = census(fellmouth)
const fixed: readonly Settlement[] = [fellmouth, quay]
const most = largest(fixed)
const people: number | undefined = most?.population
// @ts-expect-error a landmark that is not a settlement has no population to count
census(corrin)
// @ts-expect-error a settlement's kind is always 'settlement'
const summit: Settlement = { id: 'x', name: 'X', kind: 'peak', position: { east: 1, north: 2 }, population: 3 }
// @ts-expect-error a settlement needs a population
const empty: Settlement = { id: 'x', name: 'X', kind: 'settlement', position: { east: 1, north: 2 } }
// @ts-expect-error a population is a number
const many: Settlement = { id: 'x', name: 'X', kind: 'settlement', position: { east: 1, north: 2 }, population: 'many' }
// @ts-expect-error the id is readonly on a Settlement too: it comes from Landmark
fellmouth.id = 'fell'
// @ts-expect-error largest may return undefined: the array may be empty
most.name
type _kind = Expect<Equal<Settlement['kind'], 'settlement'>>
type _population = Expect<Equal<Settlement['population'], number>>
type _market = Expect<Equal<Settlement['market'], string | undefined>>
type _position = Expect<Equal<Settlement['position'], Landmark['position']>>
type _census = Expect<Equal<Parameters<typeof census>, [settlement: Settlement]>>
type _largest = Expect<Equal<Parameters<typeof largest>, [settlements: readonly Settlement[]]>>
type _returned = Expect<Equal<ReturnType<typeof largest>, Settlement | undefined>>
`,
  })
})

test('12.3 census and largest work', async () => {
  const module = await load(dir, 'settlement.ts')
  const census = exported(module, 'census', 'settlement.ts')
  const largest = exported(module, 'largest', 'settlement.ts')
  const fellmouth = { id: 'fellmouth', name: 'Fellmouth', kind: 'settlement', position: { east: 70.2, north: 50 }, elevation: 820, population: 1900 }
  const tamsin = { id: 'tamsin', name: 'Tamsin', kind: 'settlement', position: { east: 40.1, north: 52.2 }, elevation: 145, population: 3350 }
  const line = census(fellmouth)
  mark(line === 'Fellmouth (settlement, 820 m), population 1900', `census(Fellmouth) should be "Fellmouth (settlement, 820 m), population 1900", and it is "${line}".`)
  mark(largest([fellmouth, tamsin])?.name === 'Tamsin', 'largest([Fellmouth, Tamsin]) should be Tamsin, which has 3350 people.')
  mark(largest([]) === undefined, 'largest([]) should be undefined: there is no largest of nothing.')
})

test('12.3 main.ts still runs with Node', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Lantern Quay (settlement, 4 m), population 14200', `The first line of main.ts's output is "${lines[0]}".`)
  mark(lines[3] === 'The largest is Lantern Quay.', `The last line of main.ts's output is "${lines[3]}".`)
})

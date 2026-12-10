import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch12/e01-landmark-record'

test('12.1 tsc finds no errors', () => {
  compiles(dir)
})

test('12.1 a Landmark has the right properties, one readonly and one optional', () => {
  probe(dir, {
    'probe.ts': `import { distance, label, type Landmark } from './landmark.ts'
const corrin: Landmark = { id: 'corrin', name: 'Mount Corrin', kind: 'peak', position: { east: 86.2, north: 61 }, elevation: 2914 }
const forest: Landmark = { id: 'tamsin-forest', name: 'Tamsin Forest', kind: 'forest', position: { east: 38, north: 55 } }
const text: string = label(corrin)
const km: number = distance(corrin, forest)
corrin.name = 'Corrin'
corrin.elevation = 2915
corrin.position.east = 86.3
// @ts-expect-error a record's id is readonly
corrin.id = 'harrow'
// @ts-expect-error a landmark needs a position
const lost: Landmark = { id: 'x', name: 'X', kind: 'peak' }
// @ts-expect-error a position needs a north as well as an east
const half: Landmark = { id: 'x', name: 'X', kind: 'peak', position: { east: 1 } }
// @ts-expect-error a kind is one of the Guild's seven
const volcano: Landmark = { id: 'x', name: 'X', kind: 'volcano', position: { east: 1, north: 2 } }
// @ts-expect-error an elevation may be missing, so it cannot be used as a plain number
const metres: number = forest.elevation
// @ts-expect-error an elevation is a number when it is there
const textual: Landmark = { id: 'x', name: 'X', kind: 'peak', position: { east: 1, north: 2 }, elevation: '2914' }
// @ts-expect-error a Landmark has no property called height
const renamed: Landmark = { id: 'x', name: 'X', kind: 'peak', position: { east: 1, north: 2 }, height: 2914 }
type _elevation = Expect<Equal<Landmark['elevation'], number | undefined>>
type _position = Expect<Equal<Landmark['position'], { east: number; north: number }>>
type _label = Expect<Equal<Parameters<typeof label>, [landmark: Landmark]>>
type _labelReturns = Expect<Equal<ReturnType<typeof label>, string>>
type _distance = Expect<Equal<Parameters<typeof distance>, [a: Landmark, b: Landmark]>>
type _distanceReturns = Expect<Equal<ReturnType<typeof distance>, number>>
`,
  })
})

test('12.1 label copes with a landmark that has no elevation', async () => {
  const module = await load(dir, 'landmark.ts')
  const label = exported(module, 'label', 'landmark.ts')
  const distance = exported(module, 'distance', 'landmark.ts')
  const corrin = { id: 'corrin', name: 'Mount Corrin', kind: 'peak', position: { east: 86.2, north: 61 }, elevation: 2914 }
  const greymouth = { id: 'greymouth', name: 'Greywater Mouth', kind: 'coast', position: { east: 14.3, north: 41 }, elevation: 0 }
  const forest = { id: 'tamsin-forest', name: 'Tamsin Forest', kind: 'forest', position: { east: 38, north: 55 } }
  mark(label(corrin) === 'Mount Corrin (peak, 2914 m)', `label(Mount Corrin) should be "Mount Corrin (peak, 2914 m)", and it is "${label(corrin)}".`)
  mark(label(forest) === 'Tamsin Forest (forest)', `Tamsin Forest has no elevation: its label should be "Tamsin Forest (forest)", and it is "${label(forest)}".`)
  mark(label(greymouth) === 'Greywater Mouth (coast, 0 m)', `Greywater Mouth is at sea level: its label should be "Greywater Mouth (coast, 0 m)", and it is "${label(greymouth)}". Compare the elevation with undefined.`)
  const km = distance(greymouth, corrin)
  mark(typeof km === 'number' && Math.abs(km - 74.6298) < 0.001, `distance(Greywater Mouth, Mount Corrin) should be about 74.6 km, and it is ${km}.`)
})

test('12.1 main.ts still runs with Node', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[2] === 'Tamsin Forest (forest)', `The third line of main.ts's output should be "Tamsin Forest (forest)", and it is "${lines[2]}".`)
  mark(lines[3] === '74.6 km from the river mouth to the summit', `The last line of main.ts's output should be "74.6 km from the river mouth to the summit", and it is "${lines[3]}".`)
})

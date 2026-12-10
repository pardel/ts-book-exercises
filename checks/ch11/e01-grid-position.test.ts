import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch11/e01-grid-position'

test('11.1 tsc finds no errors', () => {
  compiles(dir)
})

test('11.1 a position is exactly two numbers, and a fix may have a third', () => {
  probe(dir, {
    'probe.ts': `import { describeFix, distance, gridRef, midpoint, type Fix, type GridPosition } from './grid.ts'
const quay: GridPosition = [12, 48.5]
const corrin: GridPosition = [86.2, 61]
const km: number = distance(quay, corrin)
const [east, north] = midpoint(quay, corrin)
const ref: string = gridRef(midpoint(quay, corrin))
const measured: Fix = [86.2, 61, 2914]
const unmeasured: Fix = [52.7, 44.9]
const line: string = describeFix(measured)
describeFix(unmeasured)
// @ts-expect-error a position has two numbers, not three
const tooLong: GridPosition = [86.2, 61, 2914]
// @ts-expect-error a position needs a north as well as an east
const tooShort: GridPosition = [86.2]
// @ts-expect-error a list of numbers of any length is not a position
distance([86.2, 61, 2914, 7], corrin)
// @ts-expect-error a position cannot be changed: the tuple is readonly
quay[0] = 13
// @ts-expect-error a midpoint is a position, so it has no third element
midpoint(quay, corrin)[2]
// @ts-expect-error a fix has at most three numbers
const tooMany: Fix = [86.2, 61, 2914, 7]
// @ts-expect-error a fix needs at least an east and a north
const lost: Fix = [86.2]
// @ts-expect-error an elevation is a number of metres, not text
const text: Fix = [86.2, 61, '2914']
type _position = Expect<Equal<GridPosition, readonly [east: number, north: number]>>
type _fix = Expect<Equal<Fix, readonly [east: number, north: number, elevation?: number]>>
type _midpoint = Expect<Equal<ReturnType<typeof midpoint>, GridPosition>>
type _describe = Expect<Equal<Parameters<typeof describeFix>, [fix: Fix]>>
`,
  })
})

test('11.1 the functions work on positions and fixes', async () => {
  const grid = await load(dir, 'grid.ts')
  const distance = exported(grid, 'distance', 'grid.ts')
  const midpoint = exported(grid, 'midpoint', 'grid.ts')
  const describeFix = exported(grid, 'describeFix', 'grid.ts')
  const km = distance([12, 48.5], [86.2, 61])
  mark(Math.abs(km - 75.2455) < 0.001, `distance from Lantern Quay to Mount Corrin should be about 75.2 km, and it is ${km}.`)
  const mid = midpoint([10, 40], [20, 50])
  mark(Array.isArray(mid) && mid.length === 2 && mid[0] === 15 && mid[1] === 45, `midpoint([10, 40], [20, 50]) should be [15, 45], and it is ${JSON.stringify(mid)}.`)
  const measured = describeFix([86.2, 61, 2914])
  mark(measured === '86.2E 61.0N, 2914 m', `describeFix([86.2, 61, 2914]) should be "86.2E 61.0N, 2914 m", and it is "${measured}".`)
  const unmeasured = describeFix([52.7, 44.9])
  mark(unmeasured === '52.7E 44.9N, not measured', `describeFix([52.7, 44.9]) should be "52.7E 44.9N, not measured", and it is "${unmeasured}".`)
  const seaLevel = describeFix([14.3, 41, 0])
  mark(seaLevel === '14.3E 41.0N, 0 m', `Greywater Mouth is at sea level: describeFix([14.3, 41, 0]) should be "14.3E 41.0N, 0 m", and it is "${seaLevel}". An elevation of 0 is a measurement.`)
})

test('11.1 main.ts still runs with Node', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  const expected = [
    'Lantern Quay is at 12.0E 48.5N.',
    'Mount Corrin is 75.2 km away.',
    'Halfway there is 49.1E 54.8N.',
    '86.2E 61.0N, 2914 m',
    '52.7E 44.9N, not measured',
  ]
  expected.forEach((line, i) => mark(lines[i] === line, `Line ${i + 1} of main.ts's output should be "${line}", and it is "${lines[i]}".`))
})

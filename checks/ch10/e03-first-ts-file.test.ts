import { test } from 'vitest'
import { compiles, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch10/e03-first-ts-file'

test('10.3 tsc finds no errors', () => {
  compiles(dir)
})

test('10.3 the annotations accept points and reject everything else', () => {
  probe(dir, {
    'probe.ts': `import { distance, feet, gridRef, type GridPoint } from './src/geo.ts'
const quay: GridPoint = { east: 12, north: 48.5 }
const corrin = { name: 'Mount Corrin', east: 86.2, north: 61, elevation: 2914 }
distance(quay, corrin)
gridRef(corrin)
// @ts-expect-error a grid point's coordinates are numbers
distance({ east: '12', north: 48.5 }, corrin)
// @ts-expect-error a grid point needs both coordinates
gridRef({ east: 12 })
// @ts-expect-error feet takes a number of metres
feet('2914')
type _point = Expect<Equal<GridPoint, { east: number; north: number }>>
type _distance = Expect<Equal<ReturnType<typeof distance>, number>>
type _feet = Expect<Equal<ReturnType<typeof feet>, number>>
type _ref = Expect<Equal<ReturnType<typeof gridRef>, string>>
type _a = Expect<Equal<Parameters<typeof distance>, [a: GridPoint, b: GridPoint]>>
`,
  })
})

test('10.3 main.ts still runs with Node', () => {
  const { lines, stderr, status } = run(dir, 'src/main.ts')
  mark(status === 0, `node src/main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Mount Corrin is at 86.2E 61.0N, 9560 ft high.', `The first line is "${lines[0]}".`)
  mark(lines[1] === 'It is 75.2 km from Lantern Quay.', `The second line is "${lines[1]}".`)
})

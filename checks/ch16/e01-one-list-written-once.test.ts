import { test } from 'vitest'
import { compiles, copyExercise, load, mark, probe, run, typecheck } from '../support/survey.ts'

const dir = 'exercises/ch16/e01-one-list-written-once'

/** compass.ts as it would be if the Guild added a fifth direction. */
const fivePoints = `export const Compass = {
  North: 'north',
  NorthEast: 'north-east',
  East: 'east',
  South: 'south',
  West: 'west',
} as const
`

test('16.1 tsc finds no errors', () => {
  compiles(dir)
})

test('16.1 Compass has literal types, and Direction is the union of its values', () => {
  probe(dir, {
    'probe.ts': `import { Compass } from './compass.ts'
import { directions, opposite, type Direction } from './directions.ts'
type _north = Expect<Equal<typeof Compass.North, 'north'>>
type _west = Expect<Equal<typeof Compass.West, 'west'>>
type _direction = Expect<Equal<Direction, 'north' | 'east' | 'south' | 'west'>>
const list: readonly Direction[] = directions
const back: Direction = opposite(Compass.East)
const plain: Direction = opposite('south')
// @ts-expect-error Compass cannot be changed
Compass.North = 'up'
// @ts-expect-error up is not a direction
opposite('up')
// @ts-expect-error up is not a direction
const turned: Direction = 'up'
`,
  })
})

test('16.1 Direction and directions follow Compass when it grows', async () => {
  // Would a fifth direction in Compass reach the type and the list?
  const { diagnostics } = typecheck(dir, {
    files: { 'compass.ts': fivePoints, 'probe.ts': `import type { Direction } from './directions.ts'\nexport const added: Direction = 'north-east'\n` },
  })
  mark(
    !diagnostics.some((d) => d.file === 'probe.ts'),
    "The check added NorthEast: 'north-east' to Compass, in a copy. 'north-east' should now be a Direction, and tsc says it is not: Direction is still written out by hand, not derived from Compass.",
  )
  const copy = copyExercise(dir, { 'compass.ts': fivePoints })
  try {
    const { directions } = await load(copy.dir, 'directions.ts')
    mark(
      Array.isArray(directions) && directions.includes('north-east') && directions.length === 5,
      `With a fifth direction in Compass, the directions list should have five entries. It is ${JSON.stringify(directions)}: the list is still written out by hand, not made from Compass.`,
    )
  } finally {
    copy.remove()
  }
})

test('16.1 a direction with no opposite does not compile', () => {
  const { diagnostics } = typecheck(dir, { files: { 'compass.ts': fivePoints } })
  mark(
    diagnostics.some((d) => d.file === 'directions.ts'),
    "The check added NorthEast: 'north-east' to Compass, in a copy, and gave it no opposite. tsc should refuse directions.ts until it has one, and it finds nothing wrong. Look the answer up in a Record<Direction, Direction>, which must have an entry for every direction.",
  )
})

test('16.1 every direction has the right opposite', async () => {
  const { directions, opposite } = await load(dir, 'directions.ts')
  mark(
    Array.isArray(directions) && [...directions].sort().join(' ') === 'east north south west',
    `directions should be the four values of Compass, and it is ${JSON.stringify(directions)}.`,
  )
  for (const [from, to] of [['north', 'south'], ['south', 'north'], ['east', 'west'], ['west', 'east']]) {
    mark(opposite(from) === to, `opposite('${from}') should be '${to}', and it is ${JSON.stringify(opposite(from))}.`)
  }
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines.at(-1) === '4 directions', `main.ts should end with "4 directions", and it ends with "${lines.at(-1)}".`)
})

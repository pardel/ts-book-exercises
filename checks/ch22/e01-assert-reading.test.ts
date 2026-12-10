import { inspect } from 'node:util'
import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch22/e01-assert-reading'
const file = 'src/readings.ts'

/** What assertReading does with a value: nothing, or the error it throws. */
function outcome(assertReading: (value: unknown) => void, value: unknown): unknown {
  try {
    assertReading(value)
    return undefined
  } catch (error) {
    return error
  }
}

// inspect, not JSON.stringify: JSON prints NaN and Infinity as null, and leaves undefined out.
const show = (value: unknown) => inspect(value, { breakLength: Infinity })

test('22.1 tsc finds no errors', () => {
  compiles(dir)
})

test('22.1 assertReading narrows what it is given to a Reading', () => {
  probe(dir, {
    'probe.ts': `import { assertReading, parseReading, type Reading } from './src/readings.ts'
declare const raw: unknown
assertReading(raw)
const reading: Reading = raw
const station: string = raw.station
type _narrowed = Expect<Equal<typeof raw, Reading>>
type _parsed = Expect<Equal<ReturnType<typeof parseReading>, Reading>>
`,
  })
})

test('22.1 assertReading lets real readings through', async () => {
  const assertReading = exported(await load(dir, file), 'assertReading', file)
  const good = [
    { station: 'Fellmouth', elevation: 820, unit: 'm' },
    { station: 'Mount Corrin', elevation: 9560, unit: 'ft' },
    { station: 'Greywater Mouth', elevation: 0, unit: 'm' },
    { station: 'Lake Sedge', elevation: 312, unit: 'm', note: 'staff held at the jetty' },
  ]
  for (const value of good) {
    const error = outcome(assertReading, value)
    mark(error === undefined, `assertReading(${show(value)}) should not throw: that is a reading. It threw: ${error instanceof Error ? error.message : error}`)
  }
})

test('22.1 assertReading stops everything else, and says which property is wrong', async () => {
  const assertReading = exported(await load(dir, file), 'assertReading', file)
  const reading = { station: 'Fellmouth', elevation: 820, unit: 'm' }
  // A value that is not a reading, the property that is wrong, and what the message should show was found.
  const bad: Array<[value: unknown, property?: string, found?: string]> = [
    [null],
    [undefined],
    ['Fellmouth'],
    [820],
    [[]],
    [{}],
    [{ ...reading, station: undefined }, 'station'],
    [{ ...reading, station: 7 }, 'station', '7'],
    [{ ...reading, elevation: undefined }, 'elevation'],
    [{ ...reading, elevation: '820' }, 'elevation', '820'],
    [{ ...reading, elevation: null }, 'elevation'],
    [{ ...reading, elevation: Number.NaN }, 'elevation'],
    [{ ...reading, elevation: Number.POSITIVE_INFINITY }, 'elevation'],
    [{ ...reading, unit: undefined }, 'unit'],
    [{ ...reading, unit: 'yd' }, 'unit', 'yd'],
  ]
  for (const [value, property, found] of bad) {
    const error = outcome(assertReading, value)
    mark(error !== undefined, `assertReading(${show(value)}) should throw: that is not a reading.${typeof value === 'object' && value !== null && 'elevation' in value && typeof value.elevation === 'number' ? ' An elevation is a finite number: Number.isFinite is the test.' : ''}`)
    mark(error instanceof TypeError, `assertReading(${show(value)}) should throw a TypeError, and it threw ${error instanceof Error ? error.name : typeof error}.`)
    mark(
      !/Cannot (read properties|destructure|use 'in' operator)/.test(error.message),
      `assertReading(${show(value)}) stopped with JavaScript's own error, not with one of yours: "${error.message}". Test that the value is an object, and not null, before reading its properties.`,
    )
    if (property) {
      mark(
        error.message.includes(property),
        `When ${property} is wrong, the message should name it. For ${show(value)} the message is: "${error.message}"`,
      )
    }
    if (found) {
      mark(
        error.message.includes(found),
        `The message should say what was found, as well as what was expected. For ${show(value)} it does not show ${found}: "${error.message}"`,
      )
    }
  }
})

test('22.1 main.ts reads the levelling book', () => {
  const { lines, stderr, status } = run(dir, 'src/main.ts')
  mark(status === 0, `node src/main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Fellmouth: 820 m' && lines[1] === 'Greywater Mouth: 0 m', `main.ts should print the first two readings, and it prints:\n  ${lines.slice(0, 2).join('\n  ')}`)
  mark(/^Rejected: .*elevation/.test(lines[2] ?? ''), `The third line of the book has a string for its elevation, so main.ts should print "Rejected: …" with a message that names elevation. It prints: "${lines[2]}"`)
})

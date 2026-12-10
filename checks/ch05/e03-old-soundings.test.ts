import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch05/e03-old-soundings'

/** A value as it would be written in code: NaN and undefined have no JSON form. */
function show(value: unknown): string {
  if (value === undefined) return 'undefined'
  if (typeof value === 'number') return String(value)
  return JSON.stringify(value)
}

test('5.3 toDepth reads the depths that are there', async () => {
  const toDepth = exported(await load(dir, 'soundings.js'), 'toDepth', 'soundings.js')
  const cases: Array<[unknown, number]> = [
    [12.5, 12.5],
    [31, 31],
    ['12.5', 12.5],
    [' 7 ', 7],
    ['31', 31],
  ]
  for (const [raw, want] of cases) {
    const got = toDepth(raw)
    mark(got === want, `toDepth(${show(raw)}) should return the number ${want}, and it returns ${show(got)}.`)
  }
})

test('5.3 toDepth keeps a sounding of zero', async () => {
  const toDepth = exported(await load(dir, 'soundings.js'), 'toDepth', 'soundings.js')
  for (const raw of [0, '0', ' 0 ']) {
    const got = toDepth(raw)
    mark(got === 0, `toDepth(${show(raw)}) should return 0, and it returns ${show(got)}. A depth of zero is a real sounding: the boat was aground. Test for the blank and for NaN by name, not with a truthiness test that also catches 0.`)
  }
})

test('5.3 toDepth returns null for a blank, not zero', async () => {
  const toDepth = exported(await load(dir, 'soundings.js'), 'toDepth', 'soundings.js')
  for (const raw of ['', '   ']) {
    const got = toDepth(raw)
    mark(got === null, `toDepth(${show(raw)}) should return null, and it returns ${show(got)}. Number('') is 0, so a blank has to be caught before it is converted.`)
  }
})

test('5.3 toDepth returns null for text that is not a number', async () => {
  const toDepth = exported(await load(dir, 'soundings.js'), 'toDepth', 'soundings.js')
  for (const raw of ['n/a', '12 m', 'twelve']) {
    const got = toDepth(raw)
    mark(got === null, `toDepth(${show(raw)}) should return null, and it returns ${show(got)}.${Number.isNaN(got) ? ' NaN is the result of a failed conversion: find it with Number.isNaN, because NaN === NaN is false.' : ''}${raw === '12 m' && got === 12 ? ' parseFloat reads a number from the start of the text and ignores the rest. Number wants the whole text to be a number.' : ''}`)
  }
})

test('5.3 toDepth returns null when there is nothing, or something that is not a depth', async () => {
  const toDepth = exported(await load(dir, 'soundings.js'), 'toDepth', 'soundings.js')
  const cases: Array<[unknown, string]> = [
    [undefined, ''],
    [null, ' Number(null) is 0: test for null before converting.'],
    [NaN, ' NaN is a number as far as typeof is concerned. Find it with Number.isNaN.'],
    [true, ' Number(true) is 1: only numbers and strings can hold a depth, and typeof tells you which you have.'],
    [false, ' Number(false) is 0: only numbers and strings can hold a depth, and typeof tells you which you have.'],
    [[], ' Number([]) is 0: only numbers and strings can hold a depth, and typeof tells you which you have.'],
    [{}, ''],
  ]
  for (const [raw, why] of cases) {
    const got = toDepth(raw)
    mark(got === null, `toDepth(${show(raw)}) should return null, and it returns ${show(got)}.${why}`)
  }
})

test('5.3 measured keeps the records that have a depth', async () => {
  const measured = exported(await load(dir, 'soundings.js'), 'measured', 'soundings.js')
  const page = [
    { station: 'S1', depth: '12.5' },
    { station: 'S2', depth: 31 },
    { station: 'S3', depth: '' },
    { station: 'S4', depth: 'n/a' },
    { station: 'S5', depth: 0 },
    { station: 'S6', depth: ' 7 ' },
    { station: 'S7' },
    { station: 'S8', depth: null },
    { station: 'S9', depth: '0' },
  ]
  const before = JSON.stringify(page)
  const got = measured(page)
  const want = [
    { station: 'S1', depth: 12.5 },
    { station: 'S2', depth: 31 },
    { station: 'S5', depth: 0 },
    { station: 'S6', depth: 7 },
    { station: 'S9', depth: 0 },
  ]
  mark(Array.isArray(got), `measured should return an array, and it returns ${show(got)}.`)
  mark(JSON.stringify(page) === before, 'measured should return new records and leave the ones it was given as they were.')
  const stations = got.map((record: any) => record?.station).join(', ')
  mark(
    stations === 'S1, S2, S5, S6, S9',
    `From a page where S1, S2, S5, S6 and S9 have depths (S5 and S9 are soundings of zero), measured should keep exactly those five, in order. It keeps: ${stations || '(none)'}`,
  )
  for (const [i, record] of want.entries()) {
    mark(got[i].depth === record.depth, `measured should give ${record.station} the depth ${record.depth} as a number, and it gives ${show(got[i].depth)}.`)
    mark(Object.keys(got[i]).sort().join() === 'depth,station', `Each record from measured should have station and depth and nothing else. ${record.station} has: ${Object.keys(got[i]).join(', ')}`)
  }
  mark(measured([]).length === 0, 'measured([]) should return an empty array.')
})

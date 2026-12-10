import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch05/e04-soundings-book'

/** Call summarise and make sure it returned lines of text. */
function linesFor(summarise: (book: object) => unknown, book: object, count: number, what: string): string[] {
  let got: unknown
  try {
    got = summarise(book)
  } catch (error) {
    mark(false, `summarise threw on ${what}: ${(error as Error).message}`)
  }
  mark(Array.isArray(got), `summarise should return an array of lines, and it returns ${JSON.stringify(got)}. Did it print instead of returning?`)
  mark(got.length === count, `For ${what}, summarise should return ${count} ${count === 1 ? 'line' : 'lines'}, one for each water, and it returns ${got.length}.`)
  for (const line of got) mark(typeof line === 'string', `Every line from summarise should be a string, and one is ${JSON.stringify(line)}.`)
  return got as string[]
}

test("5.4 summarises this season's book", async () => {
  const summarise = exported(await load(dir, 'book.js'), 'summarise', 'book.js')
  const { soundingBook } = await load(dir, 'sounding-book.js')
  const want = [
    'sedge: Lake Sedge, 4 soundings, deepest 31 m at S2',
    'greywater: The Greywater, 3 soundings, deepest 4.2 m at G1',
    'tarn: Corrin Tarn, 1 sounding, deepest 9.5 m at T1',
    'mere: Tamsin Mere, not sounded',
    'bar: Greywater Bar, 2 soundings, deepest 0 m at B1',
  ]
  const got = linesFor(summarise, soundingBook, want.length, "this season's book")
  want.forEach((line, i) => {
    mark(got[i] === line, `Line ${i + 1} should be\n  ${line}\nand it is\n  ${got[i]}`)
  })
})

test('5.4 counts a depth of 0 and leaves out a depth of null', async () => {
  const summarise = exported(await load(dir, 'book.js'), 'summarise', 'book.js')
  const book = {
    ford: { name: 'Wenlow Ford', soundings: [{ station: 'F1', depth: null }, { station: 'F2', depth: 0 }, { station: 'F3', depth: null }] },
  }
  const [line] = linesFor(summarise, book, 1, 'a water with soundings of null, 0 and null')
  mark(
    line === 'ford: Wenlow Ford, 1 sounding, deepest 0 m at F2',
    `A water with soundings of null, 0 and null has one measured sounding, of 0 m at F2. The line should be\n  ford: Wenlow Ford, 1 sounding, deepest 0 m at F2\nand it is\n  ${line}\nA depth of 0 is falsy and null is falsy: only === null tells them apart.`,
  )
})

test('5.4 a water where nothing was measured is not sounded', async () => {
  const summarise = exported(await load(dir, 'book.js'), 'summarise', 'book.js')
  const book = {
    pool: { name: 'Harrow Pool', soundings: [{ station: 'P1', depth: null }] },
    mere: { name: 'Tamsin Mere', soundings: [] },
  }
  const got = linesFor(summarise, book, 2, 'two waters with no measured soundings')
  mark(got[0] === 'pool: Harrow Pool, not sounded', `A water whose only sounding is null should read\n  pool: Harrow Pool, not sounded\nand it reads\n  ${got[0]}`)
  mark(got[1] === 'mere: Tamsin Mere, not sounded', `A water with no soundings should read\n  mere: Tamsin Mere, not sounded\nand it reads\n  ${got[1]}`)
})

test('5.4 works on any book, in the order of its keys', async () => {
  const summarise = exported(await load(dir, 'book.js'), 'summarise', 'book.js')
  const book = {
    north: { name: 'Saltreach Sound', soundings: [{ station: 'N1', depth: 88 }, { station: 'N2', depth: 140.5 }, { station: 'N3', depth: 140.5 }] },
    ash: { name: 'Ashby Reservoir', soundings: [{ station: 'A1', depth: 6 }] },
  }
  const got = linesFor(summarise, book, 2, 'a book with two other waters')
  mark(got[0] === 'north: Saltreach Sound, 3 soundings, deepest 140.5 m at N2', `The first line should be\n  north: Saltreach Sound, 3 soundings, deepest 140.5 m at N2\nand it is\n  ${got[0]}\nWhen two soundings are equally deep, name the first.`)
  mark(got[1] === 'ash: Ashby Reservoir, 1 sounding, deepest 6 m at A1', `The second line should be\n  ash: Ashby Reservoir, 1 sounding, deepest 6 m at A1\nand it is\n  ${got[1]}`)
  mark(summarise({}).length === 0, 'summarise({}) should return an empty array: a book with no waters has no lines.')
})

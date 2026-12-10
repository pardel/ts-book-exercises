import { test } from 'vitest'
import { compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch13/e03-old-entries'

function show(value: unknown): string {
  if (value === undefined) return 'undefined'
  if (typeof value === 'number') return String(value)
  if (value instanceof Date) return `new Date('${value.toISOString().slice(0, 10)}')`
  // Not JSON.stringify for a list: it would print NaN and undefined as null.
  if (Array.isArray(value)) return `[${value.map(show).join(', ')}]`
  return JSON.stringify(value)
}

test('13.3 tsc finds no errors', () => {
  compiles(dir)
})

test('13.3 the functions take the unions the ledger holds', () => {
  probe(dir, {
    'probe.ts': `import { height, heights, year, type Entry } from './entries.ts'
const blank: Entry = undefined
const text: Entry = '2914'
const metres: Entry = 2914
const one: number | undefined = height(text)
const many: number[] = heights([text, blank, metres])
const single: number[] = heights(metres)
const when: number | undefined = year(new Date(1887, 5, 14))
year('1887-06-14')
year(undefined)
// @ts-expect-error a height may be missing, so it is not a plain number
const sure: number = height(text)
// @ts-expect-error an entry is text, a number or undefined, and null is none of them
height(null)
// @ts-expect-error an entry is not a boolean
heights([true])
// @ts-expect-error a survey is dated with a Date or text, not a number
year(1887)
type _entry = Expect<Equal<Entry, string | number | undefined>>
type _height = Expect<Equal<typeof height, (entry: Entry) => number | undefined>>
type _heights = Expect<Equal<typeof heights, (column: Entry | Entry[]) => number[]>>
type _year = Expect<Equal<typeof year, (surveyed: Date | string | undefined) => number | undefined>>
`,
  })
})

test('13.3 height reads every kind of entry, and keeps sea level', async () => {
  const module = await load(dir, 'entries.ts')
  const height = exported(module, 'height', 'entries.ts')
  const cases: [unknown, number | undefined][] = [
    [2914, 2914],
    ['2914', 2914],
    [' 312 ', 312],
    [undefined, undefined],
    ['', undefined],
    ['   ', undefined],
    ['see sheet 12', undefined],
    ['0', 0],
  ]
  for (const [entry, expected] of cases) {
    const result = height(entry)
    mark(Object.is(result, expected), `height(${show(entry)}) should be ${show(expected)}, and it is ${Number.isNaN(result) ? 'NaN' : show(result)}.`)
  }
  mark(height(0) === 0, `height(0) should be 0: Greywater Mouth is at sea level, and 0 is a height. It is ${show(height(0))}. A truthiness test cannot tell 0 from a missing entry.`)
})

test('13.3 heights takes one entry or many', async () => {
  const module = await load(dir, 'entries.ts')
  const heights = exported(module, 'heights', 'entries.ts')
  const attempt = (column: unknown) => {
    try {
      return heights(column)
    } catch (error) {
      mark(false, `heights(${show(column)}) threw: ${error instanceof Error ? `${error.name}: ${error.message}` : String(error)}`)
    }
  }
  const many = attempt([2914, '2451', undefined, '', 0, 'see sheet 12'])
  mark(JSON.stringify(many) === '[2914,2451,0]', `heights([2914, '2451', undefined, '', 0, 'see sheet 12']) should be [2914, 2451, 0], and it is ${show(many)}.`)
  mark(JSON.stringify(attempt(312)) === '[312]', `heights(312) should be [312], and it is ${show(attempt(312))}.`)
  mark(JSON.stringify(attempt('1873')) === '[1873]', `heights('1873') should be [1873], and it is ${show(attempt('1873'))}.`)
  mark(JSON.stringify(attempt(undefined)) === '[]', `heights(undefined) should be [], and it is ${show(attempt(undefined))}.`)
})

test('13.3 year reads a Date, text, or nothing', async () => {
  const module = await load(dir, 'entries.ts')
  const year = exported(module, 'year', 'entries.ts')
  const attempt = (surveyed: unknown) => {
    try {
      return year(surveyed)
    } catch (error) {
      mark(false, `year(${show(surveyed)}) threw: ${error instanceof Error ? `${error.name}: ${error.message}` : String(error)}`)
    }
  }
  mark(attempt(new Date(1887, 5, 14)) === 1887, `year of a Date in June 1887 should be 1887, and it is ${show(attempt(new Date(1887, 5, 14)))}.`)
  mark(attempt('1912-03-02') === 1912, `year('1912-03-02') should be the number 1912, and it is ${show(attempt('1912-03-02'))}.`)
  mark(attempt(undefined) === undefined, `year(undefined) should be undefined, and it is ${show(attempt(undefined))}.`)
})

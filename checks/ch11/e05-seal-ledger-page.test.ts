import { test } from 'vitest'
import { compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch11/e05-seal-ledger-page'

/** Call a function and say whether it returned or threw. */
function attempt(fn: () => unknown): { returned?: unknown; threw?: unknown } {
  try {
    return { returned: fn() }
  } catch (error) {
    return { threw: error }
  }
}

test('11.5 tsc finds no errors', () => {
  compiles(dir)
})

test('11.5 the functions keep their types', () => {
  probe(dir, {
    'probe.ts': `import { mean, readHeights, report } from './ledger.ts'
const heights: number[] = readHeights('[2914, 2451, 312]')
const line: string = report('[2914, 2451, 312]')
// @ts-expect-error a page is JSON text, not an array
readHeights([2914, 2451, 312])
type _read = Expect<Equal<ReturnType<typeof readHeights>, number[]>>
type _mean = Expect<Equal<ReturnType<typeof mean>, number>>
`,
  })
})

test('11.5 a page of numbers is still read and reported', async () => {
  const ledger = await load(dir, 'ledger.ts')
  const readHeights = exported(ledger, 'readHeights', 'ledger.ts')
  const report = exported(ledger, 'report', 'ledger.ts')
  const read = attempt(() => readHeights('[2914, 2451, 312]'))
  mark(!('threw' in read), `readHeights('[2914, 2451, 312]') should return the three heights, and it threw: ${String(read.threw)}`)
  mark(JSON.stringify(read.returned) === '[2914,2451,312]', `readHeights('[2914, 2451, 312]') should be [2914, 2451, 312], and it is ${JSON.stringify(read.returned)}.`)
  mark(JSON.stringify(readHeights('[]')) === '[]', 'An empty page, [], is still a list of heights: readHeights should return an empty array for it.')
  const line = report('[2914, 2451, 312]')
  mark(line === 'Mean height: 1892 m', `report('[2914, 2451, 312]') should be "Mean height: 1892 m", and it is "${line}".`)
})

test('11.5 a page with anything but numbers on it is refused where it enters', async () => {
  const ledger = await load(dir, 'ledger.ts')
  const readHeights = exported(ledger, 'readHeights', 'ledger.ts')
  const report = exported(ledger, 'report', 'ledger.ts')

  const page12 = '[2914, "2451", 312]'
  const read = attempt(() => readHeights(page12))
  mark(
    'threw' in read,
    `readHeights('${page12}') returned ${JSON.stringify(read.returned)}. The page has the text "2451" where a number should be, so it should be refused with a TypeError: not passed on as number[], and not converted.`,
  )
  mark(read.threw instanceof TypeError, `readHeights('${page12}') should throw a TypeError, and it threw ${String(read.threw)}.`)

  const reported = attempt(() => report(page12))
  mark('threw' in reported, `report('${page12}') still gives "${String(reported.returned)}". The page should be refused.`)

  for (const page of ['{"heights": [2914]}', '2914', '"2914"', 'null', '[2914, null]', '[[2914]]', '[true]']) {
    const result = attempt(() => readHeights(page))
    mark('threw' in result, `readHeights('${page}') should be refused, and it returned ${JSON.stringify(result.returned)}.`)
    mark(result.threw instanceof TypeError, `readHeights('${page}') should throw a TypeError, and it threw ${String(result.threw)}.`)
  }
})

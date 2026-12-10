import { test } from 'vitest'
import { node, reason, script } from '../support/ch07.ts'
import { copyExercise, mark } from '../support/survey.ts'

const dir = 'exercises/ch07/e03-old-instruments'

/** instruments.cjs as the Instrument room wrote it, with a chain of the length given. */
const instruments = (chain: string) => `
const CHAIN = ${chain}
const units = { chain: CHAIN, rod: CHAIN / 4, link: CHAIN / 100 }
for (const [unit, metres] of Object.entries(units)) {
  module.exports[\`\${unit}sToMetres\`] = (count) => count * metres
}
module.exports.CHAIN = CHAIN
`
// Every test runs your convert.js against the Instrument room's own module,
// so a change to instruments.cjs in your folder does not help.
const ORIGINAL = { 'instruments.cjs': instruments('20.1168') }

/** A result as it would be written in code. */
const show = (value: unknown) => (typeof value === 'number' || value === undefined ? String(value) : JSON.stringify(value))

// What Node says when a named import from a CommonJS module cannot be found.
// Node 22 says "Named export 'x' not found. The requested module ... is a
// CommonJS module", and Node 24 says "The requested module './y.cjs' does
// not provide an export named 'x'".
const NO_NAMED_EXPORT = /Named export '[^']+' not found|\.cjs' does not provide an export named/

/** Call routeMetres on each route, with real Node, and return the results. */
function lengths(routes: object[][], files = ORIGINAL): unknown[] {
  // NaN and undefined have no JSON form, so they cross as marked strings.
  const text = `import { routeMetres } from './convert.js'
const routes = ${JSON.stringify(routes)}
const results = routes.map((legs) => {
  const length = routeMetres(legs)
  return length === undefined || Number.isNaN(length) ? '!' + String(length) : length
})
console.log(JSON.stringify(results))
`
  const { stdout, stderr, status } = script(dir, text, files)
  mark(
    status === 0,
    `Node could not run convert.js:\n  ${reason(stderr)}${NO_NAMED_EXPORT.test(stderr) ? '\nNode cannot see the names of exports that a CommonJS module makes in a loop. Its default export is always there: the whole module.exports object.' : ''}`,
  )
  return JSON.parse(stdout).map((length: unknown) => (length === '!NaN' ? NaN : length === '!undefined' ? undefined : length))
}

/** Fail unless a result is a number, saying which of the usual things it is instead. */
function isLength(got: unknown, call: string, want: number): asserts got is number {
  mark(got !== undefined, `${call} should return ${want}, and it returns undefined. Does routeMetres end with a return?`)
  mark(!Number.isNaN(got), `${call} should return ${want}, and it returns NaN. A leg with no rods has leg.rods === undefined, and arithmetic with undefined gives NaN: use ?? 0.`)
  mark(typeof got === 'number', `${call} should return the number ${want}, and it returns ${show(got)}, which is ${got === null ? 'null' : `a ${typeof got}`}. toFixed gives text; Math.round(metres * 10) / 10 gives a number.`)
}

test('7.3 convert.js imports the CommonJS module', () => {
  lengths([])
})

test('7.3 routeMetres adds up chains, rods and links, in metres', () => {
  const cases: Array<[object[], number, string]> = [
    [[{ chains: 10, links: 50 }, { chains: 3, rods: 2 }], 281.6, ''],
    [[{ chains: 1 }], 20.1, ''],
    [[{ rods: 4 }], 20.1, ' Four rods make a chain.'],
    [[{ links: 100 }], 20.1, ' A hundred links make a chain.'],
    [[{ chains: 477, links: 21 }, { chains: 586, rods: 2, links: 8 }], 21400.1, ''],
    [[], 0, ' A route with no legs has no length.'],
  ]
  const got = lengths(cases.map(([legs]) => legs))
  cases.forEach(([legs, want, why], i) => {
    const text = JSON.stringify(legs)
    isLength(got[i], `routeMetres(${text})`, want)
    mark(got[i] === want, `routeMetres(${text}) should return ${want}, and it returns ${show(got[i])}.${why}`)
  })
})

test('7.3 routeMetres rounds the total, not each leg', () => {
  const [got] = lengths([[{ chains: 1 }, { chains: 1 }, { chains: 1 }]])
  isLength(got, 'routeMetres([{ chains: 1 }, { chains: 1 }, { chains: 1 }])', 60.4)
  mark(got === 60.4, `Three legs of one chain are 60.3504 m, so routeMetres should return 60.4. It returns ${show(got)}.${Math.abs(got - 60.3) < 0.001 ? ' Each leg was rounded to 20.1 before adding: add first, then round once.' : ''}`)
})

test('7.3 the conversions come from instruments.cjs', () => {
  // A copy of the Instrument room's module in which a chain is 10 metres.
  const [got] = lengths([[{ chains: 1, rods: 1, links: 1 }]], { 'instruments.cjs': instruments('10') })
  isLength(got, 'routeMetres([{ chains: 1, rods: 1, links: 1 }])', 12.6)
  mark(got === 12.6, `With an instruments.cjs in which a chain is 10 m, a leg of 1 chain, 1 rod and 1 link should be 12.6 m, and routeMetres returns ${show(got)}. convert.js should call the Instrument room's conversions, and have no constants of its own.`)
})

test('7.3 main.js and the CommonJS report both get routeMetres', () => {
  const copy = copyExercise(dir, ORIGINAL)
  try {
    const main = node(copy.dir, 'main.js')
    mark(main.status === 0, `main.js stopped with:\n  ${reason(main.stderr)}`)
    mark(main.stdout.trim() === 'Fellmouth to Wenlow Pass: 21400.1 m', `main.js should print\n  Fellmouth to Wenlow Pass: 21400.1 m\nand it prints\n  ${main.stdout.trim() || '(nothing)'}`)

    const report = node(copy.dir, 'report.cjs')
    mark(
      report.status === 0,
      `node report.cjs, which gets routeMetres with require('./convert.js'), stopped with:\n  ${reason(report.stderr)}${/ERR_REQUIRE_ASYNC_MODULE/.test(report.stderr) ? '\nrequire can load an ES module only if it has no top-level await.' : ''}`,
    )
    const want = ['A cricket pitch is 20.1 m long', 'Ten chains make a furlong: 201.2 m']
    want.forEach((line, i) => {
      mark(report.lines[i] === line, `Line ${i + 1} from report.cjs should be\n  ${line}\nand it is\n  ${report.lines[i] ?? '(nothing)'}`)
    })
  } finally {
    copy.remove()
  }
})

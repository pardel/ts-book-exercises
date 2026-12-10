import { test } from 'vitest'
import { compiles, mark, probe, run, typecheck } from '../support/survey.ts'

const dir = 'exercises/ch21/e05-seal-default-export'

test('21.5 the chart runs', () => {
  const { lines, stderr, status } = run(dir, 'src/chart.ts')
  const crash = /TypeError: .* is not a function/.exec(stderr)?.[0]
  mark(
    !crash,
    `node src/chart.ts crashes with "${crash}". tsc accepted the call because types/soundings.d.ts promises a default export that is a function. Look at what vendor/soundings/index.js puts on \`exports\`.`,
  )
  mark(status === 0, `node src/chart.ts stopped with an error:\n${stderr}`)
  const want = ['Skerry Mouth: 40.2 m', 'The Narrows: 16.5 m', 'Holm Deep: 111.6 m']
  mark(lines.join('\n') === want.join('\n'), `src/chart.ts should print\n  ${want.join('\n  ')}\nand it prints\n  ${lines.join('\n  ')}`)
})

// `export =` describes a CommonJS library correctly, and tsc refuses it in
// a .d.ts file of a package that is "type": "module". tsc's own advice
// ("consider using export default") points back at the mistake, so the
// check explains it first.
function exportEqualsIsRefused(): void {
  const refused = typecheck(dir).diagnostics.find((d) => d.code === 1203)
  mark(
    !refused,
    `tsc refuses \`export =\` in ${refused?.file} (TS1203). This exercise's package.json says "type": "module", so a .d.ts file here counts as an ES module, where \`export =\` is not allowed. Declare the library's two functions with \`export function\`, or keep \`export =\` and rename the file to soundings.d.cts. Do not go back to \`export default\`.`,
  )
}

test('21.5 the declaration says what the library exports', () => {
  exportEqualsIsRefused()
  probe(dir, {
    'probe.ts': `import { toFathoms, toMetres } from '#soundings'
import whole from '#soundings'
const metres: number = toMetres(22)
const fathoms: number = toFathoms(100)
const same: number = whole.toMetres(22)
// @ts-expect-error the library has no default export that is a function
whole(22)
// @ts-expect-error toMetres takes a number of fathoms
toMetres('22')
type _toMetres = Expect<Equal<typeof toMetres, (fathoms: number) => number>>
type _toFathoms = Expect<Equal<typeof toFathoms, (metres: number) => number>>
`,
  })
})

test('21.5 tsc finds no errors, now that chart.ts imports what exists', () => {
  exportEqualsIsRefused()
  compiles(dir)
})

import { test } from 'vitest'
import { compiles, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch21/e02-untyped-package'

test('21.2 tsc finds no errors, in the code or in the declaration file', () => {
  compiles(dir)
})

test('21.2 the package has real types, not any', () => {
  probe(dir, {
    'probe.ts': `import { CHAIN, parse, toMetres, type Measurement } from '#chainage'
const chain: number = CHAIN
const metres: number = toMetres(12.4)
const reading = parse('12ch 40lk')
if (reading !== null) {
  const total: number = reading.chains + reading.links / 100
}
// @ts-expect-error CHAIN is a number
const label: string = CHAIN
// @ts-expect-error toMetres takes a number of chains, not text
toMetres('twelve')
// @ts-expect-error toMetres returns a number
const text: string = toMetres(12.4)
// @ts-expect-error parse takes text
parse(12)
// @ts-expect-error parse returns null when the text is not a distance
reading.chains
// @ts-expect-error a measurement has chains and links, and no feet
const feet = parse('7ch')?.feet
type _parse = Expect<Equal<ReturnType<typeof parse>, Measurement | null>>
const measured: Measurement = { chains: 12, links: 40 }
const chains: number = measured.chains
const links: number = measured.links
// @ts-expect-error chains is a number (and not any)
const chainsAsText: string = measured.chains
// @ts-expect-error links is a number
const textLinks: Measurement = { chains: 12, links: '40' }
// @ts-expect-error a measurement needs its links
const noLinks: Measurement = { chains: 12 }
`,
    'missing.ts': `// @ts-expect-error the package exports no toFeet
import { toFeet } from '#chainage'
export { toFeet }
`,
  })
})

test('21.2 main.ts still runs, with the package as it was', () => {
  const { lines, stderr, status } = run(dir, 'src/main.ts')
  mark(status === 0, `node src/main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === '12ch 40lk is 249.4 m (a chain is 20.1168 m)', `main.ts prints "${lines[0]}".`)
})

import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch20/e04-units'

test('20.4 metres and feet are different types, and plain numbers are neither', () => {
  probe(dir, {
    'probe.ts': `import { climb, feet, feetToMetres, metres, type Feet, type Metres } from './src/units.ts'
const fellmouth = metres(820)
const corrin = feet(9560)
const up: Metres = climb(fellmouth, feetToMetres(corrin))
const stillANumber: number = fellmouth
const arithmetic: number = fellmouth * 2
// @ts-expect-error feet are not metres
climb(fellmouth, corrin)
// @ts-expect-error a plain number has no unit
climb(820, 2914)
// @ts-expect-error a plain number is not a height in metres
const bare: Metres = 2914
// @ts-expect-error metres are not feet
const wrong: Feet = fellmouth
// @ts-expect-error feetToMetres converts feet, not metres
feetToMetres(fellmouth)
// @ts-expect-error feetToMetres converts feet, not plain numbers
feetToMetres(9560)
type _metres = Expect<Equal<ReturnType<typeof metres>, Metres>>
type _feet = Expect<Equal<ReturnType<typeof feet>, Feet>>
type _converted = Expect<Equal<ReturnType<typeof feetToMetres>, Metres>>
type _climb = Expect<Equal<ReturnType<typeof climb>, Metres>>
`,
    // main.ts is checked by the next test: until it is fixed it has the error this exercise is about.
  }, { files: { 'src/main.ts': 'export {}\n' } })
})

test('20.4 a brand changes nothing at run time', async () => {
  const units = await load(dir, 'src/units.ts')
  const metres = exported(units, 'metres', 'src/units.ts')
  const feet = exported(units, 'feet', 'src/units.ts')
  const feetToMetres = exported(units, 'feetToMetres', 'src/units.ts')
  const climb = exported(units, 'climb', 'src/units.ts')
  mark(metres(820) === 820 && feet(9560) === 9560, `metres(820) and feet(9560) should still be the numbers 820 and 9560: a brand exists only in the type system. They are ${JSON.stringify(metres(820))} and ${JSON.stringify(feet(9560))}.`)
  const converted = feetToMetres(feet(9560))
  mark(Math.abs(converted - 2913.888) < 0.001, `feetToMetres(feet(9560)) should be 2913.888, and it is ${converted}. A foot is 0.3048 metres.`)
  mark(climb(metres(820), metres(2914)) === 2094, `climb(metres(820), metres(2914)) should be 2094, and it is ${climb(metres(820), metres(2914))}.`)
})

test('20.4 tsc finds no errors, now that main.ts converts the old height', () => {
  compiles(dir)
})

test('20.4 main.ts prints the real climb', () => {
  const { lines, stderr, status } = run(dir, 'src/main.ts')
  mark(status === 0, `node src/main.ts stopped with an error:\n${stderr}`)
  mark(!lines[0]?.includes('8740'), `main.ts still subtracts metres from feet: it prints "${lines[0]}". Once Metres and Feet are brands, tsc points at the line. Convert the old height there with feetToMetres: metres() would only change its label.`)
  mark(!lines[0]?.includes('2094.0'), `main.ts prints "${lines[0]}". The ledger says 9560 ft: convert that figure with feetToMetres rather than replacing it with a height in metres.`)
  mark(lines[0] === 'Fellmouth to Mount Corrin: 2093.9 m of climbing', `main.ts should print "Fellmouth to Mount Corrin: 2093.9 m of climbing", and it prints "${lines[0]}".`)
})

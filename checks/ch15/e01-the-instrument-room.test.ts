import { test } from 'vitest'
import { at, compiles, load, mark, probe, readConfig, run } from '../support/survey.ts'

const dir = 'exercises/ch15/e01-the-instrument-room'

test('15.1 tsc finds no errors, with noImplicitOverride still on', () => {
  const options = readConfig(at(dir, 'tsconfig.json')).compilerOptions ?? {}
  mark(options.noImplicitOverride === true, 'Leave noImplicitOverride on in tsconfig.json: the exercise is to satisfy it.')
  compiles(dir)
})

test('15.1 Instrument is abstract, and its fields are typed and protected', () => {
  probe(dir, {
    'probe.ts': `import { Barometer, Instrument, Theodolite } from './instruments.ts'
const theodolite = new Theodolite('T-1887', 41.5)
const barometer = new Barometer('B-204', 812)
const ledger: Instrument[] = [theodolite, barometer]
const serial: string = theodolite.serial
const unit: string = barometer.unit
const reading: number = ledger[0].read()
const line: string = barometer.summary()
const bearing: number = theodolite.bearing
const pressure: number = barometer.pressure
// @ts-expect-error an abstract class cannot be instantiated
new Instrument('X-1')
// @ts-expect-error a serial number never changes
theodolite.serial = 'T-0000'
// @ts-expect-error an instrument's unit never changes
ledger[0].unit = 'mmHg'
// @ts-expect-error readings are for an instrument and its subclasses only
barometer.readings
// @ts-expect-error a serial number is text
new Theodolite(1887, 41.5)
// @ts-expect-error a bearing is a number
new Theodolite('T-1887', 'north-east')
// @ts-expect-error a pressure is a number
new Barometer('B-204', '812')
// @ts-expect-error a subclass has to say how it reads
class Sextant extends Instrument { readonly unit = 'degrees' }
// @ts-expect-error a subclass has to say what its unit is
class Altimeter extends Instrument { read(): number { return 1873 } }
class Level extends Instrument {
  readonly unit = 'mm'
  read(): number { return this.readings.length }
}
type _record = Expect<Equal<ReturnType<Instrument['record']>, void>>
type _read = Expect<Equal<ReturnType<Instrument['read']>, number>>
`,
  })
})

test('15.1 the instruments still read, record and summarise', async () => {
  const { Barometer, Instrument, Theodolite } = await load(dir, 'instruments.ts')
  const theodolite = new Theodolite('T-1887', 41.5)
  theodolite.record()
  theodolite.bearing = 118
  theodolite.record()
  mark(theodolite instanceof Instrument, 'A Theodolite should still be an Instrument: keep `extends Instrument`.')
  const first = theodolite.summary()
  mark(first === 'T-1887: 41.5, 118 degrees', `The theodolite's summary should be "T-1887: 41.5, 118 degrees", and it is "${first}".`)
  const barometer = new Barometer('B-204', 812)
  barometer.record()
  const second = barometer.summary()
  mark(second === 'Barometer B-204: 812 hPa', `The barometer's summary should be "Barometer B-204: 812 hPa", and it is "${second}".`)
})

test('15.1 main.ts runs with Node', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'T-1887: 41.5, 41.5 degrees', `The first line should be "T-1887: 41.5, 41.5 degrees", and it is "${lines[0]}".`)
  mark(lines[1] === 'Barometer B-204: 812, 812 hPa', `The second line should be "Barometer B-204: 812, 812 hPa", and it is "${lines[1]}".`)
})

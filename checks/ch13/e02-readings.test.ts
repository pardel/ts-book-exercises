import { test } from 'vitest'
import { compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch13/e02-readings'

test('13.2 tsc finds no errors', () => {
  compiles(dir)
})

test('13.2 a reading is measured or missing, and never both or neither', () => {
  probe(dir, {
    'probe.ts': `import { mean, report, type Reading, type Reason } from './reading.ts'
const wenlow: Reading = { station: 'Wenlow Pass', status: 'measured', value: 1873 }
const harrow: Reading = { station: 'Harrow Pike', status: 'missing', reason: 'cloud' }
const line: string = report(wenlow)
const average: number | undefined = mean([wenlow, harrow])
declare const reading: Reading
const station: string = reading.station
if (reading.status === 'measured') {
  const value: number = reading.value
} else {
  const reason: Reason = reading.reason
}
// @ts-expect-error a measured reading must have its value
const noValue: Reading = { station: 'Wenlow Pass', status: 'measured' }
// @ts-expect-error a missing reading must say why
const noReason: Reading = { station: 'Harrow Pike', status: 'missing' }
// @ts-expect-error a missing reading has no value
const both: Reading = { station: 'Harrow Pike', status: 'missing', reason: 'cloud', value: 2451 }
// @ts-expect-error a measured reading has no reason for being missing
const excuse: Reading = { station: 'Wenlow Pass', status: 'measured', value: 1873, reason: 'cloud' }
// @ts-expect-error 'weather' is not one of the three reasons
const vague: Reading = { station: 'Harrow Pike', status: 'missing', reason: 'weather' }
// @ts-expect-error a reading is measured or missing: there is no third status
const pending: Reading = { station: 'Harrow Pike', status: 'pending' }
// @ts-expect-error the value cannot be read until the reading is known to be measured
reading.value
// @ts-expect-error mean may find nothing to average
const always: number = mean([harrow])
type _reason = Expect<Equal<Reason, 'cloud' | 'instrument' | 'access'>>
type _status = Expect<Equal<Reading['status'], 'measured' | 'missing'>>
type _station = Expect<Equal<Reading['station'], string>>
type _value = Expect<Equal<Extract<Reading, { status: 'measured' }>['value'], number>>
type _why = Expect<Equal<Extract<Reading, { status: 'missing' }>['reason'], Reason>>
`,
  })
})

test('13.2 report and mean work on the new shape', async () => {
  const module = await load(dir, 'reading.ts')
  const report = exported(module, 'report', 'reading.ts')
  const mean = exported(module, 'mean', 'reading.ts')
  const wenlow = { station: 'Wenlow Pass', status: 'measured', value: 1873 }
  const corrin = { station: 'Mount Corrin', status: 'measured', value: 2914 }
  const harrow = { station: 'Harrow Pike', status: 'missing', reason: 'cloud' }
  const greymouth = { station: 'Greywater Mouth', status: 'measured', value: 0 }
  mark(report(wenlow) === 'Wenlow Pass: 1873 m', `report of a measured reading should be "Wenlow Pass: 1873 m", and it is "${report(wenlow)}".`)
  mark(report(harrow) === 'Harrow Pike: no reading (cloud)', `report of a missing reading should be "Harrow Pike: no reading (cloud)", and it is "${report(harrow)}".`)
  mark(report(greymouth) === 'Greywater Mouth: 0 m', `A reading of 0 m is a measurement: report should give "Greywater Mouth: 0 m", and it gives "${report(greymouth)}".`)
  mark(mean([wenlow, harrow, corrin]) === 2393.5, `mean of 1873, a missing reading and 2914 should be 2393.5, and it is ${JSON.stringify(mean([wenlow, harrow, corrin]))}.`)
  mark(mean([greymouth, wenlow]) === 936.5, `mean of 0 and 1873 should be 936.5, and it is ${JSON.stringify(mean([greymouth, wenlow]))}. A reading of 0 m counts.`)
  mark(mean([harrow]) === undefined, `mean of nothing but missing readings should be undefined, and it is ${JSON.stringify(mean([harrow]))}.`)
  mark(mean([]) === undefined, `mean([]) should be undefined, and it is ${JSON.stringify(mean([]))}.`)
})

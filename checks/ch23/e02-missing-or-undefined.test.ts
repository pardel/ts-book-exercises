import { test } from 'vitest'
import { compiles, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch23/e02-missing-or-undefined'
// The check switches the flag on itself as well, so the code is always
// judged with it.
const flag = { compilerOptions: { exactOptionalPropertyTypes: true } }

const corrin = { id: 'corrin', name: 'Mount Corrin', elevation: 2914 }
const show = (value: unknown) => JSON.stringify(value, (_key, v) => (v === undefined ? '§undefined§' : v))?.replaceAll('"§undefined§"', 'undefined')

test('23.2 tsc finds no errors with exactOptionalPropertyTypes on', () => {
  compiles(dir, flag)
})

test('23.2 a landmark still cannot hold an undefined elevation', () => {
  probe(
    dir,
    {
      'probe.ts': `import { corrected, fromLedger, unmeasured, type Landmark, type LedgerRow } from './src/landmarks.ts'
const sedge: Landmark = { id: 'sedge', name: 'Lake Sedge' }
const corrin: Landmark = { id: 'corrin', name: 'Mount Corrin', elevation: 2914 }
// @ts-expect-error an elevation is a number or it is missing: the Landmark type should not have changed
const quay: Landmark = { id: 'quay', name: 'Lantern Quay', elevation: undefined }
type _elevation = Expect<Equal<Landmark['elevation'], number | undefined>>
type _row = Expect<Equal<LedgerRow, { id: string; name: string; elevation: number | undefined }>>
type _from = Expect<Equal<typeof fromLedger, (row: LedgerRow) => Landmark>>
type _unmeasured = Expect<Equal<typeof unmeasured, (landmark: Landmark) => Landmark>>
type _corrected = Expect<Equal<ReturnType<typeof corrected>, Landmark>>
`,
    },
    flag,
  )
})

test('23.2 fromLedger leaves an unmeasured elevation out', async () => {
  const { describe, fromLedger } = await load(dir, 'src/landmarks.ts')
  const sedge = fromLedger({ id: 'sedge', name: 'Lake Sedge', elevation: undefined })
  mark(!('elevation' in sedge), `A ledger row with no height should give a landmark with no elevation property, and it gives ${show(sedge)}.`)
  mark(sedge.id === 'sedge' && sedge.name === 'Lake Sedge', `fromLedger lost the id or the name: ${show(sedge)}.`)
  mark(describe(sedge) === 'Lake Sedge, not yet measured', `describe says "${describe(sedge)}" for it.`)

  const tamsin = fromLedger({ id: 'tamsin', name: 'Tamsin', elevation: 145 })
  mark(tamsin.elevation === 145, `A ledger row with a height of 145 should keep it, and fromLedger gives ${show(tamsin)}.`)

  const greymouth = fromLedger({ id: 'greymouth', name: 'Greywater Mouth', elevation: 0 })
  mark(
    greymouth.elevation === 0,
    `Greywater Mouth is at sea level, and 0 is a measurement. fromLedger gives ${show(greymouth)}: test for undefined, not for a falsy value.`,
  )
})

test('23.2 unmeasured strikes the elevation out', async () => {
  const { describe, unmeasured } = await load(dir, 'src/landmarks.ts')
  const original = { ...corrin }
  const struck = unmeasured(original)
  mark(!('elevation' in struck), `unmeasured should return a landmark with no elevation property, and it returns ${show(struck)}.`)
  mark(struck.id === 'corrin' && struck.name === 'Mount Corrin', `unmeasured lost the id or the name: ${show(struck)}.`)
  mark(original.elevation === 2914, 'unmeasured changed the landmark it was given. It should return a copy.')
  mark(struck !== original, 'unmeasured returned the landmark it was given. It should return a copy.')
  mark(describe(struck) === 'Mount Corrin, not yet measured', `describe says "${describe(struck)}" for it.`)
})

test('23.2 a correction with no elevation keeps the measured one', async () => {
  const { corrected, describe, fromLedger } = await load(dir, 'src/landmarks.ts')
  const row = fromLedger({ id: 'corrin', name: 'Mt. Corrin', elevation: undefined })
  const result = corrected(corrin, row)
  mark(
    result.elevation === 2914,
    `Laying a ledger row with no height over Mount Corrin should keep its 2914 m, and the result is ${show(result)}.`,
  )
  mark(describe(result) === 'Mt. Corrin, 2914 m', `describe says "${describe(result)}" for the corrected record.`)
})

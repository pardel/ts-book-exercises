import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch05/e02-elevation-bands'

const show = (value: unknown) => (value === undefined ? 'undefined' : JSON.stringify(value))

test('5.2 band names the band an elevation falls in', async () => {
  const band = exported(await load(dir, 'legend.js'), 'band', 'legend.js')
  const cases: Array<[number, string]> = [
    [2914, 'alpine'],
    [2500, 'alpine'],
    [2499.9, 'mountain'],
    [1873, 'mountain'],
    [1000, 'mountain'],
    [820, 'upland'],
    [200, 'upland'],
    [199.9, 'lowland'],
    [4, 'lowland'],
    [-0.5, 'below sea level'],
    [-12, 'below sea level'],
  ]
  for (const [elevation, want] of cases) {
    const got = band(elevation)
    mark(got === want, `band(${elevation}) should return ${show(want)}, and it returns ${show(got)}.`)
  }
})

test('5.2 band knows 0 m from no elevation at all', async () => {
  const band = exported(await load(dir, 'legend.js'), 'band', 'legend.js')
  const zero = band(0)
  mark(zero === 'lowland', `band(0) should return "lowland", and it returns ${show(zero)}. Greywater Mouth stands at 0 m: that is a measurement. A test such as if (!elevation) cannot tell 0 from undefined, because both are falsy.`)
  const nothing = band(null)
  mark(nothing === 'unsurveyed', `band(null) should return "unsurveyed", and it returns ${show(nothing)}.${nothing === 'lowland' ? ' A comparison converts null to 0, so null < 200 is true. Test for null before comparing.' : ''}`)
  const missing = band(undefined)
  mark(missing === 'unsurveyed', `band(undefined) should return "unsurveyed", and it returns ${show(missing)}.${missing === 'alpine' ? ' Every comparison with undefined is false, so it fell through to the last band. Test for undefined before comparing.' : ''}`)
})

test('5.2 symbol gives each kind of landmark its symbol', async () => {
  const symbol = exported(await load(dir, 'legend.js'), 'symbol', 'legend.js')
  const cases: Array<[unknown, string]> = [
    ['peak', '^'],
    ['pass', '='],
    ['lake', '~'],
    ['river', '~'],
    ['coast', '~'],
    ['settlement', 'o'],
    ['forest', '*'],
    ['saltpan', '?'],
    ['', '?'],
    [undefined, '?'],
  ]
  for (const [kind, want] of cases) {
    const got = symbol(kind)
    mark(got === want, `symbol(${show(kind)}) should return ${show(want)}, and it returns ${show(got)}.${got === undefined ? ' If this is a switch, check that every case returns or breaks, and that there is a default.' : ''}`)
  }
})

test('5.2 mapLabel puts the symbol, the name and the band together', async () => {
  const mapLabel = exported(await load(dir, 'legend.js'), 'mapLabel', 'legend.js')
  const cases: Array<[object, string]> = [
    [{ name: 'Mount Corrin', kind: 'peak', elevation: 2914 }, '^ Mount Corrin (alpine)'],
    [{ name: 'Lake Sedge', kind: 'lake', elevation: 312 }, '~ Lake Sedge (upland)'],
    [{ name: 'Greywater Mouth', kind: 'coast', elevation: 0 }, '~ Greywater Mouth (lowland)'],
    [{ name: 'Ashen Pan', kind: 'saltpan', elevation: -12 }, '? Ashen Pan (below sea level)'],
    [{ name: 'The Greywater', kind: 'river' }, '~ The Greywater (unsurveyed)'],
  ]
  for (const [landmark, want] of cases) {
    const got = mapLabel(landmark)
    mark(got === want, `mapLabel(${show(landmark)})\n  should return ${show(want)}\n  and it returns ${show(got)}`)
  }
})

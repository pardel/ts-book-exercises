import { inspect } from 'node:util'
import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch02/e01-old-heights'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })

test('2.1 toMetres reads heights in feet and in metres', async () => {
  const toMetres = exported(await load(dir, 'heights.js'), 'toMetres', 'heights.js')
  const cases: Array<[string, number, string]> = [
    ['9,560 ft', 2914, 'Take the comma out, read the number, and divide the feet by 3.28084.'],
    ['8,041 ft', 2451, 'Take the comma out, read the number, and divide the feet by 3.28084.'],
    ['13 ft', 4, 'Not every height in feet has a comma in it.'],
    ['2914 m', 2914, 'A note that ends in m is in metres already.'],
    ['820 m', 820, 'A note that ends in m is in metres already.'],
    ['1872.6 m', 1873, 'A note in metres can have decimals: round to the nearest whole metre, and read the decimals before you do (parseInt stops at the point).'],
    ['  820 ft ', 250, 'Spaces around a note are ignored: trim() removes them.'],
    ['12,034 ft', 3668, 'Take the comma out, read the number, and divide the feet by 3.28084.'],
  ]
  for (const [note, want, why] of cases) {
    const got = toMetres(note)
    mark(typeof got === 'number', `toMetres(${show(note)}) should return a number, and it returns ${show(got)} (a ${typeof got}). Did a toFixed or a template literal turn it into text?`)
    mark(got === want, `toMetres(${show(note)}) should return ${want}, and it returns ${show(got)}. ${why}`)
  }
})

test('2.1 toMetres gives NaN, not 0, for a note it cannot read', async () => {
  const toMetres = exported(await load(dir, 'heights.js'), 'toMetres', 'heights.js')
  for (const note of ['illegible', '? ft', '', '   ']) {
    const got = toMetres(note)
    mark(got !== 0, `toMetres(${show(note)}) returns 0, which puts the landmark at sea level. Number('') is 0, and so is Number(' '): use a conversion that gives NaN when there is no number to read.`)
    mark(typeof got === 'number' && Number.isNaN(got), `toMetres(${show(note)}) should return NaN, and it returns ${show(got)}.`)
  }
})

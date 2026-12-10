import { inspect } from 'node:util'
import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch02/e02-grid-references'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })

test('2.2 gridRef prints every position at the same width', async () => {
  const gridRef = exported(await load(dir, 'grid.js'), 'gridRef', 'grid.js')
  const cases: Array<[number, number, string, string]> = [
    [86.2, 61, 'E086.2 N061.0', 'Each number gets one decimal place (toFixed) and zeros on the left (padStart).'],
    [5.5, 60.2, 'E005.5 N060.2', 'A number below 10 needs two zeros in front of it. padStart pads to a total length, however short the text is.'],
    [120.4, 37.8, 'E120.4 N037.8', 'A number of 100 or more needs no zeros in front of it.'],
    [12.04, 48.56, 'E012.0 N048.6', 'Round to one decimal place: toFixed(1) does it.'],
    [0, 0, 'E000.0 N000.0', "The grid's origin is a position too."],
    [99.96, 9.96, 'E100.0 N010.0', '99.96 rounds to 100.0, which is a digit longer: round first, then pad.'],
  ]
  for (const [east, north, want, why] of cases) {
    const got = gridRef(east, north)
    mark(typeof got === 'string', `gridRef(${east}, ${north}) should return a string, and it returned ${show(got)}. Did it print instead of returning?`)
    mark(got === want, `gridRef(${east}, ${north})\n  should return ${show(want)}\n  and it returns ${show(got)}\n  ${why}`)
  }
})

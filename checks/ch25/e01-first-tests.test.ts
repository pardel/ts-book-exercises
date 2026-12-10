import { test } from 'vitest'
import { testsCatch, testsPass, type Mutant } from '../support/ch25.ts'
import { compiles } from '../support/survey.ts'

const dir = 'exercises/ch25/e01-first-tests'
const file = 'src/geo.ts'

const mutants: Mutant[] = [
  {
    when: 'feet rounds down instead of to the nearest foot',
    file,
    from: 'Math.round(metres * 3.28084)',
    to: 'Math.floor(metres * 3.28084)',
    hint: 'Test a height whose feet have a fraction above one half: rounding it down and rounding it to the nearest give different answers.',
  },
  {
    when: 'feet multiplies by 3.28 instead of 3.28084',
    file,
    from: 'metres * 3.28084',
    to: 'metres * 3.28',
    hint: 'For a few metres the two factors round to the same foot. Test a height large enough for the difference to show, such as a mountain.',
  },
  {
    when: 'distance adds the east and north differences instead of taking the hypotenuse',
    file,
    from: 'Math.hypot(b.east - a.east, b.north - a.north)',
    to: 'Math.abs(b.east - a.east) + Math.abs(b.north - a.north)',
    hint: 'Two points due east of each other are the same distance apart either way. Test two points that differ in both directions.',
  },
  {
    when: 'distance is rounded to a whole number of kilometres',
    file,
    from: 'Math.hypot(b.east - a.east, b.north - a.north)',
    to: 'Math.round(Math.hypot(b.east - a.east, b.north - a.north))',
    hint: 'A 3-4-5 triangle has a whole-number answer, so rounding does not change it. Test a distance with a fraction, with toBeCloseTo.',
  },
]

test('25.1 your tests pass against geo.ts as it is', () => {
  testsPass(dir, { atLeast: 2 })
})

test('25.1 your tests have no type errors', () => {
  compiles(dir)
})

for (const mutant of mutants) {
  test(`25.1 a test fails when ${mutant.when}`, () => {
    testsCatch(dir, mutant)
  })
}

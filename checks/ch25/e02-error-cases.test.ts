import { test } from 'vitest'
import { testsCatch, testsPass, type Mutant } from '../support/ch25.ts'
import { compiles } from '../support/survey.ts'

const dir = 'exercises/ch25/e02-error-cases'
const file = 'src/grid-ref.ts'

const mutants: Mutant[] = [
  {
    when: 'east and north come back swapped',
    file,
    from: 'return { east, north }',
    to: 'return { east: north, north: east }',
    hint: 'A reference with the same number twice cannot tell east from north. Use different numbers, and compare the whole object with toEqual.',
  },
  {
    when: 'text that is not a grid reference gives NaN coordinates instead of a SyntaxError',
    file,
    from: 'if (match === null) throw new SyntaxError(`"${text}" is not a grid reference`)',
    to: 'if (match === null) return { east: NaN, north: NaN }',
    hint: 'expect(() => parseGridRef(…)).toThrow(SyntaxError) fails when nothing is thrown. Pass a function to expect, so that Vitest makes the call and catches the error.',
  },
  {
    when: 'text after a grid reference is ignored',
    file,
    from: 'N$/.exec(text)',
    to: 'N/.exec(text)',
    hint: 'Test a reference with something after it, such as "86.2E 61.0N, near the summit". It should be a SyntaxError.',
  },
  {
    when: 'a reference off the grid is a SyntaxError instead of a RangeError',
    file,
    from: 'throw new RangeError(',
    to: 'throw new SyntaxError(',
    hint: 'toThrow() with no argument accepts any error. toThrow(RangeError) checks the class.',
  },
  {
    when: 'only east is checked against the grid, so "50E 500N" is accepted',
    file,
    from: 'if (east > GRID.east || north > GRID.north)',
    to: 'if (east > GRID.east)',
    hint: 'Test a reference whose east is on the grid and whose north is not.',
  },
  {
    when: 'the edge of the grid, "200E 100N", is treated as off the grid',
    file,
    from: 'if (east > GRID.east || north > GRID.north)',
    to: 'if (east >= GRID.east || north >= GRID.north)',
    hint: 'A boundary needs a test on each side of it: the last value that is allowed, and the first that is not.',
  },
]

test('25.2 your tests pass against grid-ref.ts as it is', () => {
  testsPass(dir, { atLeast: 3 })
})

test('25.2 your tests have no type errors', () => {
  compiles(dir)
})

for (const mutant of mutants) {
  test(`25.2 a test fails when ${mutant.when}`, () => {
    testsCatch(dir, mutant)
  })
}

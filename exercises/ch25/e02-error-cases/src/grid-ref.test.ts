// 25.2 The error cases
//
// parseGridRef reads a grid reference such as "86.2E 61.0N". Its comment in
// src/grid-ref.ts says what it does with text that is wrong, and nothing
// tests that yet: the one test below is the happy path.
//
// Write the tests that pin the rules down:
//
//   - the two numbers come back as east and north, the right way round
//   - text that is not a grid reference is a SyntaxError, and that includes
//     a reference with something after it
//   - a reference off the grid is a RangeError, and not a SyntaxError: east
//     too far is off the grid, and so is north too far
//   - the edge of the grid, "200E 100N", is on the grid
//
// The check runs your tests against grid-ref.ts as it is, and then against
// six copies with one rule broken in each. A table of cases with it.each
// keeps this short.
//
// Run your tests: npx vitest run --root exercises/ch25/e02-error-cases
import { describe, expect, it } from 'vitest'
import { parseGridRef } from './grid-ref.ts'

describe('parseGridRef', () => {
  it('reads a reference', () => {
    expect(parseGridRef('50E 50N')).toEqual({ east: 50, north: 50 })
  })
})

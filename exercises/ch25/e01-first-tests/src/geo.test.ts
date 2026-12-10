// 25.1 The first tests
//
// From here on you write the tests. src/geo.ts is correct, and the one test
// below passes. It would also pass if feet rounded down, or used 3.28 for
// the conversion, because 0 is 0 either way.
//
// Write tests for distance and feet that fail when the code is wrong. The
// check runs your tests against geo.ts as it is, where they must all pass,
// and then against four broken copies of it:
//
//   - feet rounds down instead of to the nearest foot
//   - feet multiplies by 3.28 instead of 3.28084
//   - distance adds the two differences instead of taking the hypotenuse
//   - distance is rounded to a whole number of kilometres
//
// For each one, at least one of your tests has to fail. Choose inputs for
// which the right answer and the wrong answer differ, and use toBeCloseTo
// for a distance that is not a whole number.
//
// Run your tests: npx vitest run --root exercises/ch25/e01-first-tests
import { describe, expect, it } from 'vitest'
import { distance, feet } from './geo.ts'

describe('feet', () => {
  it('converts nothing to nothing', () => {
    expect(feet(0)).toBe(0)
  })
})

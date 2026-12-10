// 25.3 Tests for types
//
// Other guilds will call the atlas library, and what they rely on is its
// types as much as its values: that pluck(landmarks, 'elevation') is a
// number[], that a misspelt key is rejected, that isLandmark narrows. The
// two tests below check values. They would still pass if every type in
// src/atlas.ts were `any`.
//
// Add type tests. They go in ordinary tests, and tsc is what runs them:
//
//   npx tsc -p exercises/ch25/e03-type-tests
//
//   - expectTypeOf(…).toEqualTypeOf<…>() for what pluck and indexById
//     return, exactly: a result loosened to any[], or to a wider type, must
//     be an error
//   - // @ts-expect-error above a call that must not compile: pluck with a
//     key that the records do not have
//   - isLandmark from both sides. At run time: it accepts a landmark, and
//     rejects null, text, and an object whose elevation is not a number. In
//     the types: inside `if (isLandmark(value))`, an unknown value is a
//     Landmark.
//
// The check runs tsc over this file against atlas.ts as it is (no errors
// allowed), then against five copies with a type loosened in each (tsc must
// report your tests), and runs Vitest against three copies with the guard
// broken.
//
// Run your tests: npx vitest run --root exercises/ch25/e03-type-tests
import { describe, expect, it } from 'vitest'
import { indexById, pluck, type Landmark } from './atlas.ts'

const landmarks: Landmark[] = [
  { id: 'corrin', name: 'Mount Corrin', elevation: 2914 },
  { id: 'sedge', name: 'Lake Sedge', elevation: 312 },
]

describe('pluck', () => {
  it('collects one property from every record', () => {
    expect(pluck(landmarks, 'elevation')).toEqual([2914, 312])
  })
})

describe('indexById', () => {
  it('finds a record by its id', () => {
    expect(indexById(landmarks).get('sedge')).toEqual({ id: 'sedge', name: 'Lake Sedge', elevation: 312 })
  })
})

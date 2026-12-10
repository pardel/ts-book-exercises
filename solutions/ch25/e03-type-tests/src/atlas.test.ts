// 25.3 Tests for types: a reference solution.
import { describe, expect, expectTypeOf, it } from 'vitest'
import { indexById, isLandmark, pluck, type Landmark } from './atlas.ts'

const landmarks: Landmark[] = [
  { id: 'corrin', name: 'Mount Corrin', elevation: 2914 },
  { id: 'sedge', name: 'Lake Sedge', elevation: 312 },
]

describe('pluck', () => {
  it('collects one property from every record', () => {
    expect(pluck(landmarks, 'elevation')).toEqual([2914, 312])
  })

  // toEqualTypeOf is exact: any[] is not number[], and nor is (string | number)[].
  it('returns an array of the type of the property that was asked for', () => {
    expectTypeOf(pluck(landmarks, 'elevation')).toEqualTypeOf<number[]>()
    expectTypeOf(pluck(landmarks, 'name')).toEqualTypeOf<string[]>()
  })

  it('does not accept a key that the records do not have', () => {
    // @ts-expect-error 'height' is not a property of Landmark
    pluck(landmarks, 'height')
  })
})

describe('indexById', () => {
  it('finds a record by its id', () => {
    expect(indexById(landmarks).get('sedge')).toEqual({ id: 'sedge', name: 'Lake Sedge', elevation: 312 })
  })

  it('keeps the type of the records', () => {
    expectTypeOf(indexById(landmarks)).toEqualTypeOf<Map<string, Landmark>>()
    expectTypeOf(indexById(landmarks).get('sedge')).toEqualTypeOf<Landmark | undefined>()
  })
})

describe('isLandmark', () => {
  it('accepts a landmark', () => {
    expect(isLandmark({ id: 'greymouth', name: 'Greywater Mouth', elevation: 0 })).toBe(true)
  })

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['text', 'Mount Corrin'],
    ['an empty object', {}],
    ['a record with no elevation', { id: 'sedge', name: 'Lake Sedge' }],
    ['a record whose elevation is text', { id: 'sedge', name: 'Lake Sedge', elevation: '312' }],
  ])('rejects %s', (_what, value) => {
    expect(isLandmark(value)).toBe(false)
  })

  it('narrows an unknown value to a Landmark', () => {
    const value: unknown = JSON.parse('{ "id": "sedge", "name": "Lake Sedge", "elevation": 312 }')
    expectTypeOf(value).toBeUnknown()
    if (isLandmark(value)) {
      expectTypeOf(value).toEqualTypeOf<Landmark>()
    }
  })
})

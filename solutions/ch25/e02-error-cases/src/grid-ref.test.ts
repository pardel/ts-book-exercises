// 25.2 The error cases: a reference solution.
import { describe, expect, it } from 'vitest'
import { parseGridRef } from './grid-ref.ts'

describe('parseGridRef', () => {
  // Different numbers for east and north, so that a swap would show.
  it('reads east and north, the right way round', () => {
    expect(parseGridRef('86.2E 61.0N')).toEqual({ east: 86.2, north: 61 })
    expect(parseGridRef('12E 48.5N')).toEqual({ east: 12, north: 48.5 })
  })

  it('accepts the edge of the grid', () => {
    expect(parseGridRef('200E 100N')).toEqual({ east: 200, north: 100 })
    expect(parseGridRef('0E 0N')).toEqual({ east: 0, north: 0 })
  })

  it.each([
    ['nothing at all', ''],
    ['a place name', 'Mount Corrin'],
    ['the wrong way round', '61.0N 86.2E'],
    ['a missing letter', '86.2 61.0N'],
    ['a negative number', '-5E 61.0N'],
    ['something after the reference', '86.2E 61.0N, near the summit'],
  ])('rejects %s as a SyntaxError', (_what, text) => {
    expect(() => parseGridRef(text)).toThrow(SyntaxError)
  })

  it.each([
    ['east of the grid', '200.1E 50N'],
    ['north of the grid', '50E 100.1N'],
    ['both', '500E 500N'],
  ])('rejects a reference %s as a RangeError', (_what, text) => {
    // toThrow(RangeError) fails for a SyntaxError: the class is part of the rule.
    expect(() => parseGridRef(text)).toThrow(RangeError)
    expect(() => parseGridRef(text)).toThrow('off the Guild grid')
  })
})

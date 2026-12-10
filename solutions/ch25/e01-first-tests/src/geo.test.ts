// 25.1 The first tests: a reference solution.
import { describe, expect, it } from 'vitest'
import { distance, feet } from './geo.ts'

describe('feet', () => {
  it('converts nothing to nothing', () => {
    expect(feet(0)).toBe(0)
  })

  // 2914 m is 9560.37 ft. With 3.28 it would be 9557.92: a different foot.
  it('uses 3.28084 feet to the metre', () => {
    expect(feet(2914)).toBe(9560)
  })

  // 2 m is 6.56 ft: 7 to the nearest foot, and 6 rounded down.
  it('rounds to the nearest foot, up as well as down', () => {
    expect(feet(2)).toBe(7)
    expect(feet(1)).toBe(3)
  })
})

describe('distance', () => {
  const quay = { east: 12, north: 48.5 }
  const corrin = { east: 86.2, north: 61 }

  // 3 east and 4 north is 5 away. Adding the differences would give 7.
  it('is the hypotenuse, not the sum of the two differences', () => {
    expect(distance({ east: 0, north: 0 }, { east: 3, north: 4 })).toBe(5)
  })

  // 75.2455… km: within 0.05 of 75.25, and not the 75 that rounding would give.
  it('is not rounded to a whole kilometre', () => {
    expect(distance(quay, corrin)).toBeCloseTo(75.25, 1)
  })

  it('is the same in both directions, and zero from a point to itself', () => {
    expect(distance(corrin, quay)).toBe(distance(quay, corrin))
    expect(distance(quay, quay)).toBe(0)
  })
})

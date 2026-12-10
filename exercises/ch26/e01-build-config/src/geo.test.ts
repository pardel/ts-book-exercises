// The atlas's own tests, from Chapter 25. They are checked with the rest of
// src, and they must not end up in dist.
import { expect, test } from 'vitest'
import { distance, gridRef } from './geo.ts'

const quay = { east: 12, north: 48.5 }
const corrin = { east: 86.2, north: 61 }

test('Lantern Quay to Mount Corrin is 75.2 km', () => {
  expect(distance(quay, corrin)).toBeCloseTo(75.2, 1)
})

test('a grid reference has one decimal place', () => {
  expect(gridRef(corrin)).toBe('86.2E 61.0N')
})

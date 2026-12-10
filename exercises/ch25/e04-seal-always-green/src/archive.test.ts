// 25.4 Seal: the test that cannot fail
//
// The Archive office's tests for findLandmark are green, and they were
// green on the day that findLandmark stopped rejecting unknown ids and
// answered `undefined` instead. One of the two tests below passes whatever
// findLandmark does with an id it does not know.
//
// Fix that test so that it fails unless findLandmark('atlantis') rejects
// with a RangeError whose message names the id. Do not change
// src/archive.ts. The check runs your tests against it as it is, and
// against copies in which the rejection is missing or wrong.
//
// Run your tests: npx vitest run --root exercises/ch25/e04-seal-always-green
import { describe, expect, it } from 'vitest'
import { findLandmark } from './archive.ts'

describe('findLandmark', () => {
  it('finds a landmark by its id', async () => {
    const corrin = await findLandmark('corrin')
    expect(corrin.name).toBe('Mount Corrin')
  })

  it('rejects an unknown id with a RangeError that names it', async () => {
    try {
      await findLandmark('atlantis')
    } catch (error) {
      expect(error).toBeInstanceOf(RangeError)
      expect(String(error)).toContain('atlantis')
    }
  })
})

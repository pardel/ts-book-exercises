// 25.4 Seal: the test that cannot fail: a reference solution.
import { describe, expect, it } from 'vitest'
import { findLandmark } from './archive.ts'

describe('findLandmark', () => {
  it('finds a landmark by its id', async () => {
    const corrin = await findLandmark('corrin')
    expect(corrin.name).toBe('Mount Corrin')
  })

  it('rejects an unknown id with a RangeError that names it', async () => {
    // .rejects fails the test if the promise fulfils. The assertion is
    // itself a promise, so it is awaited.
    await expect(findLandmark('atlantis')).rejects.toThrow(RangeError)
    await expect(findLandmark('atlantis')).rejects.toThrow('atlantis')
  })
})

// The code under test. It is correct: do not change it.

export type Landmark = { id: string; name: string; elevation: number }

const landmarks: Landmark[] = [
  { id: 'corrin', name: 'Mount Corrin', elevation: 2914 },
  { id: 'sedge', name: 'Lake Sedge', elevation: 312 },
]

/**
 * The archive's record for a landmark. The archive takes a moment to
 * answer. An id it does not know is a RangeError that names the id.
 */
export async function findLandmark(id: string): Promise<Landmark> {
  await new Promise((resolve) => setTimeout(resolve, 5))
  const landmark = landmarks.find((candidate) => candidate.id === id)
  if (landmark === undefined) throw new RangeError(`The archive has no landmark with the id "${id}"`)
  return landmark
}

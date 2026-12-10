// Three scouts, each of which takes a while and answers with a different
// type. You do not need to change this file.

export type Landmark = { id: string; name: string; elevation: number }
export type Weather = { wind: number; visibility: 'clear' | 'fog' }

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const landmarks: Landmark[] = [
  { id: 'corrin', name: 'Mount Corrin', elevation: 2914 },
  { id: 'wenlow', name: 'Wenlow Pass', elevation: 1873 },
]

/** The archive's record for a landmark. An unknown id is a RangeError. */
export async function findLandmark(id: string): Promise<Landmark> {
  await pause(30)
  const landmark = landmarks.find((candidate) => candidate.id === id)
  if (!landmark) throw new RangeError(`No landmark with the id "${id}"`)
  return landmark
}

/** The weather at a landmark, from the nearest station. */
export async function weatherAt(id: string): Promise<Weather> {
  await pause(20)
  return id === 'corrin' ? { wind: 40, visibility: 'fog' } : { wind: 12, visibility: 'clear' }
}

/** The metres climbed on each leg of the usual route to a landmark. */
export async function legsTo(id: string): Promise<number[]> {
  await pause(10)
  return id === 'corrin' ? [612, 441, 1041] : [612, 441]
}

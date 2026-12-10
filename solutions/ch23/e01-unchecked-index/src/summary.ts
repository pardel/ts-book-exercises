// 23.1 The unchecked index: a reference solution.

export type Landmark = { id: string; name: string; elevation: number }

/** The highest landmark in a list, or undefined for an empty list. */
export function highest(landmarks: Landmark[]): Landmark | undefined {
  const sorted = landmarks.toSorted((a, b) => b.elevation - a.elevation)
  // sorted[0] is `Landmark | undefined` now, and so is the return type.
  return sorted[0]
}

/** The elevation recorded for an id, in metres. An unknown id is a RangeError. */
export function elevationOf(heights: Record<string, number>, id: string): number {
  const height = heights[id]
  if (height === undefined) throw new RangeError(`No elevation is recorded for "${id}"`)
  return height
}

/** The most metres climbed on any one leg of a route, or 0 for no legs. */
export function steepest(legs: number[]): number {
  let most = 0
  // for...of never hands over an index that is not there.
  for (const leg of legs) {
    if (leg > most) most = leg
  }
  return most
}

/** The initials of a name: "Mount Corrin" is "MC". Empty words add nothing. */
export function initials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}

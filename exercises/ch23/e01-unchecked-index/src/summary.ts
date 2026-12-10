// 23.1 The unchecked index
//
// The instructions are in tsconfig.json, one folder up. Each comment below
// says what its function should do when the thing it indexes is not there.

export type Landmark = { id: string; name: string; elevation: number }

/**
 * The highest landmark in a list. An empty list has no highest landmark:
 * return undefined, and say so in the return type.
 */
export function highest(landmarks: Landmark[]): Landmark {
  const sorted = landmarks.toSorted((a, b) => b.elevation - a.elevation)
  return sorted[0]
}

/**
 * The elevation recorded for an id, in metres. An id with no record is a
 * RangeError whose message contains the id.
 */
export function elevationOf(heights: Record<string, number>, id: string): number {
  return heights[id]
}

/**
 * The most metres climbed on any one leg of a route. A route with no legs
 * has climbed nothing: 0.
 */
export function steepest(legs: number[]): number {
  let most = legs[0]
  for (let i = 1; i < legs.length; i++) {
    if (legs[i] > most) most = legs[i]
  }
  return most
}

/**
 * The initials of a name: "Mount Corrin" is "MC". A name typed with two
 * spaces in a row has an empty word in it, which adds nothing.
 */
export function initials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0].toUpperCase())
    .join('')
}

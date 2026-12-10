// 22.4 Seal: the short guard
//
// The Northern Sounds party's import, as submitted for the Guild's seal.
// It has no casts, everything from the file is `unknown` until a guard has
// looked at it, and the summary it produced gave the Northern Sounds a
// mean elevation of 51739.3 m. Run it: npm run field 22.4
//
// Fix the line that is wrong, so that isLandmark is true only for values
// that are what its return type says: an object with a `name` that is a
// string, a `kind` that is one of the five kinds, and an `elevation` that
// is a number. By hand or with a Zod schema, as you prefer. Leave the
// signatures as they are.

export interface Landmark {
  name: string
  kind: 'peak' | 'pass' | 'lake' | 'coast' | 'settlement'
  elevation: number
}

export function isLandmark(value: unknown): value is Landmark {
  return typeof value === 'object' && value !== null && 'name' in value
}

/** The landmarks in an import file. Records that are not landmarks are left out. */
export function importLandmarks(text: string): Landmark[] {
  const records: unknown = JSON.parse(text)
  if (!Array.isArray(records)) throw new TypeError('An import file holds a list of records.')
  return records.filter(isLandmark)
}

export function meanElevation(landmarks: Landmark[]): number {
  return landmarks.reduce((sum, landmark) => sum + landmark.elevation, 0) / landmarks.length
}

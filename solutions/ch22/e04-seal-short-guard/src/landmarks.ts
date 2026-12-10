// 22.4 Seal: the short guard

export interface Landmark {
  name: string
  kind: 'peak' | 'pass' | 'lake' | 'coast' | 'settlement'
  elevation: number
}

const kinds: readonly unknown[] = ['peak', 'pass', 'lake', 'coast', 'settlement']

// A guard's return type is a promise about every property of the type, so
// its body has to look at every property.
export function isLandmark(value: unknown): value is Landmark {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    typeof value.name === 'string' &&
    'kind' in value &&
    kinds.includes(value.kind) &&
    'elevation' in value &&
    typeof value.elevation === 'number'
  )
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

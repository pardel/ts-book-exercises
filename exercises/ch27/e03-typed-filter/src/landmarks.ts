// The Guild's landmarks, as the atlas exports them. You do not need to
// change this file.

/** Every kind of landmark the Guild records. */
export const KINDS = ['peak', 'pass', 'lake', 'river', 'settlement', 'coast', 'forest'] as const

export type Kind = (typeof KINDS)[number]

export interface Landmark {
  id: string
  name: string
  kind: Kind
  /** Kilometres east of the grid's origin. */
  east: number
  /** Kilometres north of the grid's origin. */
  north: number
  /** Metres above sea level. */
  elevation: number
}

export const landmarks: readonly Landmark[] = [
  { id: 'quay', name: 'Lantern Quay', kind: 'settlement', east: 12.0, north: 48.5, elevation: 4 },
  { id: 'corrin', name: 'Mount Corrin', kind: 'peak', east: 86.2, north: 61.0, elevation: 2914 },
  { id: 'harrow', name: 'Harrow Pike', kind: 'peak', east: 78.9, north: 55.3, elevation: 2451 },
  { id: 'wenlow', name: 'Wenlow Pass', kind: 'pass', east: 81.5, north: 58.1, elevation: 1873 },
  { id: 'fellmouth', name: 'Fellmouth', kind: 'settlement', east: 70.2, north: 50.0, elevation: 820 },
  { id: 'sedge', name: 'Lake Sedge', kind: 'lake', east: 52.7, north: 44.9, elevation: 312 },
  { id: 'tamsin', name: 'Tamsin', kind: 'settlement', east: 40.1, north: 52.2, elevation: 145 },
  { id: 'greymouth', name: 'Greywater Mouth', kind: 'coast', east: 14.3, north: 41.0, elevation: 0 },
  { id: 'ashby', name: 'Ashby Cross', kind: 'settlement', east: 120.4, north: 37.8, elevation: 610 },
  { id: 'saltreach', name: 'Saltreach Head', kind: 'coast', east: 5.5, north: 60.2, elevation: 38 },
]

// The one description of a landmark. Every other landmark type in atlas is
// meant to be worked out from this one. You do not need to change this file.

export const KINDS = ['peak', 'pass', 'lake', 'river', 'settlement', 'coast', 'forest'] as const

export type Kind = (typeof KINDS)[number]

/** A point on the Guild grid, in kilometres from its origin. */
export interface GridPoint {
  east: number
  north: number
}

export interface Landmark {
  id: string
  name: string
  kind: Kind
  position: GridPoint
  /** Metres above sea level. */
  elevation: number
  /** The party that last measured it. */
  surveyedBy: string
}

// The Guild's landmark record, and a function that labels any landmark.
// You do not need to change this file.

export type Kind = 'peak' | 'pass' | 'lake' | 'river' | 'settlement' | 'coast' | 'forest'

export interface Landmark {
  readonly id: string
  name: string
  kind: Kind
  position: { east: number; north: number }
  elevation?: number
}

export function label(landmark: Landmark): string {
  if (landmark.elevation === undefined) return `${landmark.name} (${landmark.kind})`
  return `${landmark.name} (${landmark.kind}, ${landmark.elevation} m)`
}

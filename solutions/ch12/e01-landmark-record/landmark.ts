// 12.1 The landmark record: a reference solution.

export type Kind = 'peak' | 'pass' | 'lake' | 'river' | 'settlement' | 'coast' | 'forest'

export interface Landmark {
  /** A record's id never changes. */
  readonly id: string
  name: string
  kind: Kind
  /** Kilometres east and north of the grid's origin. */
  position: { east: number; north: number }
  /** Metres above sea level, when the landmark has been levelled. */
  elevation?: number
}

export function label(landmark: Landmark): string {
  // landmark.elevation is number | undefined. Compare it with undefined:
  // a truthiness test would treat sea level, 0, as missing.
  if (landmark.elevation === undefined) return `${landmark.name} (${landmark.kind})`
  return `${landmark.name} (${landmark.kind}, ${landmark.elevation} m)`
}

export function distance(a: Landmark, b: Landmark): number {
  return Math.hypot(b.position.east - a.position.east, b.position.north - a.position.north)
}

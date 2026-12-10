// The Guild's landmark record, from exercise 12.1. You do not need to change
// this file.

export type Kind = 'peak' | 'pass' | 'lake' | 'river' | 'settlement' | 'coast' | 'forest'

export interface Landmark {
  readonly id: string
  name: string
  kind: Kind
  position: { east: number; north: number }
  elevation?: number
}

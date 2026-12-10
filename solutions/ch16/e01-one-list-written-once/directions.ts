// 16.1 One list, written once: a reference solution.

import { Compass } from './compass.ts'

// typeof Compass is the type of the object. keyof gives the union of its
// keys, and indexing the object type with all of its keys gives the union
// of all of its values: 'north' | 'east' | 'south' | 'west'.
export type Direction = (typeof Compass)[keyof typeof Compass]

// The same values, at run time.
export const directions: Direction[] = Object.values(Compass)

// A Record needs an entry for every Direction. Add one to Compass and tsc
// reports this table until it has an entry for it.
const opposites: Record<Direction, Direction> = {
  north: 'south',
  east: 'west',
  south: 'north',
  west: 'east',
}

export function opposite(direction: Direction): Direction {
  return opposites[direction]
}

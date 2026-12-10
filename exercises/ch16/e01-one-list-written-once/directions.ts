// 16.1 One list, written once
//
// The four directions are written out four times: in compass.ts, in the
// Direction type, in the directions list and in opposite. The copies have
// already drifted apart (run main.ts: npm run field 16.1), and tsc saw
// nothing wrong.
//
// Make compass.ts the only place that lists them:
//
//   1. In compass.ts, make Compass a constant whose values have literal
//      types: Compass.North should be the type 'north', not string.
//
//   2. Here, derive Direction from Compass: the union of its values.
//
//   3. Derive directions from Compass too: a list of its values, made at
//      run time.
//
//   4. Give opposite a lookup that tsc checks for completeness, so that a
//      direction added to Compass without an opposite is a compile error.
//
// The check does add a direction to Compass, in a copy, to see what follows.

import { Compass } from './compass.ts'

export type Direction = 'north' | 'east' | 'south' | 'west'

export const directions: Direction[] = ['north', 'east', 'south']

export function opposite(direction: Direction): Direction {
  if (direction === 'north') return 'south'
  if (direction === 'south') return 'north'
  if (direction === 'east') return 'west'
  return 'east'
}

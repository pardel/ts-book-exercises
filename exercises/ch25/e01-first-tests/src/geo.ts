// The code under test. It is correct: do not change it. The check breaks a
// copy of it in four ways, and your tests have to notice each one.

/** A point on the Guild grid, in kilometres east and north of the origin. */
export type GridPoint = { east: number; north: number }

/** The straight-line distance between two points, in kilometres. */
export function distance(a: GridPoint, b: GridPoint): number {
  return Math.hypot(b.east - a.east, b.north - a.north)
}

/** Metres as a whole number of feet, rounded to the nearest foot. A metre is 3.28084 feet. */
export function feet(metres: number): number {
  return Math.round(metres * 3.28084)
}

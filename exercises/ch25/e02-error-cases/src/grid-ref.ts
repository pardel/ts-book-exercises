// The code under test. It is correct: do not change it. The check breaks a
// copy of it in six ways, and your tests have to notice each one.

/** A point on the Guild grid, in kilometres east and north of the origin. */
export type GridPoint = { east: number; north: number }

/** The Guild grid runs from 0 to 200 km east and from 0 to 100 km north. */
export const GRID = { east: 200, north: 100 }

/**
 * Read a grid reference such as "86.2E 61.0N".
 *
 * Text that is not a grid reference is a SyntaxError. A reference that is
 * well formed and off the grid is a RangeError. The edge of the grid is on
 * the grid.
 */
export function parseGridRef(text: string): GridPoint {
  const match = /^(\d+(?:\.\d+)?)E (\d+(?:\.\d+)?)N$/.exec(text)
  if (match === null) throw new SyntaxError(`"${text}" is not a grid reference`)
  const east = Number(match[1])
  const north = Number(match[2])
  if (east > GRID.east || north > GRID.north) throw new RangeError(`${text} is off the Guild grid`)
  return { east, north }
}

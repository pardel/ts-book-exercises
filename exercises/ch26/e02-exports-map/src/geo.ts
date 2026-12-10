import { roundTo } from './internal/round.ts'

/** A position on the Guild grid, in kilometres from the grid's origin. */
export interface GridPoint {
  east: number
  north: number
}

/** The straight-line distance between two points, in kilometres, to the nearest 100 m. */
export function distance(a: GridPoint, b: GridPoint): number {
  return roundTo(Math.hypot(b.east - a.east, b.north - a.north), 1)
}

/** A grid reference such as "86.2E 61.0N". */
export function gridRef(point: GridPoint): string {
  return `${point.east.toFixed(1)}E ${point.north.toFixed(1)}N`
}

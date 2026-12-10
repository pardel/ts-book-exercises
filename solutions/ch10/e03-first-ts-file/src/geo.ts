// 10.3 The first TypeScript file: a reference solution.

/** A point on the Guild grid, in kilometres east and north of the origin. */
export type GridPoint = { east: number; north: number }

export function distance(a: GridPoint, b: GridPoint): number {
  return Math.hypot(b.east - a.east, b.north - a.north)
}

export function feet(metres: number): number {
  return Math.round(metres * 3.28084)
}

export function gridRef(point: GridPoint): string {
  return `${point.east.toFixed(1)}E ${point.north.toFixed(1)}N`
}

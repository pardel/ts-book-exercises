// 11.1 Grid positions: a reference solution.

/** A position on the Guild grid: kilometres east and north of the origin. */
export type GridPosition = readonly [east: number, north: number]

/** A position as written down in the field, with its elevation in metres if it was measured. */
export type Fix = readonly [east: number, north: number, elevation?: number]

export function distance(a: GridPosition, b: GridPosition): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1])
}

export function midpoint(a: GridPosition, b: GridPosition): GridPosition {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
}

export function gridRef(position: GridPosition): string {
  return `${position[0].toFixed(1)}E ${position[1].toFixed(1)}N`
}

// "86.2E 61.0N, 2914 m" when the elevation was measured, and
// "52.7E 44.9N, not measured" when it was not. Sea level, 0, is a measurement.
export function describeFix(fix: Fix): string {
  const [east, north, elevation] = fix
  // A Fix is not a GridPosition: it may have three elements. Build the pair.
  const where = gridRef([east, north])
  return elevation === undefined ? `${where}, not measured` : `${where}, ${elevation} m`
}

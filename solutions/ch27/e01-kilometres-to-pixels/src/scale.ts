// 27.1 Kilometres to pixels: a reference solution.

/** A position on the Guild grid, in kilometres. A Landmark is one of these. */
export interface GridPoint {
  east: number
  north: number
}

/** A rectangle on the Guild grid, in kilometres. */
export interface Bounds {
  west: number
  east: number
  south: number
  north: number
}

/** The size of a picture, in pixels. */
export interface Size {
  width: number
  height: number
}

/** A position in a picture, in pixels from its top left corner. */
export interface Pixel {
  x: number
  y: number
}

export function boundsOf(points: readonly GridPoint[], margin = 0): Bounds | undefined {
  if (points.length === 0) return undefined
  const easts = points.map((point) => point.east)
  const norths = points.map((point) => point.north)
  return {
    west: Math.min(...easts) - margin,
    east: Math.max(...easts) + margin,
    south: Math.min(...norths) - margin,
    north: Math.max(...norths) + margin,
  }
}

export function toPixels(point: GridPoint, bounds: Bounds, size: Size): Pixel {
  const kmWide = bounds.east - bounds.west
  const kmTall = bounds.north - bounds.south
  // Pixels per kilometre: the same in both directions, and small enough for both to fit.
  const scale = Math.min(size.width / kmWide, size.height / kmTall)
  // Whatever room is left over is shared between the two sides.
  const left = (size.width - kmWide * scale) / 2
  const top = (size.height - kmTall * scale) / 2
  return {
    x: left + (point.east - bounds.west) * scale,
    // North is up, and pixel y grows downwards: measure from the northern edge.
    y: top + (bounds.north - point.north) * scale,
  }
}

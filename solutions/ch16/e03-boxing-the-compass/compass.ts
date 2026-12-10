// 16.3 Boxing the compass: a reference solution.

// A list, not an enum. `as const` makes it readonly and keeps each name's
// literal type, and once the types are erased it is an ordinary array.
export const points = [
  'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
] as const

// The type of any element of the list: 'N' | 'NNE' | … | 'NNW'.
export type CompassPoint = (typeof points)[number]

/** The compass point nearest to a bearing, in degrees clockwise from north. */
export function pointFor(bearing: number): CompassPoint {
  // 348.75 degrees and above round up to 16, which is north again.
  return points[Math.round(bearing / 22.5) % 16]
}

/** The bearing of a compass point, in degrees clockwise from north. */
export function bearingOf(point: CompassPoint): number {
  return points.indexOf(point) * 22.5
}

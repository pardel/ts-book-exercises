// 7.1 Split the field notes: a reference solution.
// The measurements. This module imports nothing.

export const FEET_PER_METRE = 3.28084

export function toFeet(metres) {
  return Math.round(metres * FEET_PER_METRE)
}

// The straight-line distance between two points on the Guild grid, in kilometres.
export function distance(a, b) {
  return Math.hypot(b.east - a.east, b.north - a.north)
}

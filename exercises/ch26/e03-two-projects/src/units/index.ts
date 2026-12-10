// The Instrument room's project: unit conversions, with no dependencies.

/** Feet in one metre. */
export const FEET_PER_METRE = 3.28084

/** Metres to whole feet. */
export function feet(metres: number): number {
  return Math.round(metres * FEET_PER_METRE)
}

/** One measurement of depth in a fjord, in metres below the surface. */
export interface Sounding {
  place: string
  depth: number
}

/** Metres in one fathom, the unit on the old charts. */
export const METRES_PER_FATHOM = 1.8288

/** Metres to fathoms, to one decimal place. */
export function fathoms(metres: number): number {
  return Math.round((metres / METRES_PER_FATHOM) * 10) / 10
}

/** The deepest of a list of soundings, or undefined if the list is empty. */
export function deepest(soundings: readonly Sounding[]): Sounding | undefined {
  let found: Sounding | undefined
  for (const sounding of soundings) {
    if (!found || sounding.depth > found.depth) found = sounding
  }
  return found
}

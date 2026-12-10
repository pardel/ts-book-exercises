// 11.3 Leave the legs alone: a reference solution.

/** The kilometres walked on each stage of a route. Read it; do not change it. */
export type Legs = readonly number[]

/** The longest single stage, in kilometres. */
export function longest(legs: Legs): number {
  return legs.toSorted((a, b) => b - a)[0]
}

/** The stages of the journey out, followed by the same stages in reverse. */
export function thereAndBack(legs: Legs): number[] {
  return [...legs, ...legs.toReversed()]
}

/** The length of the whole route, in kilometres. */
export function total(legs: Legs): number {
  return legs.reduce((sum, leg) => sum + leg, 0)
}

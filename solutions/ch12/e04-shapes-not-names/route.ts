// 12.4 Shapes, not names: a reference solution.

/** What the route tools need. Anything with these properties is a Route. */
export interface Route {
  from: string
  to: string
  /** Kilometres walked on each stage. */
  legs: readonly number[]
  note?: string
}

export function length(route: Route): number {
  return route.legs.reduce((sum, leg) => sum + leg, 0)
}

export function summary(route: Route): string {
  const note = route.note === undefined ? '' : ` (${route.note})`
  return `${route.from} to ${route.to}: ${route.legs.length} legs, ${length(route).toFixed(1)} km${note}`
}

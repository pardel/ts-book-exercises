// 13.4 Located and named: a reference solution.

/** Anything with a position on the Guild grid. */
export interface Located {
  east: number
  north: number
}

/** Anything with a name. */
export interface Named {
  name: string
}

/** Both at once: every property of Located and every property of Named. */
export type Labelled = Located & Named

export function caption(feature: Labelled): string {
  return `${feature.name} @ ${feature.east.toFixed(1)}E ${feature.north.toFixed(1)}N`
}

export function label(position: Located, name: string): Labelled {
  // A new object: tsc would not let `position.name = name` through anyway,
  // because a Located has no name.
  return { ...position, name }
}

export function westernmost(features: readonly Labelled[]): Labelled | undefined {
  let best: Labelled | undefined
  for (const feature of features) {
    if (best === undefined || feature.east < best.east) best = feature
  }
  return best
}

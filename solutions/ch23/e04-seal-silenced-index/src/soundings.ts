// 23.4 Seal: the silenced index: a reference solution.

export type Sounding = { station: string; depth: number }

/** The soundings taken at one station, deepest first. */
export function soundingsAt(all: Sounding[], station: string): Sounding[] {
  return all
    .filter((sounding) => sounding.station === station)
    .toSorted((a, b) => b.depth - a.depth)
}

/** One line of the report: "Skerry Deep: 214 m (deepest of 3)". */
export function reportLine(all: Sounding[], station: string): string {
  const here = soundingsAt(all, station)
  const deepest = here[0]
  // The flag's question, answered: there may be nothing at index 0.
  if (deepest === undefined) return `${station}: no soundings`
  return `${station}: ${deepest.depth} m (deepest of ${here.length})`
}

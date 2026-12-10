// The contract every entry in the gazetteer keeps.
// You do not need to change this file.

export type GridPoint = { east: number; north: number }

export interface Surveyable {
  readonly id: string
  /** A line for the gazetteer, such as "Mount Corrin (2914 m)". */
  readonly label: string
  /** Where it is on the Guild grid. */
  position(): GridPoint
}

/** One line for each entry: its label, and its grid reference. */
export function gazetteer(entries: Surveyable[]): string[] {
  return entries.map((entry) => {
    const { east, north } = entry.position()
    return `${entry.label} [${east.toFixed(1)}E ${north.toFixed(1)}N]`
  })
}

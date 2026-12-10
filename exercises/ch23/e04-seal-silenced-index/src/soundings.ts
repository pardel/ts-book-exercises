// 23.4 Seal: the silenced index
//
// The Northern Sounds party switched on noUncheckedIndexedAccess and made
// its errors go away. tsc passes this file. The report still stops with a
// TypeError at the first station where the boat took no soundings.
//
// Fix reportLine so that a station with no soundings gets the line
//
//   Greywater Mouth: no soundings
//
// and every other station's line stays as it is. Leave the flag on, and
// answer its question in a way tsc can follow: no `!` and no `as` cast.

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
  const deepest = here[0]!.depth
  return `${station}: ${deepest} m (deepest of ${here.length})`
}

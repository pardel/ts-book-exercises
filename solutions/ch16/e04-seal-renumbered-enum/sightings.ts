// 16.4 Seal: the renumbered enum, fixed.

// The direction of one landmark from another, as the archive stores it.
//
// These numbers are in every sighting stored since 1998, so they are
// written out, and a new member gets a new number: it never takes an old
// one. With explicit values, the order of the lines no longer matters.
export enum Heading {
  North = 0,
  East = 1,
  South = 2,
  West = 3,
  Unknown = 4, // for sightings taken in fog
}

export type Sighting = { from: string; to: string; heading: Heading }

/** Reads sightings as the archive has stored them since 1998, such as
 *  [{"from":"Wenlow Pass","to":"Mount Corrin","heading":1}] */
export function readSightings(json: string): Sighting[] {
  return JSON.parse(json)
}

export function describe(sighting: Sighting): string {
  if (sighting.heading === Heading.Unknown) return `${sighting.to} was sighted from ${sighting.from}`
  return `${sighting.to} is ${Heading[sighting.heading]} of ${sighting.from}`
}

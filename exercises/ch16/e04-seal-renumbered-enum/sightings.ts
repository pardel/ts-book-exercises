// 16.4 Seal: the renumbered enum
//
// The Archive office added a member to the Heading enum, for sightings
// taken in fog. Since then every sighting already in the archive reads a
// quarter-turn out: Mount Corrin, which was East of Wenlow Pass last week,
// is North of it today.
//
// Fix the enum so that the sightings already stored read as they did:
// 0 is North, 1 is East, 2 is South and 3 is West. Keep Heading.Unknown, for
// the fog. The archive's stored numbers cannot be changed.
//
// (This project is compiled by tsc, so Node cannot run this file as it is.
// The check can: npm run check 16.4)

// The direction of one landmark from another, as the archive stores it.
export enum Heading {
  Unknown, // new: for sightings taken in fog
  North,
  East,
  South,
  West,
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

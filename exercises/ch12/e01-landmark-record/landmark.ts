// 12.1 The landmark record
//
// Every record in the Guild's survey is a landmark. Declare and export an
// interface Landmark:
//
//   - id        text, and readonly: a record's id never changes
//   - name      text
//   - kind      one of the Guild's kinds (the Kind type below)
//   - position  an object with `east` and `north`, both numbers
//   - elevation a number of metres, and optional: some landmarks have not
//               been levelled yet
//
// Then give the two functions their types, and mend `label`:
//
//   - label(landmark) is "Mount Corrin (peak, 2914 m)", and
//     "Tamsin Forest (forest)" for a landmark with no elevation. Greywater
//     Mouth is at sea level, and 0 m is an elevation.
//   - distance(a, b) is the distance between two landmarks in kilometres.
//
//   npx tsc -p exercises/ch12/e01-landmark-record
//   npm run field 12.1

export type Kind = 'peak' | 'pass' | 'lake' | 'river' | 'settlement' | 'coast' | 'forest'

export function label(landmark) {
  return `${landmark.name} (${landmark.kind}, ${landmark.elevation} m)`
}

export function distance(a, b) {
  return Math.hypot(b.position.east - a.position.east, b.position.north - a.position.north)
}

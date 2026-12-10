// 7.1 Split the field notes: a reference solution.
// The text. It imports the measurements it needs, by name, from the file
// that defines them.
import { distance, toFeet } from './geo.js'

export function describe(landmark) {
  return `${landmark.name} (${landmark.kind}, ${landmark.elevation} m, ${toFeet(landmark.elevation)} ft)`
}

export function leg(from, to) {
  return `${from.name} to ${to.name}: ${distance(from, to).toFixed(1)} km`
}

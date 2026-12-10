// The Northern Sounds party's pilot notes, built on the Coastal party's
// landmarks. With the index signature gone, tsc found both slips.
import { coast, type Landmark } from './landmarks.ts'

export function pilotNote(landmark: Landmark): string {
  const tide = landmark.tidalRange === undefined ? 'no tide recorded' : `tidal range ${landmark.tidalRange} m`
  return `${landmark.name}: ${landmark.elevation} m above the sea, ${tide}`
}

for (const landmark of coast) console.log(pilotNote(landmark))

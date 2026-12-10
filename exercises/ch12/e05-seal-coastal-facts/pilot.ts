// The Northern Sounds party's pilot notes, built on the Coastal party's
// landmarks. tsc finds nothing wrong here until landmarks.ts is mended.
import { coast, type Landmark } from './landmarks.ts'

export function pilotNote(landmark: Landmark): string {
  const tide = landmark.tidalRnage === undefined ? 'no tide recorded' : `tidal range ${landmark.tidalRnage} m`
  return `${landmark.name}: ${landmark.elevaton} m above the sea, ${tide}`
}

for (const landmark of coast) console.log(pilotNote(landmark))

// Summarises what the party sent on Tuesday. You do not need to change
// this file.
import { importLandmarks, meanElevation } from './landmarks.ts'

const tuesday = `[
  { "name": "Cape Varran", "kind": "coast", "elevation": 212 },
  { "name": "Holm Fell", "kind": "peak", "elevation": 1340 },
  { "name": "Skerry Light", "kind": "settlement", "elevation": "18" }
]`

const landmarks = importLandmarks(tuesday)
console.log(`${landmarks.length} landmarks, mean elevation ${meanElevation(landmarks).toFixed(1)} m`)

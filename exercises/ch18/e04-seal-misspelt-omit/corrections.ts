// 18.4 Seal: the misspelt Omit
//
// The public may send corrections to a landmark: a better name, the right
// kind. They may not change its id, and they may not change its elevation,
// which only a survey can. The Coastal party's Correction type was meant to
// say so. Last month a correction of { elevation: 9560 } was accepted, and
// atlas published Mount Corrin at 9560 metres.
//
//   1. Write and export StrictOmit<T, K>: the same as Omit<T, K>, except
//      that K must be keys of T, so that a key T does not have is an error.
//   2. Use it for Correction, and fix what tsc then points out.
//
// `correct` itself is right. Leave it as it is.
//
//   npx tsc -p exercises/ch18/e04-seal-misspelt-omit
import type { Landmark } from './landmark.ts'

/** What a correction from the public may change: not the id, and not the elevation. */
export type Correction = Partial<Omit<Landmark, 'id' | 'elevaton'>>

export function correct(landmark: Landmark, correction: Correction): Landmark {
  return { ...landmark, ...correction }
}

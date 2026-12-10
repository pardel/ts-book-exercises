// 18.4 Seal: the misspelt Omit, a reference solution.
import type { Landmark } from './landmark.ts'

/** Omit, but the keys to leave out must be keys the type has. */
export type StrictOmit<T, K extends keyof T> = Omit<T, K>

/** What a correction from the public may change: not the id, and not the elevation. */
export type Correction = Partial<StrictOmit<Landmark, 'id' | 'elevation'>>

export function correct(landmark: Landmark, correction: Correction): Landmark {
  return { ...landmark, ...correction }
}

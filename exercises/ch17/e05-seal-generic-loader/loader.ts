// 17.5 Seal: the generic loader
//
// The Archive office's loader lets every caller choose the type of what it
// returns, and checks nothing. Last week's export had its elevations in
// quotes, and totalElevation reported 029142451 metres for two peaks.
// Try it: npm run field 17.5
//
// Change `load` so that nobody can get a typed value out of it without a
// check. Give it a second parameter: a function that takes the parsed value
// as `unknown` and returns it as a T, or throws. `load` returns whatever
// that function returns, so T comes from the check and never from the
// caller's say-so. There should be no `as` left in this file.
//
// Then make totalElevation use it with toLandmarks from inspect.ts, so that
// a bad file is stopped at the door with an error instead of being added up.
//
//   npx tsc -p exercises/ch17/e05-seal-generic-loader
import type { Landmark } from './landmark.ts'

/** Reads any of the archive's JSON files, typed as the caller asks. */
export function load<T>(json: string): T {
  return JSON.parse(json) as T
}

export function totalElevation(json: string): number {
  const landmarks = load<Landmark[]>(json)
  return landmarks.reduce((sum, landmark) => sum + landmark.elevation, 0)
}

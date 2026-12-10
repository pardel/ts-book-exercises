// 17.5 Seal: the generic loader, a reference solution.
import { toLandmarks } from './inspect.ts'

/**
 * Reads one of the archive's JSON files. The caller supplies the check, and
 * `T` is whatever the check returns: there is no way to name a type here
 * without also supplying the code that proves it.
 */
export function load<T>(json: string, check: (value: unknown) => T): T {
  return check(JSON.parse(json))
}

export function totalElevation(json: string): number {
  const landmarks = load(json, toLandmarks)
  return landmarks.reduce((sum, landmark) => sum + landmark.elevation, 0)
}

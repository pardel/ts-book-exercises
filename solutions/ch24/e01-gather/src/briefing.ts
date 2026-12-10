// 24.1 Gather: a reference solution.
import { findLandmark, legsTo, weatherAt, type Landmark, type Weather } from './scouts.ts'

/**
 * A landmark's record, the weather there and the legs of the route to it,
 * gathered at the same time.
 */
export async function gather(id: string): Promise<[Landmark, Weather, number[]]> {
  // An array literal passed straight to Promise.all is read as a tuple, so
  // the result is a tuple too. All three scouts have set off before the
  // first await.
  return await Promise.all([findLandmark(id), weatherAt(id), legsTo(id)])
}

/** What gather resolves to: Awaited unwraps the promise that ReturnType finds. */
export type Briefing = Awaited<ReturnType<typeof gather>>

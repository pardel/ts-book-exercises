// 24.1 Gather
//
// Before a party sets out, the hall gathers three things about where it is
// going: the landmark's record, the weather there and the legs of the route.
// Each comes from a different scout (src/scouts.ts) with a different type.
//
// gather works, and it is wrong in two ways:
//
//   - It waits for each scout before sending the next. Send all three at
//     once, and wait for them together.
//   - Its result is an array of "a landmark, or some weather, or some legs",
//     so callers cannot tell which is which. It should be a tuple:
//     [Landmark, Weather, number[]], in that order. Write the return type
//     out, so that the promise to callers is in the code.
//
// Then export a type Briefing that is whatever gather resolves to, worked
// out from gather itself rather than written out a second time.
//
// Run it with: npm run field 24.1
import { findLandmark, legsTo, weatherAt } from './scouts.ts'

export async function gather(id: string) {
  const landmark = await findLandmark(id)
  const weather = await weatherAt(id)
  const legs = await legsTo(id)
  return [landmark, weather, legs]
}

// 10.2 Annotate in comments
//
// This module stays JavaScript: the Guild's older tools import it. Give it
// types anyway, with JSDoc comments, so that tsc can check every caller.
//
//   - A Route has `from` and `to` (both text) and `legs`, an array of the
//     metres climbed on each leg.
//   - ascent(legs) takes that array of numbers and returns a number.
//   - summary(route) takes a Route and returns text.
//
// Declare the Route type once, with @typedef, and use it in summary's
// @param. Right now tsc reports parameters that implicitly have an `any`
// type: npx tsc -p exercises/ch10/e02-annotate-in-comments

export function ascent(legs) {
  return legs.reduce((sum, leg) => sum + leg, 0)
}

export function summary(route) {
  return `${route.from} to ${route.to}: ${route.legs.length} legs, ${ascent(route.legs)} m of ascent`
}

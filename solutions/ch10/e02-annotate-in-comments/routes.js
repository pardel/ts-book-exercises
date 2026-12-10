// 10.2 Annotate in comments: a reference solution.

/**
 * @typedef {object} Route
 * @property {string} from
 * @property {string} to
 * @property {number[]} legs Metres climbed on each leg.
 */

/**
 * The total climbed on every leg.
 * @param {number[]} legs
 * @returns {number}
 */
export function ascent(legs) {
  return legs.reduce((sum, leg) => sum + leg, 0)
}

/**
 * One line about a route.
 * @param {Route} route
 * @returns {string}
 */
export function summary(route) {
  return `${route.from} to ${route.to}: ${route.legs.length} legs, ${ascent(route.legs)} m of ascent`
}

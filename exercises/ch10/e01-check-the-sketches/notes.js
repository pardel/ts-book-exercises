// The Guild's field notes for three landmarks, as plain JavaScript.
// The JSDoc comments describe the types the code expects.

/**
 * @typedef {object} Landmark
 * @property {string} id
 * @property {string} name
 * @property {number} elevation Metres above sea level.
 */

/** @type {Landmark[]} */
export const landmarks = [
  { id: 'corrin', name: 'Mount Corrin', elevation: 2914 },
  { id: 'harrow', name: 'Harrow Pike', elevation: '2451' },
  { id: 'sedge', name: 'Lake Sedge', elevation: 312 },
]

/**
 * One line about a landmark, such as "Mount Corrin, 2914 m".
 * @param {Landmark} landmark
 * @returns {string}
 */
export function describe(landmark) {
  return `${landmark.name}, ${landmark.elevaton} m`
}

/**
 * The heights of all the landmarks, added up.
 * @param {Landmark[]} list
 * @returns {number}
 */
export function totalHeight(list) {
  return list.reduce((sum, landmark) => sum + landmark.elevation, 0)
}

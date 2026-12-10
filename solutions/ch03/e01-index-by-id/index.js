// 3.1 An index of the archive: a reference solution.

const FEET_PER_METRE = 3.28084

export function indexById(landmarks) {
  // One [key, value] pair for each landmark, then an object from the pairs.
  return Object.fromEntries(landmarks.map((landmark) => [landmark.id, landmark]))
}

export function inFeet(heights) {
  // Object to pairs, change each pair, pairs back to an object.
  const pairs = Object.entries(heights).map(([id, metres]) => [id, Math.round(metres * FEET_PER_METRE)])
  return Object.fromEntries(pairs)
}

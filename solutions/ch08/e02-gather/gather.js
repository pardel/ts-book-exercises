// 8.2 Gather in parallel: a reference solution.

export function gather(ids, scout) {
  // map calls scout for every id straight away, so every scout is on the
  // way before anything is awaited. Promise.all keeps the order of the array
  // it was given, not the order in which the promises settle.
  return Promise.all(ids.map((id) => scout(id)))
}

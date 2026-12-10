// 4.4 The gazetteer: a reference solution.

export function namesByKind(landmarks) {
  // { peak: [landmark, landmark], lake: [landmark], ... }
  const groups = Object.groupBy(landmarks, (landmark) => landmark.kind)

  // The same shape, with each array of landmarks replaced by their names:
  // entries, map, fromEntries, as in Chapter 3.
  const pairs = Object.entries(groups).map(([kind, group]) => [kind, group.map((landmark) => landmark.name)])
  return Object.fromEntries(pairs)
}

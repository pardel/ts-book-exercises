// 17.1 Index by id: a reference solution.

/**
 * A lookup table from id to item. `T` is whatever the caller's array holds,
 * as long as it has an id, and the Map that comes back holds the same `T`.
 */
export function indexById<T extends { id: string }>(items: T[]): Map<string, T> {
  const index = new Map<string, T>()
  for (const item of items) index.set(item.id, item)
  return index
}

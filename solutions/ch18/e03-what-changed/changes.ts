// 18.3 What changed: a reference solution.

/** For each property of T that changed: what it was, and what it is now. */
export type Changes<T> = { [K in keyof T]?: { before: T[K]; after: T[K] } }

export function keysOf<T extends object>(value: T): (keyof T)[] {
  return Object.keys(value) as (keyof T)[]
}

export function diff<T extends object>(before: T, after: T): Changes<T> {
  const changes: Changes<T> = {}
  for (const key of keysOf(before)) {
    if (before[key] !== after[key]) changes[key] = { before: before[key], after: after[key] }
  }
  return changes
}

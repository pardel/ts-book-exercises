// 19.4 Uncharted: paths, a reference solution.

/**
 * A mapped type makes, for each key, the union of paths that start with
 * that key. Indexing the result with all the keys joins those unions into
 * one. The recursion is in the middle branch: an object's key, and its key
 * joined to every path into the object.
 */
export type Paths<T> = {
  [K in keyof T & string]: T[K] extends readonly unknown[]
    ? K
    : T[K] extends object
      ? K | `${K}.${Paths<T[K]>}`
      : K
}[keyof T & string]

/** Follows a dotted path into a value. */
export function read<T extends object>(value: T, path: Paths<T>): unknown {
  let current: unknown = value
  // String(): however your Paths is built, a path is text at run time.
  for (const key of String(path).split('.')) {
    if (typeof current !== 'object' || current === null) return undefined
    current = (current as Record<string, unknown>)[key]
  }
  return current
}

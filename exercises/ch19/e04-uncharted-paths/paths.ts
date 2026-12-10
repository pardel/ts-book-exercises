// 19.4 Uncharted: paths
//
// Optional, and harder than the rest of the chapter. Nothing later depends
// on it, and the seal exercise does not wait for it: npm run check 19.5
//
// The report writers name a value inside a landmark with a dotted path, such
// as 'position.east' or 'survey.instrument.error', and a misspelt path prints
// `undefined` on a published map.
//
// Write Paths<T>: the union of every path into T, as text.
//
//   Paths<{ id: string; position: { east: number; north: number } }>
//     is 'id' | 'position' | 'position.east' | 'position.north'
//
//   - A property that holds an object contributes its own key, and its key
//     joined by a dot to each path into that object, to any depth.
//   - A property that holds an array is a leaf: 'names' is a path, and
//     'names.length' and 'names.0' are not.
//   - Every other property is a leaf.
//
// You need one piece of syntax from Chapter 20. In a type, a template
// literal joins string literal types: if A is 'position' and B is
// 'east' | 'north', then `${A}.${B}` is 'position.east' | 'position.north'.
// A key can also be a symbol, which a template will not take:
// `keyof T & string` is the keys that are text. Everything else is in
// Chapters 18 and 19: mapped types, T[keyof T], conditional types, recursion.
//
// read() is written already, and its `path` parameter is what your type
// protects. Its result is `unknown`: giving each path its own result type
// takes more of Chapter 20.
//
//   npx tsc -p exercises/ch19/e04-uncharted-paths
//   npm run field 19.4

export type Paths<T> = string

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

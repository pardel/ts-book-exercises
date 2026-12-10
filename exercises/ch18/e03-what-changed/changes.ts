// 18.3 What changed
//
// When a landmark is surveyed again, the archive wants to know what changed:
// for each property that differs, its value before and its value after.
//
//   - Changes<T> has every key of T, each of them optional, and each one a
//     { before, after } pair with the type of that property. In a
//     Changes<Landmark>, `elevation` is a { before: number; after: number }
//     or absent, and `elevaton` is an error.
//   - diff(before, after) takes two records of the same type, whatever that
//     type is, and returns its Changes. It compares property by property
//     with !==, and leaves out the properties that are the same.
//
// Changes is a placeholder that knows nothing, which is why tsc reports two
// `unknown` values in main.ts. diff only takes landmarks, and has not been
// written. keysOf is a helper for it: Object.keys returns string[], and
// keysOf returns the keys as keyof T (the chapter says why Object.keys will
// not).
//
//   npx tsc -p exercises/ch18/e03-what-changed
//   npm run field 18.3
import type { Landmark } from './landmark.ts'

export type Changes<T> = Record<string, { before: unknown; after: unknown }>

export function keysOf<T extends object>(value: T): (keyof T)[] {
  return Object.keys(value) as (keyof T)[]
}

export function diff(before: Landmark, after: Landmark): Changes<Landmark> {
  // Not surveyed yet.
  return {}
}

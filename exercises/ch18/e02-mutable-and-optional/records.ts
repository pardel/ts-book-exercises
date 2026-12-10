// 18.2 Mutable and Optional
//
// Two mapped types that the built-in set does not have, and a use for each.
//
//   - Mutable<T> is T with `readonly` removed from every property. Nothing
//     else changes: an optional property stays optional.
//   - Optional<T, K> is T with the properties named by K made optional, and
//     the others left as they were. K must be keys of T, so that
//     Optional<Landmark, 'elevaton'> is an error.
//
// Both are placeholders at the moment. Write them, and then finish the two
// functions that use them:
//
//   - thaw returns a copy of a record that can be edited. Today it returns
//     the record itself, so editing the "copy" of a published (frozen)
//     landmark throws a TypeError.
//   - register completes a new landmark. A field party may leave out the
//     id, and register then makes one from the name with slug(). An id that
//     was given is kept. It returns a new object, and leaves the entry it
//     was given alone. Today it returns the entry as it came.
//
//   npx tsc -p exercises/ch18/e02-mutable-and-optional
import type { Landmark } from './landmark.ts'

export type Mutable<T> = T

export type Optional<T, K> = T

export function thaw<T>(record: T): Mutable<T> {
  return record
}

/** 'Mount Corrin' becomes 'mount-corrin'. */
export function slug(name: string): string {
  return name.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')
}

export function register(entry: Optional<Landmark, 'id'>): Landmark {
  return entry
}

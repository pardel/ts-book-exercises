// 19.1 What is inside: a reference solution.
import type { FJORDS, fetchSoundings } from './soundings.ts'

/** Is T a list? Then call its element type E, and give me E. */
export type ElementOf<T> = T extends readonly (infer E)[] ? E : never

/** Is T a promise? Then call what it resolves to V, and give me V. Otherwise T. */
export type Resolved<T> = T extends Promise<infer V> ? V : T

/** From the function, to the promise it returns, to the list inside, to one record. */
export type Sounding = ElementOf<Resolved<ReturnType<typeof fetchSoundings>>>

export type Fjord = ElementOf<typeof FJORDS>

export function deepest(soundings: Sounding[]): Sounding | undefined {
  let found: Sounding | undefined
  for (const sounding of soundings) {
    if (!found || sounding.depth > found.depth) found = sounding
  }
  return found
}

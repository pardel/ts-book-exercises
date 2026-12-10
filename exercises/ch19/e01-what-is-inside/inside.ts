// 19.1 What is inside
//
// atlas needs a name for one of the Northern Sounds party's soundings, and
// their module exports none. Typing the shape out again would be a copy
// (Chapter 18). Take it out of what the module does export instead.
//
// Write two conditional types, each with an `infer` in it:
//
//   - ElementOf<T> is the element type of an array, a readonly array or a
//     tuple, and never for anything else. ElementOf<string[]> is string.
//   - Resolved<T> is what a Promise resolves to, and T itself when T is not
//     a promise. Resolved<Promise<number>> is number, and so is
//     Resolved<number>.
//
// Then use them, with ReturnType and typeof, to define:
//
//   - Sounding: one of the records that fetchSoundings resolves to;
//   - Fjord: one of the names in FJORDS.
//
// Last, write deepest: the sounding with the greatest depth, or undefined
// for an empty list. All four types are placeholders at the moment, which
// is why tsc objects to main.ts.
//
//   npx tsc -p exercises/ch19/e01-what-is-inside
//   npm run field 19.1

export type ElementOf<T> = unknown

export type Resolved<T> = unknown

export type Sounding = unknown

export type Fjord = unknown

export function deepest(soundings: Sounding[]): Sounding | undefined {
  // Not surveyed yet.
  return undefined
}

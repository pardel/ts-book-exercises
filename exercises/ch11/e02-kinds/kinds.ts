// 11.2 The kinds of landmark
//
// The Guild recognises seven kinds of landmark, and `kinds` lists them. But
// Kind is only another name for string, so tsc accepts a 'volcano', and a
// 'Peak' with a capital letter, wherever a kind is expected.
//
//   1. Make `kinds` a readonly tuple of the seven literal types, with
//      `as const`.
//   2. Derive Kind from it with (typeof kinds)[number], so that the seven
//      names are still written only once.
//   3. tsc now rejects the last line of this file: corrin.kind has widened
//      to string. Mount Corrin's record is not going to change, so make the
//      whole object `as const` too.
//
//   npx tsc -p exercises/ch11/e02-kinds

export const kinds = ['peak', 'pass', 'lake', 'river', 'settlement', 'coast', 'forest']

export type Kind = string

/** Is this a kind of landmark that the Ironfell party surveys? */
export function isHighGround(kind: Kind): boolean {
  return kind === 'peak' || kind === 'pass'
}

/** The legend in the corner of every sheet. */
export function legend(): string {
  return kinds.join(', ')
}

export const corrin = { name: 'Mount Corrin', kind: 'peak', elevation: 2914 }

export const corrinIsHighGround = isHighGround(corrin.kind)

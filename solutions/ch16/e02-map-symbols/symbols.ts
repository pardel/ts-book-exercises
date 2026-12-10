// 16.2 Map symbols: a reference solution.

import type { Kind } from './kinds.ts'

// `satisfies` checks the table against Record<Kind, string>: every kind must
// be there, and nothing else may be. It does not change the table's type,
// so with `as const` each symbol keeps its literal type.
export const symbols = {
  peak: '▲',
  pass: ')(',
  lake: '◯',
  river: '≈',
  settlement: '■',
  coast: '~',
  forest: '♣',
} as const satisfies Record<Kind, string>

/** '▲' | ')(' | '◯' | '≈' | '■' | '~' | '♣', read off the table. */
export type MapSymbol = (typeof symbols)[Kind]

export function symbolFor(kind: Kind): MapSymbol {
  return symbols[kind]
}

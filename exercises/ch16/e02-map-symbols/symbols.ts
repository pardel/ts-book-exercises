// 16.2 Map symbols
//
// Every kind of landmark is drawn with a symbol. The table below is typed
// as "any text to any text", which is true and useless: tsc cannot tell that
// one kind is misspelt and another is missing, and symbolFor returns
// undefined for both while claiming to return text (npm run field 16.2).
//
//   1. Take the annotation off the table, and check the table against
//      Record<Kind, string> with `satisfies` instead. tsc will then report
//      what is wrong with it. Fix the table: a river is drawn as '≈'.
//
//   2. Keep each symbol's literal type, so that symbols.peak is the type
//      '▲' and not string.
//
//   3. Export a type MapSymbol: the union of the seven symbols, derived from
//      the table and not written out again. symbolFor should return it.
//
// The check adds a kind to kinds.ts, in a copy, and expects tsc to report
// the table until it has a symbol for it. It also changes one symbol in a
// copy of this file, and expects MapSymbol to follow.

import type { Kind } from './kinds.ts'

export const symbols: Record<string, string> = {
  peak: '▲',
  pass: ')(',
  lake: '◯',
  settlement: '■',
  coast: '~',
  forrest: '♣',
}

export function symbolFor(kind: Kind): string {
  return symbols[kind]
}

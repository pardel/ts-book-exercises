// 21.3 The symbols plugin
//
// The Instrument room's plugin gives every landmark a map symbol. It works
// when it runs (npm run field 21.3), but tsc rejects it, here and in
// main.ts: Property 'symbol' does not exist on type 'Landmark'.
//
// Landmark is declared in atlas.ts, which is not yours to edit. Add the
// property from this file instead, by augmenting the module:
//
//   declare module './atlas.ts' { … }
//
// Inside the braces, an interface with the same name as the module's is
// merged with it. A landmark only has a symbol after the plugin has run,
// so the property is optional, and it is text.
import type { Landmark } from './atlas.ts'

const symbols: Record<Landmark['kind'], string> = {
  peak: '▲',
  lake: '≈',
  settlement: '●',
}

/** Gives every landmark the symbol for its kind. */
export function addSymbols(landmarks: Landmark[]): void {
  for (const landmark of landmarks) landmark.symbol = symbols[landmark.kind]
}

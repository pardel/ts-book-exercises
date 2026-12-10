// 21.3 The symbols plugin
import type { Landmark } from './atlas.ts'

// This is not a new module. Because the file has an import, and the name
// is the path of a module that exists, it adds to that module's
// declarations: the interface below is merged with the Landmark in
// atlas.ts, for every file in the program.
declare module './atlas.ts' {
  interface Landmark {
    /** The map symbol, once the symbols plugin has run. */
    symbol?: string
  }
}

const symbols: Record<Landmark['kind'], string> = {
  peak: '▲',
  lake: '≈',
  settlement: '●',
}

/** Gives every landmark the symbol for its kind. */
export function addSymbols(landmarks: Landmark[]): void {
  for (const landmark of landmarks) landmark.symbol = symbols[landmark.kind]
}

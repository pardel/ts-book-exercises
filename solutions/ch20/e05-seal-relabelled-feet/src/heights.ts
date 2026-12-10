// 20.5 Seal: the relabelled feet
import { feet, metres, type Feet, type Metres } from './units.ts'

// Heights in the Ironfell, from the 1887 survey's ledger.
export const ledger1887 = {
  corrin: feet(9560),
  harrow: feet(8041),
  wenlow: feet(6145),
}

/** A height from the 1887 survey, converted for the atlas. */
export function toMetres(height: Feet): Metres {
  // The arithmetic is the conversion. metres() only labels the result.
  return metres(height * 0.3048)
}

export function atlasHeight(id: keyof typeof ledger1887): Metres {
  return toMetres(ledger1887[id])
}

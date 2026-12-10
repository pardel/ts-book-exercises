// 20.5 Seal: the relabelled feet
//
// The Archive office's module for the 1887 heights, as submitted for the
// Guild's seal. It compiles, it has no casts, and the atlas's proof sheets
// show Mount Corrin at 9560 m. Fix the line that is wrong, so that
// toMetres(feet(9560)) is 2913.888: a foot is 0.3048 metres.
//
// Leave the signatures as they are. They are right.
import { feet, metres, type Feet, type Metres } from './units.ts'

// Heights in the Ironfell, from the 1887 survey's ledger.
export const ledger1887 = {
  corrin: feet(9560),
  harrow: feet(8041),
  wenlow: feet(6145),
}

/** A height from the 1887 survey, converted for the atlas. */
export function toMetres(height: Feet): Metres {
  return metres(height)
}

export function atlasHeight(id: keyof typeof ledger1887): Metres {
  return toMetres(ledger1887[id])
}

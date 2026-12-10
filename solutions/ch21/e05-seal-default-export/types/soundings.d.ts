// 21.5 Seal: the default export

// Types for the Pilots' Guild's `soundings` library, version 0.9.1, which
// is CommonJS and has no types of its own. Written from its README:
//
//   var soundings = require('soundings')
//   soundings.toMetres(22)    // 40.2336
//   soundings.toFathoms(100)  // 54.68066491688539

declare module '#soundings' {
  // The library sets two properties on `exports`. Neither is called
  // `default`, so neither is a default export.

  /** Converts a depth in fathoms to metres. */
  export function toMetres(fathoms: number): number

  /** Converts a depth in metres to fathoms. */
  export function toFathoms(metres: number): number
}

// 21.5 Seal: the default export
//
// The Northern Sounds party's types for the Pilots' Guild's `soundings`
// library, as submitted for the Guild's seal. tsc accepts the whole
// project, and src/chart.ts crashes when it runs:
//
//   npm run field 21.5
//
// One line of this declaration says something about the library that is
// not true. Read vendor/soundings/index.js, and fix the declaration. Then
// tsc will find the line in src/chart.ts that has to change with it.
//
// ('#soundings' is this exercise's name for the folder vendor/soundings,
// set in package.json. Treat it as an installed package.)

// Types for the Pilots' Guild's `soundings` library, version 0.9.1, which
// is CommonJS and has no types of its own. Written from its README:
//
//   var soundings = require('soundings')
//   soundings.toMetres(22)    // 40.2336
//   soundings.toFathoms(100)  // 54.68066491688539

declare module '#soundings' {
  /** Converts a depth in fathoms to metres. */
  export default function toMetres(fathoms: number): number

  /** Converts a depth in metres to fathoms. */
  export function toFathoms(metres: number): number
}

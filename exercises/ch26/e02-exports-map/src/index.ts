// 26.2 The exports map
//
// The build works: `npm run build` in this folder writes dist. What is
// missing is in package.json, which does not yet say what the package
// ships or what may be imported from it. Edit package.json (it is JSON, so
// the instructions are here) until a project that installs the package can
// do all of this:
//
//   import { distance, type GridPoint } from '@guild/atlas'
//   import { feet } from '@guild/atlas/units'
//
//   1. Both imports work in Node and have their types in tsc. Give each
//      entry a "types" condition and a "default" condition, in the order
//      that conditions are matched.
//   2. Nothing else can be imported. '@guild/atlas/dist/internal/round.js'
//      is the Guild's own business.
//   3. The package ships dist and nothing else of ours: no src, no
//      tsconfig files. ("files" decides; package.json always ships.)
//   4. An older CommonJS project can still require('@guild/atlas').
//
// See what would ship, from this folder:
//
//   npm run build && npm pack --dry-run
//
// npm run check 26.2 builds a copy, installs what npm would ship into a
// separate project, and type-checks and runs that project.
//
// You do not need to change this file.
export { distance, gridRef } from './geo.ts'
export type { GridPoint } from './geo.ts'

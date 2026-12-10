// 26.4 Seal: the package that worked at home
//
// The Northern Sounds party published @guild/soundings 1.2.0. In the
// party's own repository every project imports it without trouble. The
// Coastal party installed it from the registry and got
//
//   Error [ERR_MODULE_NOT_FOUND]: Cannot find module
//   '…/node_modules/@guild/soundings/src/index.ts'
//
// One line of package.json is wrong. Fix it, so that a project which
// installs the package can import '@guild/soundings' in Node and gets its
// types in tsc. The build already works (npm run build, in this folder),
// and the package should go on shipping dist and nothing else of ours.
//
// See what a consumer would receive:  npm run build && npm pack --dry-run
//
// You do not need to change this file.
export { deepest, fathoms, METRES_PER_FATHOM } from './soundings.ts'
export type { Sounding } from './soundings.ts'

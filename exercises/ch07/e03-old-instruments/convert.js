// 7.3 The old instruments
//
// The 1887 survey measured distances in chains, rods and links. The
// Instrument room's conversions are in instruments.cjs, a CommonJS module
// that its own scripts still require, so it stays as it is. This file is an
// ES module, and it needs those conversions.
//
// Run it (npm run field 7.3) and Node refuses the import below before
// anything runs. Read the error: it says what is wrong and suggests the way
// round it. Node can only offer a CommonJS module's exports as named imports
// when it can see their names without running the file, and these are made
// in a loop.
//
// 1. Fix the import, without changing instruments.cjs.
//
// 2. Write routeMetres, which takes the legs of a route as the 1887 books
//    give them, and returns the route's length in metres, rounded to one
//    decimal place:
//
//      routeMetres([{ chains: 10, links: 50 }, { chains: 3, rods: 2 }])
//        returns 281.6     (211.2264 m for the first leg, 70.4088 m for the second)
//
//    Any of chains, rods and links may be missing from a leg, and counts as 0.
//
// main.js prints the length of a route. report.cjs is one of the Instrument
// room's CommonJS scripts, and it gets routeMetres from this file with
// require: in Node 22 that works too. Try it when you have finished:
// node report.cjs

import { chainsToMetres, rodsToMetres, linksToMetres } from './instruments.cjs'

export function routeMetres(legs) {
  // Replace this line.
  return 0
}

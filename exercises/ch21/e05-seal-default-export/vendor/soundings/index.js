'use strict'
// soundings 0.9.1, the Pilots' Guild of Greywater, 2014.
//
//   var soundings = require('soundings')
//   soundings.toMetres(22)    // 40.2336
//   soundings.toFathoms(100)  // 54.68066491688539
//
// Somebody else's package: CommonJS, no types. Do not change it.

var FATHOM = 1.8288 // metres

exports.toMetres = function (fathoms) {
  return fathoms * FATHOM
}

exports.toFathoms = function (metres) {
  return metres / FATHOM
}

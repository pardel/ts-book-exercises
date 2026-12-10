'use strict'
// chainage 1.2.0
//
// Distances in chains and links, as surveyors wrote them until the 1960s.
// A chain is 100 links, or 20.1168 metres. This is somebody else's package:
// CommonJS, no types. Do not change it.

var CHAIN = 20.1168

/** The metres in a number of chains. */
exports.toMetres = function (chains) {
  return chains * CHAIN
}

/**
 * Reads a distance such as "12ch 40lk" or "7ch" from a field book.
 * Returns null when the text is not a distance.
 */
exports.parse = function (text) {
  var match = /^(\d+)ch(?: (\d+)lk)?$/.exec(text)
  if (!match) return null
  return { chains: Number(match[1]), links: Number(match[2] || 0) }
}

/** The length of a chain in metres. */
exports.CHAIN = CHAIN

// The Instrument room's unit conversions, written in 2014 and still in use.
// This is a CommonJS module: it gets `module` from Node, and whatever it
// leaves in module.exports is what other files receive.
// You do not need to change this file.

const CHAIN = 20.1168 // metres in one surveyor's chain

// How many metres there are in each of the 1887 survey's units.
const units = {
  chain: CHAIN,
  rod: CHAIN / 4,
  link: CHAIN / 100,
}

// One conversion for each unit: chainsToMetres, rodsToMetres, linksToMetres.
for (const [unit, metres] of Object.entries(units)) {
  module.exports[`${unit}sToMetres`] = (count) => count * metres
}

module.exports.CHAIN = CHAIN

// One of the Instrument room's own scripts: CommonJS, as its extension says.
// It gets routeMetres from convert.js, an ES module, with require.
// You do not need to change this file. Run it with: node report.cjs
const { routeMetres } = require('./convert.js')

console.log(`A cricket pitch is ${routeMetres([{ chains: 1 }])} m long`)
console.log(`Ten chains make a furlong: ${routeMetres([{ chains: 10 }])} m`)

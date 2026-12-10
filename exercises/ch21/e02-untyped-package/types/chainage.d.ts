// 21.2 An untyped package
//
// The 1887 field books give distances in chains and links, and the
// `chainage` package reads them. It publishes no types, and nobody has
// written any for DefinitelyTyped. To get the import past tsc, someone
// added the one line at the bottom of this file, which makes everything
// the package exports `any`: main.ts compiles, and so would
// toMetres('twelve').
//
// Replace that line with a real declaration of the module. The package is
// in vendor/chainage/index.js: read it, and describe what it exports.
//
//   - CHAIN, a number.
//   - toMetres, from a number of chains to a number of metres.
//   - parse, from text to a measurement, or to null when the text is not a
//     distance. Export an interface called Measurement for what it returns:
//     `chains` and `links`, both numbers.
//
// (The package is not installed. This exercise's package.json gives the
// folder vendor/chainage the name '#chainage', with Node's "imports"
// field, which Node and tsc both read. To a declaration, '#chainage' is a
// package name like any other.)
//
// Then run src/main.ts: npm run field 21.2

declare module '#chainage'

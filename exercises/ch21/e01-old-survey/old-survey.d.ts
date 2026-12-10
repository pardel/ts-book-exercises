// 21.1 A declaration for the old survey
//
// old-survey.js is JavaScript that the Guild will not rewrite this year.
// main.ts imports it, and tsc cannot see into it:
//
//   npx tsc -p exercises/ch21/e01-old-survey
//
// Describe the module in this file, so that the import is typed. Read
// old-survey.js first: this file is a claim about that one, and nothing
// checks the claim but you.
//
//   - `datum` is a string.
//   - `heightOf` takes an id. Look at what it returns for an id the archive
//     does not have, and say so in its return type.
//   - `describe` takes a landmark, which needs a `name` and an `elevation`
//     in metres, and optionally some options. The only option is `unit`,
//     which is 'm' or 'ft'. It returns text.
//
// A declaration file has types and no code: no function bodies and no
// values. Then run main.ts: npm run field 21.1

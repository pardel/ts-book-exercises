// 7.4 The party's package
//
// The Northern Sounds party's tide report is a package of its own: this
// folder has a package.json, and that file is what is wrong. JSON has no
// comments, so the instructions are here. This file and tides.js are
// correct, and you do not need to change them.
//
// From this exercise's folder, `npm start` should print the tide report:
//
//   cd exercises/ch07/e04-party-package
//   npm start
//   High water at Saltreach Head: 06:42
//
// and `npm start -- greymouth` should print it for Greywater Mouth. Today
// npm start fails, and when you have fixed the first reason it fails for a
// second. Read each error: both are in package.json.
//
// Then put the dependencies right. Nothing here installs them, so this part
// is about what the file promises to whoever does:
//
//   - vitest is used only to test the package. It belongs in
//     devDependencies, with the range it has now.
//   - "@guild/tide-tables": "*" accepts any version at all, including a
//     3.0.0 that changes everything. The party tested with 2.3.1. Write the
//     caret range that accepts 2.3.1 and every later version below 3.0.0.

import { highWater } from './tides.js'

const place = process.argv[2] ?? 'saltreach'
console.log(highWater(place))

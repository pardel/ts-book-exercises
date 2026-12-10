// 1.3 Ask the archive
//
// Make this script answer questions from the command line:
//
//   node main.js corrin     prints   Mount Corrin (peak, 2914 m)
//   node main.js sedge      prints   Lake Sedge (lake, 312 m)
//
// When something is wrong, print a message with console.error (so that it
// goes to stderr, not stdout) and set process.exitCode to 1:
//
//   node main.js            prints   Usage: node main.js <landmark id>
//   node main.js atlantis   prints   No landmark with the id atlantis. Try: corrin, harrow, wenlow, sedge, quay
//
// The list of ids comes from the archive, so that it stays right when the
// archive grows. Try it with: npm run field 1.3 corrin

import { landmarks } from './archive.js'

const id = undefined // The landmark id from the command line goes here.

console.log(landmarks[0].name)

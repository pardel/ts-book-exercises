// 8.1 Wrap the scout
//
// runner.js is from the Guild's older code. sendRunner(id, done) calls
// done(error, report) when the runner is back. Wrap it, so that the rest of
// the survey can use promises and await:
//
//   scout('corrin')     returns a promise that fulfils with
//                       { id: 'corrin', name: 'Mount Corrin', elevation: 2914 }
//   scout('atlantis')   returns a promise that rejects with the runner's error
//
// Create the promise with new Promise, and settle it from inside the
// callback. main.js awaits two scouts, so that you can see them:
// npm run field 8.1

import { sendRunner } from './runner.js'

export function scout(id) {
  // Replace this: it sends the runner and throws the report away.
  sendRunner(id, () => {})
}

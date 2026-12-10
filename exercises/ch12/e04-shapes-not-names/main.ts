import { highTraverse } from './ironfell.ts'
import { summary } from './route.ts'

// A Traverse is not declared to be a Route. It has the right properties, and
// some others, and that is enough.
console.log(summary(highTraverse))

// An object literal written where a Route is expected is checked more
// closely: tsc will find the slip in this one.
console.log(summary({ from: 'Fellmouth', to: 'Wenlow Pass', legs: [8.5, 6.2], nite: 'snow on the pass' }))

// The same slip, by way of a variable. tsc accepts it, because `draft` is an
// object with everything a Route needs and something extra, like the
// Traverse above. The note is lost without a word. Mend it, and give
// `draft` an annotation (import the type), so that the next slip is caught.
const draft = { from: 'Tamsin', to: 'Lake Sedge', legs: [9.1, 7.4], nite: 'ferry at Sedge' }
console.log(summary(draft))

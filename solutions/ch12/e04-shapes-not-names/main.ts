import { highTraverse } from './ironfell.ts'
import { summary, type Route } from './route.ts'

// A Traverse is not declared to be a Route. It has the right properties, and
// some others, and that is enough.
console.log(summary(highTraverse))

// An object literal written where a Route is expected is checked more
// closely: tsc found the slip in this one.
console.log(summary({ from: 'Fellmouth', to: 'Wenlow Pass', legs: [8.5, 6.2], note: 'snow on the pass' }))

// With the annotation, this literal is written where a Route is expected
// too, and a misspelt property is reported.
const draft: Route = { from: 'Tamsin', to: 'Lake Sedge', legs: [9.1, 7.4], note: 'ferry at Sedge' }
console.log(summary(draft))

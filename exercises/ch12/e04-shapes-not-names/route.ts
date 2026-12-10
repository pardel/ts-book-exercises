// 12.4 Shapes, not names
//
// These two functions are the Guild's route tools. Other parties want to
// use them with records of their own, such as the Ironfell party's Traverse
// in ironfell.ts.
//
//   1. Declare and export an interface Route with what the tools use, and
//      nothing else:
//        - from and to: text
//        - legs: an array of numbers (kilometres) that is only read
//        - note: text, optional
//   2. Make both functions take a Route. Do not import Traverse, and do not
//      change it: a Traverse already has the shape of a Route, and that is
//      all tsc asks.
//   3. tsc now reports one line in main.ts. Read the message and mend that
//      line. Then read the comment above the last call in main.ts.
//
//   npx tsc -p exercises/ch12/e04-shapes-not-names
//   npm run field 12.4

export function length(route) {
  return route.legs.reduce((sum, leg) => sum + leg, 0)
}

export function summary(route) {
  const note = route.note === undefined ? '' : ` (${route.note})`
  return `${route.from} to ${route.to}: ${route.legs.length} legs, ${length(route).toFixed(1)} km${note}`
}

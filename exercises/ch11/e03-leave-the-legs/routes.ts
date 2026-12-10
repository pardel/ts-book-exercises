// 11.3 Leave the legs alone
//
// A route's legs are the kilometres walked on each stage, in order. Two of
// these functions change the array they are given: after a report, the
// Eastern party's route had its stages sorted by length, and after another
// it was twice as long.
//
//   1. Declare and export a type Legs: an array of numbers that cannot be
//      changed through it.
//   2. Make every function take Legs instead of number[]. tsc then points
//      at each line that changes its argument, or hands it out as an
//      ordinary array.
//   3. Fix those lines so that they work on a copy. toSorted and toReversed
//      return new arrays, and so does [...legs].
//
// thereAndBack still returns number[]: a new array that the caller owns and
// may change.
//
//   npx tsc -p exercises/ch11/e03-leave-the-legs

/** The longest single stage, in kilometres. */
export function longest(legs: number[]): number {
  return legs.sort((a, b) => b - a)[0]
}

/** The stages of the journey out, followed by the same stages in reverse. */
export function thereAndBack(legs: number[]): number[] {
  const back = [...legs].reverse()
  legs.push(...back)
  return legs
}

/** The length of the whole route, in kilometres. */
export function total(legs: number[]): number {
  return legs.reduce((sum, leg) => sum + leg, 0)
}

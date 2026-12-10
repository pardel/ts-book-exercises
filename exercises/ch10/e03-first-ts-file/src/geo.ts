// 10.3 The first TypeScript file
//
// These three functions came over from the JavaScript sketches unchanged,
// and tsc reports that their parameters implicitly have an `any` type:
//
//   npx tsc -p exercises/ch10/e03-first-ts-file
//
// Annotate them:
//
//   - A point on the Guild grid is an object with `east` and `north`, both
//     numbers of kilometres. Name that type once, export it as GridPoint,
//     and use it for every point.
//   - distance returns a number of kilometres, feet returns a whole number
//     of feet, and gridRef returns text like "86.2E 61.0N".
//
// Give each function a return type too, so that a mistake inside it is
// reported where it is made. Then run main.ts: npm run field 10.3

export function distance(a, b) {
  return Math.hypot(b.east - a.east, b.north - a.north)
}

export function feet(metres) {
  return Math.round(metres * 3.28084)
}

export function gridRef(point) {
  return `${point.east.toFixed(1)}E ${point.north.toFixed(1)}N`
}

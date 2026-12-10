// 11.1 Grid positions
//
// The Guild writes a position as a pair: kilometres east, then kilometres
// north, as in [86.2, 61]. These functions came over from the sketches with
// every position typed as number[], so tsc accepts a position with three
// numbers in it, or with none.
//
//   1. Declare and export a type GridPosition: a readonly tuple of exactly
//      two numbers, labelled `east` and `north`.
//   2. Use it for every position that distance, midpoint and gridRef take
//      and return.
//   3. A Fix is what a surveyor writes down in the field: east, north, and
//      the elevation in metres if there was time to measure it. Declare and
//      export Fix as a readonly tuple whose third element, labelled
//      `elevation`, is optional. Then finish describeFix.
//   4. main.ts stops compiling once the types are right. Read why, and fix
//      it there, not here.
//
//   npx tsc -p exercises/ch11/e01-grid-position
//   npm run field 11.1

export function distance(a: number[], b: number[]): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1])
}

export function midpoint(a: number[], b: number[]): number[] {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
}

export function gridRef(position: number[]): string {
  return `${position[0].toFixed(1)}E ${position[1].toFixed(1)}N`
}

// "86.2E 61.0N, 2914 m" when the elevation was measured, and
// "52.7E 44.9N, not measured" when it was not. Sea level, 0, is a measurement.
export function describeFix(fix: number[]): string {
  return `${gridRef(fix)}, ${fix[2]} m`
}

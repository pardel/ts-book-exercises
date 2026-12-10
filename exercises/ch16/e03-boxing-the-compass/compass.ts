// 16.3 Boxing the compass
//
// To box the compass is to name its points in order, clockwise from north.
// The Northern Sounds party keeps the sixteen points in an enum, and uses
// its numbers to turn a bearing into a point and back. tsc reports the enum,
// because this project is run by Node, which cannot erase one:
//
//   npx tsc -p exercises/ch16/e03-boxing-the-compass
//
// main.ts has other complaints. It is written for the compass this file
// should become, where a point is a string such as 'SW' and not a member of
// an enum.
//
// Replace the enum with something Node can run, and export:
//
//   points        the sixteen names, in order from 'N', as a list that
//                 cannot be changed and whose element types are literal
//   CompassPoint  the union of the sixteen names, derived from points
//                 (for a list, the element type is (typeof points)[number])
//   pointFor      a bearing in degrees to the nearest CompassPoint
//   bearingOf     a CompassPoint to its bearing in degrees
//
// Leave "erasableSyntaxOnly" on in tsconfig.json, and do not change main.ts.
//
// Then run main.ts: npm run field 16.3

export enum Point { N, NNE, NE, ENE, E, ESE, SE, SSE, S, SSW, SW, WSW, W, WNW, NW, NNW }

/** The compass point nearest to a bearing, in degrees clockwise from north. */
export function pointFor(bearing: number): string {
  return Point[Math.round(bearing / 22.5) % 16]
}

/** The bearing of a compass point, in degrees clockwise from north. */
export function bearingOf(point: Point): number {
  return point * 22.5
}

// 13.4 Located and named
//
// The chart printer does not care what kind of thing it prints. It needs
// two facts about it: where it is, and what it is called.
//
//   1. Declare and export two interfaces: Located, with `east` and `north`
//      (numbers), and Named, with `name` (text).
//   2. Declare and export type Labelled: the intersection of the two.
//      Something Labelled is Located and Named at once.
//   3. Give the functions their types, and mend the one that changes its
//      argument:
//        - caption(feature: Labelled): string
//            "Mount Corrin @ 86.2E 61.0N"
//        - label(position: Located, name: string): Labelled
//            a new object with the position's properties and the name;
//            `position` itself is left as it was
//        - westernmost(features: readonly Labelled[]): Labelled | undefined
//            the feature furthest west, or undefined for an empty list
//
//   npx tsc -p exercises/ch13/e04-located-and-named
//   npm run field 13.4

export function caption(feature) {
  return `${feature.name} @ ${feature.east.toFixed(1)}E ${feature.north.toFixed(1)}N`
}

export function label(position, name) {
  position.name = name
  return position
}

export function westernmost(features) {
  let best
  for (const feature of features) {
    if (best === undefined || feature.east < best.east) best = feature
  }
  return best
}

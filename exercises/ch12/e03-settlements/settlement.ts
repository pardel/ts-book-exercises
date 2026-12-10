// 12.3 Settlements
//
// A settlement is a landmark with people in it. The census office wants a
// type for one.
//
//   1. Declare and export an interface Settlement that extends Landmark:
//        - its kind is always 'settlement' (an extending interface may make
//          a property narrower, never wider);
//        - population: a number;
//        - market: text, the day of the weekly market. Optional.
//   2. Give census and largest their types.
//        - census(settlement) is "Fellmouth (settlement, 820 m), population
//          1900". It calls label, which was written for Landmark and has
//          never heard of Settlement. It does not need to have.
//        - largest(settlements) takes an array it only reads, and returns
//          the settlement with the most people, or undefined for an empty
//          array.
//
//   npx tsc -p exercises/ch12/e03-settlements
//   npm run field 12.3

import { label, type Landmark } from './landmark.ts'

export function census(settlement) {
  return `${label(settlement)}, population ${settlement.population}`
}

export function largest(settlements) {
  let best
  for (const settlement of settlements) {
    if (best === undefined || settlement.population > best.population) best = settlement
  }
  return best
}

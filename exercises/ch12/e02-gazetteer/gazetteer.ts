// 12.2 The gazetteer
//
// The gazetteer lists the Guild's landmarks by id. Its keys are data, not
// names fixed in the program, which is what Record<string, …> is for.
//
//   1. Declare and export a type Gazetteer: a Record from an id (string) to
//      a Landmark. Annotate `gazetteer` with it.
//   2. find(gazetteer, id) returns the landmark with that id, or undefined
//      when there is none. tsc believes every key of a Record is there, so
//      the return type has to say what the Record does not:
//      Landmark | undefined.
//   3. add(gazetteer, landmark) returns a new Gazetteer with the landmark
//      filed under its id. The one it was given is not changed.
//   4. countByKind(gazetteer) returns how many landmarks there are of each
//      kind, as a Record<Kind, number>. A Record whose keys are a union must
//      have every one of them: a kind with no landmarks has a count of 0.
//
//   npx tsc -p exercises/ch12/e02-gazetteer

import type { Kind, Landmark } from './landmark.ts'

export const gazetteer = {
  quay: { id: 'quay', name: 'Lantern Quay', kind: 'settlement', position: { east: 12, north: 48.5 }, elevation: 4 },
  corrin: { id: 'corrin', name: 'Mount Corrin', kind: 'peak', position: { east: 86.2, north: 61 }, elevation: 2914 },
  harrow: { id: 'harrow', name: 'Harrow Pike', kind: 'peak', position: { east: 78.9, north: 55.3 }, elevation: 2451 },
  wenlow: { id: 'wenlow', name: 'Wenlow Pass', kind: 'pass', position: { east: 81.5, north: 58.1 }, elevation: 1873 },
  sedge: { id: 'sedge', name: 'Lake Sedge', kind: 'lake', position: { east: 52.7, north: 44.9 }, elevation: 312 },
  tamsin: { id: 'tamsin', name: 'Tamsin', kind: 'settlement', position: { east: 40.1, north: 52.2 }, elevation: 145 },
  greymouth: { id: 'greymouth', name: 'Greywater Mouth', kind: 'coast', position: { east: 14.3, north: 41 }, elevation: 0 },
}

export function find(gazetteer, id) {
  return gazetteer[id]
}

export function add(gazetteer, landmark) {
  gazetteer[landmark.id] = landmark
  return gazetteer
}

export function countByKind(gazetteer) {
  const counts = {}
  for (const landmark of Object.values(gazetteer)) {
    counts[landmark.kind] = (counts[landmark.kind] ?? 0) + 1
  }
  return counts
}

// 12.2 The gazetteer: a reference solution.

import type { Kind, Landmark } from './landmark.ts'

/** The Guild's landmarks, by id. */
export type Gazetteer = Record<string, Landmark>

export const gazetteer: Gazetteer = {
  quay: { id: 'quay', name: 'Lantern Quay', kind: 'settlement', position: { east: 12, north: 48.5 }, elevation: 4 },
  corrin: { id: 'corrin', name: 'Mount Corrin', kind: 'peak', position: { east: 86.2, north: 61 }, elevation: 2914 },
  harrow: { id: 'harrow', name: 'Harrow Pike', kind: 'peak', position: { east: 78.9, north: 55.3 }, elevation: 2451 },
  wenlow: { id: 'wenlow', name: 'Wenlow Pass', kind: 'pass', position: { east: 81.5, north: 58.1 }, elevation: 1873 },
  sedge: { id: 'sedge', name: 'Lake Sedge', kind: 'lake', position: { east: 52.7, north: 44.9 }, elevation: 312 },
  tamsin: { id: 'tamsin', name: 'Tamsin', kind: 'settlement', position: { east: 40.1, north: 52.2 }, elevation: 145 },
  greymouth: { id: 'greymouth', name: 'Greywater Mouth', kind: 'coast', position: { east: 14.3, north: 41 }, elevation: 0 },
}

// gazetteer[id] has the type Landmark, whatever the id. The return type
// says what is true: there may be no such landmark.
export function find(gazetteer: Gazetteer, id: string): Landmark | undefined {
  return gazetteer[id]
}

export function add(gazetteer: Gazetteer, landmark: Landmark): Gazetteer {
  return { ...gazetteer, [landmark.id]: landmark }
}

export function countByKind(gazetteer: Gazetteer): Record<Kind, number> {
  // Every kind has to be here, or this is not a Record<Kind, number>.
  const counts: Record<Kind, number> = { peak: 0, pass: 0, lake: 0, river: 0, settlement: 0, coast: 0, forest: 0 }
  for (const landmark of Object.values(gazetteer)) {
    counts[landmark.kind] += 1
  }
  return counts
}

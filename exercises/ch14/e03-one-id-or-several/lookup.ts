// 14.3 One id or several
//
// lookup takes one id and returns one landmark (or undefined, if the archive
// has none with that id), or takes a list of ids and returns a list of the
// landmarks it found. Its one signature says less than that: whichever you
// pass, you are told you may get any of the three back, and main.ts does not
// compile:
//
//   npx tsc -p exercises/ch14/e03-one-id-or-several
//
// Add two overload signatures above the function, so that:
//
//   lookup('corrin')             is a Landmark | undefined
//   lookup(['corrin', 'sedge'])  is a Landmark[]
//
// The function below them becomes the implementation. Its body does not
// need to change, and neither does main.ts.
//
// Then run main.ts: npm run field 14.3

export type Landmark = { id: string; name: string; kind: string; elevation: number }

const landmarks: Landmark[] = [
  { id: 'quay', name: 'Lantern Quay', kind: 'settlement', elevation: 4 },
  { id: 'corrin', name: 'Mount Corrin', kind: 'peak', elevation: 2914 },
  { id: 'harrow', name: 'Harrow Pike', kind: 'peak', elevation: 2451 },
  { id: 'wenlow', name: 'Wenlow Pass', kind: 'pass', elevation: 1873 },
  { id: 'sedge', name: 'Lake Sedge', kind: 'lake', elevation: 312 },
]

export function lookup(idOrIds: string | string[]): Landmark | undefined | Landmark[] {
  if (typeof idOrIds === 'string') {
    return landmarks.find((landmark) => landmark.id === idOrIds)
  }
  return landmarks.filter((landmark) => idOrIds.includes(landmark.id))
}

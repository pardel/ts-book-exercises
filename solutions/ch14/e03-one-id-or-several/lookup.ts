// 14.3 One id or several: a reference solution.

export type Landmark = { id: string; name: string; kind: string; elevation: number }

const landmarks: Landmark[] = [
  { id: 'quay', name: 'Lantern Quay', kind: 'settlement', elevation: 4 },
  { id: 'corrin', name: 'Mount Corrin', kind: 'peak', elevation: 2914 },
  { id: 'harrow', name: 'Harrow Pike', kind: 'peak', elevation: 2451 },
  { id: 'wenlow', name: 'Wenlow Pass', kind: 'pass', elevation: 1873 },
  { id: 'sedge', name: 'Lake Sedge', kind: 'lake', elevation: 312 },
]

// The overload signatures: what callers see, and all they can call.
export function lookup(id: string): Landmark | undefined
export function lookup(ids: string[]): Landmark[]
// The implementation: its signature must cover every overload, and it is
// not itself one of them.
export function lookup(idOrIds: string | string[]): Landmark | undefined | Landmark[] {
  if (typeof idOrIds === 'string') {
    return landmarks.find((landmark) => landmark.id === idOrIds)
  }
  return landmarks.filter((landmark) => idOrIds.includes(landmark.id))
}

// The atlas's own module. It belongs to the map room, and the check uses
// the map room's copy of it: do not change this file.

export interface Landmark {
  name: string
  kind: 'peak' | 'lake' | 'settlement'
}

export const landmarks: Landmark[] = [
  { name: 'Mount Corrin', kind: 'peak' },
  { name: 'Lake Sedge', kind: 'lake' },
  { name: 'Tamsin', kind: 'settlement' },
]

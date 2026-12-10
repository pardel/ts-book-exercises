// The atlas's types, and a little of its data. You do not need to change this file.

export type Kind = 'peak' | 'pass' | 'lake' | 'river' | 'settlement' | 'coast' | 'forest'

export interface Landmark {
  id: string
  name: string
  kind: Kind
  /** Metres above sea level. */
  elevation: number
}

export interface Route {
  id: string
  /** The ids of the landmarks at each end. */
  from: string
  to: string
  /** Metres climbed on each leg. */
  legs: number[]
}

export const landmarks: Landmark[] = [
  { id: 'corrin', name: 'Mount Corrin', kind: 'peak', elevation: 2914 },
  { id: 'harrow', name: 'Harrow Pike', kind: 'peak', elevation: 2451 },
  { id: 'wenlow', name: 'Wenlow Pass', kind: 'pass', elevation: 1873 },
  { id: 'fellmouth', name: 'Fellmouth', kind: 'settlement', elevation: 820 },
  { id: 'sedge', name: 'Lake Sedge', kind: 'lake', elevation: 312 },
  { id: 'quay', name: 'Lantern Quay', kind: 'settlement', elevation: 4 },
]

export const routes: Route[] = [
  { id: 'fellmouth-wenlow', from: 'fellmouth', to: 'wenlow', legs: [612, 441] },
  { id: 'wenlow-corrin', from: 'wenlow', to: 'corrin', legs: [380, 415, 246] },
  { id: 'quay-sedge', from: 'quay', to: 'sedge', legs: [120, 188] },
]

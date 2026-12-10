// The atlas's terrain: a discriminated union, as in Chapter 13. Each kind
// has properties the others do not. You do not need to change this file.

export interface Peak {
  kind: 'peak'
  name: string
  /** Metres above sea level. */
  elevation: number
}

export interface Pass {
  kind: 'pass'
  name: string
  elevation: number
  /** The two places it joins. */
  between: [string, string]
}

export interface Lake {
  kind: 'lake'
  name: string
  /** Square kilometres. */
  area: number
}

export interface Settlement {
  kind: 'settlement'
  name: string
  population: number
}

export type Terrain = Peak | Pass | Lake | Settlement

export const terrain: Terrain[] = [
  { kind: 'settlement', name: 'Fellmouth', population: 3200 },
  { kind: 'peak', name: 'Harrow Pike', elevation: 2451 },
  { kind: 'lake', name: 'Lake Sedge', area: 41 },
  { kind: 'pass', name: 'Wenlow Pass', elevation: 1873, between: ['Fellmouth', 'Mount Corrin'] },
  { kind: 'peak', name: 'Mount Corrin', elevation: 2914 },
  { kind: 'settlement', name: 'Tamsin', population: 870 },
]

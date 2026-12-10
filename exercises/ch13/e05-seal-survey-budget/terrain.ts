// The Guild's terrain. You do not need to change this file.

export interface Peak {
  kind: 'peak'
  name: string
  elevation: number
}

export interface Lake {
  kind: 'lake'
  name: string
  area: number
}

export interface River {
  kind: 'river'
  name: string
  length: number
}

export interface Settlement {
  kind: 'settlement'
  name: string
  population: number
}

// Added this spring, when the Guild began to survey the forests.
export interface Forest {
  kind: 'forest'
  name: string
  area: number
}

export type Terrain = Peak | Lake | River | Settlement | Forest

/** Call this where no value can arrive. If one can, tsc rejects the call. */
export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${JSON.stringify(value)}`)
}

// 13.1 Kinds of terrain: a reference solution.

export interface Peak {
  kind: 'peak'
  name: string
  /** Metres above sea level. */
  elevation: number
}

export interface Lake {
  kind: 'lake'
  name: string
  /** Square kilometres. */
  area: number
}

export interface River {
  kind: 'river'
  name: string
  /** Kilometres from source to mouth. */
  length: number
}

export interface Settlement {
  kind: 'settlement'
  name: string
  population: number
}

/** One piece of terrain. `kind` says which of the four shapes it has. */
export type Terrain = Peak | Lake | River | Settlement

/** Call this where no value can arrive. If one can, tsc rejects the call. */
export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${JSON.stringify(value)}`)
}

export function describe(terrain: Terrain): string {
  switch (terrain.kind) {
    case 'peak':
      return `${terrain.name}: a peak of ${terrain.elevation} m`
    case 'lake':
      return `${terrain.name}: a lake of ${terrain.area} km²`
    case 'river':
      return `${terrain.name}: a river ${terrain.length} km long`
    case 'settlement':
      return `${terrain.name}: a settlement of ${terrain.population} people`
    default:
      return assertNever(terrain)
  }
}

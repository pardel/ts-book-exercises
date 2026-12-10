// 19.2 Terrain of a kind: a reference solution.
import type { Peak, Terrain } from './terrain.ts'

/** Asked of each member of T in turn: is your kind K? Then stay. Otherwise go. */
export type OfKind<T, K> = T extends { kind: K } ? T : never

/** Extract asks the same question of each member of Terrain. */
export type TerrainOf<K extends Terrain['kind']> = Extract<Terrain, { kind: K }>

export function only<K extends Terrain['kind']>(items: Terrain[], kind: K): TerrainOf<K>[] {
  // The filter has checked every item's kind. tsc cannot see that the items
  // left are TerrainOf<K>, so this line says so on its behalf.
  return items.filter((item) => item.kind === kind) as TerrainOf<K>[]
}

export function highestPeak(items: Terrain[]): Peak | undefined {
  let highest: Peak | undefined
  for (const peak of only(items, 'peak')) {
    if (!highest || peak.elevation > highest.elevation) highest = peak
  }
  return highest
}

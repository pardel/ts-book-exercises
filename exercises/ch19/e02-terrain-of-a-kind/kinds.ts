// 19.2 Terrain of a kind
//
// The report writers keep asking for "the lakes" or "the peaks", and getting
// back a list of Terrain that they have to narrow all over again.
//
//   - OfKind<T, K> picks, out of a union T, the members whose `kind` is K.
//     Write it as a conditional type of your own and let it distribute:
//     OfKind<Terrain, 'lake'> is Lake, OfKind<Terrain, 'peak' | 'pass'> is
//     Peak | Pass, and it works for any union with a `kind`, not only Terrain.
//   - TerrainOf<K> is the same question asked of Terrain, written with the
//     built-in Extract. K must be one of Terrain's kinds: TerrainOf<'glacier'>
//     is an error.
//   - only(items, kind) should return a TerrainOf of that kind, as a list:
//     only(terrain, 'lake') is a Lake[]. The filter in it is right already.
//     tsc cannot follow `item.kind === kind` into TerrainOf<K>, so the
//     function will need to assert its result with `as`. That is an
//     assertion the line itself has checked.
//   - highestPeak returns the peak with the greatest elevation, or undefined
//     if there are no peaks. Write it with only(items, 'peak').
//
// Both types are placeholders at the moment.
//
//   npx tsc -p exercises/ch19/e02-terrain-of-a-kind
//   npm run field 19.2
import type { Peak, Terrain } from './terrain.ts'

export type OfKind<T, K> = T

export type TerrainOf<K> = Terrain

export function only(items: Terrain[], kind: string): Terrain[] {
  return items.filter((item) => item.kind === kind)
}

export function highestPeak(items: Terrain[]): Peak | undefined {
  // Not surveyed yet.
  return undefined
}

// 13.1 Kinds of terrain
//
// A sheet of the survey is a list of terrain. Every piece has a name, and
// each kind has a measurement of its own: a peak an elevation (m), a lake
// an area (km²), a river a length (km), a settlement a population.
//
// The Terrain below is one shape with every measurement optional, so tsc
// accepts a peak with a population and a lake with nothing at all.
//
//   1. Declare and export four interfaces, Peak, Lake, River and
//      Settlement. Each has a `kind` whose type is one literal ('peak',
//      'lake', 'river', 'settlement'), a name, and its own measurement.
//   2. Replace Terrain with their union: export type Terrain = Peak | …
//   3. Write and export assertNever(value: never): never, which throws an
//      Error that mentions the value.
//   4. Rewrite describe as a switch on terrain.kind, with a case for each
//      kind and `default: return assertNever(terrain)`. Its output does not
//      change:
//        Mount Corrin: a peak of 2914 m
//        Lake Sedge: a lake of 38 km²
//        Greywater: a river 212 km long
//        Fellmouth: a settlement of 1900 people
//
//   npx tsc -p exercises/ch13/e01-kinds-of-terrain
//   npm run field 13.1

export interface Terrain {
  kind: string
  name: string
  elevation?: number
  area?: number
  length?: number
  population?: number
}

export function describe(terrain: Terrain): string {
  if (terrain.kind === 'peak') return `${terrain.name}: a peak of ${terrain.elevation} m`
  if (terrain.kind === 'lake') return `${terrain.name}: a lake of ${terrain.area} km²`
  if (terrain.kind === 'river') return `${terrain.name}: a river ${terrain.length} km long`
  if (terrain.kind === 'settlement') return `${terrain.name}: a settlement of ${terrain.population} people`
  return terrain.name
}

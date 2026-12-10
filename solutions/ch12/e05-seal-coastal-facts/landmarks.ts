// 12.5 Seal: coastal facts: a reference solution.

// Landmarks of the Saltreach coast, for every party's charts.
// Coastal landmarks carry facts that inland ones do not. Each fact is
// listed, and optional. A new one is a new line here, which every party's
// code is then checked against.

export interface Landmark {
  readonly id: string
  name: string
  elevation: number
  /** The difference between high and low water, in metres. */
  tidalRange?: number
  /** The character of the light, as printed on a chart. */
  light?: string
}

export const coast: Landmark[] = [
  { id: 'saltreach', name: 'Saltreach Head', elevation: 38, light: 'two flashes every 10 s' },
  { id: 'greymouth', name: 'Greywater Mouth', elevation: 0, tidalRange: 4.2 },
]

export function describe(landmark: Landmark): string {
  return `${landmark.name}, ${landmark.elevation} m`
}

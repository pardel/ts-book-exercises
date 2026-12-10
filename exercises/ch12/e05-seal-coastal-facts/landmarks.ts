// 12.5 Seal: coastal facts
//
// The Coastal party's landmark record, as submitted for the Guild's seal.
// The Northern Sounds party built its pilot notes on it (pilot.ts), and the
// notes went out saying "undefined m above the sea". tsc had found no errors.
//
//   1. Mend the line of Landmark that lets any property name through.
//   2. The two coastal facts are known, so list them as optional properties:
//      tidalRange, a number of metres, and light, text.
//   3. tsc now finds the slips in pilot.ts. Mend those too.
//
//   npx tsc -p exercises/ch12/e05-seal-coastal-facts
//   npm run field 12.5

// Landmarks of the Saltreach coast, for every party's charts.
// Coastal landmarks carry facts that inland ones do not (a tidal range, the
// character of a light), and more will come. So that nobody has to change
// this file each time, a Landmark accepts any other fact.

export interface Landmark {
  readonly id: string
  name: string
  elevation: number
  [fact: string]: string | number
}

export const coast: Landmark[] = [
  { id: 'saltreach', name: 'Saltreach Head', elevation: 38, light: 'two flashes every 10 s' },
  { id: 'greymouth', name: 'Greywater Mouth', elevation: 0, tidalRange: 4.2 },
]

export function describe(landmark: Landmark): string {
  return `${landmark.name}, ${landmark.elevation} m`
}

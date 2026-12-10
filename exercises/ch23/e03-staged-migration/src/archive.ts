// The 1887 sketches and the lookups over them. Renamed from archive.js a
// year ago, and not tightened since.
import { feetToMetres } from './units.js'

export const sketches = [
  { id: 'corrin', name: 'Mount Corrin', heightFeet: 9560 },
  { id: 'harrow', name: 'Harrow Pike', heightFeet: 8041 },
  { id: 'sedge', name: 'Lake Sedge', heightFeet: null },
]

export function findSketch(id) {
  return sketches.find((sketch) => sketch.id === id)
}

/** A sketch's height in whole metres. */
export function elevation(id) {
  const sketch = findSketch(id)
  return Math.round(feetToMetres(sketch.heightFeet))
}

/** One line of the report, such as "Mount Corrin: 2914 m". */
export function line(sketch) {
  return `${sketch.name}: ${elevation(sketch.id)} m`
}

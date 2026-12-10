// The 1887 sketches and the lookups over them.
import { feetToMetres } from './units.ts'

/** A sketch from the 1887 survey. Not every sketch records a height. */
export type Sketch = { id: string; name: string; heightFeet: number | null }

export const sketches: Sketch[] = [
  { id: 'corrin', name: 'Mount Corrin', heightFeet: 9560 },
  { id: 'harrow', name: 'Harrow Pike', heightFeet: 8041 },
  { id: 'sedge', name: 'Lake Sedge', heightFeet: null },
]

export function findSketch(id: string): Sketch | undefined {
  return sketches.find((sketch) => sketch.id === id)
}

/**
 * A sketch's height in whole metres, or undefined when there is no sketch
 * with that id or the sketch records no height. strictNullChecks found both
 * holes: the first used to throw, and the second used to answer 0.
 */
export function elevation(id: string): number | undefined {
  const sketch = findSketch(id)
  if (sketch === undefined || sketch.heightFeet === null) return undefined
  return Math.round(feetToMetres(sketch.heightFeet))
}

/** One line of the report, such as "Mount Corrin: 2914 m". */
export function line(sketch: Sketch): string {
  const metres = elevation(sketch.id)
  if (metres === undefined) return `${sketch.name}: no height recorded`
  return `${sketch.name}: ${metres} m`
}

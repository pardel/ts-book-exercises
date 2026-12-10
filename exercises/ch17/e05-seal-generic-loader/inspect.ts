// Checks what the archive sends before atlas believes it. You do not need to
// change this file, and Chapter 22 is about writing checks like these. For
// now, look at the shape: each function takes `unknown`, proves what it can
// with typeof and `in`, and either returns a typed value or throws.
import type { Landmark } from './landmark.ts'

export function toLandmark(value: unknown): Landmark {
  if (typeof value !== 'object' || value === null) {
    throw new TypeError(`A landmark should be an object, and this is ${JSON.stringify(value)}.`)
  }
  if (!('id' in value) || typeof value.id !== 'string') {
    throw new TypeError(`A landmark needs an id, and this has none: ${JSON.stringify(value)}.`)
  }
  if (!('name' in value) || typeof value.name !== 'string') {
    throw new TypeError(`The landmark ${value.id} has no name.`)
  }
  if (!('elevation' in value) || typeof value.elevation !== 'number') {
    throw new TypeError(`The landmark ${value.id} should have an elevation that is a number of metres.`)
  }
  return { id: value.id, name: value.name, elevation: value.elevation }
}

export function toLandmarks(value: unknown): Landmark[] {
  if (!Array.isArray(value)) throw new TypeError('The archive file should hold a list of landmarks.')
  return value.map((entry) => toLandmark(entry))
}

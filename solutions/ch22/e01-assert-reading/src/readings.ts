// 22.1 Readings at the border

export interface Reading {
  /** Where the staff was held. */
  station: string
  /** The height read off the staff. */
  elevation: number
  unit: 'm' | 'ft'
}

/** A value, as it should appear in an error message. */
function show(value: unknown): string {
  if (value === undefined) return 'missing'
  // JSON has no NaN and no Infinity: it would print both as null.
  if (typeof value === 'number') return String(value)
  return JSON.stringify(value)
}

export function assertReading(value: unknown): asserts value is Reading {
  if (typeof value !== 'object' || value === null) {
    throw new TypeError(`A reading should be an object, and this is ${show(value)}`)
  }
  // The check above has shown that value is an object, so its properties
  // can be read. This cast says no more than that: what the properties
  // hold is still unknown, and each is checked below.
  const { station, elevation, unit } = value as Record<string, unknown>
  if (typeof station !== 'string') {
    throw new TypeError(`reading.station should be a string, and it is ${show(station)}`)
  }
  if (typeof elevation !== 'number' || !Number.isFinite(elevation)) {
    throw new TypeError(`reading.elevation should be a number, and it is ${show(elevation)}`)
  }
  if (unit !== 'm' && unit !== 'ft') {
    throw new TypeError(`reading.unit should be 'm' or 'ft', and it is ${show(unit)}`)
  }
}

/** Reads one line of the levelling book. */
export function parseReading(line: string): Reading {
  const value: unknown = JSON.parse(line)
  assertReading(value)
  return value
}

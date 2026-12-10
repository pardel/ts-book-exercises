// 22.3 No more casts

export interface Station {
  id: string
  name: string
  /** Metres of water at low tide. */
  depth: number
}

function isStation(value: unknown): value is Station {
  if (typeof value !== 'object' || value === null) return false
  // Allowed: the line above has shown that value is an object.
  const { id, name, depth } = value as Record<string, unknown>
  return typeof id === 'string' && typeof name === 'string' && typeof depth === 'number'
}

/** The harbour office sends its list of stations as JSON. */
export function parseStations(text: string): Station[] {
  const data: unknown = JSON.parse(text)
  if (!Array.isArray(data)) throw new TypeError('The station list should be a JSON array.')
  // every() takes a type guard, and narrows the whole array when it passes.
  if (!data.every(isStation)) throw new TypeError('Every station needs an id, a name and a depth in metres.')
  return data
}

/** The station with this id. */
export function stationById(stations: Station[], id: string): Station {
  const station = stations.find((candidate) => candidate.id === id)
  if (station === undefined) throw new RangeError(`There is no station with the id '${id}'.`)
  return station
}

/** The port the tide gauge listens on, from the environment. */
export function gaugePort(env: Record<string, string | undefined>): number {
  const text = env.GAUGE_PORT
  if (text === undefined) throw new Error('GAUGE_PORT is not set.')
  const port = Number(text)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new RangeError(`GAUGE_PORT should be a whole number from 1 to 65535, and it is '${text}'.`)
  }
  return port
}

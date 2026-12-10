// 22.3 No more casts
//
// The Coastal party's tide-gauge module compiles, and each of its three
// functions tells the compiler something that nobody has checked:
//
//   - parseStations says that whatever the harbour office sends is a list
//     of stations (`as`);
//   - stationById says that the station is always found (`!`);
//   - gaugePort says that a string from the environment is a number
//     (`as unknown as`).
//
// Replace each lie with a check, and keep every signature as it is.
//
//   - parseStations throws an Error unless the text is JSON for a list in
//     which every item has an `id` and a `name` that are strings and a
//     `depth` that is a number.
//   - stationById throws an Error that names the id when no station has it.
//   - gaugePort returns the port as a number. It throws an Error that
//     names GAUGE_PORT when the variable is missing, or is not a whole
//     number from 1 to 65535. (Number('') is 0, so an empty value fails
//     that test too.)
//
// By hand or with Zod, as you prefer. A cast that follows a check, inside
// the function that made the check, is allowed. Run main.ts with:
// npm run field 22.3

export interface Station {
  id: string
  name: string
  /** Metres of water at low tide. */
  depth: number
}

/** The harbour office sends its list of stations as JSON. */
export function parseStations(text: string): Station[] {
  return JSON.parse(text) as Station[]
}

/** The station with this id. */
export function stationById(stations: Station[], id: string): Station {
  return stations.find((station) => station.id === id)!
}

/** The port the tide gauge listens on, from the environment. */
export function gaugePort(env: Record<string, string | undefined>): number {
  return env.GAUGE_PORT as unknown as number
}

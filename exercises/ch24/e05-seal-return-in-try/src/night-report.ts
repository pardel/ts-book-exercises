// 24.5 Seal: the return that left early
//
// The Coastal party's night report is meant to carry on when a relay is
// down, listing that station with no readings. It stops instead, with the
// relay's error, as if the try were not there. tsc has no complaint.
//
// Fix readingsOrNone so that a relay that is down gives an empty list.
// Run the report with: npm run field 24.5
import { fetchReadings, type Reading } from './relay.ts'

/** A station's readings, or none if its relay is down. Never rejects. */
export async function readingsOrNone(station: string): Promise<Reading[]> {
  try {
    return fetchReadings(station)
  } catch {
    return []
  }
}

/** One line for each station: its depths, or "no readings". */
export async function nightReport(stations: string[]): Promise<string[]> {
  const lines: string[] = []
  for (const station of stations) {
    const readings = await readingsOrNone(station)
    const depths = readings.map((reading) => `${reading.depth} m`).join(', ')
    lines.push(`${station}: ${depths || 'no readings'}`)
  }
  return lines
}

// 24.5 Seal: the return that left early: a reference solution.
import { fetchReadings, type Reading } from './relay.ts'

/** A station's readings, or none if its relay is down. Never rejects. */
export async function readingsOrNone(station: string): Promise<Reading[]> {
  try {
    // The await keeps this function inside the try until the promise has
    // settled, so a rejection is thrown here, where the catch can see it.
    return await fetchReadings(station)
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

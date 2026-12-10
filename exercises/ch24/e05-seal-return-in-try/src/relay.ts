// The relay stations of the Northern Sounds. You do not need to change
// this file.

export type Reading = { station: string; depth: number }

const tonight: Reading[] = [
  { station: 'Skerry Deep', depth: 214 },
  { station: 'Skerry Deep', depth: 188 },
  { station: 'Whale Reach', depth: 341 },
]

/** Tonight's readings from one station. Rejects if the station's relay is down. */
export async function fetchReadings(station: string): Promise<Reading[]> {
  await new Promise((resolve) => setTimeout(resolve, 10))
  if (station === 'Holm Sound') throw new Error('Holm Sound: the relay is down')
  return tonight.filter((reading) => reading.station === station)
}

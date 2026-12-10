// 24.4 A page at a time: a reference solution.
import type { FetchPage, Reading } from './archive.ts'

/** Every reading in the archive, in order, fetched a page at a time as they are asked for. */
export async function* allReadings(fetchPage: FetchPage): AsyncGenerator<Reading> {
  let page: number | null = 0
  while (page !== null) {
    const { readings, next } = await fetchPage(page)
    // The generator pauses at each yield until the consumer asks for the
    // next reading. If the consumer stops, the next page is never fetched.
    yield* readings
    page = next
  }
}

/** The deepest reading, or undefined if there are none. */
export async function deepest(readings: AsyncIterable<Reading>): Promise<Reading | undefined> {
  let best: Reading | undefined
  for await (const reading of readings) {
    if (best === undefined || reading.depth > best.depth) best = reading
  }
  return best
}

/** The first reading deeper than `depth` metres, or undefined if there is none. */
export async function firstDeeperThan(readings: AsyncIterable<Reading>, depth: number): Promise<Reading | undefined> {
  for await (const reading of readings) {
    // Returning from inside for await closes the generator.
    if (reading.depth > depth) return reading
  }
  return undefined
}

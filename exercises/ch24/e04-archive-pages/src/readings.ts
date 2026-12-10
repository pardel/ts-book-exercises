// 24.4 A page at a time
//
// allReadings below fetches every page of the archive before it returns
// anything, so a caller that wants the first deep reading still waits for
// the whole archive, and holds all of it in memory.
//
// 1. Make allReadings an async generator: `async function*`, returning
//    AsyncGenerator<Reading>. It yields the readings of page 0, then
//    fetches the next page only when the consumer asks for more, and stops
//    when a page's `next` is null.
//
// 2. deepest and firstDeeperThan should take any AsyncIterable<Reading>
//    and read it with `for await`. firstDeeperThan returns as soon as it
//    finds a reading, so that no further page is fetched.
//
// src/main.ts already passes allReadings(fetchPage) straight to the two
// consumers, which is why tsc reports that file for now. Run it with
// npm run field 24.4: when the three functions are right, the archive sends
// one page fewer for the second question than for the first.
import type { FetchPage, Reading } from './archive.ts'

/** Every reading in the archive, in order. */
export async function allReadings(fetchPage: FetchPage): Promise<Reading[]> {
  const all: Reading[] = []
  let page: number | null = 0
  while (page !== null) {
    const { readings, next } = await fetchPage(page)
    all.push(...readings)
    page = next
  }
  return all
}

/** The deepest reading, or undefined if there are none. */
export async function deepest(readings: Reading[]): Promise<Reading | undefined> {
  let best: Reading | undefined
  for (const reading of readings) {
    if (best === undefined || reading.depth > best.depth) best = reading
  }
  return best
}

/** The first reading deeper than `depth` metres, or undefined if there is none. */
export async function firstDeeperThan(readings: Reading[], depth: number): Promise<Reading | undefined> {
  return readings.find((reading) => reading.depth > depth)
}

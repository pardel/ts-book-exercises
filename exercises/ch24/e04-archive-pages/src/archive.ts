// The archive hands out its depth readings a page at a time. You do not
// need to change this file.

export type Reading = { station: string; depth: number }

/** One page of readings, and the number of the next page, or null after the last. */
export type Page = { readings: Reading[]; next: number | null }

/** How a page is fetched. The real one talks to the archive over the network. */
export type FetchPage = (page: number) => Promise<Page>

const readings: Reading[] = [
  { station: 'Skerry Deep', depth: 214 },
  { station: 'Holm Sound', depth: 96 },
  { station: 'Whale Reach', depth: 341 },
  { station: 'Tern Narrows', depth: 58 },
  { station: 'Kittiwake Bar', depth: 12 },
]

/** A stand-in for the archive: two readings to a page, and it says when it is asked. */
export const fetchPage: FetchPage = async (page) => {
  await new Promise((resolve) => setTimeout(resolve, 10))
  console.log(`  (the archive sends page ${page})`)
  const start = page * 2
  return { readings: readings.slice(start, start + 2), next: start + 2 < readings.length ? page + 1 : null }
}

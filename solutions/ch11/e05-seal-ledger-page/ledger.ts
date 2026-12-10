// 11.5 Seal: the ledger page: a reference solution.

// The mean height of the landmarks on a page of the 1887 ledger.
// A page is JSON: a list of heights in metres, such as [2914, 2451, 312].

export function readHeights(page: string): number[] {
  const data: unknown = JSON.parse(page)
  if (!Array.isArray(data)) throw new TypeError('A ledger page must be a list of heights.')
  // Array.isArray narrows unknown to any[], and any is what we are keeping
  // out. Annotating the items as unknown brings the checking back.
  const items: unknown[] = data
  const heights: number[] = []
  for (const item of items) {
    if (typeof item !== 'number') throw new TypeError(`Not a height in metres: ${JSON.stringify(item)}`)
    heights.push(item)
  }
  return heights
}

export function mean(heights: number[]): number {
  let total = 0
  for (const height of heights) total += height
  return total / heights.length
}

export function report(page: string): string {
  return `Mean height: ${Math.round(mean(readHeights(page)))} m`
}

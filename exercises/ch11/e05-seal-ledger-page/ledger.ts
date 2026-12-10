// 11.5 Seal: the ledger page
//
// The Archive office's reader for pages of the 1887 ledger, as submitted for
// the Guild's seal. tsc finds no errors in it, and for page 12, which reads
// [2914, "2451", 312], it reports a mean height of 9714150437 m.
//
// Fix readHeights, so that data is checked where it enters the survey:
//
//   - take what JSON.parse returns as unknown, not as number[];
//   - throw a TypeError unless it is an array (Array.isArray) and every
//     item in it is a number (typeof);
//   - return the heights as number[], as before.
//
// The Guild does not guess: text such as "2451" is refused, not converted,
// and the page goes back to the Archive office. Leave mean and report as
// they are.
//
//   npm run field 11.5

// The mean height of the landmarks on a page of the 1887 ledger.
// A page is JSON: a list of heights in metres, such as [2914, 2451, 312].

export function readHeights(page: string): number[] {
  const heights: number[] = JSON.parse(page)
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

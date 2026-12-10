// 14.4 Seal: the unreachable overload
//
// The Instrument room gave heightOf two signatures: one for any id, which
// may have no height, and one for the four surveyed ids, which always have
// one. tsc finds nothing wrong with this file, and still refuses main.ts,
// which subtracts the heights of two surveyed landmarks:
//
//   npx tsc -p exercises/ch14/e04-seal-overload-order
//
// Fix this file so that heightOf('corrin') is a number, and heightOf of any
// other text is still number | undefined. Do not change main.ts.
//
// Then run main.ts: npm run field 14.4

// The Instrument room's table of surveyed heights, in metres.
const heights: Record<string, number> = { quay: 4, corrin: 2914, harrow: 2451, wenlow: 1873 }

/** The ids in the table above. */
export type SurveyedId = 'quay' | 'corrin' | 'harrow' | 'wenlow'

// The general rule: any id at all. It may not have been surveyed.
export function heightOf(id: string): number | undefined
// The exception: a surveyed id always has a height.
export function heightOf(id: SurveyedId): number
export function heightOf(id: string): number | undefined {
  return heights[id]
}

// 14.4 Seal: the unreachable overload, fixed.

// The Instrument room's table of surveyed heights, in metres.
const heights: Record<string, number> = { quay: 4, corrin: 2914, harrow: 2451, wenlow: 1873 }

/** The ids in the table above. */
export type SurveyedId = 'quay' | 'corrin' | 'harrow' | 'wenlow'

// tsc tries the signatures from the top and takes the first one that accepts
// the call. Every SurveyedId is also a string, so the precise signature has
// to come before the general one, or it is never reached.

// A surveyed id always has a height.
export function heightOf(id: SurveyedId): number
// Any other id may not have been surveyed.
export function heightOf(id: string): number | undefined
export function heightOf(id: string): number | undefined {
  return heights[id]
}

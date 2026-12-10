// 23.2 Missing is not undefined
//
// A landmark's elevation is optional: it is missing until someone has
// measured it. The old ledger writes every column, so an unmeasured height
// arrives as `undefined`, and two functions here copy that `undefined` into
// the record. The record then says "undefined m", and laying it over a good
// record wipes out a height that was measured.
//
// This folder's tsconfig.json has "exactOptionalPropertyTypes" on, and tsc
// reports both functions:
//
//   npx tsc -p exercises/ch23/e02-missing-or-undefined
//
// Fix fromLedger and unmeasured so that a landmark with no elevation has no
// `elevation` property at all. Do not change the Landmark type: under this
// flag, `elevation?: number` already says exactly what the Guild means.
// An elevation of 0 is a measurement (Greywater Mouth is at sea level).

export type Landmark = {
  id: string
  name: string
  /** Metres above sea level. Missing until it has been measured. */
  elevation?: number
}

/** A row of the old ledger: every column is present, measured or not. */
export type LedgerRow = { id: string; name: string; elevation: number | undefined }

/** A landmark record from a row of the old ledger. */
export function fromLedger(row: LedgerRow): Landmark {
  return { id: row.id, name: row.name, elevation: row.elevation }
}

/** A copy of a landmark with its elevation struck out. The original is not changed. */
export function unmeasured(landmark: Landmark): Landmark {
  return { ...landmark, elevation: undefined }
}

/** A landmark with corrections from the field laid over it. */
export function corrected(landmark: Landmark, corrections: Partial<Landmark>): Landmark {
  return { ...landmark, ...corrections }
}

/** "Mount Corrin, 2914 m" or "Lake Sedge, not yet measured". */
export function describe(landmark: Landmark): string {
  if ('elevation' in landmark) return `${landmark.name}, ${landmark.elevation} m`
  return `${landmark.name}, not yet measured`
}

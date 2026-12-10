// 23.2 Missing is not undefined: a reference solution.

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
  const landmark: Landmark = { id: row.id, name: row.name }
  // Compare with undefined, not truthiness: 0 is a real elevation.
  if (row.elevation !== undefined) landmark.elevation = row.elevation
  return landmark
}

/** A copy of a landmark with its elevation struck out. The original is not changed. */
export function unmeasured(landmark: Landmark): Landmark {
  // Destructuring takes the property out; the rest has no `elevation` key.
  const { elevation: _struckOut, ...rest } = landmark
  return rest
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

// 13.2 A reading, or the reason there is none: a reference solution.

export type Reason = 'cloud' | 'instrument' | 'access'

/**
 * A measured reading has a value and no reason. A missing one has a reason
 * and no value. Nothing else is a Reading.
 */
export type Reading =
  | { station: string; status: 'measured'; value: number }
  | { station: string; status: 'missing'; reason: Reason }

export function report(reading: Reading): string {
  if (reading.status === 'measured') return `${reading.station}: ${reading.value} m`
  // Only the missing shape is left, so reading.reason exists here.
  return `${reading.station}: no reading (${reading.reason})`
}

export function mean(readings: readonly Reading[]): number | undefined {
  let total = 0
  let count = 0
  for (const reading of readings) {
    // No second test for undefined: a measured reading always has its value.
    if (reading.status === 'measured') {
      total += reading.value
      count += 1
    }
  }
  return count === 0 ? undefined : total / count
}

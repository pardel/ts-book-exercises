// 13.2 A reading, or the reason there is none
//
// A station's reading is either measured, and has a value in metres, or
// missing, and has a reason: cloud, a broken instrument, or no access. The
// Reading below allows both at once, and neither: a measured reading with no
// value, or a value together with a reason for not having one.
//
//   1. Declare and export a type Reason: 'cloud' | 'instrument' | 'access'.
//   2. Replace Reading with a union of two shapes that share `station`
//      (text) and are told apart by `status`:
//        - status 'measured', with value: a number;
//        - status 'missing', with reason: a Reason.
//      A reading that is neither, or both, should no longer compile.
//   3. Rewrite the two functions for the new shape. Their results stay the
//      same:
//        - report(reading) is "Wenlow Pass: 1873 m" or
//          "Harrow Pike: no reading (cloud)";
//        - mean(readings) is the mean of the measured values, or undefined
//          when nothing was measured.
//
//   npx tsc -p exercises/ch13/e02-readings

export interface Reading {
  station: string
  measured: boolean
  value?: number
  reason?: string
}

export function report(reading: Reading): string {
  if (reading.measured) return `${reading.station}: ${reading.value} m`
  return `${reading.station}: no reading (${reading.reason})`
}

export function mean(readings: readonly Reading[]): number | undefined {
  let total = 0
  let count = 0
  for (const reading of readings) {
    if (reading.measured && reading.value !== undefined) {
      total += reading.value
      count += 1
    }
  }
  return count === 0 ? undefined : total / count
}

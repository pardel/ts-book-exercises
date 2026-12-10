// 9.5 Seal: the empty ledger
//
// The Archive office's ledger reader, as submitted for the Guild's seal.
// The nightly summary (main.js) has said "Ironfell: 0 entries" for weeks,
// although ledgers/ironfell.json is there, with three entries and one
// mistake in it. Fix readLedger, so that:
//
//   - a ledger that has not been filed yet (no such file) is still an
//     empty list: that part of the party's reasoning was right;
//   - any other failure reaches the caller as an error: a file that is not
//     valid JSON, a file that does not hold a list, a folder where the file
//     should be.
//
// Do not change the ledgers: the summary must say what is wrong with them.
// Run it with: npm run field 9.5

import { readFileSync } from 'node:fs'

export function readLedger(file) {
  try {
    const entries = JSON.parse(readFileSync(file, 'utf8'))
    return entries.sort((a, b) => b.elevation - a.elevation)
  } catch (error) {
    return []
  }
}

export function summary(party, file) {
  const entries = readLedger(file)
  return `${party}: ${entries.length} entries`
}

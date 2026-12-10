// 9.5 Seal: the empty ledger. A reference solution.

import { readFileSync } from 'node:fs'

export function readLedger(file) {
  try {
    const entries = JSON.parse(readFileSync(file, 'utf8'))
    return entries.sort((a, b) => b.elevation - a.elevation)
  } catch (error) {
    // The one failure this function knows how to handle: no ledger yet.
    if (error.code === 'ENOENT') return []
    // Everything else is news to the caller. Rethrow it as it is, or wrap it:
    // throw new Error(`The ledger ${file} could not be read`, { cause: error })
    throw error
  }
}

export function summary(party, file) {
  const entries = readLedger(file)
  return `${party}: ${entries.length} entries`
}

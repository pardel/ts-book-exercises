// The nightly summary of the parties' ledgers. You do not need to change
// this file. The Northern Sounds party has not filed a ledger yet.
import { join } from 'node:path'
import { summary } from './ledger.js'

// The ledgers folder next to this file, wherever the script is run from.
const folder = join(import.meta.dirname, 'ledgers')

const parties = [
  ['Coastal', 'coastal.json'],
  ['Ironfell', 'ironfell.json'],
  ['Northern Sounds', 'northern.json'],
]

for (const [party, file] of parties) {
  try {
    console.log(summary(party, join(folder, file)))
  } catch (error) {
    // The top of a program is the place to report what nothing below it
    // could handle: say so, and make the exit code say so too.
    console.log(`${party}: the ledger could not be read. ${error.message}`)
    process.exitCode = 1
  }
}

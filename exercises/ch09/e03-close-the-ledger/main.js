// Makes one entry that works and one that does not. You do not need to
// change this file.
import { Ledger } from './ledger.js'
import { withLedger } from './with-ledger.js'

const ledger = new Ledger()

const count = await withLedger(ledger, async (open) => {
  open.write('Mount Corrin: 2914 m')
  return open.lines.length
})
console.log(`${count} line written. Ledger open: ${ledger.isOpen}`)

try {
  await withLedger(ledger, async (open) => {
    open.write('Harrow Pike: 2451 m')
    throw new Error('The ink has frozen')
  })
} catch (error) {
  console.log(`Failed: ${error.message}. Ledger open: ${ledger.isOpen}`)
}

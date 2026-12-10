// Fills a ledger in and prints it. You do not need to change this file.
import { Ledger } from './ledger.js'

const ledger = new Ledger()

console.log('Rope:', ledger.add('Rope, 60 m', 18))
console.log('Mule hire:', ledger.add('Mule hire', 42))
console.log('Borrowed rope:', ledger.add('Rope, borrowed', 0))
console.log('A cost typed as text:', ledger.add('Lamp oil', '6'))
console.log('A refund entered as a cost:', ledger.add('Refund', -5))

console.log(ledger.entries)
console.log(`Total: ${ledger.total} crowns`)

// Saves a ledger as JSON text and restores it. You do not need to change this file.
import { Ledger } from './ledger.js'

const ledger = new Ledger('Wenlow Pass survey')
ledger.add('Rope, 60 m', 18)
ledger.add('Mule hire', 42)

const text = JSON.stringify(ledger)
console.log('Saved:', text)

const restored = Ledger.fromJSON(JSON.parse(text))
console.log('Restored a Ledger:', restored instanceof Ledger)
console.log(`${restored.expedition}: ${restored.entries.length} entries, ${restored.total} crowns`)

// Enters the quartermaster's list. You do not need to change this file.
import { enterPaid } from './purchases.js'

const purchases = [
  { item: 'Mule hire', cost: 42, paid: true },
  { item: 'Rope, 60 m', cost: 18, paid: true },
  { item: 'Ice axes', cost: 30, paid: false },
  { item: 'Lamp oil', cost: 6, paid: true },
]

const ledger = enterPaid(purchases)
console.log(`Paid purchases: ${ledger.total} crowns`)

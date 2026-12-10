// 6.4 Seal: the lost ledger
//
// The Ironfell party's script for entering the quartermaster's purchases in
// the expedition's ledger, as submitted for the Guild's seal. Only purchases
// that have been paid for go in the ledger. Run it (npm run field 6.4) and
// it stops with:
//
//   TypeError: Cannot read properties of undefined (reading '#entries')
//
// The error is reported inside record, and record is not what is wrong.
// Fix the line that is, so that main.js prints:
//
//   Paid purchases: 66 crowns
//
// Leave the Ledger class as it is.

class Ledger {
  #entries = []

  record(entry) {
    this.#entries.push(entry)
  }

  get total() {
    return this.#entries.reduce((sum, entry) => sum + entry.cost, 0)
  }
}

function isPaid(purchase) {
  return purchase.paid === true
}

export function enterPaid(purchases) {
  const ledger = new Ledger()
  const paid = purchases.filter(isPaid)
  paid.forEach(ledger.record)
  return ledger
}

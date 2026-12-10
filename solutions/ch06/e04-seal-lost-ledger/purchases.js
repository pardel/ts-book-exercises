// 6.4 Seal: the lost ledger. A reference solution.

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
  // The arrow function calls record as a method of ledger, so `this` is the
  // ledger. paid.forEach(ledger.record.bind(ledger)) would do as well.
  paid.forEach((purchase) => ledger.record(purchase))
  return ledger
}

// 6.2 Save and restore: a reference solution.

export class Ledger {
  #entries = []

  constructor(expedition) {
    this.expedition = expedition
  }

  // A static method belongs to the class, not to each ledger: there is no
  // ledger yet when it is called. It builds one through the same door as
  // everyone else, add, so the saved data is checked on the way in.
  static fromJSON(data) {
    const ledger = new Ledger(data.expedition)
    for (const entry of data.entries) {
      ledger.add(entry.item, entry.cost)
    }
    return ledger
  }

  add(item, cost) {
    if (typeof item !== 'string' || item === '') return false
    if (typeof cost !== 'number' || Number.isNaN(cost) || cost < 0) return false
    this.#entries.push({ item, cost })
    return true
  }

  get total() {
    let sum = 0
    for (const entry of this.#entries) sum += entry.cost
    return sum
  }

  get entries() {
    return this.#entries.map((entry) => ({ ...entry }))
  }

  // JSON.stringify calls this and saves what it returns. The entries getter
  // hands out copies, so the private array stays private.
  toJSON() {
    return { expedition: this.expedition, entries: this.entries }
  }
}

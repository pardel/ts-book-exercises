// The ledger from exercise 6.1. You do not need to change this file.
export class Ledger {
  #entries = []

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
}

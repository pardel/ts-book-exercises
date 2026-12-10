// 6.1 The ledger: a reference solution.

export class Ledger {
  // A private field. Only code inside this class body can name it.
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

  // A new array of new objects: the caller can do what it likes with them.
  get entries() {
    return this.#entries.map((entry) => ({ ...entry }))
  }
}

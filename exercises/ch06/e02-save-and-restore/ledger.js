// 6.2 Save and restore
//
// A ledger has to outlast the script that filled it in. The plan is to save
// it as JSON text when an expedition leaves, and to make a ledger from that
// text again when it returns. Today neither half works:
//
//   JSON.stringify(ledger)    is '{"expedition":"Wenlow Pass survey"}'
//                             The entries are private, so JSON never sees them.
//   JSON.parse(text)          is a plain object. It is not a Ledger: it has
//                             no add method and no total.
//
// Add two things to the class.
//
// 1. A method, toJSON(), which returns a plain object with what should be
//    saved. JSON.stringify calls it for you, if it is there:
//
//      { expedition: 'Wenlow Pass survey', entries: [{ item: 'Rope, 60 m', cost: 18 }] }
//
// 2. A static method, fromJSON(data), which takes a plain object of that
//    shape and returns a new Ledger for the same expedition with the same
//    entries. It belongs to the class, and is called on the class:
//
//      const ledger = Ledger.fromJSON(JSON.parse(text))
//
//    Put the entries in with add, so that an entry the bursar would refuse
//    is left out, even if a damaged file has one in it.
//
// main.js saves a ledger and restores it: npm run field 6.2

export class Ledger {
  #entries = []

  constructor(expedition) {
    this.expedition = expedition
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
}

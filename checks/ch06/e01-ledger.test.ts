import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch06/e01-ledger'

const show = (value: unknown) => (value === undefined ? 'undefined' : typeof value === 'number' ? String(value) : JSON.stringify(value))

/** The Ledger class, and a new ledger that has the methods the exercise asks for. */
async function setUp() {
  const Ledger = exported<new () => any>(await load(dir, 'ledger.js'), 'Ledger', 'ledger.js')
  const fresh = () => {
    const ledger = new Ledger()
    mark(typeof ledger.add === 'function', 'A ledger should have an add method, and new Ledger().add is not a function. Methods are written in the class body: add(item, cost) { … }')
    // The rest of each test reads total and entries, so say what is wrong with them here.
    mark(typeof ledger.total !== 'function', 'ledger.total should be read without parentheses, and it is a method. Write it as a getter: get total() { … }')
    mark(typeof ledger.entries !== 'function', 'ledger.entries should be read without parentheses, and it is a method. Write it as a getter: get entries() { … }')
    mark(typeof ledger.total === 'number', `A new ledger's total should be 0, and it is ${show(ledger.total)}. Write a getter that adds up the costs: get total() { … }`)
    mark(Array.isArray(ledger.entries), `A new ledger's entries should be an empty array, and they are ${show(ledger.entries)}. Write a getter: get entries() { … }`)
    return ledger
  }
  return { Ledger, fresh }
}

test('6.1 add records an entry and returns true', async () => {
  const { fresh } = await setUp()
  const ledger = fresh()
  const first = ledger.add('Rope, 60 m', 18)
  mark(first === true, `ledger.add('Rope, 60 m', 18) should return true, and it returns ${show(first)}.`)
  mark(ledger.add('Mule hire', 42) === true, "ledger.add('Mule hire', 42) should return true.")
  mark(typeof ledger.total !== 'function', 'ledger.total should be read without parentheses, and it is a method. Write it as a getter: get total() { … }')
  mark(ledger.total === 60, `After entries of 18 and 42 crowns, ledger.total should be 60, and it is ${show(ledger.total)}.`)
  mark(Array.isArray(ledger.entries), `ledger.entries should be an array of the entries, and it is ${show(ledger.entries)}. Write a getter: get entries() { … }`)
  const want = '[{"item":"Rope, 60 m","cost":18},{"item":"Mule hire","cost":42}]'
  mark(JSON.stringify(ledger.entries) === want, `ledger.entries should be\n  ${want}\nand it is\n  ${JSON.stringify(ledger.entries)}`)
})

test('6.1 a new ledger is empty, and a cost of 0 is allowed', async () => {
  const { fresh } = await setUp()
  const ledger = fresh()
  mark(ledger.total === 0, `A new ledger's total should be 0, and it is ${show(ledger.total)}.`)
  mark(Array.isArray(ledger.entries) && ledger.entries.length === 0, `A new ledger's entries should be an empty array, and they are ${show(ledger.entries)}.`)
  const lent = ledger.add('Rope, borrowed', 0)
  mark(lent === true, `ledger.add('Rope, borrowed', 0) should return true, and it returns ${show(lent)}. A cost of 0 is a real cost: test for what is wrong with a cost, not for whether it is truthy.`)
  mark(ledger.entries.length === 1, 'An entry with a cost of 0 should be recorded.')
})

test('6.1 add refuses a bad entry, returns false and records nothing', async () => {
  const { fresh } = await setUp()
  const ledger = fresh()
  ledger.add('Rope, 60 m', 18)
  const bad: Array<[unknown, unknown, string]> = [
    ['Lamp oil', '6', 'the cost is text, not a number'],
    ['Refund', -5, 'the cost is less than 0'],
    ['Chain', NaN, 'the cost is NaN'],
    ['Mule hire', undefined, 'there is no cost'],
    ['Porter', null, 'the cost is null'],
    ['', 12, 'the item is an empty string'],
    [undefined, 12, 'there is no item'],
    [42, 12, 'the item is a number, not a string'],
  ]
  for (const [item, cost, why] of bad) {
    const got = ledger.add(item, cost)
    mark(got === false, `ledger.add(${show(item)}, ${show(cost)}) should return false, because ${why}. It returns ${show(got)}.`)
    mark(ledger.entries.length === 1 && ledger.total === 18, `ledger.add(${show(item)}, ${show(cost)}) should record nothing, because ${why}. The ledger had one entry of 18 crowns, and now has ${ledger.entries.length} with a total of ${show(ledger.total)}.`)
  }
})

test('6.1 the entries cannot be changed from outside', async () => {
  const { fresh } = await setUp()
  const ledger = fresh()
  ledger.add('Rope, 60 m', 18)

  const keys = Object.keys(ledger)
  mark(keys.length === 0, `A ledger should have no public properties of its own, and it has: ${keys.join(', ')}. Anyone can change a public property. Keep the entries in a private field: #entries = []`)

  ledger.entries.push({ item: 'A night at the Fellmouth inn', cost: 900 })
  mark(ledger.entries.length === 1 && ledger.total === 18, 'ledger.entries.push(…) changed the ledger. The entries getter should return a new array, not the private one.')

  ledger.entries[0].cost = 0
  mark(ledger.total === 18, `ledger.entries[0].cost = 0 changed the ledger's total to ${show(ledger.total)}. A new array is not enough if it holds the same objects: copy each entry too, with { ...entry }.`)

  for (const property of ['total', 'entries']) {
    try {
      ledger[property] = property === 'total' ? 1 : []
    } catch {
      // In a module, assigning to a property that has only a getter throws. That is fine.
    }
  }
  mark(ledger.total === 18, `Assigning to ledger.total changed it to ${show(ledger.total)}. It should be a getter with no setter, worked out from the entries.`)
  mark(ledger.entries.length === 1, 'Assigning to ledger.entries replaced the entries. It should be a getter with no setter.')
})

test('6.1 every ledger has entries of its own', async () => {
  const { fresh } = await setUp()
  const wenlow = fresh()
  const sedge = fresh()
  wenlow.add('Rope, 60 m', 18)
  mark(sedge.entries.length === 0 && sedge.total === 0, `An entry added to one ledger appeared in another, which now has ${sedge.entries.length} ${sedge.entries.length === 1 ? 'entry' : 'entries'} and a total of ${show(sedge.total)}. Each ledger needs its own array: a field in the class body (#entries = []) is created afresh for every new Ledger().`)
  sedge.add('Boat hire', 30)
  mark(wenlow.total === 18 && sedge.total === 30, `Two ledgers with entries of 18 and 30 crowns should have totals of 18 and 30. They have ${show(wenlow.total)} and ${show(sedge.total)}.`)
})

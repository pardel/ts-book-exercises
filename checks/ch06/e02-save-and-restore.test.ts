import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch06/e02-save-and-restore'

const show = (value: unknown) => (value === undefined ? 'undefined' : typeof value === 'number' ? String(value) : JSON.stringify(value))

async function setUp() {
  const Ledger = exported<any>(await load(dir, 'ledger.js'), 'Ledger', 'ledger.js')
  const wenlow = new Ledger('Wenlow Pass survey')
  wenlow.add('Rope, 60 m', 18)
  wenlow.add('Mule hire', 42)
  return { Ledger, wenlow }
}

const SAVED = '{"expedition":"Wenlow Pass survey","entries":[{"item":"Rope, 60 m","cost":18},{"item":"Mule hire","cost":42}]}'

test('6.2 JSON.stringify saves the expedition and its entries', async () => {
  const { Ledger, wenlow } = await setUp()
  mark(typeof wenlow.toJSON === 'function', 'A ledger should have a toJSON method. JSON.stringify calls it, when it is there, and saves what it returns.')
  const text = JSON.stringify(wenlow)
  let saved: any
  try {
    saved = JSON.parse(text)
  } catch {
    mark(false, `JSON.stringify(ledger) should be JSON text for an object, and it is ${show(text)}. toJSON returns a plain object, not text: JSON.stringify does the rest.`)
  }
  mark(typeof saved === 'object' && saved !== null, `JSON.stringify(ledger) should be JSON text for an object, and it is ${show(text)}. toJSON returns a plain object, not text: JSON.stringify does the rest.`)
  mark(saved.expedition === 'Wenlow Pass survey', `The saved ledger should have expedition: "Wenlow Pass survey", and it has ${show(saved.expedition)}.`)
  mark(JSON.stringify(saved.entries) === JSON.stringify(JSON.parse(SAVED).entries), `The saved ledger should have the two entries, and its entries are ${show(saved.entries)}.`)
  mark(Object.keys(saved).sort().join() === 'entries,expedition', `The saved ledger should have expedition and entries and nothing else. It has: ${Object.keys(saved).join(', ')}`)

  const empty = JSON.parse(JSON.stringify(new Ledger('Lake Sedge soundings')))
  mark(Array.isArray(empty.entries) && empty.entries.length === 0, `A ledger with no entries should be saved with entries: [], and it is saved as ${show(empty)}.`)
})

test('6.2 toJSON does not hand out the private array', async () => {
  const { wenlow } = await setUp()
  mark(typeof wenlow.toJSON === 'function', 'A ledger should have a toJSON method.')
  const saved = wenlow.toJSON()
  mark(typeof saved === 'object' && saved !== null && Array.isArray(saved.entries), `toJSON should return a plain object with the expedition and an array of entries, and it returns ${show(saved)}.`)
  saved.entries.push({ item: 'A night at the Fellmouth inn', cost: 900 })
  mark(wenlow.total === 60, 'Adding to the entries that toJSON returned changed the ledger itself. Return copies, as the entries getter does: entries: this.entries')
})

test('6.2 fromJSON is a static method that makes a real Ledger', async () => {
  const { Ledger, wenlow } = await setUp()
  mark(typeof Ledger.fromJSON === 'function', `Ledger.fromJSON should be a function, and it is ${typeof Ledger.fromJSON}.${typeof wenlow.fromJSON === 'function' ? ' You have written it as an ordinary method, which needs a ledger to be called on. Put static in front of it, so that it belongs to the class.' : ' Write it in the class body with static in front: static fromJSON(data) { … }'}`)
  mark(wenlow.fromJSON === undefined, 'fromJSON should be on the class only: Ledger.fromJSON exists, and so does ledger.fromJSON. A static method is not inherited by the instances.')

  const restored = Ledger.fromJSON(JSON.parse(SAVED))
  mark(restored instanceof Ledger, `Ledger.fromJSON should return a Ledger made with new Ledger(…), and it returns ${show(restored)}, which is not an instance of Ledger. A plain object has the data and none of the methods.`)
  mark(restored.expedition === 'Wenlow Pass survey', `The restored ledger's expedition should be "Wenlow Pass survey", and it is ${show(restored.expedition)}.`)
  mark(restored.total === 60, `The restored ledger's total should be 60, and it is ${show(restored.total)}.`)
  mark(JSON.stringify(restored.entries) === JSON.stringify(JSON.parse(SAVED).entries), `The restored ledger should have the two saved entries, and it has ${show(restored.entries)}.`)
})

test('6.2 a ledger survives being saved and restored, as a separate ledger', async () => {
  const { Ledger, wenlow } = await setUp()
  mark(typeof Ledger.fromJSON === 'function', 'Ledger.fromJSON should be a static method.')
  const restored = Ledger.fromJSON(JSON.parse(JSON.stringify(wenlow)))
  mark(restored instanceof Ledger, 'Ledger.fromJSON(JSON.parse(JSON.stringify(ledger))) should be a Ledger.')
  mark(restored !== wenlow, 'fromJSON should make a new ledger, not return an existing one.')
  mark(JSON.stringify(restored) === JSON.stringify(wenlow), `A ledger that is saved, restored and saved again should give the same text both times. First:\n  ${JSON.stringify(wenlow)}\nSecond:\n  ${JSON.stringify(restored)}`)
  restored.add('Lamp oil', 6)
  mark(wenlow.total === 60 && restored.total === 66, `Adding to the restored ledger should not change the one it was saved from. Their totals should be 60 and 66, and they are ${show(wenlow.total)} and ${show(restored.total)}.`)
})

test('6.2 fromJSON leaves out entries the bursar would refuse', async () => {
  const { Ledger } = await setUp()
  mark(typeof Ledger.fromJSON === 'function', 'Ledger.fromJSON should be a static method.')
  const damaged = {
    expedition: 'Harrow Pike ascent',
    entries: [
      { item: 'Rope, 60 m', cost: 18 },
      { item: 'Refund', cost: -5 },
      { item: 'Lamp oil', cost: '6' },
      { item: 'Chain', cost: 9 },
    ],
  }
  const restored = Ledger.fromJSON(damaged)
  mark(restored instanceof Ledger, 'Ledger.fromJSON should return a Ledger.')
  mark(restored.entries.length === 2 && restored.total === 27, `From a damaged file with two good entries (18 and 9 crowns), one with a cost of -5 and one with a cost of "6", fromJSON should keep the two good ones. It kept ${restored.entries.length}, with a total of ${show(restored.total)}. Put each entry in with add, which already knows what to refuse.`)
})

import { test } from 'vitest'
import { exported, load, mark, run } from '../support/survey.ts'

const dir = 'exercises/ch06/e04-seal-lost-ledger'

const purchases = [
  { item: 'Mule hire', cost: 42, paid: true },
  { item: 'Rope, 60 m', cost: 18, paid: true },
  { item: 'Ice axes', cost: 30, paid: false },
  { item: 'Lamp oil', cost: 6, paid: true },
]

/** Call enterPaid, and explain the error if the ledger is still lost. */
function enter(enterPaid: (list: object[]) => any, list: object[]) {
  try {
    return enterPaid(list)
  } catch (error) {
    const message = (error as Error).message
    const lost = /Cannot read properties of undefined/.test(message)
    mark(false, `enterPaid threw: ${(error as Error).name}: ${message}${lost ? '\nrecord was called with no ledger: its `this` was undefined. The error is reported inside record, and the mistake is on the line that hands record to something else to call.' : ''}`)
  }
}

test('6.4 the paid purchases are entered in the ledger', async () => {
  const enterPaid = exported(await load(dir, 'purchases.js'), 'enterPaid', 'purchases.js')
  const ledger = enter(enterPaid, purchases)
  mark(typeof ledger === 'object' && ledger !== null, `enterPaid should return the ledger, and it returns ${JSON.stringify(ledger)}.`)
  mark(ledger.total === 66, `The paid purchases cost 42, 18 and 6 crowns, so the ledger's total should be 66, and it is ${ledger.total}.`)
})

test('6.4 every list gets a ledger of its own', async () => {
  const enterPaid = exported(await load(dir, 'purchases.js'), 'enterPaid', 'purchases.js')
  const first = enter(enterPaid, [{ item: 'Boat hire', cost: 30, paid: true }])
  const second = enter(enterPaid, [{ item: 'Chain', cost: 9, paid: true }, { item: 'Chalk', cost: 1, paid: true }])
  mark(first !== second, 'enterPaid should make a new ledger each time it is called.')
  mark(first.total === 30, `A list with one paid purchase of 30 crowns should give a ledger with a total of 30, and it gives ${first.total}.`)
  mark(second.total === 10, `A list with paid purchases of 9 and 1 crowns should give a ledger with a total of 10, and it gives ${second.total}.`)
  const none = enter(enterPaid, [{ item: 'Ice axes', cost: 30, paid: false }])
  mark(none.total === 0, 'A list with nothing paid for should give an empty ledger, with a total of 0.')
})

test('6.4 main.js prints the total', () => {
  const { stdout, stderr, status } = run(dir, 'main.js')
  mark(!/TypeError/.test(stderr), `main.js still stops with an error:\n${stderr.split('\n').filter((line) => /TypeError/.test(line)).join('\n')}`)
  mark(status === 0, `main.js stopped with an error:\n${stderr.trim()}`)
  mark(stdout.trim() === 'Paid purchases: 66 crowns', `main.js should print\n  Paid purchases: 66 crowns\nand it prints\n  ${stdout.trim() || '(nothing)'}`)
})

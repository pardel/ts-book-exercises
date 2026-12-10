import { test } from 'vitest'
import { outcome, show, told } from '../support/ch08.ts'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch09/e03-close-the-ledger'

/** A ledger that writes down what happens to it, in order. */
function ledger() {
  const events: string[] = []
  return {
    events,
    isOpen: false,
    open() {
      this.isOpen = true
      events.push('ledger opened')
    },
    close() {
      this.isOpen = false
      events.push('ledger closed')
    },
  }
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const closes = (events: string[]) => events.filter((event) => event === 'ledger closed').length

/** Call withLedger. It should hand back a promise whatever the work does, and never throw at its caller. */
function start(withLedger: Function, book: ReturnType<typeof ledger>, work: Function): unknown {
  try {
    return withLedger(book, work)
  } catch (error) {
    mark(
      false,
      `withLedger threw ${show(error)} at its caller, instead of returning a promise that rejects with it, and the ledger was closed ${closes(book.events)} times. The work may throw before it returns a promise at all. An async function turns that into a rejection, and try and finally deal with both.`,
    )
  }
}

test('9.3 when the work succeeds, the ledger is closed and the result returned', async () => {
  const withLedger = exported(await load(dir, 'with-ledger.js'), 'withLedger', 'with-ledger.js')
  const book = ledger()
  const result = await outcome(
    start(withLedger, book, async (open?: { isOpen: boolean }) => {
      book.events.push(open === undefined ? 'work began, without being given the ledger' : open.isOpen ? 'work began' : 'work began, with the ledger not open')
      await pause(10)
      book.events.push('work finished')
      return 'three lines'
    }),
  )
  mark(result.status === 'fulfilled' && result.value === 'three lines', `withLedger should fulfil with what the work returned, 'three lines', and it ${told(result)}.`)
  mark(closes(book.events) <= 1, `The ledger should be closed once, and it was closed ${closes(book.events)} times. A finally block runs after the try block whether it returned or threw, so the close belongs there and nowhere else.`)
  const advice = book.events.some((event) => event.includes('without being given'))
    ? 'The work needs the ledger: call work(ledger).'
    : book.events.some((event) => event.includes('not open'))
      ? 'Open the ledger before the work is called.'
      : 'work is async: the ledger must stay open until its promise has settled, which takes an await inside the try.'
  mark(
    book.events.join(', ') === 'ledger opened, work began, work finished, ledger closed',
    `The ledger should be opened, used and then closed. This is what happened, in order:\n  ${book.events.join('\n  ')}\n${advice}`,
  )
})

test('9.3 when the work throws, the ledger is still closed, and the error still arrives', async () => {
  const withLedger = exported(await load(dir, 'with-ledger.js'), 'withLedger', 'with-ledger.js')
  const book = ledger()
  const frozen = new Error('The ink has frozen')
  const result = await outcome(
    start(withLedger, book, () => {
      throw frozen
    }),
  )
  mark(closes(book.events) > 0, 'The work threw an error, and the ledger was left open. Closing it belongs in a finally block, which runs whether the try block returns or throws.')
  mark(closes(book.events) === 1, `The ledger should be closed once, and it was closed ${closes(book.events)} times.`)
  mark(
    result.status === 'rejected',
    `The work threw "The ink has frozen", and withLedger ${told(result)}. The caller has to know that the entry was not made: do not catch the error, or rethrow it if you do.`,
  )
  mark(result.status === 'rejected' && result.reason === frozen, `withLedger should reject with the very error the work threw, and it ${told(result)}.`)
})

test('9.3 when the work rejects later, the ledger is closed after it, and the error still arrives', async () => {
  const withLedger = exported(await load(dir, 'with-ledger.js'), 'withLedger', 'with-ledger.js')
  const book = ledger()
  const lost = new Error('The scout lost the page')
  const result = await outcome(
    start(withLedger, book, async () => {
      book.events.push('work began')
      await pause(10)
      book.events.push('work failed')
      throw lost
    }),
  )
  mark(closes(book.events) === 1, `The work's promise rejected, and the ledger was closed ${closes(book.events)} times. It should be closed once, whatever happens.`)
  mark(
    book.events.join(', ') === 'ledger opened, work began, work failed, ledger closed',
    `The ledger should be closed after the work has failed, not while it is still going on. This is what happened, in order:\n  ${book.events.join('\n  ')}\n\`return work(ledger)\` leaves the try block at once, with a promise that is still pending. \`return await work(ledger)\` stays until it settles.`,
  )
  mark(result.status === 'rejected' && result.reason === lost, `withLedger should reject with the error the work rejected with, and it ${told(result)}.`)
})

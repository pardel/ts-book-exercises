import { test } from 'vitest'
import { allSentFirst, isPromise, outcome, party, show, told, watch } from '../support/ch08.ts'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch08/e02-gather'

// The first scout on the list is the last one back.
const plan = {
  corrin: { ms: 45, report: { id: 'corrin', elevation: 2914 } },
  harrow: { ms: 30, report: { id: 'harrow', elevation: 2451 } },
  wenlow: { ms: 15, report: { id: 'wenlow', elevation: 1873 } },
}
const ids = Object.keys(plan)

test('8.2 gather returns the reports in the order of the ids', async () => {
  const gather = exported(await load(dir, 'gather.js'), 'gather', 'gather.js')
  const { scout } = party(plan)
  const promise = gather(ids, scout)
  mark(isPromise(promise), `gather should return a promise, and it returned ${show(promise)}.`)
  const result = await outcome(promise)
  mark(result.status === 'fulfilled', `gather(['corrin', 'harrow', 'wenlow'], scout) should fulfil with three reports, and it ${told(result)}.`)
  const reports = result.value
  mark(Array.isArray(reports), `gather should fulfil with an array of reports, and it fulfilled with ${show(reports)}.`)
  mark(!reports.some(isPromise), 'gather fulfilled with an array of promises, not reports. The promises still have to be waited for: that is what Promise.all does.')
  mark(reports.length === 3, `gather should fulfil with one report for each id, 3 of them, and it fulfilled with ${reports.length}.`)
  mark(
    reports.every((report: { id?: string }) => typeof report?.id === 'string'),
    `gather should fulfil with the scouts' own reports, such as ${show(plan.corrin.report)}, and the first thing in its array is ${show(reports[0])}.`,
  )
  const got = reports.map((report: { id?: string }) => report?.id)
  mark(
    got.join() !== 'wenlow,harrow,corrin',
    'The reports are in the order in which the scouts came back (wenlow, harrow, corrin), not in the order of the ids (corrin, harrow, wenlow). Promise.all keeps the order of the array it is given.',
  )
  mark(got.join() === ids.join(), `The reports should be in the order of the ids, ${ids.join(', ')}, and they are ${got.join(', ')}.`)
  mark(reports[0].elevation === 2914, `The first report should be the scout's own report for corrin, and it is ${show(reports[0])}.`)
})

test('8.2 every scout is sent before the first one is back', async () => {
  const gather = exported(await load(dir, 'gather.js'), 'gather', 'gather.js')
  const { scout, log } = party(plan)
  await outcome(gather(ids, scout))
  const sent = log.filter((event) => event.startsWith('sent ')).length
  mark(sent === 3, `gather should send one scout for each id, 3 of them, and it sent ${sent}.`)
  mark(
    allSentFirst(log),
    `gather waits for one scout before it sends the next. This is what happened, in order:\n  ${log.join('\n  ')}\nCall scout for every id first, and only then wait for the promises.`,
  )
})

test('8.2 gather rejects when a scout fails, and copes with an empty list', async () => {
  const gather = exported(await load(dir, 'gather.js'), 'gather', 'gather.js')
  const { scout } = party({ ...plan, harrow: { ms: 10, error: 'Rockfall on the east ridge' } })
  const { result: failed, unhandled } = await watch(() => gather(ids, scout))
  mark(
    !unhandled.length,
    'The scout to harrow failed while the scout to corrin was still out, and the promise for harrow rejected with nothing listening to it. Node stops a program for that, even inside a try block. Hand every promise to Promise.all, which listens to all of them from the start, rather than awaiting them one after another.',
  )
  mark(
    failed.status === 'rejected' && failed.reason?.message === 'Rockfall on the east ridge',
    `When the scout to harrow fails, gather's promise should reject with that scout's error, and it ${told(failed)}.`,
  )
  const none = await outcome(gather([], scout))
  mark(none.status === 'fulfilled' && Array.isArray(none.value) && none.value.length === 0, `gather([], scout) should fulfil with an empty array, and it ${told(none)}.`)
})

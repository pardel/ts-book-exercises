import { test } from 'vitest'
import { allSentFirst, isPromise, outcome, party, show, told, watch } from '../support/ch08.ts'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch08/e03-roll-call'

const corrin = { id: 'corrin', name: 'Mount Corrin', elevation: 2914 }
const wenlow = { id: 'wenlow', name: 'Wenlow Pass', elevation: 1873 }
const sedge = { id: 'sedge', name: 'Lake Sedge', elevation: 312 }

// The first scouts on the list are the last ones back.
const badDay = {
  corrin: { ms: 50, report: corrin },
  harrow: { ms: 40, error: 'Rockfall on the east ridge' },
  wenlow: { ms: 30, report: wenlow },
  ashby: { ms: 20, error: 'The ferry was not running' },
  sedge: { ms: 10, report: sedge },
}
const ids = Object.keys(badDay)

const isResult = (report: { status?: string } | undefined) => report?.status === 'fulfilled'
const RESULTS = 'reports holds the objects that allSettled returns, { status, value }. Each report is the `value` of a result whose status is "fulfilled".'

test('8.3 on a good day, everyone is on the roll and nobody is missing', async () => {
  const rollCall = exported(await load(dir, 'roll-call.js'), 'rollCall', 'roll-call.js')
  const { scout } = party({ corrin: { ms: 20, report: corrin }, sedge: { ms: 10, report: sedge } })
  const promise = rollCall(['corrin', 'sedge'], scout)
  mark(isPromise(promise), `rollCall should return a promise, and it returned ${show(promise)}.`)
  const result = await outcome(promise)
  mark(result.status === 'fulfilled', `rollCall(['corrin', 'sedge'], scout) should fulfil with the roll, and it ${told(result)}.`)
  const roll = result.value
  mark(Array.isArray(roll?.reports) && Array.isArray(roll?.missing), `The roll should be an object with two arrays, reports and missing, and it is ${show(roll)}.`)
  mark(!roll.reports.some(isResult), RESULTS)
  mark(
    roll.reports.length === 2 && roll.reports[0]?.id === 'corrin' && roll.reports[1]?.id === 'sedge',
    `With both scouts back, reports should hold the reports for corrin and sedge, in that order, and it is ${show(roll.reports)}.`,
  )
  mark(roll.missing.length === 0, `With both scouts back, missing should be empty, and it is ${show(roll.missing)}.`)
})

test('8.3 a scout who fails is listed as missing, and the others still report', async () => {
  const rollCall = exported(await load(dir, 'roll-call.js'), 'rollCall', 'roll-call.js')
  const { scout } = party(badDay)
  const { result, unhandled } = await watch(() => rollCall(ids, scout))
  mark(
    !unhandled.length,
    'A scout failed while an earlier one on the list was still out, and its promise rejected with nothing listening to it. Node stops a program for that, even inside a try block. Hand every promise to Promise.allSettled, which listens to all of them from the start, rather than awaiting them one after another.',
  )
  mark(
    result.status !== 'rejected',
    `Two of the five scouts failed, and rollCall rejected with the first failure (${show(result.status === 'rejected' ? result.reason : undefined)}), losing the three reports that did arrive. Promise.all rejects as soon as one promise does. Promise.allSettled waits for them all.`,
  )
  mark(result.status === 'fulfilled', `rollCall should fulfil with the roll, and it ${told(result)}.`)
  const roll = result.value
  mark(Array.isArray(roll?.reports) && Array.isArray(roll?.missing), `The roll should be an object with two arrays, reports and missing, and it is ${show(roll)}.`)

  mark(!roll.reports.some(isResult), RESULTS)
  const back = roll.reports.map((report: { id?: string }) => report?.id).join(', ')
  mark(back === 'corrin, wenlow, sedge', `reports should hold the reports for corrin, wenlow and sedge, in the order of the ids, and it holds: ${back || '(nothing)'}.`)
  mark(roll.reports[0].elevation === 2914, `Each entry in reports should be the scout's own report, and the first is ${show(roll.reports[0])}.`)

  const absent = roll.missing.map((entry: { id?: string }) => entry?.id).join(', ')
  mark(
    absent === 'harrow, ashby',
    `missing should have an entry for harrow and one for ashby, in the order of the ids, each with the scout's id, and the ids are: ${absent || '(nothing)'}. A result does not know which scout it came from: results[i] belongs to ids[i].`,
  )
  const reason = roll.missing[0].reason
  mark(typeof reason === 'string', `A missing scout's reason should be the message of its error, a string, and it is ${show(reason)}. The error is the result's \`reason\`.`)
  mark(reason === 'Rockfall on the east ridge', `The reason for harrow should be "Rockfall on the east ridge", and it is "${reason}".`)
  mark(roll.missing[1].reason === 'The ferry was not running', `The reason for ashby should be "The ferry was not running", and it is "${roll.missing[1].reason}".`)
})

test('8.3 every scout is sent at once, and a day when nobody returns is still a roll', async () => {
  const rollCall = exported(await load(dir, 'roll-call.js'), 'rollCall', 'roll-call.js')
  const { scout, log } = party(badDay)
  // watch, so that a rejection nobody listens to is kept out of Vitest's report: the check before this one explains it.
  await watch(() => rollCall(ids, scout))
  mark(
    allSentFirst(log),
    `rollCall waits for one scout before it sends the next. This is what happened, in order:\n  ${log.join('\n  ')}\nCall scout for every id first, and then wait for all the promises to settle.`,
  )

  const lost = party({ harrow: { ms: 10, error: 'Rockfall on the east ridge' }, ashby: { ms: 5, error: 'The ferry was not running' } })
  const { result } = await watch(() => rollCall(['harrow', 'ashby'], lost.scout))
  mark(
    result.status === 'fulfilled' && result.value?.reports?.length === 0 && result.value?.missing?.length === 2,
    `When every scout fails, rollCall should still fulfil, with no reports and two missing, and it ${told(result)}.`,
  )
})

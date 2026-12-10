import { test } from 'vitest'
import { isPromise, outcome, show, told } from '../support/ch08.ts'
import { copyExercise, exported, load, mark, source } from '../support/survey.ts'

const dir = 'exercises/ch08/e01-wrap-the-scout'

test('8.1 scout returns a promise that fulfils with the report', async () => {
  const scout = exported(await load(dir, 'scout.js'), 'scout', 'scout.js')
  const promise = scout('corrin')
  mark(isPromise(promise), `scout('corrin') should return a promise, and it returned ${show(promise)}. Create one with new Promise, and return it.`)
  const result = await outcome(promise)
  mark(result.status !== 'pending', "The promise from scout('corrin') was still pending two seconds later. Call resolve with the report when the runner's callback is called.")
  mark(result.status === 'fulfilled', `scout('corrin') should fulfil with the report, and it ${told(result)}.`)
  const report = result.value
  mark(report !== undefined, "scout('corrin') fulfilled with undefined. Pass the runner's report to resolve.")
  mark(
    report?.id === 'corrin' && report?.name === 'Mount Corrin' && report?.elevation === 2914,
    `scout('corrin') should fulfil with { id: 'corrin', name: 'Mount Corrin', elevation: 2914 }, and it fulfilled with ${show(report)}.`,
  )
})

test('8.1 scout rejects with the error the runner reported', async () => {
  const scout = exported(await load(dir, 'scout.js'), 'scout', 'scout.js')
  const promise = scout('atlantis')
  mark(isPromise(promise), `scout('atlantis') should return a promise, and it returned ${show(promise)}.`)
  const result = await outcome(promise)
  mark(result.status !== 'pending', "The promise from scout('atlantis') was still pending two seconds later. When the runner's callback is given an error, call reject with it.")
  mark(
    result.status === 'rejected',
    `scout('atlantis') should reject, because no runner knows the way, and it ${told(result)}. Check the callback's first argument: it is the error, or null.`,
  )
  const reason = result.reason
  mark(reason instanceof Error, `scout('atlantis') should reject with the runner's Error, and it rejected with ${show(reason)}.`)
  mark(
    reason.message === 'No runner knows the way to atlantis',
    `scout('atlantis') should reject with the runner's own error, "No runner knows the way to atlantis", and its message is "${reason.message}".`,
  )
})

test('8.1 scout wraps sendRunner, whatever the runners know', async () => {
  // Give the runners one more landmark, in a copy, and ask the copy for it.
  const runner = source(dir, 'runner.js').replace('const landmarks = {', "const landmarks = {\n  ashby: { name: 'Ashby Cross', elevation: 610, ms: 5 },")
  const copy = copyExercise(dir, { 'runner.js': runner })
  try {
    const scout = exported(await load(copy.dir, 'scout.js'), 'scout', 'scout.js')
    const promise = scout('ashby')
    mark(isPromise(promise), `scout('ashby') should return a promise, and it returned ${show(promise)}.`)
    const result = await outcome(promise)
    mark(result.status === 'fulfilled', `With Ashby Cross added to runner.js, scout('ashby') should fulfil with its report, and it ${told(result)}.`)
    mark(
      result.value?.elevation === 610,
      `With Ashby Cross (610 m) added to runner.js, scout('ashby') should fulfil with the runner's report for it, and it fulfilled with ${show(result.value)}. Pass on whatever sendRunner reports, rather than copying its data.`,
    )
  } finally {
    copy.remove()
  }
})

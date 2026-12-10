import { test } from 'vitest'
import { isPromise, outcome, show, told } from '../support/ch08.ts'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch08/e04-give-up'

const report = { id: 'ashby', name: 'Ashby Cross', elevation: 610 }

const TIMEOUT =
  "When the limit passes, the promise should reject with the signal's reason, an error named TimeoutError. That is the reason of a signal made with AbortSignal.timeout(ms). A controller's abort() with no argument gives an AbortError."

/** What the scout was given as its second argument, for a message. */
function given(options: unknown): string {
  if (options instanceof AbortSignal) return 'the signal itself, and the scout looks for an object with a `signal` property: { signal }'
  return show(options)
}

/** A scout who watches the signal, and remembers what it was given. */
function watchful(ms: number) {
  const seen: { options?: { signal?: AbortSignal }; stopped: boolean } = { stopped: false }
  function scout(id: string, options?: { signal?: AbortSignal }): Promise<object> {
    seen.options = options
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => resolve({ ...report, id }), ms)
      options?.signal?.addEventListener?.('abort', () => {
        clearTimeout(timer)
        seen.stopped = true
        reject(options.signal?.reason)
      })
    })
  }
  return { scout, seen }
}

test('8.4 a scout who is back in time delivers the report', async () => {
  const scoutWithin = exported(await load(dir, 'give-up.js'), 'scoutWithin', 'give-up.js')
  const { scout, seen } = watchful(5)
  const promise = scoutWithin(scout, 'ashby', 1000)
  // Start listening at once, so that a promise that rejects later is never left unheard.
  const settled = outcome(promise)
  mark(isPromise(promise), `scoutWithin should return a promise, and it returned ${show(promise)}.`)
  mark(
    seen.options?.signal instanceof AbortSignal,
    `scoutWithin should call scout(id, { signal }) with an AbortSignal, so that the scout can be called off. The scout's second argument was ${given(seen.options)}.`,
  )
  const result = await settled
  mark(result.status === 'fulfilled' && result.value?.elevation === 610, `A scout who takes 5 ms, with a limit of 1000 ms, should deliver the report, and the promise ${told(result)}.`)
  mark(!seen.options.signal.aborted, 'The signal had already aborted when the scout came back after 5 ms, with a limit of 1000 ms. Is the limit in milliseconds?')
})

test('8.4 a scout who takes too long is called off', async () => {
  const scoutWithin = exported(await load(dir, 'give-up.js'), 'scoutWithin', 'give-up.js')
  const { scout, seen } = watchful(1500)
  const promise = scoutWithin(scout, 'ashby', 20)
  const settled = outcome(promise, 1000)
  mark(seen.options?.signal instanceof AbortSignal, `scoutWithin should call scout(id, { signal }) with an AbortSignal. The scout's second argument was ${given(seen.options)}.`)
  const result = await settled
  mark(
    result.status !== 'pending' && result.status !== 'fulfilled',
    `With a limit of 20 ms and a scout who needs 1500 ms, scoutWithin should have given up, and its promise ${result.status === 'pending' ? 'was still pending a second later' : told(result)}. The signal should abort after the limit: AbortSignal.timeout(ms).`,
  )
  mark(seen.stopped, 'The scout was never told to stop: the signal it was given did not abort.')
  const reason = (result as { reason?: { name?: string } }).reason
  mark(reason?.name === 'TimeoutError', `${TIMEOUT} It rejected with ${show(reason)}.`)
})

test('8.4 a scout who ignores the signal is not waited for', async () => {
  const scoutWithin = exported(await load(dir, 'give-up.js'), 'scoutWithin', 'give-up.js')
  const events: string[] = []
  let stubborn: Promise<object> | undefined
  function scout(id: string): Promise<object> {
    stubborn = new Promise((resolve) => {
      setTimeout(() => {
        events.push('the scout came back')
        resolve({ ...report, id })
      }, 250)
    })
    return stubborn
  }
  let reason: { name?: string } | undefined
  const watched = Promise.resolve(scoutWithin(scout, 'ashby', 20)).then(
    () => {
      events.push('scoutWithin fulfilled')
    },
    (error: { name?: string }) => {
      events.push('scoutWithin rejected')
      reason = error
    },
  )
  await outcome(watched)
  await stubborn
  mark(
    events[0] === 'scoutWithin rejected',
    `A scout who ignores the signal and takes 250 ms, with a limit of 20 ms: scoutWithin should reject when the limit passes, without waiting for the scout. This is what happened, in order:\n  ${events.join('\n  ') || '(nothing: the promise never settled)'}\nPassing the signal is not enough for this scout. Race the scout's promise against one that rejects when the signal aborts.`,
  )
  mark(reason?.name === 'TimeoutError', `${TIMEOUT} It rejected with ${show(reason)}.`)
})

test('8.4 a scout who fails for another reason is reported as it is', async () => {
  const scoutWithin = exported(await load(dir, 'give-up.js'), 'scoutWithin', 'give-up.js')
  const scout = () => new Promise((resolve, reject) => setTimeout(() => reject(new Error('Rockfall on the east ridge')), 5))
  const result = await outcome(scoutWithin(scout, 'ashby', 1000))
  mark(
    result.status === 'rejected' && result.reason?.message === 'Rockfall on the east ridge',
    `A scout who fails after 5 ms, with a limit of 1000 ms, should make the promise reject with the scout's own error, and it ${told(result)}.`,
  )
})

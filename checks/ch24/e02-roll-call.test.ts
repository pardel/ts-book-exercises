import { test } from 'vitest'
import { compiles, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch24/e02-roll-call'

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * A promise that knows whether anything is waiting for it yet. `await`,
 * Promise.all and Promise.allSettled all end up calling then(), so `watched`
 * is true as soon as one of them has been handed the promise.
 */
class Watched<T> extends Promise<T> {
  watched = false
  override then<A = T, B = never>(
    onFulfilled?: ((value: T) => A | PromiseLike<A>) | null,
    onRejected?: ((reason: any) => B | PromiseLike<B>) | null,
  ): Promise<A | B> {
    this.watched = true
    return super.then(onFulfilled, onRejected)
  }
}

/**
 * A depthAt for the check. Each station has a delay and either a depth or
 * something to throw. It counts how many requests are under way at once, and
 * notes any request that failed before anything was waiting for it.
 */
function relay(answers: Record<string, { after: number; depth?: number; fail?: unknown }>) {
  const log = { active: 0, most: 0, asked: [] as string[], unwatched: [] as string[] }
  function depthAt(station: string): Promise<number> {
    log.asked.push(station)
    log.active++
    log.most = Math.max(log.most, log.active)
    const answer = answers[station]
    const request: Watched<number> = new Watched<number>((resolve, reject) => {
      setTimeout(() => {
        log.active--
        if (answer && answer.depth !== undefined) return resolve(answer.depth)
        if (!request.watched) log.unwatched.push(station)
        reject(answer?.fail ?? new Error('no such station'))
      }, answer?.after ?? 1)
    })
    // The check handles the rejection itself, quietly (and without counting
    // as a watcher), so that a failure nobody was waiting for is reported
    // below in the check's own words, not as Node's unhandled rejection.
    Promise.prototype.then.call(request, undefined, () => {})
    return request
  }
  return { depthAt, log }
}

const show = (value: unknown) => JSON.stringify(value)

test('24.2 tsc finds no errors', () => {
  compiles(dir)
})

test('24.2 the types are as they were', () => {
  probe(dir, {
    'probe.ts': `import { rollCall, type RollCall } from './src/roll-call.ts'
type _call = Expect<Equal<RollCall, { depths: number[]; failures: string[] }>>
type _roll = Expect<Equal<typeof rollCall, (stations: string[], depthAt: (station: string) => Promise<number>) => Promise<RollCall>>>
`,
  })
})

test('24.2 when every station answers, the depths are in the order of the stations', async () => {
  const { rollCall } = await load(dir, 'src/roll-call.ts')
  // The first station answers last.
  const { depthAt } = relay({
    'Skerry Deep': { after: 25, depth: 214 },
    'Whale Reach': { after: 5, depth: 341 },
    'Tern Narrows': { after: 15, depth: 58 },
  })
  const call = await rollCall(['Skerry Deep', 'Whale Reach', 'Tern Narrows'], depthAt)
  mark(show(call?.depths) === '[214,341,58]', `The depths should be [214,341,58], in the order the stations were given, and they are ${show(call?.depths)}.`)
  mark(show(call?.failures) === '[]', `Nothing failed, so failures should be empty, and it is ${show(call?.failures)}.`)
})

test('24.2 one failure does not lose the other depths', async () => {
  const { rollCall } = await load(dir, 'src/roll-call.ts')
  const { depthAt } = relay({
    'Skerry Deep': { after: 15, depth: 214 },
    'Holm Sound': { after: 1, fail: new Error('the relay is down') },
    'Whale Reach': { after: 10, depth: 341 },
    'Tern Narrows': { after: 5, depth: 58 },
  })
  let call: any
  try {
    call = await rollCall(['Skerry Deep', 'Holm Sound', 'Whale Reach', 'Tern Narrows'], depthAt)
  } catch (error) {
    mark(false, `rollCall should never reject, and it rejected with ${error instanceof Error ? error.message : String(error)}.`)
  }
  mark(
    show(call?.depths) === '[214,341,58]',
    `Three stations answered, so depths should be [214,341,58]. It is ${show(call?.depths)}: one failure should not throw away the depths that arrived.`,
  )
  mark(
    show(call?.failures) === '["Holm Sound: the relay is down"]',
    `failures should be ["Holm Sound: the relay is down"]: the station, a colon and the error's message. It is ${show(call?.failures)}.`,
  )
})

test('24.2 every station is asked at once, and all of them are waited for', async () => {
  const { rollCall } = await load(dir, 'src/roll-call.ts')
  const stations = ['Skerry Deep', 'Holm Sound', 'Whale Reach', 'Tern Narrows']
  const { depthAt, log } = relay({
    'Skerry Deep': { after: 20, depth: 214 },
    'Holm Sound': { after: 1, fail: new Error('the relay is down') },
    'Whale Reach': { after: 10, depth: 341 },
    'Tern Narrows': { after: 30, depth: 58 },
  })
  await rollCall(stations, depthAt)
  mark(log.asked.join() === stations.join(), `Each station should be asked once, in order. The requests were: ${log.asked.join(', ') || 'none'}.`)
  mark(log.most === 4, `All four requests should be under way at once, and at most ${log.most} ${log.most === 1 ? 'was' : 'were'}. Start them all before waiting for any.`)
  mark(log.active === 0, `rollCall returned while ${log.active} ${log.active === 1 ? 'request was' : 'requests were'} still under way. Wait for every station, whether it succeeds or fails.`)
})

test('24.2 a station that fails early is not left unwatched', async () => {
  const { rollCall } = await load(dir, 'src/roll-call.ts')
  // The second station fails while the first is still under way.
  const { depthAt, log } = relay({
    'Skerry Deep': { after: 20, depth: 214 },
    'Holm Sound': { after: 1, fail: new Error('the relay is down') },
    'Whale Reach': { after: 5, fail: new Error('no answer') },
  })
  let call: any
  try {
    call = await rollCall(['Skerry Deep', 'Holm Sound', 'Whale Reach'], depthAt)
  } catch (error) {
    mark(false, `rollCall should never reject, and it rejected with ${error instanceof Error ? error.message : String(error)}.`)
  }
  mark(
    !log.unwatched.length,
    `${log.unwatched.join(' and ')} failed while rollCall was still waiting for an earlier station, and nothing was watching ${log.unwatched.length === 1 ? 'its promise' : 'their promises'} yet. Node stops a program for that: an unhandled rejection (Chapter 8). Awaiting promises one after another leaves the later ones unwatched. Promise.allSettled watches every one from the start.`,
  )
  mark(show(call?.depths) === '[214]' && call?.failures?.length === 2, `One station answered and two failed, and rollCall resolved to ${show(call)}.`)
})

test('24.2 a reason that is not an Error is reported as text', async () => {
  const { rollCall } = await load(dir, 'src/roll-call.ts')
  const { depthAt } = relay({
    'Skerry Deep': { after: 1, fail: 'no answer after 30 s' },
    'Holm Sound': { after: 5, fail: new RangeError('depth out of range') },
    'Whale Reach': { after: 1, fail: 503 },
  })
  const call = await rollCall(['Skerry Deep', 'Holm Sound', 'Whale Reach'], depthAt)
  mark(show(call?.depths) === '[]', `Nothing answered, so depths should be empty, and it is ${show(call?.depths)}.`)
  const expected = ['Skerry Deep: no answer after 30 s', 'Holm Sound: depth out of range', 'Whale Reach: 503']
  mark(
    show(call?.failures) === show(expected),
    `failures should be ${show(expected)}, in the order of the stations. It is ${show(call?.failures)}. Anything can be thrown: use the message of an Error, and String() for the rest.`,
  )
})

test('24.2 no stations, no results', async () => {
  const { rollCall } = await load(dir, 'src/roll-call.ts')
  const call = await rollCall([], relay({}).depthAt)
  mark(show(call) === '{"depths":[],"failures":[]}', `rollCall([]) should resolve to { depths: [], failures: [] }, and it resolves to ${show(call)}.`)
})

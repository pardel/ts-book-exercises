import { test } from 'vitest'
import { compiles, copyExercise, describe, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch24/e01-gather'

// The check's own scouts, which replace src/scouts.ts in a copy of the
// exercise. They count how many lookups are under way at once, which shows
// whether gather sent them together without timing anything, and they note
// any lookup that failed before anything was waiting for it.
const countingScouts = `
export type Landmark = { id: string; name: string; elevation: number }
export type Weather = { wind: number; visibility: 'clear' | 'fog' }

export const log = { active: 0, most: 0, started: [] as string[], unwatched: [] as string[] }

// A promise that knows whether anything is waiting for it yet: await and
// Promise.all both end up calling then().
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

function scout<T>(who: string, ms: number, answer: () => T): Promise<T> {
  log.started.push(who)
  log.active++
  log.most = Math.max(log.most, log.active)
  const lookup: Watched<T> = new Watched<T>((resolve, reject) => {
    setTimeout(() => {
      log.active--
      try {
        resolve(answer())
      } catch (error) {
        if (!lookup.watched) log.unwatched.push(who)
        reject(error)
      }
    }, ms)
  })
  // Handled here, quietly and without counting as a watcher, so that a
  // failure nobody was waiting for is reported by the check in its own
  // words, not as Node's unhandled rejection.
  Promise.prototype.then.call(lookup, undefined, () => {})
  return lookup
}

export function findLandmark(id: string): Promise<Landmark> {
  return scout('findLandmark', 15, () => {
    if (id === 'atlantis') throw new RangeError('No landmark with the id "atlantis"')
    return { id, name: 'Wenlow Pass', elevation: 1873 }
  })
}
export function weatherAt(id: string): Promise<Weather> {
  return scout('weatherAt', 5, () => {
    if (id === 'stormbound') throw new Error('the weather station is down')
    return { wind: 12, visibility: 'clear' as const }
  })
}
export function legsTo(id: string): Promise<number[]> {
  return scout('legsTo', 10, () => [612, 441])
}
`

test('24.1 tsc finds no errors', () => {
  compiles(dir)
})

test('24.1 gather promises a tuple, and Briefing is what it resolves to', () => {
  probe(dir, {
    'probe.ts': `import { gather, type Briefing } from './src/briefing.ts'
import type { Landmark, Weather } from './src/scouts.ts'
type _gather = Expect<Equal<typeof gather, (id: string) => Promise<[Landmark, Weather, number[]]>>>
type _briefing = Expect<Equal<Briefing, [Landmark, Weather, number[]]>>
const [landmark, weather, legs] = await gather('corrin')
const name: string = landmark.name
const visibility: 'clear' | 'fog' = weather.visibility
const first: number | undefined = legs[0]
// @ts-expect-error the first item is the landmark, which has no wind
landmark.wind
// @ts-expect-error a briefing has three items
const fourth = (await gather('corrin'))[3]
`,
  })
})

test('24.1 gather returns the landmark, the weather and the legs, in that order', async () => {
  const copy = copyExercise(dir, { 'src/scouts.ts': countingScouts })
  try {
    const { gather } = await load(copy.dir, 'src/briefing.ts')
    const result = await gather('wenlow')
    mark(Array.isArray(result) && result.length === 3, `gather should resolve to an array of three items, and it resolves to ${JSON.stringify(result)}.`)
    const [landmark, weather, legs] = result
    mark(landmark?.name === 'Wenlow Pass', `The first item should be the landmark, and it is ${JSON.stringify(landmark)}.`)
    mark(weather?.visibility === 'clear', `The second item should be the weather, and it is ${JSON.stringify(weather)}.`)
    mark(Array.isArray(legs) && legs.join() === '612,441', `The third item should be the legs, and it is ${JSON.stringify(legs)}.`)
  } finally {
    copy.remove()
  }
})

test('24.1 the three scouts are sent at once', async () => {
  const copy = copyExercise(dir, { 'src/scouts.ts': countingScouts })
  try {
    const { gather } = await load(copy.dir, 'src/briefing.ts')
    const { log } = await load(copy.dir, 'src/scouts.ts')
    await gather('wenlow')
    mark(log.started.length === 3, `gather should call each scout once, and it made ${log.started.length} calls: ${log.started.join(', ')}.`)
    mark(
      log.most === 3,
      log.most === 1
        ? 'gather waits for each scout before it sends the next: only one lookup was ever under way. Start all three, then await them together.'
        : `Only ${log.most} of the three lookups were under way at once. Start all three before the first await.`,
    )
  } finally {
    copy.remove()
  }
})

test('24.1 if a scout fails, gather fails with the same error', async () => {
  const copy = copyExercise(dir, { 'src/scouts.ts': countingScouts })
  try {
    const { gather } = await load(copy.dir, 'src/briefing.ts')
    let result: unknown
    let thrown: unknown
    try {
      result = await gather('atlantis')
    } catch (error) {
      thrown = error
    }
    mark(thrown !== undefined, `gather('atlantis') should reject, because the landmark lookup does. It resolves to ${JSON.stringify(result)}.`)
    mark(thrown instanceof RangeError, `gather('atlantis') should reject with the scout's own RangeError, and it rejects with ${describe(thrown)}`)
  } finally {
    copy.remove()
  }
})

test('24.1 a scout that fails early is not left unwatched', async () => {
  const copy = copyExercise(dir, { 'src/scouts.ts': countingScouts })
  try {
    const { gather } = await load(copy.dir, 'src/briefing.ts')
    const { log } = await load(copy.dir, 'src/scouts.ts')
    let result: unknown
    let thrown: unknown
    try {
      // The weather fails while the landmark lookup is still under way.
      result = await gather('stormbound')
    } catch (error) {
      thrown = error
    }
    mark(thrown !== undefined, `gather('stormbound') should reject, because the weather lookup does. It resolves to ${JSON.stringify(result)}.`)
    mark(
      !log.unwatched.length,
      `${log.unwatched.join(' and ')} failed while gather was still waiting for another scout, and nothing was watching its promise yet. Node stops a program for that: an unhandled rejection (Chapter 8). Starting the scouts and then awaiting them one by one leaves the later ones unwatched. Promise.all watches all three from the start.`,
    )
    mark(describe(thrown) === 'Error: the weather station is down', `gather('stormbound') should reject with the weather scout's own error, and it rejects with ${describe(thrown)}`)
  } finally {
    copy.remove()
  }
})

import { test } from 'vitest'
import { compiles, describe, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch24/e04-archive-pages'

type Reading = { station: string; depth: number }

const five: Reading[] = [
  { station: 'Skerry Deep', depth: 214 },
  { station: 'Holm Sound', depth: 96 },
  { station: 'Whale Reach', depth: 341 },
  { station: 'Tern Narrows', depth: 58 },
  { station: 'Kittiwake Bar', depth: 12 },
]

/** The check's own archive: `size` readings to a page, and a list of the pages asked for. */
function archive(readings: Reading[], size = 2) {
  const fetched: number[] = []
  async function fetchPage(page: number) {
    fetched.push(page)
    await new Promise((resolve) => setTimeout(resolve, 2))
    const start = page * size
    return { readings: readings.slice(start, start + size), next: start + size < readings.length ? page + 1 : null }
  }
  return { fetchPage, fetched }
}

const stations = (readings: Reading[]) => readings.map((reading) => reading.station).join(', ')

/** allReadings(fetchPage), which must be an async iterable. */
function iterate(allReadings: (...args: any[]) => any, fetchPage: unknown): AsyncGenerator<Reading> {
  const result = allReadings(fetchPage)
  mark(
    typeof result?.[Symbol.asyncIterator] === 'function',
    result instanceof Promise
      ? 'allReadings returns a promise, so it still fetches everything before it hands anything over. Make it an async generator: async function*.'
      : 'allReadings should return something a for await loop can read: make it an async generator, with async function*.',
  )
  return result
}

test('24.4 tsc finds no errors', () => {
  compiles(dir)
})

test('24.4 the types: an async generator of readings, and consumers of any async iterable', () => {
  probe(dir, {
    'probe.ts': `import type { FetchPage, Reading } from './src/archive.ts'
import { allReadings, deepest, firstDeeperThan } from './src/readings.ts'
declare const fetchPage: FetchPage
const readings = allReadings(fetchPage)
const asIterable: AsyncIterable<Reading> = readings
const asGenerator: AsyncGenerator<Reading> = readings
for await (const reading of allReadings(fetchPage)) {
  type _reading = Expect<Equal<typeof reading, Reading>>
}
// An async iterable that is not a generator: the consumers should take it too.
const relay: AsyncIterable<Reading> = { [Symbol.asyncIterator]: () => allReadings(fetchPage) }
type _deepest = Expect<Equal<ReturnType<typeof deepest>, Promise<Reading | undefined>>>
type _first = Expect<Equal<ReturnType<typeof firstDeeperThan>, Promise<Reading | undefined>>>
deepest(relay)
firstDeeperThan(relay, 300)
// @ts-expect-error the readings arrive over time: a plain for...of cannot read them
for (const reading of allReadings(fetchPage)) {}
// @ts-expect-error allReadings is not a promise of an array any more
const list: Promise<Reading[]> = allReadings(fetchPage)
`,
  })
})

test('24.4 allReadings yields every reading, in order', async () => {
  const { allReadings } = await load(dir, 'src/readings.ts')
  const { fetchPage, fetched } = archive(five)
  const seen: Reading[] = []
  for await (const reading of iterate(allReadings, fetchPage)) seen.push(reading)
  mark(stations(seen) === stations(five), `allReadings should yield the five readings in order. It yielded: ${stations(seen) || 'nothing'}.`)
  mark(fetched.join() === '0,1,2', `Reading everything should fetch pages 0, 1 and 2, once each. The pages fetched were: ${fetched.join(', ') || 'none'}.`)

  const one = archive(five, 5)
  const all: Reading[] = []
  for await (const reading of iterate(allReadings, one.fetchPage)) all.push(reading)
  mark(all.length === 5 && one.fetched.join() === '0', `With five readings on one page, allReadings should fetch page 0 only and yield five readings. It fetched ${one.fetched.join(', ')} and yielded ${all.length}.`)
})

test('24.4 allReadings fetches a page only when the consumer gets that far', async () => {
  const { allReadings } = await load(dir, 'src/readings.ts')
  const { fetchPage, fetched } = archive(five)
  const readings = iterate(allReadings, fetchPage)
  mark(fetched.length === 0, 'allReadings fetched a page before anyone asked for a reading. A generator should do nothing until its first next().')
  const first = await readings.next()
  mark(first.value?.station === 'Skerry Deep', `The first reading should be Skerry Deep, and it is ${JSON.stringify(first.value)}.`)
  mark(fetched.join() === '0', `After one reading, only page 0 should have been fetched. The pages fetched were: ${fetched.join(', ')}.`)
  await readings.next()
  mark(fetched.join() === '0', `Both readings of page 0 have been read, and nobody has asked for a third. The pages fetched were: ${fetched.join(', ')}.`)
  await readings.next()
  mark(fetched.join() === '0,1', `The third reading is on page 1. The pages fetched were: ${fetched.join(', ')}.`)
  await readings.return(undefined)
})

test('24.4 an empty archive yields nothing', async () => {
  const { allReadings, deepest } = await load(dir, 'src/readings.ts')
  const { fetchPage } = archive([])
  const seen: Reading[] = []
  for await (const reading of iterate(allReadings, fetchPage)) seen.push(reading)
  mark(seen.length === 0, `An archive with no readings should yield nothing, and allReadings yielded ${JSON.stringify(seen)}.`)
  const best = await deepest(iterate(allReadings, archive([]).fetchPage))
  mark(best === undefined, `deepest of no readings should be undefined, and it is ${JSON.stringify(best)}.`)
})

test('24.4 deepest reads the whole archive with for await', async () => {
  const { allReadings, deepest } = await load(dir, 'src/readings.ts')
  const { fetchPage, fetched } = archive(five)
  const readings = iterate(allReadings, fetchPage)
  let best: Reading | undefined
  try {
    best = await deepest(readings)
  } catch (error) {
    mark(false, `deepest could not read an async iterable: ${describe(error)}. Read it with for await.`)
  }
  mark(best?.station === 'Whale Reach', `The deepest reading is Whale Reach at 341 m, and deepest gave ${JSON.stringify(best)}.`)
  mark(fetched.join() === '0,1,2', `deepest has to see every page. The pages fetched were: ${fetched.join(', ')}.`)
})

test('24.4 firstDeeperThan stops fetching when it has its answer', async () => {
  const { allReadings, firstDeeperThan } = await load(dir, 'src/readings.ts')
  const { fetchPage, fetched } = archive(five)
  const readings = iterate(allReadings, fetchPage)
  let found: Reading | undefined
  try {
    found = await firstDeeperThan(readings, 300)
  } catch (error) {
    mark(false, `firstDeeperThan could not read an async iterable: ${describe(error)}. Read it with for await.`)
  }
  mark(found?.station === 'Whale Reach', `The first reading deeper than 300 m is Whale Reach, and firstDeeperThan gave ${JSON.stringify(found)}.`)
  mark(
    fetched.join() === '0,1',
    `Whale Reach is on page 1, so page 2 should never be fetched. The pages fetched were: ${fetched.join(', ')}. Return from inside the for await loop as soon as a reading is deep enough.`,
  )

  const shallow = archive(five)
  const first = await firstDeeperThan(iterate(allReadings, shallow.fetchPage), 100)
  mark(first?.station === 'Skerry Deep' && shallow.fetched.join() === '0', `The first reading deeper than 100 m is Skerry Deep, on page 0. firstDeeperThan gave ${JSON.stringify(first)} and fetched pages ${shallow.fetched.join(', ')}.`)

  const none = await firstDeeperThan(iterate(allReadings, archive(five).fetchPage), 1000)
  mark(none === undefined, `No reading is deeper than 1000 m, so the answer should be undefined, and it is ${JSON.stringify(none)}.`)
})

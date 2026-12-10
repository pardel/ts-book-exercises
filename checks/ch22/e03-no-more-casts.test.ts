import { test } from 'vitest'
import { exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch22/e03-no-more-casts'
const file = 'src/stations.ts'

/** Call a function and return what it returned, or the error it threw. */
function attempt(fn: () => unknown): { value?: unknown; error?: unknown } {
  try {
    return { value: fn() }
  } catch (error) {
    return { error }
  }
}

const skerry = { id: 'skerry', name: 'Skerry Mouth', depth: 40.2 }
const narrows = { id: 'narrows', name: 'The Narrows', depth: 16.5 }

/**
 * Whether a value is this list of stations, property by property. A Zod
 * schema returns new objects, with their keys in the schema's order, so the
 * check does not compare the JSON text.
 */
function sameStations(value: unknown, want: Array<typeof skerry>): boolean {
  return (
    Array.isArray(value) &&
    value.length === want.length &&
    want.every((station, i) => value[i]?.id === station.id && value[i]?.name === station.name && value[i]?.depth === station.depth)
  )
}

test('22.3 the signatures are as the party wrote them, and tsc finds no errors', () => {
  probe(dir, {
    'probe.ts': `import { gaugePort, parseStations, stationById, type Station } from './src/stations.ts'
type _parse = Expect<Equal<typeof parseStations, (text: string) => Station[]>>
type _find = Expect<Equal<typeof stationById, (stations: Station[], id: string) => Station>>
type _port = Expect<Equal<typeof gaugePort, (env: Record<string, string | undefined>) => number>>
`,
  })
})

test('22.3 parseStations returns stations, or throws', async () => {
  const parseStations = exported(await load(dir, file), 'parseStations', file)
  const good = attempt(() => parseStations(JSON.stringify([skerry, narrows])))
  mark(!good.error, `parseStations should accept a list of two good stations. It threw: ${good.error}`)
  mark(sameStations(good.value, [skerry, narrows]), `parseStations should return the two stations it was given, in the same order, and it returned ${JSON.stringify(good.value)}.`)
  mark(!attempt(() => parseStations('[]')).error, 'An empty list is a list of stations: parseStations should accept it.')
  const bad: Array<[text: string, what: string]> = [
    [JSON.stringify([skerry, { ...narrows, depth: '16.5' }]), 'a depth that is a string'],
    [JSON.stringify([{ id: 'skerry', name: 'Skerry Mouth' }]), 'a station with no depth'],
    [JSON.stringify([{ ...skerry, name: 7 }]), 'a name that is a number'],
    [JSON.stringify([skerry, null]), 'null in the list'],
    [JSON.stringify(skerry), 'one station that is not in a list'],
    ['"skerry"', 'a string'],
    ['High water at noon', 'text that is not JSON'],
  ]
  for (const [text, what] of bad) {
    const { error, value } = attempt(() => parseStations(text))
    mark(error instanceof Error, `Given ${what}, parseStations should throw an Error. It returned ${JSON.stringify(value)}, typed as Station[].`)
  }
})

test('22.3 stationById finds the station, or throws', async () => {
  const stationById = exported(await load(dir, file), 'stationById', file)
  const found = attempt(() => stationById([skerry, narrows], 'narrows'))
  mark(sameStations([found.value], [narrows]), `stationById should return the station with the id it was given. It gave ${found.error ?? JSON.stringify(found.value)}.`)
  const { error, value } = attempt(() => stationById([skerry, narrows], 'holm'))
  mark(error instanceof Error, `No station has the id 'holm', so stationById should throw an Error. It returned ${String(value)}, typed as Station.`)
  mark(error.message.includes('holm'), `The error should name the id that was not found. Its message is: "${error.message}"`)
})

test('22.3 gaugePort returns a number, or throws', async () => {
  const gaugePort = exported(await load(dir, file), 'gaugePort', file)
  const good = attempt(() => gaugePort({ GAUGE_PORT: '8080' }))
  mark(good.value === 8080, `gaugePort({ GAUGE_PORT: '8080' }) should be the number 8080, and it is ${good.error ?? JSON.stringify(good.value)}${typeof good.value === 'string' ? ', a string' : ''}.`)
  for (const [text, port] of [['1', 1], ['65535', 65535]] as const) {
    const edge = attempt(() => gaugePort({ GAUGE_PORT: text }))
    mark(edge.value === port, `Ports run from 1 to 65535, so gaugePort({ GAUGE_PORT: '${text}' }) should be ${port}. It gave ${edge.error ?? JSON.stringify(edge.value)}.`)
  }
  for (const [env, what] of [
    [{}, 'is not set'],
    [{ GAUGE_PORT: 'eighty' }, "is 'eighty'"],
    [{ GAUGE_PORT: '80.5' }, "is '80.5'"],
    [{ GAUGE_PORT: '' }, 'is empty'],
    [{ GAUGE_PORT: '0' }, "is '0'"],
    [{ GAUGE_PORT: '70000' }, "is '70000'"],
  ] as const) {
    const { error, value } = attempt(() => gaugePort(env))
    mark(error instanceof Error, `When GAUGE_PORT ${what}, gaugePort should throw an Error. It returned ${JSON.stringify(value) ?? 'undefined'}, typed as a number.`)
    mark(error.message.includes('GAUGE_PORT'), `The error should name GAUGE_PORT, so that whoever reads it knows what to set. Its message is: "${error.message}"`)
  }
})

import { test } from 'vitest'
import { compiles, describe, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch24/e03-try-scout'
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const show = (value: unknown) => (value instanceof Error ? describe(value) : JSON.stringify(value))

test('24.3 tsc finds no errors', () => {
  compiles(dir)
})

test('24.3 a Result has to be checked before it is used', () => {
  probe(dir, {
    'probe.ts': `import { tryScout, type Result } from './src/result.ts'
type _result = Expect<Equal<Result<number>, { ok: true; value: number } | { ok: false; error: Error }>>
type _error = Expect<Equal<Result<string, 'not-found'>, { ok: true; value: string } | { ok: false; error: 'not-found' }>>
const good: Result<number> = { ok: true, value: 214 }
const bad: Result<number> = { ok: false, error: new Error('the relay is down') }
// @ts-expect-error a success needs its value
const empty: Result<number> = { ok: true }
// @ts-expect-error a failure has no value
const both: Result<number> = { ok: false, value: 214 }

declare function depthAt(station: string): Promise<number>
declare function legsBetween(from: string, to: string, loaded?: boolean): Promise<number[]>
const safeDepth = tryScout(depthAt)
const safeLegs = tryScout(legsBetween)
type _depth = Expect<Equal<typeof safeDepth, (station: string) => Promise<Result<number>>>>
type _legs = Expect<Equal<ReturnType<typeof safeLegs>, Promise<Result<number[]>>>>
type _args = Expect<Equal<Parameters<typeof safeLegs>, [from: string, to: string, loaded?: boolean]>>
// @ts-expect-error the wrapper takes the scout's arguments: a station is text
safeDepth(42)
// @ts-expect-error the wrapper takes the scout's arguments: legsBetween needs a destination
safeLegs('fellmouth')

const result = await safeDepth('Skerry Deep')
// @ts-expect-error the value cannot be read before ok has been checked
result.value
// @ts-expect-error nor can the error
result.error
if (result.ok) {
  const depth: number = result.value
  type _value = Expect<Equal<typeof result.value, number>>
} else {
  const message: string = result.error.message
  type _failure = Expect<Equal<typeof result.error, Error>>
}
`,
  })
})

test('24.3 a scout that comes back gives { ok: true, value }', async () => {
  const { tryScout } = await load(dir, 'src/result.ts')
  const seen: unknown[][] = []
  const legsBetween = async (...args: unknown[]) => {
    seen.push(args)
    await pause(5)
    return [612, 441]
  }
  const result = await tryScout(legsBetween)('fellmouth', 'wenlow')
  mark(result?.ok === true, `A scout that resolves should give a result with ok: true, and the result is ${show(result)}.`)
  mark(JSON.stringify(result.value) === '[612,441]', `The value should be what the scout resolved to, [612,441], and it is ${show(result.value)}.`)
  mark(!('error' in result), `A success should have no error property, and the result is ${show(result)}.`)
  mark(JSON.stringify(seen) === '[["fellmouth","wenlow"]]', `The wrapper should pass its arguments to the scout once. The scout was called with ${JSON.stringify(seen)}.`)
})

test('24.3 a scout that rejects gives { ok: false, error }, and the wrapper does not reject', async () => {
  const { tryScout } = await load(dir, 'src/result.ts')
  const down = new RangeError('the relay is down')
  const depthAt = async (_station: string): Promise<number> => {
    await pause(5)
    throw down
  }
  let result: any
  try {
    result = await tryScout(depthAt)('Holm Sound')
  } catch (error) {
    mark(false, `The wrapper should never reject, and it rejected with ${describe(error)}`)
  }
  mark(result?.ok === false, `A scout that rejects should give a result with ok: false, and the result is ${show(result)}.`)
  mark(result.error === down, `The error should be the Error the scout threw, and it is ${show(result.error)}.`)
  mark(!('value' in result), `A failure should have no value property, and the result has value: ${show(result.value)}.`)
})

test('24.3 a scout that throws before it returns a promise is a failure too', async () => {
  const { tryScout } = await load(dir, 'src/result.ts')
  const depthAt = (station: string): Promise<number> => {
    if (!station) throw new TypeError('no station given')
    return Promise.resolve(214)
  }
  let result: any
  try {
    result = await tryScout(depthAt)('')
  } catch (error) {
    mark(false, `The scout threw before returning a promise, and the wrapper let it out: ${describe(error)}. Call the scout inside the try.`)
  }
  mark(result?.ok === false && result.error instanceof TypeError, `The result should be { ok: false, error: the TypeError }, and it is ${show(result)}.`)
})

test('24.3 something thrown that is not an Error is wrapped in one', async () => {
  const { tryScout } = await load(dir, 'src/result.ts')
  for (const [thrown, text] of [
    ['no answer after 30 s', 'no answer after 30 s'],
    [503, '503'],
    [undefined, 'undefined'],
  ] as const) {
    let result: any
    try {
      result = await tryScout(async () => {
        throw thrown
      })()
    } catch (error) {
      mark(false, `The wrapper should never reject. When the scout throws ${JSON.stringify(thrown) ?? 'undefined'}, it rejects with ${describe(error)}`)
    }
    mark(result?.ok === false, `A scout that throws ${JSON.stringify(thrown) ?? 'undefined'} should give ok: false, and the result is ${show(result)}.`)
    mark(
      result.error instanceof Error,
      `When the scout throws ${JSON.stringify(thrown) ?? 'undefined'}, the error should be wrapped in an Error, and it is ${show(result.error) ?? 'undefined'}. The type says Result<T> always holds an Error.`,
    )
    mark(result.error.message === text, `The wrapping Error's message should be "${text}", and it is "${result.error.message}".`)
  }
})

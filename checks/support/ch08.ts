// Helpers for the Chapter 8 checks. A check that waits for your promises
// must not wait for ever, and must not depend on exact times, so these
// helpers watch what happens and in which order.
import { describe } from './survey.ts'

export type Outcome = { status: 'fulfilled'; value: any } | { status: 'rejected'; reason: any } | { status: 'pending' }

/** What a promise has done after at most `ms` milliseconds: fulfilled, rejected, or still pending. */
export function outcome(promise: unknown, ms = 2000): Promise<Outcome> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const stillPending = new Promise<Outcome>((resolve) => {
    timer = setTimeout(() => resolve({ status: 'pending' }), ms)
  })
  const settled = Promise.resolve(promise).then(
    (value): Outcome => ({ status: 'fulfilled', value }),
    (reason): Outcome => ({ status: 'rejected', reason }),
  )
  return Promise.race([settled, stillPending]).finally(() => clearTimeout(timer))
}

/** True for a promise, or anything else with a `then` method. */
export function isPromise(value: unknown): boolean {
  return typeof (value as { then?: unknown } | null)?.then === 'function'
}

/** A value as it would appear in a message. Promises and errors inside it are named, not shown as {}. */
export function show(value: unknown): string {
  if (value instanceof Error) return describe(value)
  if (value === undefined) return 'undefined'
  if (isPromise(value)) return 'a promise'
  if (value instanceof AbortSignal) return 'an AbortSignal'
  try {
    return JSON.stringify(value, (_key, inner) => {
      if (inner instanceof Error) return describe(inner)
      if (isPromise(inner)) return 'a promise'
      if (inner instanceof AbortSignal) return 'an AbortSignal'
      return inner
    })
  } catch {
    return String(value)
  }
}

/** What an outcome did, in words, for a message. */
export function told(result: Outcome): string {
  if (result.status === 'fulfilled') return `fulfilled with ${show(result.value)}`
  if (result.status === 'rejected') return `rejected with ${show(result.reason)}`
  return 'was still pending two seconds later'
}

export interface Plan {
  /** How long the scout takes, in milliseconds. */
  ms: number
  /** The report the scout comes back with… */
  report?: object
  /** …or the message of the error it fails with. */
  error?: string
}

/**
 * Scouts for a check. `scout(id)` takes `plan[id].ms` milliseconds, and then
 * fulfils with the planned report or rejects with the planned error. `log`
 * records the order of events: "sent corrin", "back corrin".
 */
export function party(plan: Record<string, Plan>) {
  const log: string[] = []
  function scout(id: string): Promise<object> {
    log.push(`sent ${id}`)
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        log.push(`back ${id}`)
        const { report, error } = plan[id]
        if (error !== undefined) reject(new Error(error))
        else resolve(report ?? { id })
      }, plan[id].ms)
    })
  }
  return { scout, log }
}

/** True if every scout was sent before the first one came back. */
export function allSentFirst(log: string[]): boolean {
  const firstBack = log.findIndex((event) => event.startsWith('back '))
  const lastSent = log.findLastIndex((event) => event.startsWith('sent '))
  return firstBack === -1 || lastSent < firstBack
}

/**
 * Call `start`, which returns a promise, and report how the promise settled
 * (as `outcome` does) and the reasons of any promises that rejected while
 * nothing was listening to them. Node stops a program when that happens, so
 * a check that tolerated it would be passing code that crashes.
 */
export async function watch(start: () => unknown, ms = 2000): Promise<{ result: Outcome; unhandled: unknown[] }> {
  const unhandled: unknown[] = []
  const others = process.listeners('unhandledRejection')
  const mine = (reason: unknown) => {
    unhandled.push(reason)
  }
  process.removeAllListeners('unhandledRejection')
  process.on('unhandledRejection', mine)
  try {
    const result = await outcome(start(), ms)
    // Give Node a moment to report anything that was left unhandled.
    await new Promise((resolve) => setTimeout(resolve, 10))
    return { result, unhandled }
  } finally {
    process.off('unhandledRejection', mine)
    for (const listener of others) process.on('unhandledRejection', listener)
  }
}

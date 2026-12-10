// Helpers for the Chapter 9 checks, which are mostly about what your code
// throws, and when.
import { describe } from './survey.ts'

export type Attempt = { threw: false; value: any } | { threw: true; error: any }

/** Call `work` and say whether it returned or threw. */
export function attempt(work: () => unknown): Attempt {
  try {
    return { threw: false, value: work() }
  } catch (error) {
    return { threw: true, error }
  }
}

/** A value as it would appear in a message. */
export function show(value: unknown): string {
  if (value instanceof Error) return describe(value)
  if (value === undefined) return 'undefined'
  if (typeof value === 'number') return String(value)
  if (typeof value === 'function') return 'a function'
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

/** What an attempt did, in words, for a message. */
export function did(result: Attempt): string {
  return result.threw ? `threw ${show(result.error)}` : `returned ${show(result.value)}`
}

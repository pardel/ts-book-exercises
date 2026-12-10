// 24.3 Results, not exceptions: a reference solution.

/** Either a value, or the reason there is none. `ok` says which. */
export type Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E }

/**
 * Wrap a function that returns a promise, so that failure is a value. The
 * wrapper takes the same arguments (A) and resolves to a Result of what the
 * scout's promise holds (T). It never rejects.
 */
export function tryScout<A extends unknown[], T>(scout: (...args: A) => Promise<T>): (...args: A) => Promise<Result<T>> {
  return async (...args) => {
    try {
      // The await is what brings a rejection into this try block.
      return { ok: true, value: await scout(...args) }
    } catch (thrown) {
      // Anything can be thrown, so `thrown` is unknown until it is narrowed.
      return { ok: false, error: thrown instanceof Error ? thrown : new Error(String(thrown)) }
    }
  }
}

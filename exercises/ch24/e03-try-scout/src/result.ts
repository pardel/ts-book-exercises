// 24.3 Results, not exceptions
//
// A scout that does not come back is part of an ordinary day: relays go
// down, and ids are mistyped. The Guild wants those failures in the types,
// where a caller cannot forget them.
//
// 1. Result is too loose: `{ ok: true }` with no value is a Result, and a
//    caller can read `value` without looking at `ok`. Make it a
//    discriminated union: `{ ok: true; value: T }` or
//    `{ ok: false; error: E }`, with E defaulting to Error.
//
// 2. tryScout wraps a function that returns a promise. The wrapper takes
//    the same arguments, and returns a promise that never rejects:
//
//      const safeDepth = tryScout(depthAt)   // depthAt: (station: string) => Promise<number>
//      const result = await safeDepth('Skerry Deep')   // Result<number>
//
//    It resolves to { ok: true, value } when the scout's promise fulfils,
//    and to { ok: false, error } when it rejects or the scout throws. The
//    error is always an Error: if something else was thrown, wrap it in
//    `new Error(String(thrown))`.
//
//    Give it type parameters, so that the wrapper's arguments and its
//    value have the scout's types. There should be no `any` left. (A rest
//    parameter can take its type from a type parameter: with
//    `A extends unknown[]`, `...args: A` stands for any list of arguments.)

export type Result<T, E = Error> = { ok: boolean; value?: T; error?: E }

export function tryScout(scout: (...args: any[]) => Promise<any>) {
  return async (...args: any[]) => {
    try {
      return { ok: true, value: await scout(...args) }
    } catch (error) {
      return { ok: false, error }
    }
  }
}

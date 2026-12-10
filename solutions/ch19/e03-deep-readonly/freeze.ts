// 19.3 Read-only, all the way down: a reference solution.

/**
 * Three questions, in order. Is T a function? Leave it. Is it some other
 * object (an array is one)? Make each property readonly, and ask again about
 * the property's type. Otherwise it is a primitive: leave it.
 */
export type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T

export function deepFreeze<T>(value: T): DeepReadonly<T> {
  if (typeof value === 'object' && value !== null) {
    for (const inner of Object.values(value)) deepFreeze(inner)
    Object.freeze(value)
  }
  return value as DeepReadonly<T>
}

// 19.3 Read-only, all the way down
//
// Chapter 18's published landmark was frozen, and its position could still
// be moved: Readonly<T> and Object.freeze both stop at the first level. A
// published route has stops inside it, positions inside the stops, and a
// list of legs.
//
//   - DeepReadonly<T> is T with every property readonly, at every depth. An
//     array inside it becomes a readonly array of DeepReadonly elements.
//     Primitives are left as they are, and so are functions: a method must
//     still be callable.
//   - deepFreeze(value) freezes the value and everything inside it, objects
//     and arrays alike, and returns the same value. Anything that is not an
//     object is returned as it came.
//
// Today both stop at the first level. The `as` on deepFreeze's last line
// stays: a conditional type that still has a T in it cannot be checked
// against a function body, so the function says what it has done, and the
// check holds it to that at run time.
//
//   npx tsc -p exercises/ch19/e03-deep-readonly

export type DeepReadonly<T> = Readonly<T>

export function deepFreeze<T>(value: T): DeepReadonly<T> {
  return Object.freeze(value) as DeepReadonly<T>
}

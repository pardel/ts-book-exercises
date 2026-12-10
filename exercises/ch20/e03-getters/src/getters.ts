// 20.3 Getters
//
// The map room's drawing code wants every landmark as an object of getter
// functions: getName(), getElevation() and so on. `getters` builds one from
// any object, and it works: npm run field 20.3
//
// Its type does not. Getters<T> is `unknown`, so tsc rejects every call in
// main.ts: npx tsc -p exercises/ch20/e03-getters
//
// Write Getters<T> as a mapped type that renames each key with `as`:
//
//   Getters<{ name: string; elevation: number }>
//
// should be
//
//   { getName: () => string; getElevation: () => number }
//
// Only the type needs to change. Remember that keyof T can include numbers
// and symbols, and that Capitalize only takes text.

export type Getters<T> = unknown

export function getters<T extends object>(source: T): Getters<T> {
  const result: Record<string, () => unknown> = {}
  for (const key of Object.keys(source)) {
    const getter = `get${key[0].toUpperCase()}${key.slice(1)}`
    result[getter] = () => source[key as keyof T]
  }
  return result as Getters<T>
}

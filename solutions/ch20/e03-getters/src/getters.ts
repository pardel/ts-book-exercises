// 20.3 Getters

// For each key K of T, a key named `get` plus K with a capital letter,
// holding a function that returns what T has at K.
//
// `keyof T & string` keeps only the keys that are text: Capitalize takes
// strings, and keyof T may include numbers and symbols.
export type Getters<T> = {
  [K in keyof T & string as `get${Capitalize<K>}`]: () => T[K]
}

export function getters<T extends object>(source: T): Getters<T> {
  const result: Record<string, () => unknown> = {}
  for (const key of Object.keys(source)) {
    const getter = `get${key[0].toUpperCase()}${key.slice(1)}`
    result[getter] = () => source[key as keyof T]
  }
  return result as Getters<T>
}

// The code under test: a small part of the atlas library's API. It is
// correct, and so are its types: do not change it. The check loosens the
// types in a copy, and breaks the guard, and your tests have to notice.

export type Landmark = { id: string; name: string; elevation: number }

/** Index a list of records by their id. */
export function indexById<T extends { id: string }>(items: readonly T[]): Map<string, T> {
  return new Map(items.map((item) => [item.id, item]))
}

/** One property from every record in a list. */
export function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  return items.map((item) => item[key])
}

/** Whether a value from outside the program is a Landmark. */
export function isLandmark(value: unknown): value is Landmark {
  if (typeof value !== 'object' || value === null) return false
  return (
    'id' in value &&
    typeof value.id === 'string' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'elevation' in value &&
    typeof value.elevation === 'number'
  )
}

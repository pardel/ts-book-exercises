// 18.2 Mutable and Optional: a reference solution.
import type { Landmark } from './landmark.ts'

/** `-readonly` removes the modifier, and a mapped type over keyof T keeps `?` as it was. */
export type Mutable<T> = { -readonly [K in keyof T]: T[K] }

/** Everything but K, as it was, and K again with every property optional. */
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>

export function thaw<T>(record: T): Mutable<T> {
  return { ...record }
}

/** 'Mount Corrin' becomes 'mount-corrin'. */
export function slug(name: string): string {
  return name.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')
}

export function register(entry: Optional<Landmark, 'id'>): Landmark {
  return { ...entry, id: entry.id ?? slug(entry.name) }
}

// 17.4 A survey of anything: a reference solution.
import type { Landmark } from './data.ts'

/** A region, who surveyed it, and what they found. Landmarks, unless you say otherwise. */
export interface Survey<T = Landmark> {
  region: string
  party: string
  items: T[]
}

export interface Summary<T> {
  region: string
  count: number
  highest: T | undefined
}

/** The constraint says what summarise needs. `T` remembers everything else. */
export function summarise<T extends { elevation: number }>(survey: Survey<T>): Summary<T> {
  let highest: T | undefined
  for (const item of survey.items) {
    if (!highest || item.elevation > highest.elevation) highest = item
  }
  return { region: survey.region, count: survey.items.length, highest }
}

/** `U` is inferred from what `change` returns. */
export function mapSurvey<T, U>(survey: Survey<T>, change: (item: T) => U): Survey<U> {
  return { region: survey.region, party: survey.party, items: survey.items.map(change) }
}

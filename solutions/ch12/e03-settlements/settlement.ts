// 12.3 Settlements: a reference solution.

import { label, type Landmark } from './landmark.ts'

/** A landmark with people in it. Everything a Landmark has, and more. */
export interface Settlement extends Landmark {
  kind: 'settlement'
  population: number
  /** The day of the weekly market, where there is one. */
  market?: string
}

export function census(settlement: Settlement): string {
  // label takes a Landmark. A Settlement has every property of one.
  return `${label(settlement)}, population ${settlement.population}`
}

export function largest(settlements: readonly Settlement[]): Settlement | undefined {
  let best: Settlement | undefined
  for (const settlement of settlements) {
    if (best === undefined || settlement.population > best.population) best = settlement
  }
  return best
}

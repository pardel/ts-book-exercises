import { roundTo } from './internal/round.ts'

/** Feet in one metre. */
export const FEET_PER_METRE = 3.28084

/** Metres in one chain, the 1887 survey's unit of distance. */
export const METRES_PER_CHAIN = 20.1168

/** Metres to whole feet. */
export function feet(metres: number): number {
  return roundTo(metres * FEET_PER_METRE, 0)
}

/** Chains to metres, to the nearest 10 cm. */
export function chainsToMetres(chains: number): number {
  return roundTo(chains * METRES_PER_CHAIN, 1)
}

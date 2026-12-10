// 21.2 An untyped package
//
// Types for chainage 1.2.0, written by reading vendor/chainage/index.js.

declare module '#chainage' {
  /** A distance as the field books give it: whole chains, then links. */
  export interface Measurement {
    chains: number
    /** Hundredths of a chain. */
    links: number
  }

  /** The length of a chain in metres. */
  export const CHAIN: number

  /** The metres in a number of chains. */
  export function toMetres(chains: number): number

  /** Reads "12ch 40lk" or "7ch". Returns null when the text is not a distance. */
  export function parse(text: string): Measurement | null
}

// 14.2 Three kinds of parameter: a reference solution.

/** The metres climbed over any number of legs. With no legs, 0. */
export function totalAscent(...legs: number[]): number {
  return legs.reduce((sum, leg) => sum + leg, 0)
}

/** A number as text. `places` is a number because its default is one. */
export function fixed(value: number, places = 1): string {
  return value.toFixed(places)
}

/** "Fellmouth to Mount Corrin", with " via Wenlow Pass" if there is a via. */
export function describeRoute(from: string, to: string, via?: string): string {
  if (via === undefined) return `${from} to ${to}`
  return `${from} to ${to} via ${via}`
}

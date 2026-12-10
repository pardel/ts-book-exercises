// 11.4 Unsurveyed values: a reference solution.

const FEET_PER_METRE = 3.28084

/** Always throws. The return type `never` tells tsc that nothing runs after a call. */
export function refuse(value: unknown): never {
  throw new TypeError(`Not a height: ${JSON.stringify(value)}`)
}

export function toMetres(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isNaN(value) ? refuse(value) : value
  }
  if (typeof value === 'string') {
    // In this branch, and only here, value is a string.
    const inFeet = value.endsWith(' ft')
    const figure = inFeet ? value.slice(0, -3) : value
    const amount = Number(figure)
    if (figure.trim() === '' || Number.isNaN(amount)) refuse(value)
    return inFeet ? Math.round(amount / FEET_PER_METRE) : amount
  }
  return refuse(value)
}

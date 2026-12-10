// 4.1 Converters: a reference solution.

export function makeConverter(factor, digits = 0) {
  // To round to two places: multiply by 100, round, divide by 100.
  const scale = 10 ** digits
  // The function returned here closes over factor and scale. Every call
  // to makeConverter makes a new pair of them.
  return (value) => Math.round(value * factor * scale) / scale
}

export function makeOdometer() {
  // One total for each call to makeOdometer. Nothing outside the function
  // returned below can read it or change it.
  let total = 0
  return (km = 0) => {
    total = total + km
    return total
  }
}

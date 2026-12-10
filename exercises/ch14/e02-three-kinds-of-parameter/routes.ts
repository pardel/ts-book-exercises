// 14.2 Three kinds of parameter
//
// These three routines are from the oldest sketches in the archive. Each
// one handles "an argument that may not be there" by hand, in the body.
// Move that into the parameter list, where callers and tsc can see it.
//
//   totalAscent   takes any number of legs, each a number of metres, as
//                 separate arguments: totalAscent(612, 441). Make it a rest
//                 parameter, and stop using `arguments`.
//
//   fixed         takes a number and how many decimal places to show, which
//                 is 1 unless the caller says otherwise. Make that a default.
//
//   describeRoute takes where a route starts, where it ends, and sometimes a
//                 place it goes via. Make `via` optional.
//
// Give all three a return type. The check calls them with too many, too few
// and the wrong kind of arguments, and expects tsc to object each time.
//
// Then run main.ts: npm run field 14.2

export function totalAscent() {
  let total = 0
  for (let i = 0; i < arguments.length; i++) {
    total += arguments[i]
  }
  return total
}

export function fixed(value, places) {
  if (places === undefined) places = 1
  return value.toFixed(places)
}

export function describeRoute(from, to, via) {
  if (via === undefined) return `${from} to ${to}`
  return `${from} to ${to} via ${via}`
}

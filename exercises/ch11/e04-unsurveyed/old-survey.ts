// 11.4 Unsurveyed values
//
// The 1887 ledger was typed up by hand. A height in it may be a number of
// metres (2914), the same as text ('2914'), or text in feet ('9560 ft').
// Some entries are blank, and some say 'see sheet 12'.
//
// toMetres takes `any`, so tsc checks nothing inside it, and it is wrong
// for most of those. Make it honest:
//
//   1. Change both parameters from any to unknown, and read what tsc says.
//   2. In toMetres, narrow with typeof:
//        - a number is returned as it is;
//        - text that ends in ' ft' is feet: convert the number in front of
//          it to metres, rounded to the nearest metre;
//        - any other text is converted with Number().
//   3. Refuse everything else by calling `refuse`: values that are neither
//      numbers nor text, blank text ('' or only spaces: Number('') is 0, and
//      0 is the sea), and anything that comes out as NaN, including NaN
//      itself.
//   4. `refuse` should throw a TypeError and never return. Give it the
//      return type that says so.
//
//   npx tsc -p exercises/ch11/e04-unsurveyed

const FEET_PER_METRE = 3.28084

export function refuse(value: any) {
  console.error(`Not a height: ${value}`)
}

export function toMetres(value: any): number {
  if (value.endsWith(' ft')) return Math.round(value.slice(0, -3) / FEET_PER_METRE)
  return value
}

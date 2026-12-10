// 20.4 Metres and feet
//
// The fourth bug from Chapter 9 is still in main.ts. The 1887 survey
// recorded Mount Corrin as 9560, in feet; every survey since has worked in
// metres; and `climb` subtracts one from the other. Run it:
//
//   npm run field 20.4
//
// It prints 8740.0 m of climbing from Fellmouth, which is three times the
// height of the mountain. tsc finds nothing wrong, because Metres and Feet
// are two names for `number`. Make them two types:
//
//   1. Brand Metres and Feet: each is a number intersected with a property
//      that exists only in the type system.
//   2. metres() and feet() are the constructors, the only functions here
//      that may cast a plain number to a brand.
//   3. feetToMetres() converts: a foot is 0.3048 metres. It brands its
//      result by calling metres(), not with a cast of its own.
//   4. climb() takes and returns Metres. Subtracting one brand from another
//      gives a plain number, so the result has to be branded again.
//
// When that is done, tsc reports the bug in main.ts. Fix it there, by
// converting the old height, so that main.ts prints:
//
//   Fellmouth to Mount Corrin: 2093.9 m of climbing

export type Metres = number
export type Feet = number

export function metres(value: number): Metres {
  return value
}

export function feet(value: number): Feet {
  return value
}

export function feetToMetres(height: Feet): Metres {
  return height * 0.3048
}

/** The height gained between two points. */
export function climb(from: Metres, to: Metres): Metres {
  return to - from
}

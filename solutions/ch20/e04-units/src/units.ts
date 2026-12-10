// 20.4 Metres and feet

// `__unit` exists only in the type system: no number has that property.
// It is there so that the two types have different shapes.
export type Metres = number & { readonly __unit: 'metres' }
export type Feet = number & { readonly __unit: 'feet' }

// The constructors: the only places a plain number becomes a brand.
export function metres(value: number): Metres {
  return value as Metres
}

export function feet(value: number): Feet {
  return value as Feet
}

// The arithmetic gives a plain number, and metres() labels it.
export function feetToMetres(height: Feet): Metres {
  return metres(height * 0.3048)
}

/** The height gained between two points. */
export function climb(from: Metres, to: Metres): Metres {
  return metres(to - from)
}

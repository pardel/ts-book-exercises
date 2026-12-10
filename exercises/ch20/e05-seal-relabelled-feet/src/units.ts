// The Guild's units, as built in exercise 20.4. You do not need to change
// this file.

export type Metres = number & { readonly __unit: 'metres' }
export type Feet = number & { readonly __unit: 'feet' }

export function metres(value: number): Metres {
  return value as Metres
}

export function feet(value: number): Feet {
  return value as Feet
}

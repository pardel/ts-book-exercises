// 3.3 Index cards: a reference solution.

export function card(landmark) {
  // One pattern takes the record apart: the first name and the rest of
  // them, the kind with a default for records that have none, and the two
  // numbers inside position. Nothing here changes the record.
  const {
    names: [name, ...aliases],
    kind = 'unsurveyed',
    position: { east, north },
  } = landmark

  // Shorthand properties: { name } means { name: name }.
  return { name, aliases, kind, east, north }
}

// 3.2 A survey update: a reference solution.

export function applyUpdate(archive, id, changes) {
  // map returns a new array, so the old one is left alone. The landmark
  // being updated is replaced by a new object: its own properties first,
  // then the changes, which win where both have a property. Every other
  // landmark goes into the new array as it is.
  return archive.map((landmark) => {
    if (landmark.id === id) {
      return { ...landmark, ...changes }
    }
    return landmark
  })
}

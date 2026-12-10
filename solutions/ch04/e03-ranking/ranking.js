// 4.3 The ranking: a reference solution.

export function ranking(landmarks) {
  // toSorted returns a sorted copy; sort would reorder the archive itself.
  return landmarks.toSorted((a, b) => {
    // Highest first: a negative result puts a first, so subtract a from b.
    if (a.elevation !== b.elevation) {
      return b.elevation - a.elevation
    }
    // The same elevation: by name, A to Z.
    return a.name.localeCompare(b.name)
  })
}

// 5.4 The soundings book: a reference solution.

export function summarise(book) {
  const lines = []
  // Object.entries gives [key, value] pairs, and destructuring names both.
  for (const [id, water] of Object.entries(book)) {
    let count = 0
    let deepest // undefined until the first measured sounding
    for (const sounding of water.soundings) {
      if (sounding.depth === null) continue
      count++
      // `deepest === undefined`, not `!deepest`, says what is meant. And > keeps
      // the first of two equal depths, where >= would keep the last.
      if (deepest === undefined || sounding.depth > deepest.depth) {
        deepest = sounding
      }
    }
    if (deepest === undefined) {
      lines.push(`${id}: ${water.name}, not sounded`)
      continue
    }
    const noun = count === 1 ? 'sounding' : 'soundings'
    lines.push(`${id}: ${water.name}, ${count} ${noun}, deepest ${deepest.depth} m at ${deepest.station}`)
  }
  return lines
}

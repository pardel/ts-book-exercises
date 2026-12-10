// 5.3 The 1887 soundings: a reference solution.
//
// Number() is too generous to be used on its own: Number('') and Number([])
// are 0, and Number(true) is 1. So the checks come first, and each one says
// exactly what it is looking for.

export function toDepth(raw) {
  if (typeof raw === 'number') {
    return Number.isNaN(raw) ? null : raw
  }
  if (typeof raw !== 'string') return null

  const text = raw.trim()
  if (text === '') return null

  const depth = Number(text)
  return Number.isNaN(depth) ? null : depth
}

export function measured(records) {
  const kept = []
  for (const record of records) {
    const depth = toDepth(record.depth)
    if (depth === null) continue
    kept.push({ station: record.station, depth })
  }
  return kept
}

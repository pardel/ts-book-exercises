// 13.3 Entries in the old ledger: a reference solution.

/** A cell in the ledger's height column: text, a number, or empty. */
export type Entry = string | number | undefined

export function height(entry: Entry): number | undefined {
  // Not `if (!entry)`: that would throw away 0, which is a height.
  if (entry === undefined) return undefined
  if (typeof entry === 'number') return entry
  // Only string is left.
  if (entry.trim() === '') return undefined
  const metres = Number(entry)
  return Number.isNaN(metres) ? undefined : metres
}

export function heights(column: Entry | Entry[]): number[] {
  const entries = Array.isArray(column) ? column : [column]
  const found: number[] = []
  for (const entry of entries) {
    const metres = height(entry)
    if (metres !== undefined) found.push(metres)
  }
  return found
}

export function year(surveyed: Date | string | undefined): number | undefined {
  if (surveyed === undefined) return undefined
  if (surveyed instanceof Date) return surveyed.getFullYear()
  return Number(surveyed.slice(0, 4))
}

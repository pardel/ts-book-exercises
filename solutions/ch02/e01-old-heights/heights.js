// 2.1 Heights from 1887: a reference solution.

const FEET_PER_METRE = 3.28084

export function toMetres(note) {
  const text = note.trim().replaceAll(',', '')
  // parseFloat reads the number at the start and stops at the unit.
  // It gives NaN when there is no number there, and so does Math.round(NaN).
  const value = parseFloat(text)
  if (text.endsWith('ft')) {
    return Math.round(value / FEET_PER_METRE)
  }
  return Math.round(value)
}

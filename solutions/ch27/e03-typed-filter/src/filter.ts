// 27.3 A typed filter: a reference solution.
import { KINDS, type Kind } from './landmarks.ts'

/** What the filter control can ask for: one kind of landmark, or all of them. */
export type Filter = Kind | 'all'

export function isFilter(value: string): value is Filter {
  return value === 'all' || KINDS.some((kind) => kind === value)
}

export function wireFilter(select: HTMLSelectElement, onChange: (filter: Filter) => void): void {
  select.addEventListener('change', () => {
    // `select` is the element the listener is on, the event's currentTarget,
    // and unlike event.currentTarget it has the type HTMLSelectElement.
    const value = select.value
    if (isFilter(value)) onChange(value)
  })
}

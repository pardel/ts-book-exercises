// 27.2 The landmark list: a reference solution.
import type { Landmark } from './landmarks.ts'

export function renderList(container: HTMLElement, landmarks: readonly Landmark[]): void {
  if (landmarks.length === 0) {
    const empty = document.createElement('p')
    empty.className = 'empty'
    empty.textContent = 'No landmarks to show.'
    container.replaceChildren(empty)
    return
  }
  const list = document.createElement('ul')
  for (const landmark of landmarks) {
    const item = document.createElement('li')
    item.dataset.id = landmark.id
    const name = document.createElement('strong')
    // textContent is text, whatever it contains: nothing in a name is parsed as HTML.
    name.textContent = landmark.name
    item.append(name, ` (${landmark.kind}, ${landmark.elevation} m)`)
    list.append(item)
  }
  // Replaces everything the container held, including the last list.
  container.replaceChildren(list)
}

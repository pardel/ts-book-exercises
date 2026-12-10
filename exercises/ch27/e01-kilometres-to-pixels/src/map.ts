// Draws the map. You do not need to change this file: it uses your two
// functions from scale.ts, and everything else in it is the DOM.
import type { Landmark } from './landmarks.ts'
import { boundsOf, toPixels, type Size } from './scale.ts'

const SVG = 'http://www.w3.org/2000/svg'

/** Draw a pin and a label for each landmark into an <svg> element. */
export function renderMap(svg: SVGSVGElement, landmarks: readonly Landmark[], size: Size): void {
  svg.setAttribute('viewBox', `0 0 ${size.width} ${size.height}`)
  svg.replaceChildren()
  const bounds = boundsOf(landmarks, 8)
  if (!bounds) return
  for (const landmark of landmarks) {
    const { x, y } = toPixels(landmark, bounds, size)
    const pin = document.createElementNS(SVG, 'circle')
    pin.setAttribute('cx', x.toFixed(1))
    pin.setAttribute('cy', y.toFixed(1))
    pin.setAttribute('r', landmark.kind === 'peak' ? '6' : '4')
    pin.dataset.kind = landmark.kind
    const label = document.createElementNS(SVG, 'text')
    // Near the right-hand edge, the label goes to the left of its pin.
    const onTheRight = x > size.width * 0.8
    label.setAttribute('x', (onTheRight ? x - 9 : x + 9).toFixed(1))
    label.setAttribute('y', (y + 4).toFixed(1))
    if (onTheRight) label.setAttribute('text-anchor', 'end')
    label.textContent = landmark.name
    svg.append(pin, label)
  }
}

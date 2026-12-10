// 27.4 Seal: the canvas that was not there: a reference solution.

/** A peak, already placed on the picture: x and y are pixels. */
export interface Peak {
  name: string
  x: number
  y: number
  elevation: number
}

/** Shade one disc for each peak onto the map. Returns how many it drew. */
export function drawRelief(peaks: readonly Peak[]): number {
  const canvas = document.querySelector('#map')
  // Find out what #map is, instead of telling tsc. instanceof is checked
  // when the code runs, and it narrows Element | null to HTMLCanvasElement.
  if (!(canvas instanceof HTMLCanvasElement)) {
    const found = canvas ? `a <${canvas.localName}>` : 'missing from the page'
    throw new Error(`The relief layer needs #map to be a <canvas>, and it is ${found}.`)
  }
  const context = canvas.getContext('2d')
  if (!context) return 0
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = 'rgb(140 59 43 / 0.35)'
  for (const peak of peaks) {
    context.beginPath()
    context.arc(peak.x, peak.y, peak.elevation / 100, 0, Math.PI * 2)
    context.fill()
  }
  return peaks.length
}

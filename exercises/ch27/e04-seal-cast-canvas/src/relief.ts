// 27.4 Seal: the canvas that was not there
//
// The Ironfell party's relief layer shades a disc for each peak. On the
// party's own page #map is a <canvas>. In the atlas room (index.html in
// this folder) #map is an <svg>, and the layer stops with
//
//   TypeError: canvas.getContext is not a function
//
// One line tells tsc what #map is instead of finding out. Fix it:
//
//   - when #map is a <canvas>, drawRelief works as it does now;
//   - when #map is any other element, or there is no #map at all, it
//     throws an Error whose message names #map and says what is wrong,
//     before it tries to draw anything;
//   - tsc is told nothing it cannot see for itself: no `as`, no type
//     argument on querySelector, no `!`.
//
// See both messages in a browser, before and after:
//
//   cd exercises/ch27/e04-seal-cast-canvas && npx vite

/** A peak, already placed on the picture: x and y are pixels. */
export interface Peak {
  name: string
  x: number
  y: number
  elevation: number
}

/** Shade one disc for each peak onto the map. Returns how many it drew. */
export function drawRelief(peaks: readonly Peak[]): number {
  const canvas = document.querySelector('#map') as HTMLCanvasElement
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

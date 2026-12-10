// 27.1 Kilometres to pixels
//
// The map is drawn in pixels, and the atlas is measured in kilometres on
// the Guild grid. These two functions do the conversion. They are pure:
// numbers in, numbers out, no document. That is why the check can test
// them without a browser, and why src/map.ts, which does touch the DOM,
// has so little left to get wrong.
//
//   boundsOf(points, margin)
//     The smallest rectangle on the grid that holds every point, grown by
//     `margin` kilometres on each side (0 if no margin is given). An empty
//     list has no bounds: return undefined, so that callers must decide
//     what to draw then.
//
//   toPixels(point, bounds, size)
//     Where `point` falls when `bounds` is drawn in a picture of `size`
//     pixels:
//       - one scale for both directions, the largest at which the whole
//         of `bounds` fits. A map that stretches the land is lying.
//       - `bounds` is centred in the picture, so any spare room is shared
//         between the two sides (or between top and bottom).
//       - north is up. Pixel y grows downwards, so the northern edge of
//         `bounds` has the smallest y.
//
// For example, bounds 100 km wide and 50 km tall, in a picture of 400 by
// 400 pixels: the scale is 4 pixels per kilometre, the map is 400 by 200,
// and it sits 100 pixels down from the top.
//
// When the check passes, look at the result:
//
//   cd exercises/ch27/e01-kilometres-to-pixels && npx vite

/** A position on the Guild grid, in kilometres. A Landmark is one of these. */
export interface GridPoint {
  east: number
  north: number
}

/** A rectangle on the Guild grid, in kilometres. */
export interface Bounds {
  west: number
  east: number
  south: number
  north: number
}

/** The size of a picture, in pixels. */
export interface Size {
  width: number
  height: number
}

/** A position in a picture, in pixels from its top left corner. */
export interface Pixel {
  x: number
  y: number
}

export function boundsOf(points: readonly GridPoint[], margin = 0): Bounds | undefined {
  // TODO
  return undefined
}

export function toPixels(point: GridPoint, bounds: Bounds, size: Size): Pixel {
  // TODO
  return { x: 0, y: 0 }
}

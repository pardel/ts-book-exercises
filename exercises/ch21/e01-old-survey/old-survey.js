// The Archive office's survey helpers, written in 2016 and in use ever
// since. Plain JavaScript, with no types. Do not change this file: other
// tools depend on it exactly as it is.

const heights = { corrin: 2914, harrow: 2451, wenlow: 1873 }

/** Where every height is measured from. */
export const datum = 'Lantern Quay'

/** The height of a landmark in metres, if the archive has one. */
export function heightOf(id) {
  return heights[id]
}

/** One line about a landmark, in metres or in feet. */
export function describe(landmark, options = {}) {
  const unit = options.unit ?? 'm'
  const height = unit === 'ft' ? Math.round(landmark.elevation * 3.28084) : landmark.elevation
  return `${landmark.name} (${height} ${unit})`
}

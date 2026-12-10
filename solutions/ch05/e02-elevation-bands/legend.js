// 5.2 Elevation bands: a reference solution.

export function band(elevation) {
  // An explicit test, not `if (!elevation)`: 0 is falsy, and it is an elevation.
  if (elevation === undefined || elevation === null) return 'unsurveyed'
  if (elevation < 0) return 'below sea level'
  if (elevation < 200) return 'lowland'
  if (elevation < 1000) return 'upland'
  if (elevation < 2500) return 'mountain'
  return 'alpine'
}

export function symbol(kind) {
  // Every case returns, so there is no break to forget. The three kinds of
  // water share one result: cases with nothing in them fall through on purpose.
  switch (kind) {
    case 'peak':
      return '^'
    case 'pass':
      return '='
    case 'lake':
    case 'river':
    case 'coast':
      return '~'
    case 'settlement':
      return 'o'
    case 'forest':
      return '*'
    default:
      return '?'
  }
}

export function mapLabel(landmark) {
  return `${symbol(landmark.kind)} ${landmark.name} (${band(landmark.elevation)})`
}

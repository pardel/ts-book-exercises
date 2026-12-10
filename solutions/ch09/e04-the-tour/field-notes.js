// 9.4 The tour: a reference solution.

import { landmarks } from './landmarks.js'

// A measurement in metres. `unit` is 'm' or 'ft'.
export function toMetres(value, unit) {
  if (unit === 'ft') return value / 3.28084
  return value
}

// A landmark's height in whole metres, whichever survey recorded it.
export function height(landmark) {
  // The value first, then the unit: the call had them the other way round.
  if (landmark.survey === 1887) return Math.round(toMetres(landmark.elevation, 'ft'))
  // `elevation`, not `elevaton`.
  return landmark.elevation
}

export function describe(landmark) {
  return `${landmark.name} (${landmark.kind}, ${height(landmark)} m)`
}

export function totalHeight(list) {
  return list.reduce((sum, landmark) => sum + height(landmark), 0)
}

export function byId(id) {
  const landmark = landmarks.find((landmark) => landmark.id === id)
  // Fail here, where the landmark goes missing, and say which one it was.
  if (landmark === undefined) throw new Error(`No landmark with the id ${id}`)
  return landmark
}

function climb(from, to) {
  return height(to) - height(from)
}

export function routeReport(fromId, toId) {
  return `${fromId} to ${toId}: ${climb(byId(fromId), byId(toId))} m of climb`
}

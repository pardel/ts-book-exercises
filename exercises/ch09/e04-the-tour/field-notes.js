// 9.4 The tour
//
// The first season's field notes, after the party's fix for the 1887
// survey's feet. Every function here loads and runs. Run main.js and read
// what it prints: npm run field 9.4
//
// Four things are wrong, in this file and in landmarks.js. None of them is
// reported by anything until the code runs, and three are not reported
// then either. They are the bugs from the chapter's tour:
//
//   - a misspelt property;
//   - text where a number belonged;
//   - a function called with its arguments in the wrong order;
//   - an `undefined` that travels three calls before anything fails. Make
//     byId fail at once instead, by throwing an Error with the message
//     `No landmark with the id ${id}`.
//
// npm run check 9.4 says what is still wrong, one bug at a time. Fix each
// one where the mistake is, not where it shows. When you have finished,
// main.js prints four descriptions, a total of 7550 m and one route, and
// then stops with your error for a landmark that is not in the notes.

import { landmarks } from './landmarks.js'

// A measurement in metres. `unit` is 'm' or 'ft'.
export function toMetres(value, unit) {
  if (unit === 'ft') return value / 3.28084
  return value
}

// A landmark's height in whole metres, whichever survey recorded it.
export function height(landmark) {
  if (landmark.survey === 1887) return Math.round(toMetres('ft', landmark.elevation))
  return landmark.elevaton
}

export function describe(landmark) {
  return `${landmark.name} (${landmark.kind}, ${height(landmark)} m)`
}

export function totalHeight(list) {
  return list.reduce((sum, landmark) => sum + height(landmark), 0)
}

export function byId(id) {
  return landmarks.find((landmark) => landmark.id === id)
}

function climb(from, to) {
  return height(to) - height(from)
}

export function routeReport(fromId, toId) {
  return `${fromId} to ${toId}: ${climb(byId(fromId), byId(toId))} m of climb`
}

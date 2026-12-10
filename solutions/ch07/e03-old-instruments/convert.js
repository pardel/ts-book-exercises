// 7.3 The old instruments: a reference solution.

// A CommonJS module's default export is its whole module.exports object,
// whatever was put in it and however. Take the default, then destructure.
import instruments from './instruments.cjs'

const { chainsToMetres, rodsToMetres, linksToMetres } = instruments

export function routeMetres(legs) {
  let metres = 0
  for (const leg of legs) {
    metres += chainsToMetres(leg.chains ?? 0)
    metres += rodsToMetres(leg.rods ?? 0)
    metres += linksToMetres(leg.links ?? 0)
  }
  return Math.round(metres * 10) / 10
}

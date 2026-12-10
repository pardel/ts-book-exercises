// Unit conversions for the 1887 survey, which measured heights in feet and
// distances in chains. This file imports nothing, which makes it the leaf:
// the first file to migrate.

export function feetToMetres(feet) {
  return feet * 0.3048
}

export function chainsToKm(chains) {
  return (chains * 20.1168) / 1000
}

// 23.3 A migration in stages: a reference solution.
//
// Stage 1: the leaf, renamed from units.js. Its parameters have types now,
// so every file that imports it is checked against them.

export function feetToMetres(feet: number): number {
  return feet * 0.3048
}

export function chainsToKm(chains: number): number {
  return (chains * 20.1168) / 1000
}

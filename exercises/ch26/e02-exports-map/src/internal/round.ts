// Not part of the package's interface: other guilds must not come to
// depend on how the Guild rounds.
export function roundTo(value: number, places: number): number {
  const factor = 10 ** places
  return Math.round(value * factor) / factor
}

// The depths along the Skerry Sound, for the chart of the Northern Sounds.
// The pilots' lead lines are marked in fathoms, and the chart is in metres.
import { toMetres } from '#soundings'

const soundings = [
  { station: 'Skerry Mouth', fathoms: 22 },
  { station: 'The Narrows', fathoms: 9 },
  { station: 'Holm Deep', fathoms: 61 },
]

for (const { station, fathoms } of soundings) {
  console.log(`${station}: ${toMetres(fathoms).toFixed(1)} m`)
}

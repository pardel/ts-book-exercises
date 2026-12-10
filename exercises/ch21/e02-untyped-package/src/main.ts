// Converts one entry from the 1887 field book. You do not need to change
// this file.
import { CHAIN, parse, toMetres } from '#chainage'

const entry = '12ch 40lk' // Fellmouth to the first cairn

const distance = parse(entry)
if (distance === null) {
  console.log(`Cannot read "${entry}"`)
} else {
  const chains = distance.chains + distance.links / 100
  console.log(`${entry} is ${toMetres(chains).toFixed(1)} m (a chain is ${CHAIN} m)`)
}

// Prints the length of a route from the 1887 field book.
// You do not need to change this file.
import { routeMetres } from './convert.js'

// Fellmouth to Wenlow Pass.
const legs = [
  { chains: 477, links: 21 },
  { chains: 586, rods: 2, links: 8 },
]

console.log(`Fellmouth to Wenlow Pass: ${routeMetres(legs)} m`)

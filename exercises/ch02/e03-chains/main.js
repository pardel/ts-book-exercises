// Prints a few legs of the 1887 traverse. You do not need to change this file.
import { chainsToMetres, milesAndChains } from './chains.js'

console.log('Quay to the first cairn:', milesAndChains(282), '=', chainsToMetres(282), 'm')
console.log('Cairn to the ford:      ', milesAndChains(79), '=', chainsToMetres(79), 'm')
console.log('Both legs:              ', chainsToMetres(282) + chainsToMetres(79), 'm')

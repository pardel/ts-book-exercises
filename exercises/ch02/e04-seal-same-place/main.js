// Prints the report for Wenlow Pass. You do not need to change this file.
import { fromNotes, verdict } from './resurvey.js'

// The 1887 notes: 2.6 km east and 2.8 km north of Harrow Pike (78.9, 55.3).
const east = fromNotes(78.9, 2.6)
const north = fromNotes(55.3, 2.8)

console.log(`1887: ${east.toFixed(1)} E, ${north.toFixed(1)} N`)
console.log(`1994: ${(81.5).toFixed(1)} E, ${(58.1).toFixed(1)} N`)
console.log(verdict('Wenlow Pass', east, north, 81.5, 58.1))

// Prints three values from inside Mount Corrin's record. One of the paths is
// misspelt, and tsc will say which once Paths knows what a path is. Correct it.
import { corrin } from './landmark.ts'
import { read } from './paths.ts'

console.log(`East: ${read(corrin, 'position.east')}`)
console.log(`Surveyed in: ${read(corrin, 'survey.year')}`)
console.log(`Instrument error: ${read(corrin, 'survey.instrument.eror')} m`)

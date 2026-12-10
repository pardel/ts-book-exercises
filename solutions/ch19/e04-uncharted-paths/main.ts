// Prints three values from inside Mount Corrin's record.
import { corrin } from './landmark.ts'
import { read } from './paths.ts'

console.log(`East: ${read(corrin, 'position.east')}`)
console.log(`Surveyed in: ${read(corrin, 'survey.year')}`)
console.log(`Instrument error: ${read(corrin, 'survey.instrument.error')} m`)

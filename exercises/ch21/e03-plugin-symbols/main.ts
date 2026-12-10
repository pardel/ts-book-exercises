// Prints the atlas's legend. You do not need to change this file.
import { landmarks } from './atlas.ts'
import { addSymbols } from './symbols.ts'

addSymbols(landmarks)
for (const landmark of landmarks) console.log(`${landmark.symbol} ${landmark.name}`)

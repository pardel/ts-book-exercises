// Asks the archive two questions. Run it with: npm run field 24.4
//
// You do not need to change this file. It passes allReadings(fetchPage)
// straight to the two consumers, which is how they are meant to be used
// once they take an AsyncIterable. Until then, tsc reports both calls, and
// running the file stops with "readings is not iterable".
import { fetchPage } from './archive.ts'
import { allReadings, deepest, firstDeeperThan } from './readings.ts'

console.log('Deepest reading:')
console.log(await deepest(allReadings(fetchPage)))

console.log('First reading deeper than 300 m:')
console.log(await firstDeeperThan(allReadings(fetchPage), 300))

// Finds the deepest sounding. You do not need to change this file.
import { deepest, type Fjord } from './inside.ts'
import { fetchSoundings } from './soundings.ts'

const found = deepest(await fetchSoundings())
const home: Fjord = 'Long Sound'

console.log(`The deepest sounding is ${found?.depth} m, at ${found?.station} in ${found?.fjord}.`)
console.log(found?.fjord === home ? 'That is in the home fjord.' : 'That is away from home.')

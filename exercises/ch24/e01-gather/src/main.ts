// Prints the briefing for Mount Corrin, and how long it took to gather.
// You do not need to change this file.
import { gather } from './briefing.ts'

const started = performance.now()
const briefing = await gather('corrin')
const took = performance.now() - started

console.log(briefing)
console.log(`Gathered in about ${Math.round(took / 10) * 10} ms.`)

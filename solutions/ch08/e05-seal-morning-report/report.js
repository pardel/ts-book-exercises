// 8.5 Seal: the morning report. A reference solution.
//
// map returns the promises that forEach threw away, and Promise.all waits
// for all of them and keeps their order. A for...of loop with await in its
// body is also correct, and asks one scout at a time.

import { ask } from './scouts.js'

const roll = ['saltreach', 'greymouth', 'quay']

const lines = await Promise.all(
  roll.map(async (id) => {
    const reading = await ask(id)
    return `${reading.name}: ${reading.elevation} m`
  }),
)

console.log(`Coastal party: ${lines.length} of ${roll.length} scouts back`)
for (const line of lines) {
  console.log(line)
}

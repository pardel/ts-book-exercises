// 8.5 Seal: the morning report
//
// The Coastal party's morning report, as submitted for the Guild's seal.
// It prints "Coastal party: 0 of 3 scouts back" and nothing else, although
// all three scouts come back within 50 ms. Fix it, so that it prints:
//
//   Coastal party: 3 of 3 scouts back
//   Saltreach Head: 38 m
//   Greywater Mouth: 0 m
//   Lantern Quay: 4 m
//
// The lines are in the order of the roll, not the order in which the scouts
// answer. Run it with: npm run field 8.5

import { ask } from './scouts.js'

const roll = ['saltreach', 'greymouth', 'quay']
const lines = []

roll.forEach(async (id) => {
  const reading = await ask(id)
  lines.push(`${reading.name}: ${reading.elevation} m`)
})

console.log(`Coastal party: ${lines.length} of ${roll.length} scouts back`)
for (const line of lines) {
  console.log(line)
}

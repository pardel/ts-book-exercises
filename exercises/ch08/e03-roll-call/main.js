// Prints the day's roll. You do not need to change this file.
import { rollCall } from './roll-call.js'
import { scout } from './scouts.js'

const roll = await rollCall(['corrin', 'harrow', 'wenlow', 'ashby'], scout)

for (const report of roll.reports) {
  console.log(`${report.name}: ${report.elevation} m`)
}
for (const { id, reason } of roll.missing) {
  console.log(`No report from ${id}: ${reason}`)
}

// Gathers four reports and times them. You do not need to change this file.
import { gather } from './gather.js'
import { scout } from './scouts.js'

const start = Date.now()
const reports = await gather(['corrin', 'harrow', 'wenlow', 'fellmouth'], scout)

for (const report of reports) {
  console.log(`${report.name}: ${report.elevation} m`)
}
console.log(`Gathered in about ${Date.now() - start} ms`)

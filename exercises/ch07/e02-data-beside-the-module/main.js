// Prints the landmarks of one survey: node main.js 1887
// You do not need to change this file.
import { loadSurvey } from './archive.js'

const year = process.argv[2] ?? '1887'
const landmarks = loadSurvey(year)

console.log(`Survey of ${year}: ${landmarks.length} landmarks`)
for (const landmark of landmarks) {
  console.log(`  ${landmark.name}, ${landmark.elevation} ${landmark.unit}`)
}

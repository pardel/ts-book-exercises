// The Coastal party's first use of heightOf. You do not need to change this
// file: it is right, and tsc should accept it once heights.ts is fixed.
import { heightOf, type SurveyedId } from './heights.ts'

function climb(from: SurveyedId, to: SurveyedId): number {
  return heightOf(to) - heightOf(from)
}

console.log(`Wenlow Pass to Mount Corrin: ${climb('wenlow', 'corrin')} m`)

// An id typed at the command line may be anything: node main.ts sedge
const asked = process.argv[2] ?? 'sedge'
const height = heightOf(asked)
console.log(height === undefined ? `${asked} has not been surveyed` : `${asked}: ${height} m`)

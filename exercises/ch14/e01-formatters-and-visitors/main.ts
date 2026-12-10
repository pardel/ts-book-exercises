// Prints the same three landmarks with each formatter.
// You do not need to change this file.
import { inFeet, plain, report, withHeight, type Landmark } from './report.ts'

const landmarks: Landmark[] = [
  { id: 'corrin', name: 'Mount Corrin', kind: 'peak', elevation: 2914 },
  { id: 'wenlow', name: 'Wenlow Pass', kind: 'pass', elevation: 1873 },
  { id: 'sedge', name: 'Lake Sedge', kind: 'lake', elevation: 312 },
]

for (const format of [plain, withHeight, inFeet]) {
  console.log(report(landmarks, format).join('\n'))
  console.log()
}

// A formatter written in place needs no annotations: report says what it is.
console.log(report(landmarks, (landmark) => `${landmark.kind}: ${landmark.id}`).join('\n'))

// Prints a few descriptions. You do not need to change this file.
import { describe } from './survey.js'

const landmarks = [
  { name: 'Mount Corrin', kind: 'peak', elevation: 2914 },
  { name: 'Wenlow Pass', kind: 'pass', elevation: 1873 },
  { name: 'Lake Sedge', kind: 'lake', elevation: 312 },
  { name: 'Lantern Quay', kind: 'settlement', elevation: 4 },
]

for (const landmark of landmarks) {
  console.log(describe(landmark))
}

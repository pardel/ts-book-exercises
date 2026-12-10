// Prints the gazetteer for a small archive. You do not need to change this file.
import { namesByKind } from './groups.js'

const archive = [
  { name: 'Lantern Quay', kind: 'settlement', elevation: 4 },
  { name: 'Mount Corrin', kind: 'peak', elevation: 2914 },
  { name: 'Harrow Pike', kind: 'peak', elevation: 2451 },
  { name: 'Wenlow Pass', kind: 'pass', elevation: 1873 },
  { name: 'Fellmouth', kind: 'settlement', elevation: 820 },
  { name: 'Lake Sedge', kind: 'lake', elevation: 312 },
]

const gazetteer = namesByKind(archive)
for (const kind of Object.keys(gazetteer)) {
  console.log(`${kind}: ${gazetteer[kind].join(', ')}`)
}

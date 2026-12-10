// Prints a label for every landmark. You do not need to change this file.
import { mapLabel } from './legend.js'

const landmarks = [
  { name: 'Lantern Quay', kind: 'settlement', elevation: 4 },
  { name: 'Mount Corrin', kind: 'peak', elevation: 2914 },
  { name: 'Harrow Pike', kind: 'peak', elevation: 2451 },
  { name: 'Wenlow Pass', kind: 'pass', elevation: 1873 },
  { name: 'Fellmouth', kind: 'settlement', elevation: 820 },
  { name: 'Lake Sedge', kind: 'lake', elevation: 312 },
  { name: 'Tamsin Forest', kind: 'forest', elevation: 145 },
  { name: 'Greywater Mouth', kind: 'coast', elevation: 0 },
  { name: 'Ashen Pan', kind: 'saltpan', elevation: -12 },
  { name: 'The Greywater', kind: 'river' },
]

for (const landmark of landmarks) {
  console.log(mapLabel(landmark))
}

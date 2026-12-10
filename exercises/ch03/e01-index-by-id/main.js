// Looks two landmarks up in the index. You do not need to change this file.
import { indexById, inFeet } from './index.js'

const landmarks = [
  { id: 'corrin', name: 'Mount Corrin', elevation: 2914 },
  { id: 'harrow', name: 'Harrow Pike', elevation: 2451 },
  { id: 'sedge', name: 'Lake Sedge', elevation: 312 },
]

const index = indexById(landmarks)
console.log(index.harrow)
console.log(index.sedge)
console.log(inFeet({ corrin: 2914, harrow: 2451, sedge: 312 }))

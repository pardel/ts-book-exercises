// Prints this season's register. You do not need to change this file.
import { heading, heightsInOrder } from './register.js'

const summits = [
  { name: 'Mount Corrin', elevation: 2914 },
  { name: 'Harrow Pike', elevation: 2451 },
  { name: 'Kell Crag', elevation: 1640 },
  { name: 'Stane Fell', elevation: 1200 },
  { name: 'Carrow Knoll', elevation: 900 },
]

console.log(heading(summits))
console.log(heightsInOrder(summits).join(', '))

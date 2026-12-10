// Prints the gazetteer. You do not need to change this file.
import { Lake, Peak } from './places.ts'
import { gazetteer } from './survey.ts'

const corrin = new Peak('corrin', 'Mount Corrin', 86.2, 61, 2914)
const sedge = new Lake('sedge', 'Lake Sedge', 52.7, 44.9)
sedge.sound(18)
sedge.sound(31)

console.log(gazetteer([corrin, sedge]).join('\n'))

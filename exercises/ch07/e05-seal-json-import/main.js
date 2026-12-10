// Prints the index for the printed atlas. You do not need to change this file.
import { gazetteer } from './gazetteer.js'

for (const line of gazetteer()) {
  console.log(line)
}

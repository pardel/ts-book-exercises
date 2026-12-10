// Prints the summary of this season's book. You do not need to change this file.
import { summarise } from './book.js'
import { soundingBook } from './sounding-book.js'

for (const line of summarise(soundingBook)) {
  console.log(line)
}

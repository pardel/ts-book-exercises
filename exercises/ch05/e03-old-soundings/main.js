// Prints what toDepth makes of a page of the 1887 book, and the records that
// measured keeps. You do not need to change this file.
import { measured, toDepth } from './soundings.js'

const page = [
  { station: 'S1', depth: '12.5' },
  { station: 'S2', depth: 31 },
  { station: 'S3', depth: '' },
  { station: 'S4', depth: 'n/a' },
  { station: 'S5', depth: 0 },
  { station: 'S6', depth: ' 7 ' },
  { station: 'S7' },
]

for (const record of page) {
  console.log(record.station, JSON.stringify(record.depth), '->', toDepth(record.depth))
}

console.log(measured(page))

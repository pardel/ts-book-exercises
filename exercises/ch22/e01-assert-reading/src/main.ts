// Reads three lines of the levelling book. You do not need to change this
// file.
import { parseReading } from './readings.ts'

const book = [
  '{"station":"Fellmouth","elevation":820,"unit":"m"}',
  '{"station":"Greywater Mouth","elevation":0,"unit":"m"}',
  '{"station":"Wenlow Pass","elevation":"1873","unit":"m"}',
]

for (const line of book) {
  try {
    const reading = parseReading(line)
    console.log(`${reading.station}: ${reading.elevation} ${reading.unit}`)
  } catch (error) {
    console.log(`Rejected: ${error instanceof Error ? error.message : error}`)
  }
}

// Converts a height from the command line to feet. You do not need to
// change this file.
import { parseElevation } from './parse.js'

try {
  const metres = parseElevation(process.argv[2])
  console.log(`${metres} m is ${Math.round(metres * 3.28084)} ft`)
} catch (error) {
  console.error(`${error.name}: ${error.message}`)
  process.exitCode = 1
}

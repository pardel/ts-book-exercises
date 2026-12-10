// Awaits two scouts. You do not need to change this file.
import { scout } from './scout.js'

const corrin = await scout('corrin')
console.log(`${corrin.name}: ${corrin.elevation} m`)

try {
  await scout('atlantis')
} catch (error) {
  console.log(`Failed: ${error.message}`)
}

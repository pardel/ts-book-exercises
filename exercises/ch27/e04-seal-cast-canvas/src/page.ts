// The page's entry: index.html loads this file. You do not need to change it.
import { drawRelief, type Peak } from './relief.ts'

const peaks: Peak[] = [
  { name: 'Mount Corrin', x: 488, y: 76, elevation: 2914 },
  { name: 'Harrow Pike', x: 448, y: 108, elevation: 2451 },
]

const status = document.querySelector('#status')
try {
  const drawn = drawRelief(peaks)
  if (status) status.textContent = `The relief layer shaded ${drawn} peaks.`
} catch (error) {
  // Say so on the page, and let the error reach the console as well.
  if (status) status.textContent = `The relief layer failed: ${error instanceof Error ? error.message : String(error)}`
  throw error
}

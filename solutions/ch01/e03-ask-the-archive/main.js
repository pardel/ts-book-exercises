// 1.3 Ask the archive: a reference solution.
import { landmarks } from './archive.js'

const id = process.argv[2]

if (id === undefined) {
  console.error('Usage: node main.js <landmark id>')
  process.exitCode = 1
} else {
  const landmark = landmarks.find((l) => l.id === id)
  if (landmark === undefined) {
    const ids = landmarks.map((l) => l.id).join(', ')
    console.error(`No landmark with the id ${id}. Try: ${ids}`)
    process.exitCode = 1
  } else {
    console.log(`${landmark.name} (${landmark.kind}, ${landmark.elevation} m)`)
  }
}

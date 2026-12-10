// Applies one update and prints both archives. You do not need to change this file.
import { applyUpdate } from './update.js'

const archive = [
  { id: 'corrin', name: 'Mount Corrin', elevation: 2910 },
  { id: 'sedge', name: 'Lake Sedge', elevation: 312 },
]

const updated = applyUpdate(archive, 'corrin', { elevation: 2914, surveyed: 1994 })

console.log('The archive as it was:')
console.log(archive)
console.log('The archive after the 1994 survey:')
console.log(updated)

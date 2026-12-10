// Prints the figures for three kinds. You do not need to change this file.
import { landmarks } from './archive.js'
import { summarise } from './stats.js'

console.log('peak      ', summarise(landmarks, 'peak'))
console.log('settlement', summarise(landmarks, 'settlement'))
console.log('forest    ', summarise(landmarks, 'forest'))

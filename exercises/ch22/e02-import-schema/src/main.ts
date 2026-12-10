// Imports the Northern Sounds party's file. You do not need to change this
// file.
import { readFileSync } from 'node:fs'
import { importLandmarks } from './import.ts'

const text = readFileSync(new URL('../data/northern-sounds.json', import.meta.url), 'utf8')
const { landmarks, problems } = importLandmarks(text)

console.log(`Imported ${landmarks.length} landmarks.`)
for (const problem of problems) console.log(problem)

// Asks the archive for one landmark, then for several.
// You do not need to change this file.
import { lookup } from './lookup.ts'

const corrin = lookup('corrin')
console.log(corrin?.name ?? 'Not in the archive')

const atlantis = lookup('atlantis')
console.log(atlantis?.name ?? 'Not in the archive')

const peaks = lookup(['harrow', 'corrin', 'atlantis'])
console.log(peaks.map((landmark) => `${landmark.name}, ${landmark.elevation} m`).join('; '))

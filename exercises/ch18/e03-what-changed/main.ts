// Compares the 1887 survey of Mount Corrin with the Ironfell party's.
// You do not need to change this file.
import { diff } from './changes.ts'
import type { Landmark } from './landmark.ts'

const in1887: Landmark = {
  id: 'corrin',
  name: 'Mount Corrin',
  kind: 'peak',
  position: { east: 86.2, north: 61 },
  elevation: 2910,
  surveyedBy: 'the 1887 survey',
}
const today: Landmark = { ...in1887, elevation: 2914, surveyedBy: 'Ironfell party' }

const changes = diff(in1887, today)
const rise = changes.elevation ? changes.elevation.after - changes.elevation.before : 0

console.log(`Changed: ${Object.keys(changes).join(', ') || 'nothing'}`)
console.log(`Mount Corrin is ${rise} m higher than it was in 1887.`)

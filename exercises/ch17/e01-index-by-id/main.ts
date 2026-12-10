// Looks up a landmark and a route. One line of this file is wrong, and tsc
// will tell you which once indexById keeps its types.
import { landmarks, routes } from './data.ts'
import { indexById } from './lookup.ts'

const landmarkIndex = indexById(landmarks)
const routeIndex = indexById(routes)

const corrin = landmarkIndex.get('corrin')
const climb = routeIndex.get('wenlow-corrin')

console.log(`${corrin?.name} is ${corrin?.elevaton} m high.`)
console.log(`The last climb to it has ${climb?.legs.length} legs.`)

// Prints what the getters return. You do not need to change this file:
// it compiles once Getters<T> describes what `getters` builds.
import { getters } from './getters.ts'

const corrin = getters({ name: 'Mount Corrin', kind: 'peak', elevation: 2914 })

console.log(`${corrin.getName()} is a ${corrin.getKind()}, ${corrin.getElevation()} m high.`)

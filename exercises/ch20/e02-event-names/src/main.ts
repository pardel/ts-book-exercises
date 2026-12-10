// Listens for two events and emits three. You do not need to change this
// file, but once events.ts is typed, try misspelling an event name here.
import { emit, on } from './events.ts'

on('peak:added', (peak) => console.log(`New peak: ${peak.name}`))
on('lake:removed', (lake) => console.log(`Lake struck off: ${lake.name}`))

emit('added', { kind: 'peak', name: 'Mount Corrin', elevation: 2914 })
emit('removed', { kind: 'lake', name: 'Lake Sedge', depth: 48 })
const told = emit('added', { kind: 'settlement', name: 'Tamsin', population: 3100 })
console.log(`Listeners for the new settlement: ${told}`)

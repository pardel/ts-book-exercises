// Saves a small archive and loads it again. You do not need to change this file.
import { load, save } from './store.js'

const archive = [
  { id: 'corrin', name: 'Mount Corrin', elevation: 2914, surveyed: new Date('1887-06-14') },
  { id: 'sedge', name: 'Lake Sedge', elevation: 312, surveyed: new Date('1994-09-02') },
]

const text = save(archive)
console.log(text)

const loaded = load(text)
console.log(loaded)

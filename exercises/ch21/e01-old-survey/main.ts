// Prints what the old survey knows about two landmarks. You do not need to
// change this file.
import { datum, describe, heightOf } from './old-survey.js'

const wanted = [
  { id: 'corrin', name: 'Mount Corrin' },
  { id: 'sedge', name: 'Lake Sedge' },
]

for (const { id, name } of wanted) {
  const elevation = heightOf(id)
  if (elevation === undefined) console.log(`${name}: no height on record`)
  else console.log(describe({ name, elevation }, { unit: 'ft' }))
}
console.log(`Heights are measured from ${datum}.`)

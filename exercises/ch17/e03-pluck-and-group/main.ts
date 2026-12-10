// A small report. You do not need to change this file.
import { groupBy, pluck } from './columns.ts'
import { landmarks } from './data.ts'

const heights = pluck(landmarks, 'elevation')
console.log(`Highest point: ${Math.max(...heights)} m`)

for (const [kind, group] of groupBy(landmarks, 'kind')) {
  console.log(`${kind}: ${pluck(group, 'name').join(', ')}`)
}

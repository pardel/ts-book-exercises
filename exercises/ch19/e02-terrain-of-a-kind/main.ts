// A report on the lakes and the peaks. You do not need to change this file.
import { highestPeak, only } from './kinds.ts'
import { terrain } from './terrain.ts'

for (const lake of only(terrain, 'lake')) {
  console.log(`${lake.name} covers ${lake.area} square kilometres.`)
}

const summit = highestPeak(terrain)
console.log(`The highest peak is ${summit?.name}, at ${summit?.elevation} m.`)

// The Ironfell party's printer: it lists terrain as it is added to the atlas.
import { Signal } from './signal.ts'
import type { Lake, Peak } from './terrain.ts'

const added = new Signal<Peak | Lake>()

added.on((item) => {
  if (item.kind === 'peak') console.log(`${item.name}: ${item.elevation.toFixed(0)} m`)
  else console.log(`${item.name}: ${item.area} km²`)
})

added.emit({ kind: 'peak', name: 'Mount Corrin', elevation: 2914 })
added.emit({ kind: 'lake', name: 'Lake Sedge', area: 41 })

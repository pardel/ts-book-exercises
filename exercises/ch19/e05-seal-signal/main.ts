// The Ironfell party's printer: it lists terrain as it is added to the atlas.
import { Signal } from './signal.ts'
import type { Lake, Peak } from './terrain.ts'

const added = new Signal<Peak | Lake>()

added.on((peak: Peak) => {
  console.log(`${peak.name}: ${peak.elevation.toFixed(0)} m`)
})

added.emit({ kind: 'peak', name: 'Mount Corrin', elevation: 2914 })
added.emit({ kind: 'lake', name: 'Lake Sedge', area: 41 })

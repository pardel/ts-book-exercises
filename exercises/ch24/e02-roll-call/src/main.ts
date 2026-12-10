// Calls the roll for four stations, one of which has a relay down.
// You do not need to change this file. Run it with: npm run field 24.2
import { rollCall } from './roll-call.ts'

const soundings: Record<string, number> = { 'Skerry Deep': 214, 'Whale Reach': 341, 'Tern Narrows': 58 }

async function depthAt(station: string): Promise<number> {
  await new Promise((resolve) => setTimeout(resolve, 10))
  const depth = soundings[station]
  if (depth === undefined) throw new Error('the relay is down')
  return depth
}

console.log(await rollCall(['Skerry Deep', 'Holm Sound', 'Whale Reach', 'Tern Narrows'], depthAt))

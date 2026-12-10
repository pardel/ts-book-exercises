// Asks two stations for their depth, through tryScout.
// You do not need to change this file. Run it with: npm run field 24.3
import { tryScout } from './result.ts'

async function depthAt(station: string): Promise<number> {
  await new Promise((resolve) => setTimeout(resolve, 10))
  if (station === 'Holm Sound') throw new Error('the relay is down')
  return 214
}

const safeDepth = tryScout(depthAt)

for (const station of ['Skerry Deep', 'Holm Sound']) {
  const result = await safeDepth(station)
  console.log(station, result)
}

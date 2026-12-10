// Sends three scouts with a limit of 50 ms each. You do not need to change
// this file.
import { scoutWithin } from './give-up.js'
import { scout, stubbornScout } from './scouts.js'

async function attempt(label, send, id) {
  const start = Date.now()
  try {
    const report = await scoutWithin(send, id, 50)
    console.log(`${label}: ${report.elevation} m`)
  } catch (error) {
    console.log(`${label}: gave up (${error.name}) after about ${Date.now() - start} ms`)
  }
}

await attempt('Fellmouth', scout, 'fellmouth')
await attempt('Ashby Cross', scout, 'ashby')
await attempt('Ashby Cross, stubborn scout', stubbornScout, 'ashby')

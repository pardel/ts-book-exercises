// Tries the three functions on what arrived this morning. You do not need
// to change this file.
import { gaugePort, parseStations, stationById } from './stations.ts'

const fromHarbourOffice = '[{"id":"skerry","name":"Skerry Mouth","depth":40.2},{"id":"narrows","name":"The Narrows","depth":"16.5"}]'

const attempts: Array<[what: string, attempt: () => unknown]> = [
  ['The stations', () => parseStations(fromHarbourOffice).map((station) => station.name)],
  ['Holm Deep', () => stationById([{ id: 'skerry', name: 'Skerry Mouth', depth: 40.2 }], 'holm').name],
  ['The next port up', () => gaugePort({ GAUGE_PORT: '8080' }) + 1],
  ['The port, when it is not set', () => gaugePort({})],
]

for (const [what, attempt] of attempts) {
  try {
    console.log(`${what}:`, attempt())
  } catch (error) {
    console.log(`${what}: ${error instanceof Error ? `${error.name}: ${error.message}` : error}`)
  }
}

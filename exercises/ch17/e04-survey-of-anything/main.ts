// Summarises the Ironfell survey, then turns it into a survey of labels.
// You do not need to change this file.
import { landmarks } from './data.ts'
import { mapSurvey, summarise, type Survey } from './survey.ts'

const ironfell: Survey = {
  region: 'Ironfell',
  party: 'Ironfell party',
  items: landmarks.filter((landmark) => landmark.elevation > 1000),
}

const summary = summarise(ironfell)
console.log(`${summary.region}: ${summary.count} landmarks, the highest is ${summary.highest?.name}.`)

const labels = mapSurvey(ironfell, (landmark) => `${landmark.name} (${landmark.elevation} m)`)
console.log(`${labels.party}: ${labels.items.join('; ')}`)
